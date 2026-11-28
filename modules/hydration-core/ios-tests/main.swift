// Unit tests for the Foundation-only core. Run: npm run test:core
import Foundation

var failures = 0
func check(_ cond: Bool, _ msg: String, line: Int = #line) {
  if !cond { failures += 1; print("FAIL [\(line)]: \(msg)") }
}

var cal = Calendar(identifier: .gregorian)
cal.timeZone = TimeZone(identifier: "America/Sao_Paulo")!
func at(_ y: Int, _ m: Int, _ d: Int, _ h: Int, _ min: Int = 0) -> Date {
  cal.date(from: DateComponents(year: y, month: m, day: d, hour: h, minute: min))!
}
func fresh(goal: Int = 2000) -> AppState { var s = AppState(); s.settings.goalMl = goal; return s }

// Day key is LOCAL (the 1.0 bug used UTC: 22:00 in Brazil was already "tomorrow").
check(Hydration.dayKey(at(2026, 11, 28, 22), calendar: cal) == "2026-11-28", "local day key at 22h")

// Logging, goal reached exactly once, events.
do {
  var s = fresh(goal: 500)
  let r1 = Hydration.log(&s, ml: 250, source: "app", now: at(2026, 11, 28, 9), calendar: cal)
  check(!r1.reachedGoalNow, "not reached at 250/500")
  let r2 = Hydration.log(&s, ml: 250, source: "widget", now: at(2026, 11, 28, 10), calendar: cal)
  check(r2.reachedGoalNow, "reached at 500/500")
  check(r2.streak == 1, "streak 1 after first goal, got \(r2.streak)")
  let r3 = Hydration.log(&s, ml: 250, source: "app", now: at(2026, 11, 28, 11), calendar: cal)
  check(!r3.reachedGoalNow, "goal counted once per day")
  check(s.progress.goalReachedCount == 1, "goalReachedCount 1")
  let names = s.pendingEvents.map(\.name)
  check(names.filter { $0 == "water_logged" }.count == 3, "3 water_logged")
  check(names.filter { $0 == "goal_reached" }.count == 1, "1 goal_reached")
  check(s.pendingEvents[1].params["source"] == .string("widget"), "source param kept")
  check(s.pendingEvents[1].params["progress_pct"] == .number(100), "progress_pct 100")
}

// Streak: unreached today does not break it; a missed day does.
do {
  var s = fresh(goal: 250)
  for d in 20...24 { Hydration.log(&s, ml: 250, source: "app", now: at(2026, 11, d, 12), calendar: cal) }
  check(Hydration.streak(s, now: at(2026, 11, 24, 20), calendar: cal) == 5, "streak 5 on day 24")
  check(Hydration.streak(s, now: at(2026, 11, 25, 9), calendar: cal) == 5, "today pending keeps streak")
  check(Hydration.streak(s, now: at(2026, 11, 26, 9), calendar: cal) == 0, "missed 25 breaks streak")
  check(s.progress.unlockedAchievements == [3], "achievement 3 unlocked, got \(s.progress.unlockedAchievements)")
  Hydration.refresh(&s, now: at(2026, 11, 26, 9), calendar: cal)
  check(s.pendingEvents.last?.name == "streak_broken", "streak_broken enqueued")
  check(s.pendingEvents.last?.params["previous_streak"] == .number(5), "previous_streak 5")
  check(s.progress.lastKnownStreak == 0, "lastKnownStreak reset")
}

// Goal change applies to today, not to past days.
do {
  var s = fresh(goal: 2000)
  Hydration.log(&s, ml: 2000, source: "app", now: at(2026, 11, 27, 12), calendar: cal)
  Hydration.setGoal(&s, goalMl: 3000, now: at(2026, 11, 28, 8), calendar: cal)
  check(s.days["2026-11-27"]?.reached == true, "past day keeps its goal")
  check(s.days["2026-11-28"]?.goalMl == 3000, "today uses new goal")
}

// Delete entry queues the HealthKit delete.
do {
  var s = fresh()
  let r = Hydration.log(&s, ml: 300, source: "app", now: at(2026, 11, 28, 9), calendar: cal)
  s.days["2026-11-28"]!.entries[0].hk = "HK-1"
  check(Hydration.deleteEntry(&s, id: r.entry.id)?.ml == 300, "deleted")
  check(s.days["2026-11-28"]!.entries.isEmpty, "entry removed")
  check(s.pendingHealthDeletes == ["HK-1"], "hk delete queued")
}

// Reminder plan.
do {
  var s = fresh(goal: 2000)
  s.settings.wakeTime = "07:00"; s.settings.sleepTime = "23:00"; s.settings.reminderIntervalMin = 120
  // 06:00, nothing logged: first today at 07:30, then every 2h until 23:00.
  var plan = ReminderPlanner.plan(s, now: at(2026, 11, 28, 6), calendar: cal)
  check(plan.first?.date == at(2026, 11, 28, 7, 30), "first at 07:30, got \(String(describing: plan.first?.date))")
  let todayCount = plan.filter { cal.isDate($0.date, inSameDayAs: at(2026, 11, 28, 12)) }.count
  check(todayCount == 8, "8 reminders today (7:30..21:30), got \(todayCount)")
  check(plan.count == 60, "capped at 60, got \(plan.count)")
  check(plan.allSatisfy { let h = cal.component(.hour, from: $0.date); return h >= 7 && h < 23 }, "inside window")

  // Log at 10:10 -> next at 12:10.
  Hydration.log(&s, ml: 250, source: "app", now: at(2026, 11, 28, 10, 10), calendar: cal)
  plan = ReminderPlanner.plan(s, now: at(2026, 11, 28, 10, 11), calendar: cal)
  check(plan.first?.date == at(2026, 11, 28, 12, 10), "rescheduled from log, got \(String(describing: plan.first?.date))")

  // Goal reached -> nothing more today, tomorrow starts 07:30.
  Hydration.log(&s, ml: 1750, source: "app", now: at(2026, 11, 28, 15), calendar: cal)
  plan = ReminderPlanner.plan(s, now: at(2026, 11, 28, 15, 1), calendar: cal)
  check(plan.first?.date == at(2026, 11, 29, 7, 30), "after goal next is tomorrow 07:30, got \(String(describing: plan.first?.date))")

  // Disabled -> empty.
  s.settings.notificationsEnabled = false
  check(ReminderPlanner.plan(s, now: at(2026, 11, 28, 6), calendar: cal).isEmpty, "disabled = no plan")

  // Sleep after midnight.
  var late = fresh(); late.settings.wakeTime = "10:00"; late.settings.sleepTime = "01:00"; late.settings.reminderIntervalMin = 180
  plan = ReminderPlanner.plan(late, now: at(2026, 11, 28, 9), calendar: cal)
  check(plan.contains { $0.date == at(2026, 11, 28, 22, 30) }, "22:30 slot for late sleeper")
  late.settings.reminderIntervalMin = 120
  plan = ReminderPlanner.plan(late, now: at(2026, 11, 28, 9), calendar: cal)
  check(plan.contains { $0.date == at(2026, 11, 29, 0, 30) }, "00:30 slot before 01:00 sleep")
  check(!plan.contains { $0.date > at(2026, 11, 29, 1) && $0.date < at(2026, 11, 29, 10) }, "nothing between sleep and wake")

  // Texts vary.
  var t = fresh(); t.texts.reminderTitles = ["a", "b", "c"]; t.texts.reminderBodies = ["x", "y"]
  plan = ReminderPlanner.plan(t, now: at(2026, 11, 28, 6), calendar: cal)
  check(Set(plan.map(\.title)).count == 3 && Set(plan.map(\.body)).count == 2, "uses whole text pool")
}

// Tolerant decoding: an older/partial JSON keeps what it has.
do {
  let json = #"{"settings":{"goalMl":3500},"days":{"2026-11-28":{"goalMl":3500,"entries":[{"id":"1","ts":1,"ml":250,"source":"legacy"}]}}}"#
  let s = try! JSONDecoder().decode(AppState.self, from: Data(json.utf8))
  check(s.settings.goalMl == 3500 && s.settings.cupMl == 250, "partial settings decode with defaults")
  check(s.days["2026-11-28"]?.totalMl == 250, "days decode")
}

// Formatting.
check(HydrationFormat.amount(750, unit: "ml") == "750 ml", "ml")
check(HydrationFormat.amount(2000, unit: "oz") == "68 oz", "oz")

runBridgingTests()

print(failures == 0 ? "ALL CORE TESTS PASSED" : "\(failures) FAILURE(S)")
exit(failures == 0 ? 0 : 1)
