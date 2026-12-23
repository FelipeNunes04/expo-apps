// Shared hydration core, compiled into the HydrationCore pod (app) and the
// widget extension. targets/widget/Core holds one symlink per file here (Xcode
// synced folders skip symlinked directories). Foundation + UserNotifications only.
//
// Persisted as JSON in the App Group. Every field decodes with a default so the
// schema can grow without breaking data written by older versions.

import Foundation

public enum JSONValue: Codable, Equatable {
  case string(String)
  case number(Double)
  case bool(Bool)

  public init(from decoder: Decoder) throws {
    let c = try decoder.singleValueContainer()
    if let b = try? c.decode(Bool.self) { self = .bool(b) }
    else if let n = try? c.decode(Double.self) { self = .number(n) }
    else { self = .string(try c.decode(String.self)) }
  }

  public func encode(to encoder: Encoder) throws {
    var c = encoder.singleValueContainer()
    switch self {
    case .string(let s): try c.encode(s)
    case .number(let n): try c.encode(n)
    case .bool(let b): try c.encode(b)
    }
  }
}

extension KeyedDecodingContainer {
  func value<T: Decodable>(_ key: Key, _ fallback: T) -> T {
    (try? decodeIfPresent(T.self, forKey: key)) ?? fallback
  }
}

public struct Entry: Codable, Equatable {
  public var id: String
  /// Epoch milliseconds.
  public var ts: Double
  public var ml: Int
  /// app | widget | siri | notification_action | legacy
  public var source: String
  /// HealthKit sample UUID, once written.
  public var hk: String?

  public init(id: String = UUID().uuidString, ts: Double, ml: Int, source: String, hk: String? = nil) {
    self.id = id; self.ts = ts; self.ml = ml; self.source = source; self.hk = hk
  }
}

public struct Day: Codable, Equatable {
  public var goalMl: Int
  public var entries: [Entry] = []
  /// Epoch ms of the first time the goal was reached that day (counted once).
  public var goalReachedAt: Double?

  public init(goalMl: Int) { self.goalMl = goalMl }

  enum CodingKeys: String, CodingKey { case goalMl, entries, goalReachedAt }
  public init(from decoder: Decoder) throws {
    let c = try decoder.container(keyedBy: CodingKeys.self)
    goalMl = c.value(.goalMl, 2000)
    entries = c.value(.entries, [])
    goalReachedAt = c.value(.goalReachedAt, nil)
  }

  public var totalMl: Int { entries.reduce(0) { $0 + $1.ml } }
  public var reached: Bool { goalMl > 0 && totalMl >= goalMl }
}

public struct Settings: Codable, Equatable {
  public var goalMl = 2000
  public var weightKg: Double?
  /// "HH:mm", local time.
  public var wakeTime = "07:00"
  public var sleepTime = "23:00"
  public var reminderIntervalMin = 120
  public var cupMl = 250
  /// ml | oz (storage is always ml)
  public var unit = "ml"
  public var notificationsEnabled = true
  public var marketingOptIn = false
  public var analyticsEnabled = true
  public var healthKitEnabled = false

  public init() {}

  enum CodingKeys: String, CodingKey {
    case goalMl, weightKg, wakeTime, sleepTime, reminderIntervalMin, cupMl, unit
    case notificationsEnabled, marketingOptIn, analyticsEnabled, healthKitEnabled
  }
  public init(from decoder: Decoder) throws {
    let c = try decoder.container(keyedBy: CodingKeys.self)
    let d = Settings()
    goalMl = c.value(.goalMl, d.goalMl)
    weightKg = c.value(.weightKg, nil)
    wakeTime = c.value(.wakeTime, d.wakeTime)
    sleepTime = c.value(.sleepTime, d.sleepTime)
    reminderIntervalMin = c.value(.reminderIntervalMin, d.reminderIntervalMin)
    cupMl = c.value(.cupMl, d.cupMl)
    unit = c.value(.unit, d.unit)
    notificationsEnabled = c.value(.notificationsEnabled, d.notificationsEnabled)
    marketingOptIn = c.value(.marketingOptIn, d.marketingOptIn)
    analyticsEnabled = c.value(.analyticsEnabled, d.analyticsEnabled)
    healthKitEnabled = c.value(.healthKitEnabled, d.healthKitEnabled)
  }
}

public struct Progress: Codable, Equatable {
  public var goalReachedCount = 0
  public var unlockedAchievements: [Int] = []
  public var lastReviewPromptVersion: String?
  /// Day key ("yyyy-MM-dd") the 30-day challenge started, if joined.
  public var challengeStartDate: String?
  /// Last streak value seen, used to detect `streak_broken`.
  public var lastKnownStreak = 0
  public var totalLogs = 0

  public init() {}

  enum CodingKeys: String, CodingKey {
    case goalReachedCount, unlockedAchievements, lastReviewPromptVersion, challengeStartDate, lastKnownStreak, totalLogs
  }
  public init(from decoder: Decoder) throws {
    let c = try decoder.container(keyedBy: CodingKeys.self)
    goalReachedCount = c.value(.goalReachedCount, 0)
    unlockedAchievements = c.value(.unlockedAchievements, [])
    lastReviewPromptVersion = c.value(.lastReviewPromptVersion, nil)
    challengeStartDate = c.value(.challengeStartDate, nil)
    lastKnownStreak = c.value(.lastKnownStreak, 0)
    totalLogs = c.value(.totalLogs, 0)
  }
}

public struct Onboarding: Codable, Equatable {
  public var completed = false
  /// full | schedule-only (existing users from 1.0)
  public var mode = "full"
  public var notificationPromptShown = false
  public var healthKitSuggestionShown = false

  public init() {}

  enum CodingKeys: String, CodingKey { case completed, mode, notificationPromptShown, healthKitSuggestionShown }
  public init(from decoder: Decoder) throws {
    let c = try decoder.container(keyedBy: CodingKeys.self)
    completed = c.value(.completed, false)
    mode = c.value(.mode, "full")
    notificationPromptShown = c.value(.notificationPromptShown, false)
    healthKitSuggestionShown = c.value(.healthKitSuggestionShown, false)
  }
}

/// Localized strings native code needs while JS is not running (notifications,
/// widget). Written by JS from locales/*.json on every launch.
public struct NativeTexts: Codable, Equatable {
  public var reminderTitles: [String] = ["Hora de beber água 💧"]
  public var reminderBodies: [String] = ["Um copo agora e você fica mais perto da sua meta."]
  public var actionDrink = "Bebi um copo"
  public var widgetOf = "de"
  public var widgetGoalReached = "Meta batida!"
  public var widgetAddCup = "+1 copo"
  public var widgetStreakDays = "dias"
  /// Siri / Shortcuts answers. Placeholders: {{added}} {{total}} {{goal}} {{pct}}.
  public var siriLogged = "Registrei {{added}}. Hoje você já bebeu {{total}} de {{goal}}."
  public var siriToday = "Hoje você bebeu {{total}} de {{goal}} ({{pct}}% da meta)."
  public var siriNotReady = "Abra o Contador de Água uma vez para configurar sua meta."
  public var siriOutOfRange = "O máximo por vez é {{max}}."
  public var locale = "pt-BR"

  public init() {}

  enum CodingKeys: String, CodingKey {
    case reminderTitles, reminderBodies, actionDrink, widgetOf, widgetGoalReached, widgetAddCup, widgetStreakDays, locale
    case siriLogged, siriToday, siriNotReady, siriOutOfRange
  }
  public init(from decoder: Decoder) throws {
    let c = try decoder.container(keyedBy: CodingKeys.self)
    let d = NativeTexts()
    reminderTitles = c.value(.reminderTitles, d.reminderTitles)
    reminderBodies = c.value(.reminderBodies, d.reminderBodies)
    actionDrink = c.value(.actionDrink, d.actionDrink)
    widgetOf = c.value(.widgetOf, d.widgetOf)
    widgetGoalReached = c.value(.widgetGoalReached, d.widgetGoalReached)
    widgetAddCup = c.value(.widgetAddCup, d.widgetAddCup)
    widgetStreakDays = c.value(.widgetStreakDays, d.widgetStreakDays)
    siriLogged = c.value(.siriLogged, d.siriLogged)
    siriToday = c.value(.siriToday, d.siriToday)
    siriNotReady = c.value(.siriNotReady, d.siriNotReady)
    locale = c.value(.locale, d.locale)
    // Texts saved by an older version lack this key: fall back in the saved language, not pt-BR.
    let outOfRangeFallback = locale.hasPrefix("en") ? "The maximum per log is {{max}}."
      : locale.hasPrefix("es") ? "El máximo por registro es {{max}}." : d.siriOutOfRange
    siriOutOfRange = c.value(.siriOutOfRange, outOfRangeFallback)
  }
}

public struct PendingEvent: Codable, Equatable {
  public var name: String
  public var params: [String: JSONValue]
  public var ts: Double
}

public struct AppState: Codable, Equatable {
  public var schemaVersion = 2
  public var settings = Settings()
  /// Keyed by LOCAL date "yyyy-MM-dd".
  public var days: [String: Day] = [:]
  public var progress = Progress()
  public var onboarding = Onboarding()
  public var texts = NativeTexts()
  public var pendingEvents: [PendingEvent] = []
  /// Entry ids whose HealthKit write is pending (logged where HealthKit is unavailable).
  public var pendingHealthSync: [String] = []
  /// HealthKit sample UUIDs to delete (entry deleted before/after sync).
  public var pendingHealthDeletes: [String] = []

  public init() {}

  enum CodingKeys: String, CodingKey {
    case schemaVersion, settings, days, progress, onboarding, texts, pendingEvents, pendingHealthSync, pendingHealthDeletes
  }
  public init(from decoder: Decoder) throws {
    let c = try decoder.container(keyedBy: CodingKeys.self)
    schemaVersion = c.value(.schemaVersion, 2)
    settings = c.value(.settings, Settings())
    days = c.value(.days, [:])
    progress = c.value(.progress, Progress())
    onboarding = c.value(.onboarding, Onboarding())
    texts = c.value(.texts, NativeTexts())
    pendingEvents = c.value(.pendingEvents, [])
    pendingHealthSync = c.value(.pendingHealthSync, [])
    pendingHealthDeletes = c.value(.pendingHealthDeletes, [])
  }
}
