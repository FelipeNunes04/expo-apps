import Foundation

/// Demo data for App Store screenshots. Activated only by the launch argument
/// `-WTScreenshotSeed YES` (optionally `-WTSeedUnit oz`), which real users cannot pass.
/// It REPLACES the store, so it is meant for a dedicated simulator only.
enum ScreenshotSeed {
  static var isRequested: Bool { UserDefaults.standard.bool(forKey: "WTScreenshotSeed") }

  static func applyIfRequested(now: Date = Date()) {
    guard isRequested else { return }
    let cal = Calendar.current
    var state = HydrationStore.shared.load() ?? AppState()
    let unit = UserDefaults.standard.string(forKey: "WTSeedUnit") ?? "ml"
    let goal = unit == "oz" ? 2662 : 2500 // 90 oz / 2.5 L
    let cup = unit == "oz" ? 237 : 250

    state.settings.goalMl = goal
    state.settings.cupMl = cup
    state.settings.unit = unit
    state.settings.wakeTime = "07:00"
    state.settings.sleepTime = "22:30"
    state.settings.weightKg = 71
    state.settings.analyticsEnabled = false // keep demo sessions out of Firebase
    state.onboarding = Onboarding()
    state.onboarding.completed = true
    state.onboarding.notificationPromptShown = true
    state.onboarding.healthKitSuggestionShown = true

    // 12 previous days reaching the goal -> streak 12 (13 once today is reached).
    var days: [String: Day] = [:]
    let startOfToday = cal.startOfDay(for: now)
    for back in 1...12 {
      let day = cal.date(byAdding: .day, value: -back, to: startOfToday)!
      var d = Day(goalMl: goal)
      for (i, (h, ml)) in [(8, cup * 2), (11, 500), (14, cup * 2), (17, 500), (20, goal - cup * 4 - 1000 + 150)].enumerated() {
        let ts = cal.date(byAdding: .minute, value: h * 60 + (back * 7) % 50, to: day)!
        // Deterministic ids: re-seeding replaces (not duplicates) the Apple Health samples.
        d.entries.append(Entry(id: "seed-\(Hydration.dayKey(day))-\(i)", ts: ts.timeIntervalSince1970 * 1000, ml: ml, source: "app"))
      }
      d.goalReachedAt = d.entries.last?.ts
      days[Hydration.dayKey(day)] = d
    }
    // Today ~76%: a believable morning/afternoon.
    var today = Day(goalMl: goal)
    for (i, (h, m, ml, src)) in [(7, 40, cup, "app"), (9, 15, 500, "widget"), (11, 5, cup, "notification_action"), (13, 30, 500, "app"), (15, 10, cup, "siri")].enumerated() {
      let ts = cal.date(byAdding: .minute, value: h * 60 + m, to: startOfToday)!
      today.entries.append(Entry(id: "seed-\(Hydration.dayKey(now))-\(i)", ts: ts.timeIntervalSince1970 * 1000, ml: ml, source: src))
    }
    days[Hydration.dayKey(now)] = today

    state.days = days
    state.progress = Progress()
    state.progress.goalReachedCount = 12
    state.progress.unlockedAchievements = [3, 7]
    state.progress.lastKnownStreak = 12
    state.progress.totalLogs = 65
    state.progress.challengeStartDate = Hydration.dayKey(cal.date(byAdding: .day, value: -12, to: startOfToday)!)
    state.progress.lastReviewPromptVersion = HydrationBridge.appVersion // never prompt during screenshots
    state.pendingEvents = []
    // If Health write access was granted on this simulator, fill the Health app with the demo data.
    state.settings.healthKitEnabled = HealthSync.shared.canWrite
    state.pendingHealthSync = state.settings.healthKitEnabled ? days.values.flatMap { $0.entries.map(\.id) } : []
    state.pendingHealthDeletes = []
    HydrationStore.shared.save(state)
  }
}
