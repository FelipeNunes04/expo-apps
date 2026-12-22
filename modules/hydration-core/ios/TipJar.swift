import Foundation
import StoreKit

extension Notification.Name {
  /// A tip approved outside a purchase call (Ask to Buy, interrupted purchase). userInfo: ["productId": String].
  static let tipCompleted = Notification.Name("HydrationCoreTipCompleted")
}

/// Voluntary tips through Apple in-app purchase (consumables, StoreKit 2). Tips unlock nothing,
/// so nothing is stored: each transaction is finished and only reported as an analytics event.
final class TipJar {
  static let shared = TipJar()
  private var updates: Task<Void, Never>?

  /// Called at launch: transactions approved later (parents, bank) arrive here, even with no screen open.
  func start() {
    guard updates == nil else { return }
    updates = Task.detached(priority: .background) {
      for await result in Transaction.updates {
        let transaction: Transaction
        switch result {
        case .verified(let t): transaction = t
        case .unverified(let t, _): transaction = t
        }
        await transaction.finish()
        guard case .verified = result, transaction.revocationDate == nil else { continue }
        let productId = transaction.productID
        HydrationStore.shared.mutate {
          Hydration.enqueue(&$0, "support_completed", ["product": .string(productId), "platform": .string("ios")])
        }
        await MainActor.run {
          NotificationCenter.default.post(name: .tipCompleted, object: nil, userInfo: ["productId": productId])
        }
      }
    }
  }

  var canMakePayments: Bool { AppStore.canMakePayments }

  /// Products sorted by price, with the localized price from the store. Never throws: `error` is a short code.
  func products(ids: [String]) async -> [String: Any] {
    do {
      let products = try await Product.products(for: ids).sorted { $0.price < $1.price }
      return [
        "products": products.map { ["id": $0.id, "name": $0.displayName, "price": $0.displayPrice] },
      ]
    } catch {
      return ["products": [], "error": Self.code(error)]
    }
  }

  /// status: success | cancelled | pending | error (with `code`).
  func purchase(id: String) async -> [String: String] {
    do {
      guard let product = try await Product.products(for: [id]).first else {
        return ["status": "error", "code": "product_unavailable"]
      }
      switch try await product.purchase() {
      case .success(.verified(let transaction)):
        await transaction.finish()
        return ["status": "success"]
      case .success(.unverified(let transaction, _)):
        await transaction.finish()
        return ["status": "error", "code": "unverified"]
      case .userCancelled:
        return ["status": "cancelled"]
      case .pending:
        return ["status": "pending"]
      @unknown default:
        return ["status": "error", "code": "unknown_result"]
      }
    } catch {
      if case StoreKitError.userCancelled = error { return ["status": "cancelled"] }
      return ["status": "error", "code": Self.code(error)]
    }
  }

  /// "networkError(...)" -> "networkError": a short code with no personal or device detail.
  private static func code(_ error: Error) -> String {
    let text = String(describing: error)
    return String(text.prefix { $0 != "(" && $0 != " " }.prefix(40))
  }
}
