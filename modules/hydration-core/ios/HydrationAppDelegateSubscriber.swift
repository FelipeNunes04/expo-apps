import ExpoModulesCore
import UserNotifications

/// Installs the notification delegate at launch so the "Bebi um copo" action
/// works even when iOS launches the app in the background just to handle it.
public class HydrationAppDelegateSubscriber: ExpoAppDelegateSubscriber {
  public func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    ScreenshotSeed.applyIfRequested()
    TipJar.shared.start()
    let center = UNUserNotificationCenter.current()
    center.delegate = HydrationNotificationDelegate.shared
    if let state = HydrationStore.shared.load() {
      ReminderScheduler.registerCategories(actionTitle: state.texts.actionDrink)
    }
    return true
  }
}

final class HydrationNotificationDelegate: NSObject, UNUserNotificationCenterDelegate {
  static let shared = HydrationNotificationDelegate()

  /// Foreground: the user is already in the app, so reminders stay silent; anything else is shown.
  func userNotificationCenter(
    _ center: UNUserNotificationCenter,
    willPresent notification: UNNotification,
    withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
  ) {
    if notification.request.content.categoryIdentifier == ReminderScheduler.categoryId {
      completionHandler([])
    } else {
      completionHandler([.banner, .list, .sound])
    }
  }

  func userNotificationCenter(
    _ center: UNUserNotificationCenter,
    didReceive response: UNNotificationResponse,
    withCompletionHandler completionHandler: @escaping () -> Void
  ) {
    guard response.notification.request.content.categoryIdentifier == ReminderScheduler.categoryId else {
      completionHandler()
      return
    }
    let store = HydrationStore.shared
    switch response.actionIdentifier {
    case ReminderScheduler.drinkActionId:
      store.mutate { Hydration.enqueue(&$0, "reminder_action_used") }
      let cup = store.load()?.settings.cupMl ?? 250
      _ = HydrationBridge.log(ml: cup, source: "notification_action", completion: completionHandler)
    case UNNotificationDefaultActionIdentifier:
      store.mutate { Hydration.enqueue(&$0, "reminder_opened") }
      completionHandler()
    default:
      completionHandler()
    }
  }
}
