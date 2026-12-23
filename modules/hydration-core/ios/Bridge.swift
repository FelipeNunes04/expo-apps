import Foundation
import UserNotifications
import WidgetKit

extension Notification.Name {
  static let hydrationStateChanged = Notification.Name("HydrationCoreStateChanged")
}

/// App-side operations shared by the JS module and the notification delegate.
enum HydrationBridge {
  static let store = HydrationStore.shared

  static var appVersion: String {
    Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "0"
  }

  /// Side effects after any state change: reminders, widget, listeners.
  static func didChange(_ state: AppState, reschedule: Bool = true, completion: (() -> Void)? = nil) {
    WidgetCenter.shared.reloadAllTimelines()
    NotificationCenter.default.post(name: .hydrationStateChanged, object: nil)
    if reschedule {
      ReminderScheduler.reschedule(state, completion: completion)
    } else {
      completion?()
    }
  }

  // MARK: JSON helpers

  /// Integers from JS: Expo bridges every JS number as `Double`, so `as? Int` alone fails.
  static func int(_ value: Any?) -> Int? {
    if let value, isBool(value) { return nil }
    switch value {
    case let i as Int: return i
    case let d as Double where d.isFinite: return Int(d.rounded())
    case let n as NSNumber: return n.intValue
    default: return nil
    }
  }

  /// True only for real booleans (CFBoolean), never for numbers 0/1.
  static func isBool(_ value: Any) -> Bool {
    CFGetTypeID(value as CFTypeRef) == CFBooleanGetTypeID()
  }

  /// Whole-number Doubles become Ints so JSONDecoder can decode them into `Int` fields.
  static func normalizeNumbers(_ value: Any) -> Any {
    if isBool(value) { return value }
    switch value {
    case let d as Double where d.isFinite && d.rounded() == d && abs(d) < 1e15: return Int(d)
    case let dict as [String: Any]: return dict.mapValues(normalizeNumbers)
    case let arr as [Any]: return arr.map(normalizeNumbers)
    default: return value
    }
  }

  static func json<T: Encodable>(_ value: T) -> String {
    guard let data = try? JSONEncoder().encode(value) else { return "null" }
    return String(data: data, encoding: .utf8) ?? "null"
  }

  /// Applies a JS patch object onto a Codable value (unknown keys are ignored by decoding).
  static func merge<T: Codable>(_ value: T, patch: [String: Any]) -> T {
    guard let data = try? JSONEncoder().encode(value),
          var dict = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else { return value }
    for (k, v) in patch {
      if v is NSNull { dict.removeValue(forKey: k) } else { dict[k] = normalizeNumbers(v) }
    }
    guard let merged = try? JSONSerialization.data(withJSONObject: dict),
          let decoded = try? JSONDecoder().decode(T.self, from: merged) else { return value }
    return decoded
  }

  // MARK: Snapshot sent to JS

  struct HistoryDay: Encodable {
    let date: String
    let totalMl: Int
    let goalMl: Int
    let reached: Bool
  }

  struct TodayDTO: Encodable {
    let date: String
    let totalMl: Int
    let goalMl: Int
    let reached: Bool
    let entries: [Entry]
  }

  struct Snapshot: Encodable {
    let settings: Settings
    let onboarding: Onboarding
    let progress: Progress
    let today: TodayDTO
    let streak: Int
    let history: [HistoryDay]
    let appVersion: String
  }

  static func snapshot(_ state: AppState, now: Date = Date()) -> Snapshot {
    let key = Hydration.dayKey(now)
    let today = Hydration.today(state, now: now)
    let history = state.days
      .sorted { $0.key > $1.key }
      .prefix(120)
      .map { HistoryDay(date: $0.key, totalMl: $0.value.totalMl, goalMl: $0.value.goalMl, reached: $0.value.reached) }
    return Snapshot(
      settings: state.settings,
      onboarding: state.onboarding,
      progress: state.progress,
      today: TodayDTO(date: key, totalMl: today.totalMl, goalMl: today.goalMl, reached: today.reached,
                      entries: today.entries.sorted { $0.ts > $1.ts }),
      streak: Hydration.streak(state, now: now),
      history: Array(history),
      appVersion: appVersion
    )
  }

  // MARK: Logging (shared with the notification action)

  struct LogResultDTO: Encodable {
    let entry: Entry
    let reachedGoalNow: Bool
    let streak: Int
    let unlockedAchievement: Int?
    let goalReachedCount: Int
    let snapshot: Snapshot
  }

  /// Logs water from any app-process source (JS, notification action, Siri) and runs the side
  /// effects: reminders, widget, Apple Health. `completion` fires after all of them.
  static func log(ml: Int, source: String, completion: (() -> Void)? = nil) -> LogResultDTO? {
    guard let (result, state) = store.mutate({ state -> (LogResult, AppState) in
      let r = Hydration.log(&state, ml: ml, source: source)
      if state.settings.healthKitEnabled { state.pendingHealthSync.append(r.entry.id) }
      return (r, state)
    }) else { completion?(); return nil }
    ReminderScheduler.clearDelivered()
    let group = DispatchGroup()
    group.enter()
    didChange(state) { group.leave() }
    group.enter()
    Task { await HealthSync.shared.flush(); group.leave() }
    group.notify(queue: .main) { completion?() }
    return LogResultDTO(entry: result.entry, reachedGoalNow: result.reachedGoalNow, streak: result.streak,
                        unlockedAchievement: result.unlockedAchievement, goalReachedCount: result.goalReachedCount,
                        snapshot: snapshot(state))
  }

  static func flushHealth() {
    Task { await HealthSync.shared.flush() }
  }
}

/// Summary used by Siri / Shortcuts answers. Texts come from locales/*.json (NativeTexts).
public struct HydrationSummary {
  public let addedMl: Int
  public let totalMl: Int
  public let goalMl: Int
  public let unit: String
  public let texts: NativeTexts

  public var percent: Int { goalMl > 0 ? Int((Double(totalMl) / Double(goalMl) * 100).rounded()) : 0 }

  /// Fills {{added}}, {{total}}, {{goal}}, {{pct}} in a NativeTexts template.
  public func render(_ template: String) -> String {
    template
      .replacingOccurrences(of: "{{added}}", with: HydrationFormat.amount(addedMl, unit: unit))
      .replacingOccurrences(of: "{{total}}", with: HydrationFormat.amount(totalMl, unit: unit))
      .replacingOccurrences(of: "{{goal}}", with: HydrationFormat.amount(goalMl, unit: unit))
      .replacingOccurrences(of: "{{pct}}", with: String(percent))
  }
}

public enum HydrationLogResult {
  case logged(HydrationSummary)
  case notReady
  case outOfRange(String)
}

/// Public entry points for code outside this pod that runs in the app process (App Intents).
public enum HydrationActions {
  public static let maxLogMl = 3000

  /// Logs an amount said in the app's unit (oz or ml), converted to ml. Used by Siri.
  public static func log(amountInUserUnit amount: Int?, source: String) async -> HydrationLogResult {
    guard let state = HydrationStore.shared.load() else { return .notReady }
    let ml = amount.map { state.settings.unit == "oz" ? Int((Double($0) * HydrationFormat.mlPerOz).rounded()) : $0 }
    if let ml, ml < 1 || ml > maxLogMl {
      let maxFormatted = HydrationFormat.amount(maxLogMl, unit: state.settings.unit)
      return .outOfRange(state.texts.siriOutOfRange.replacingOccurrences(of: "{{max}}", with: maxFormatted))
    }
    guard let summary = await log(ml: ml, source: source) else { return .notReady }
    return .logged(summary)
  }

  /// Logs `ml` (or the default cup). Nil when the app was never opened (store not initialized).
  public static func log(ml: Int? = nil, source: String) async -> HydrationSummary? {
    guard let cup = HydrationStore.shared.load()?.settings.cupMl else { return nil }
    let amount = ml ?? cup
    guard amount >= 1 && amount <= maxLogMl else { return nil }
    return await withCheckedContinuation { cont in
      DispatchQueue.main.async {
        var dto: HydrationBridge.LogResultDTO?
        // The completion runs later on the main queue (group.notify), after `dto` is assigned.
        // When logging fails it runs synchronously with `dto` still nil: the check below resumes.
        dto = HydrationBridge.log(ml: amount, source: source) {
          guard let dto else { return }
          let s = dto.snapshot
          cont.resume(returning: HydrationSummary(addedMl: amount, totalMl: s.today.totalMl, goalMl: s.today.goalMl,
                                                  unit: s.settings.unit, texts: HydrationStore.shared.load()?.texts ?? NativeTexts()))
        }
        if dto == nil { cont.resume(returning: nil) }
      }
    }
  }

  public static func today() -> HydrationSummary? {
    guard let state = HydrationStore.shared.load() else { return nil }
    let day = Hydration.today(state)
    return HydrationSummary(addedMl: 0, totalMl: day.totalMl, goalMl: day.goalMl, unit: state.settings.unit, texts: state.texts)
  }
}
