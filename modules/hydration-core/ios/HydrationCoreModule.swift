import ExpoModulesCore
import UserNotifications
import WidgetKit

public class HydrationCoreModule: Module {
  private var observer: NSObjectProtocol?
  private var tipObserver: NSObjectProtocol?

  public func definition() -> ModuleDefinition {
    Name("HydrationCore")

    Events("onStateChanged", "onTipCompleted")

    OnStartObserving {
      self.observer = NotificationCenter.default.addObserver(
        forName: .hydrationStateChanged, object: nil, queue: .main
      ) { [weak self] _ in
        self?.sendEvent("onStateChanged", [:])
      }
      self.tipObserver = NotificationCenter.default.addObserver(
        forName: .tipCompleted, object: nil, queue: .main
      ) { [weak self] note in
        self?.sendEvent("onTipCompleted", ["productId": note.userInfo?["productId"] as? String ?? ""])
      }
    }

    OnStopObserving {
      if let observer = self.observer { NotificationCenter.default.removeObserver(observer) }
      self.observer = nil
      if let tipObserver = self.tipObserver { NotificationCenter.default.removeObserver(tipObserver) }
      self.tipObserver = nil
    }

    /// Snapshot JSON, or null when the store was never initialized (first launch / 1.0 user).
    Function("getSnapshot") { () -> String? in
      guard let state = HydrationBridge.store.load() else { return nil }
      return HydrationBridge.json(HydrationBridge.snapshot(state))
    }

    /// Creates the store once. `payload`: { goalMl?, cupMl?, reminderIntervalMin?, unit?, legacyTodayMl?: number[] }.
    /// Never overwrites existing data.
    Function("initialize") { (payload: [String: Any]) -> String in
      let store = HydrationBridge.store
      if let state = store.load() {
        return HydrationBridge.json(HydrationBridge.snapshot(state))
      }
      if let raw = store.defaults.data(forKey: HydrationStore.key) {
        // Undecodable data: keep a copy instead of silently losing it.
        store.defaults.set(raw, forKey: "\(HydrationStore.key).backup.\(Int(Date().timeIntervalSince1970))")
      }
      var state = AppState()
      // JS numbers arrive as Double: always read them through `HydrationBridge.int`.
      if let goal = HydrationBridge.int(payload["goalMl"]), goal > 0 { state.settings.goalMl = goal }
      if let cup = HydrationBridge.int(payload["cupMl"]), cup > 0 { state.settings.cupMl = cup }
      if let interval = HydrationBridge.int(payload["reminderIntervalMin"]), interval > 0 { state.settings.reminderIntervalMin = interval }
      if let unit = payload["unit"] as? String { state.settings.unit = unit }
      if let rawLegacy = payload["legacyTodayMl"] as? [Any] {
        let legacy = rawLegacy.compactMap { HydrationBridge.int($0) }
        state.onboarding.mode = "schedule-only"
        let now = Date()
        var day = Day(goalMl: state.settings.goalMl)
        for (i, ml) in legacy.enumerated() where ml > 0 {
          let ts = now.addingTimeInterval(TimeInterval(-60 * (legacy.count - i)))
          day.entries.append(Entry(ts: (ts.timeIntervalSince1970 * 1000).rounded(), ml: ml, source: "legacy"))
        }
        if day.reached { day.goalReachedAt = (now.timeIntervalSince1970 * 1000).rounded() }
        state.days[Hydration.dayKey(now)] = day
      }
      store.save(state)
      return HydrationBridge.json(HydrationBridge.snapshot(state))
    }

    Function("logWater") { (ml: Int, source: String) -> String? in
      guard let result = HydrationBridge.log(ml: ml, source: source) else { return nil }
      return HydrationBridge.json(result)
    }

    Function("deleteEntry") { (id: String) -> String? in
      guard let state = HydrationBridge.store.mutate({ state -> AppState in
        Hydration.deleteEntry(&state, id: id)
        return state
      }) else { return nil }
      HydrationBridge.didChange(state)
      HydrationBridge.flushHealth()
      return HydrationBridge.json(HydrationBridge.snapshot(state))
    }

    /// Partial update of settings. Goal changes apply to today as well.
    Function("updateSettings") { (patch: [String: Any]) -> String? in
      guard let state = HydrationBridge.store.mutate({ state -> AppState in
        let merged = HydrationBridge.merge(state.settings, patch: patch)
        if merged.goalMl != state.settings.goalMl {
          Hydration.setGoal(&state, goalMl: merged.goalMl)
        }
        state.settings = merged
        return state
      }) else { return nil }
      HydrationBridge.didChange(state)
      return HydrationBridge.json(HydrationBridge.snapshot(state))
    }

    Function("updateOnboarding") { (patch: [String: Any]) -> String? in
      guard let state = HydrationBridge.store.mutate({ state -> AppState in
        state.onboarding = HydrationBridge.merge(state.onboarding, patch: patch)
        return state
      }) else { return nil }
      return HydrationBridge.json(HydrationBridge.snapshot(state))
    }

    Function("updateProgress") { (patch: [String: Any]) -> String? in
      guard let state = HydrationBridge.store.mutate({ state -> AppState in
        state.progress = HydrationBridge.merge(state.progress, patch: patch)
        return state
      }) else { return nil }
      return HydrationBridge.json(HydrationBridge.snapshot(state))
    }

    /// Localized strings for notifications and widget (from locales/*.json).
    Function("setNativeTexts") { (patch: [String: Any]) in
      guard let state = HydrationBridge.store.mutate({ state -> AppState in
        state.texts = HydrationBridge.merge(state.texts, patch: patch)
        return state
      }) else { return }
      ReminderScheduler.registerCategories(actionTitle: state.texts.actionDrink)
      HydrationBridge.didChange(state)
    }

    /// Call when the app becomes active: streak check, pruning, fresh reminder plan.
    Function("refresh") { () -> String? in
      guard let state = HydrationBridge.store.mutate({ state -> AppState in
        Hydration.refresh(&state)
        return state
      }) else { return nil }
      HydrationBridge.didChange(state)
      HydrationBridge.flushHealth() // entries logged from the widget while the app was closed
      return HydrationBridge.json(HydrationBridge.snapshot(state))
    }

    /// Returns and clears analytics events queued natively (widget, notification action, core rules).
    Function("drainEvents") { () -> String in
      let events = HydrationBridge.store.mutate { state -> [PendingEvent] in
        let e = state.pendingEvents
        state.pendingEvents = []
        return e
      } ?? []
      return HydrationBridge.json(events)
    }

    AsyncFunction("getNotificationStatus") { (promise: Promise) in
      UNUserNotificationCenter.current().getNotificationSettings { s in
        let status: String
        switch s.authorizationStatus {
        case .notDetermined: status = "undetermined"
        case .denied: status = "denied"
        case .authorized: status = "granted"
        case .provisional: status = "provisional"
        case .ephemeral: status = "ephemeral"
        @unknown default: status = "undetermined"
        }
        promise.resolve(status)
      }
    }

    AsyncFunction("requestNotificationPermission") { (promise: Promise) in
      UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
        if granted, let state = HydrationBridge.store.load() {
          ReminderScheduler.registerCategories(actionTitle: state.texts.actionDrink)
          ReminderScheduler.reschedule(state)
        }
        promise.resolve(granted)
      }
    }

    AsyncFunction("getPendingReminders") { (promise: Promise) in
      UNUserNotificationCenter.current().getPendingNotificationRequests { requests in
        let dates: [Double] = requests.compactMap { r in
          guard let t = r.trigger as? UNCalendarNotificationTrigger, let d = t.nextTriggerDate() else { return nil }
          return (d.timeIntervalSince1970 * 1000).rounded()
        }.sorted()
        promise.resolve(dates)
      }
    }

    AsyncFunction("getWidgetCount") { (promise: Promise) in
      WidgetCenter.shared.getCurrentConfigurations { result in
        switch result {
        case .success(let infos): promise.resolve(infos.count)
        case .failure: promise.resolve(0)
        }
      }
    }

    /// { available, enabled, authorized } for Apple Health.
    Function("getHealthStatus") { () -> [String: Bool] in
      [
        "available": HealthSync.isAvailable,
        "enabled": HydrationBridge.store.load()?.settings.healthKitEnabled ?? false,
        "authorized": HealthSync.shared.canWrite,
      ]
    }

    /// Asks write permission for dietaryWater. On success enables sync and queues today's entries.
    AsyncFunction("connectHealth") { () async -> Bool in
      let granted = await HealthSync.shared.requestAuthorization()
      if granted {
        HydrationBridge.store.mutate { state in
          state.settings.healthKitEnabled = true
          let today = Hydration.today(state)
          for e in today.entries where e.hk == nil && !state.pendingHealthSync.contains(e.id) {
            state.pendingHealthSync.append(e.id)
          }
        }
        await HealthSync.shared.flush()
      }
      return granted
    }

    Function("reloadWidgets") {
      WidgetCenter.shared.reloadAllTimelines()
    }

    // Voluntary tips (TipJar.swift). iOS only: Android offers Pix in JS.
    Function("canMakePayments") { () -> Bool in
      TipJar.shared.canMakePayments
    }

    AsyncFunction("getTipProducts") { (ids: [String]) async -> [String: Any] in
      await TipJar.shared.products(ids: ids)
    }

    AsyncFunction("purchaseTip") { (id: String) async -> [String: String] in
      await TipJar.shared.purchase(id: id)
    }
  }
}
