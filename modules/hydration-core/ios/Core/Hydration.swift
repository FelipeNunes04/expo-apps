import Foundation

public struct LogResult {
  public var entry: Entry
  public var reachedGoalNow: Bool
  public var streak: Int
  public var unlockedAchievement: Int?
  public var goalReachedCount: Int
}

/// Pure domain rules shared by app, widget and notification actions.
public enum Hydration {
  public static let achievementMilestones = [3, 7, 14, 30]
  static let historyDays = 400
  static let maxPendingEvents = 300

  // MARK: Dates

  public static func dayKey(_ date: Date, calendar: Calendar = .current) -> String {
    let c = calendar.dateComponents([.year, .month, .day], from: date)
    return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
  }

  public static func date(fromKey key: String, calendar: Calendar = .current) -> Date? {
    let parts = key.split(separator: "-").compactMap { Int($0) }
    guard parts.count == 3 else { return nil }
    return calendar.date(from: DateComponents(year: parts[0], month: parts[1], day: parts[2]))
  }

  static func addDays(_ n: Int, to key: String, calendar: Calendar = .current) -> String? {
    guard let d = date(fromKey: key, calendar: calendar),
          let moved = calendar.date(byAdding: .day, value: n, to: d) else { return nil }
    return dayKey(moved, calendar: calendar)
  }

  static func ms(_ date: Date) -> Double { (date.timeIntervalSince1970 * 1000).rounded() }

  // MARK: Reads

  public static func today(_ state: AppState, now: Date = Date(), calendar: Calendar = .current) -> Day {
    state.days[dayKey(now, calendar: calendar)] ?? Day(goalMl: state.settings.goalMl)
  }

  /// Consecutive days reaching the goal. Today counts only once reached; an
  /// unreached today does not break the streak until the day is over.
  public static func streak(_ state: AppState, now: Date = Date(), calendar: Calendar = .current) -> Int {
    var key = dayKey(now, calendar: calendar)
    if state.days[key]?.reached != true {
      guard let prev = addDays(-1, to: key, calendar: calendar) else { return 0 }
      key = prev
    }
    var count = 0
    while state.days[key]?.reached == true {
      count += 1
      guard let prev = addDays(-1, to: key, calendar: calendar) else { break }
      key = prev
    }
    return count
  }

  // MARK: Writes

  public static func enqueue(_ state: inout AppState, _ name: String, _ params: [String: JSONValue] = [:], now: Date = Date()) {
    state.pendingEvents.append(PendingEvent(name: name, params: params, ts: ms(now)))
    if state.pendingEvents.count > maxPendingEvents {
      state.pendingEvents.removeFirst(state.pendingEvents.count - maxPendingEvents)
    }
  }

  /// Logs water and enqueues `water_logged`, `goal_reached` and
  /// `achievement_unlocked` so every source reports the same way.
  @discardableResult
  public static func log(_ state: inout AppState, ml: Int, source: String, now: Date = Date(), calendar: Calendar = .current) -> LogResult {
    let key = dayKey(now, calendar: calendar)
    var day = state.days[key] ?? Day(goalMl: state.settings.goalMl)
    let before = day.totalMl
    let entry = Entry(ts: ms(now), ml: ml, source: source)
    day.entries.append(entry)
    let after = day.totalMl

    var reachedNow = false
    if day.goalReachedAt == nil, day.goalMl > 0, before < day.goalMl, after >= day.goalMl {
      day.goalReachedAt = ms(now)
      reachedNow = true
    }
    state.days[key] = day
    state.progress.totalLogs += 1

    let currentStreak = streak(state, now: now, calendar: calendar)
    var unlocked: Int?
    let pct = day.goalMl > 0 ? Int((Double(after) / Double(day.goalMl) * 100).rounded()) : 0
    enqueue(&state, "water_logged", [
      "amount_ml": .number(Double(ml)),
      "source": .string(source),
      "progress_pct": .number(Double(min(pct, 999))),
    ], now: now)

    if reachedNow {
      state.progress.goalReachedCount += 1
      enqueue(&state, "goal_reached", ["streak_days": .number(Double(currentStreak))], now: now)
      for m in achievementMilestones where currentStreak >= m && !state.progress.unlockedAchievements.contains(m) {
        state.progress.unlockedAchievements.append(m)
        unlocked = m
        enqueue(&state, "achievement_unlocked", ["days": .number(Double(m))], now: now)
      }
    }
    if currentStreak > 0 { state.progress.lastKnownStreak = currentStreak }

    return LogResult(entry: entry, reachedGoalNow: reachedNow, streak: currentStreak,
                     unlockedAchievement: unlocked, goalReachedCount: state.progress.goalReachedCount)
  }

  /// Removes an entry (any day). Returns it so the caller can delete its HealthKit sample.
  @discardableResult
  public static func deleteEntry(_ state: inout AppState, id: String) -> Entry? {
    for (key, var day) in state.days {
      if let idx = day.entries.firstIndex(where: { $0.id == id }) {
        let removed = day.entries.remove(at: idx)
        state.days[key] = day
        state.pendingHealthSync.removeAll { $0 == id }
        if let hk = removed.hk { state.pendingHealthDeletes.append(hk) }
        return removed
      }
    }
    return nil
  }

  /// Applies a new daily goal from now on (today included, past days untouched).
  public static func setGoal(_ state: inout AppState, goalMl: Int, now: Date = Date(), calendar: Calendar = .current) {
    state.settings.goalMl = goalMl
    let key = dayKey(now, calendar: calendar)
    var day = state.days[key] ?? Day(goalMl: goalMl)
    day.goalMl = goalMl
    state.days[key] = day
  }

  /// Run when the app becomes active: detects a broken streak and prunes history.
  public static func refresh(_ state: inout AppState, now: Date = Date(), calendar: Calendar = .current) {
    let current = streak(state, now: now, calendar: calendar)
    if current == 0 && state.progress.lastKnownStreak > 0 {
      enqueue(&state, "streak_broken", ["previous_streak": .number(Double(state.progress.lastKnownStreak))], now: now)
      state.progress.lastKnownStreak = 0
    } else if current > 0 {
      state.progress.lastKnownStreak = current
    }
    if let cutoff = calendar.date(byAdding: .day, value: -historyDays, to: now) {
      let cutoffKey = dayKey(cutoff, calendar: calendar)
      state.days = state.days.filter { $0.key >= cutoffKey }
    }
  }
}

/// Amount formatting shared by native surfaces (widget, Siri). JS has its own copy.
public enum HydrationFormat {
  public static let mlPerOz = 29.5735

  public static func amount(_ ml: Int, unit: String) -> String {
    if unit == "oz" {
      let oz = Double(ml) / mlPerOz
      return "\(Int(oz.rounded())) oz"
    }
    if ml >= 1000 {
      let l = Double(ml) / 1000
      let f = NumberFormatter()
      f.minimumFractionDigits = 0
      f.maximumFractionDigits = 2
      return "\(f.string(from: NSNumber(value: l)) ?? String(l)) L"
    }
    return "\(ml) ml"
  }
}
