import AppIntents
import WidgetKit

/// "+1 copo" button on the widget. Runs in the widget extension process: it
/// writes to the App Group, reschedules reminders and queues analytics. HealthKit
/// is not available here, so the entry is queued and synced by the app later.
struct LogCupIntent: AppIntent {
  static var title: LocalizedStringResource = LocalizedStringResource("intent.logCup.title", defaultValue: "Registrar um copo")
  static var isDiscoverable = false

  func perform() async throws -> some IntentResult {
    let store = HydrationStore.shared
    guard let cup = store.load()?.settings.cupMl else { return .result() }
    let state = store.mutate { state -> AppState in
      let result = Hydration.log(&state, ml: cup, source: "widget")
      if state.settings.healthKitEnabled { state.pendingHealthSync.append(result.entry.id) }
      return state
    }
    if let state {
      await withCheckedContinuation { (cont: CheckedContinuation<Void, Never>) in
        ReminderScheduler.reschedule(state) { cont.resume() }
      }
      ReminderScheduler.clearDelivered()
    }
    return .result()
  }
}
