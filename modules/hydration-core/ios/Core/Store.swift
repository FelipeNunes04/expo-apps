import Foundation

/// Persists `AppState` as JSON in the App Group so the app, the widget and
/// notification actions read and write the same data.
public final class HydrationStore {
  public static let appGroup = "group.br.com.felipennunes04.watertracker"
  static let key = "wt.state.v2"

  public static let shared = HydrationStore()

  let defaults: UserDefaults

  public init(defaults: UserDefaults? = nil) {
    if let defaults {
      self.defaults = defaults
    } else if let group = UserDefaults(suiteName: HydrationStore.appGroup) {
      self.defaults = group
    } else {
      // Only reachable if the App Group entitlement is missing from the build.
      NSLog("[HydrationCore] App Group unavailable, falling back to standard defaults")
      self.defaults = .standard
    }
  }

  public var isInitialized: Bool { defaults.data(forKey: HydrationStore.key) != nil }

  public func load() -> AppState? {
    guard let data = defaults.data(forKey: HydrationStore.key) else { return nil }
    do {
      return try JSONDecoder().decode(AppState.self, from: data)
    } catch {
      NSLog("[HydrationCore] decode failed: \(error)")
      return nil
    }
  }

  public func save(_ state: AppState) {
    guard let data = try? JSONEncoder().encode(state) else { return }
    defaults.set(data, forKey: HydrationStore.key)
  }

  /// Reads the latest state, applies `body` and saves it. Returns nil when the
  /// store has not been initialized by the app yet.
  @discardableResult
  public func mutate<T>(_ body: (inout AppState) -> T) -> T? {
    guard var state = load() else { return nil }
    let result = body(&state)
    save(state)
    return result
  }
}
