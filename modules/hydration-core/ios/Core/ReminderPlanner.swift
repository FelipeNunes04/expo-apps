import Foundation

public struct PlannedReminder: Equatable {
  public var date: Date
  public var title: String
  public var body: String
}

/// Decides when reminders fire. Pure function of state + time, unit tested.
///
/// Rules:
/// - only between wake and sleep time (sleep may be after midnight);
/// - every `reminderIntervalMin`, counted from the last log of the day when there is one;
/// - nothing for the rest of today once the goal is reached;
/// - first reminder of a day 30 min after waking;
/// - at most `maxCount` requests (iOS keeps 64 pending local notifications per app).
public enum ReminderPlanner {
  public static let defaultMaxCount = 60
  static let firstReminderOffset: TimeInterval = 30 * 60
  static let minLeadTime: TimeInterval = 60

  static func minutes(_ hhmm: String) -> Int? {
    let p = hhmm.split(separator: ":").compactMap { Int($0) }
    guard p.count == 2, (0..<24).contains(p[0]), (0..<60).contains(p[1]) else { return nil }
    return p[0] * 60 + p[1]
  }

  public static func plan(
    _ state: AppState,
    now: Date = Date(),
    calendar: Calendar = .current,
    maxCount: Int = defaultMaxCount,
    daysAhead: Int = 7
  ) -> [PlannedReminder] {
    let s = state.settings
    guard s.notificationsEnabled,
          let wakeMin = minutes(s.wakeTime),
          let sleepMinRaw = minutes(s.sleepTime) else { return [] }
    let interval = TimeInterval(max(s.reminderIntervalMin, 1) * 60)
    let sleepMin = sleepMinRaw <= wakeMin ? sleepMinRaw + 24 * 60 : sleepMinRaw
    let titles = state.texts.reminderTitles.isEmpty ? NativeTexts().reminderTitles : state.texts.reminderTitles
    let bodies = state.texts.reminderBodies.isEmpty ? NativeTexts().reminderBodies : state.texts.reminderBodies

    var result: [PlannedReminder] = []
    let startOfToday = calendar.startOfDay(for: now)

    for offset in 0...daysAhead {
      guard let dayStart = calendar.date(byAdding: .day, value: offset, to: startOfToday) else { continue }
      let wake = dayStart.addingTimeInterval(TimeInterval(wakeMin * 60))
      let sleep = dayStart.addingTimeInterval(TimeInterval(sleepMin * 60))
      let key = Hydration.dayKey(dayStart, calendar: calendar)
      let day = state.days[key]
      if offset == 0, day?.reached == true { continue }

      var t = wake.addingTimeInterval(firstReminderOffset)
      if offset == 0 {
        if let last = day?.entries.map(\.ts).max() {
          t = max(Date(timeIntervalSince1970: last / 1000).addingTimeInterval(interval), wake)
        }
        while t < now.addingTimeInterval(minLeadTime) { t = t.addingTimeInterval(interval) }
      }

      var slot = 0
      let dayOrdinal = calendar.ordinality(of: .day, in: .era, for: dayStart) ?? offset
      while t <= sleep {
        let i = dayOrdinal &* 7 &+ slot
        result.append(PlannedReminder(
          date: t,
          title: titles[abs(i) % titles.count],
          body: bodies[abs(i &* 3 &+ 1) % bodies.count]
        ))
        if result.count >= maxCount { return result }
        slot += 1
        t = t.addingTimeInterval(interval)
      }
    }
    return result
  }
}
