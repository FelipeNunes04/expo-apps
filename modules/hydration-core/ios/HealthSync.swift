import Foundation
import HealthKit

/// Writes entries to Apple Health as `dietaryWater` and deletes them when removed in the app.
/// Runs only in the app process (HealthKit is unavailable in the widget extension): entries
/// logged elsewhere wait in `pendingHealthSync` until the next flush.
actor HealthSync {
  static let shared = HealthSync()

  private let healthStore = HKHealthStore()
  private let waterType = HKQuantityType(.dietaryWater)
  private var running = false
  private var rerun = false

  nonisolated static var isAvailable: Bool { HKHealthStore.isHealthDataAvailable() }

  nonisolated var canWrite: Bool {
    HKHealthStore.isHealthDataAvailable() && healthStore.authorizationStatus(for: HKQuantityType(.dietaryWater)) == .sharingAuthorized
  }

  /// Write-only permission. Returns true when writing is allowed afterwards.
  func requestAuthorization() async -> Bool {
    guard Self.isAvailable else { return false }
    do {
      try await healthStore.requestAuthorization(toShare: [waterType], read: [])
    } catch {
      NSLog("[HydrationCore] HealthKit authorization failed: \(error)")
    }
    return canWrite
  }

  /// Syncs queued writes/deletes. Coalesces concurrent calls into one extra pass.
  func flush() async {
    if running { rerun = true; return }
    running = true
    defer { running = false }
    repeat {
      rerun = false
      await flushOnce()
    } while rerun
  }

  private func flushOnce() async {
    let store = HydrationStore.shared
    guard let state = store.load(), canWrite else { return }

    // Deletes first (entries removed in the app).
    let deletes = state.pendingHealthDeletes
    if !deletes.isEmpty {
      let uuids = deletes.compactMap(UUID.init(uuidString:))
      do {
        if !uuids.isEmpty {
          _ = try await healthStore.deleteObjects(of: waterType, predicate: HKQuery.predicateForObjects(with: Set(uuids)))
        }
        store.mutate { s in s.pendingHealthDeletes.removeAll { deletes.contains($0) } }
      } catch {
        NSLog("[HydrationCore] HealthKit delete failed: \(error)")
      }
    }

    guard state.settings.healthKitEnabled else { return }
    let pending = Set(state.pendingHealthSync)
    guard !pending.isEmpty else { return }

    var samples: [String: HKQuantitySample] = [:]
    for day in state.days.values {
      for entry in day.entries where pending.contains(entry.id) && entry.hk == nil {
        let date = Date(timeIntervalSince1970: entry.ts / 1000)
        samples[entry.id] = HKQuantitySample(
          type: waterType,
          quantity: HKQuantity(unit: .literUnit(with: .milli), doubleValue: Double(entry.ml)),
          start: date,
          end: date,
          // Same sync identifier = HealthKit replaces instead of duplicating on retries.
          metadata: [HKMetadataKeySyncIdentifier: entry.id, HKMetadataKeySyncVersion: 1]
        )
      }
    }
    guard !samples.isEmpty else {
      store.mutate { s in s.pendingHealthSync.removeAll { pending.contains($0) } }
      return
    }

    do {
      try await healthStore.save(Array(samples.values))
    } catch {
      NSLog("[HydrationCore] HealthKit save failed: \(error)")
      return // stays pending, retried on next flush
    }

    store.mutate { s in
      for (key, var day) in s.days {
        var changed = false
        for i in day.entries.indices {
          if let sample = samples[day.entries[i].id] {
            day.entries[i].hk = sample.uuid.uuidString
            changed = true
          }
        }
        if changed { s.days[key] = day }
      }
      let saved = Set(samples.keys)
      // Entry deleted while we were saving: remove its new sample too.
      let stillExisting = Set(s.days.values.flatMap { $0.entries.map(\.id) })
      for id in saved where !stillExisting.contains(id) {
        if let uuid = samples[id]?.uuid.uuidString { s.pendingHealthDeletes.append(uuid) }
      }
      s.pendingHealthSync.removeAll { saved.contains($0) || !stillExisting.contains($0) }
    }
  }
}
