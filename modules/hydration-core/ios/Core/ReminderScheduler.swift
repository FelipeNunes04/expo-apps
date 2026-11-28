import Foundation
import UserNotifications

/// Replaces the pending reminder requests with a fresh plan. Safe to call from
/// the app, a notification action or the widget extension.
public enum ReminderScheduler {
  public static let categoryId = "DRINK_REMINDER"
  public static let drinkActionId = "DRINK_ONE"
  static let idPrefix = "wt.reminder."

  public static func registerCategories(actionTitle: String) {
    let drink = UNNotificationAction(identifier: drinkActionId, title: actionTitle, options: [])
    let category = UNNotificationCategory(identifier: categoryId, actions: [drink], intentIdentifiers: [], options: [])
    UNUserNotificationCenter.current().setNotificationCategories([category])
  }

  public static func reschedule(_ state: AppState, now: Date = Date(), completion: (() -> Void)? = nil) {
    let center = UNUserNotificationCenter.current()
    center.getPendingNotificationRequests { requests in
      let ours = requests.map(\.identifier).filter { $0.hasPrefix(idPrefix) }
      center.removePendingNotificationRequests(withIdentifiers: ours)

      center.getNotificationSettings { settings in
        let allowed: Bool
        switch settings.authorizationStatus {
        case .authorized, .provisional, .ephemeral: allowed = true
        default: allowed = false
        }
        guard allowed else { completion?(); return }

        let plan = ReminderPlanner.plan(state, now: now)
        let group = DispatchGroup()
        for (i, reminder) in plan.enumerated() {
          let content = UNMutableNotificationContent()
          content.title = reminder.title
          content.body = reminder.body
          content.sound = .default
          content.categoryIdentifier = categoryId
          content.threadIdentifier = "reminders"
          content.userInfo = ["type": "reminder"]
          let comps = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute, .second], from: reminder.date)
          let trigger = UNCalendarNotificationTrigger(dateMatching: comps, repeats: false)
          group.enter()
          center.add(UNNotificationRequest(identifier: "\(idPrefix)\(i)", content: content, trigger: trigger)) { _ in
            group.leave()
          }
        }
        group.notify(queue: .global()) { completion?() }
      }
    }
  }

  /// Clears reminders already shown in Notification Center (after a log, they are stale).
  public static func clearDelivered() {
    let center = UNUserNotificationCenter.current()
    center.getDeliveredNotifications { delivered in
      let ids = delivered.filter { $0.request.content.categoryIdentifier == categoryId }.map(\.request.identifier)
      center.removeDeliveredNotifications(withIdentifiers: ids)
    }
  }
}
