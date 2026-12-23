// Siri / Shortcuts. Lives in _shared so @bacons/apple-targets links it into the MAIN APP
// target (App Shortcuts must be declared there). It is also linked into the widget target,
// where the HydrationCore pod does not exist, so everything is compiled for the app only.
#if canImport(HydrationCore)
import AppIntents
internal import HydrationCore

struct LogWaterIntent: AppIntent {
  static var title: LocalizedStringResource = "Log a glass of water"
  static var description = IntentDescription("Adds your default glass (or the amount you say) to today's water.")
  static var openAppWhenRun = false

  // In the app's unit: someone using oz who says "8" means 8 oz, not 8 ml.
  @Parameter(title: "Amount", inclusiveRange: (1, 3000))
  var amount: Int?

  func perform() async throws -> some IntentResult & ProvidesDialog {
    switch await HydrationActions.log(amountInUserUnit: amount, source: "siri") {
    case .notReady:
      return .result(dialog: IntentDialog(stringLiteral: NativeTexts().siriNotReady))
    case .outOfRange(let message):
      return .result(dialog: IntentDialog(stringLiteral: message))
    case .logged(let summary):
      return .result(dialog: IntentDialog(stringLiteral: summary.render(summary.texts.siriLogged)))
    }
  }
}

struct TodayWaterIntent: AppIntent {
  static var title: LocalizedStringResource = "How much water did I drink today"
  static var description = IntentDescription("Tells how much water you drank today and how far you are from your goal.")
  static var openAppWhenRun = false

  func perform() async throws -> some IntentResult & ProvidesDialog {
    guard let summary = HydrationActions.today() else {
      return .result(dialog: IntentDialog(stringLiteral: NativeTexts().siriNotReady))
    }
    return .result(dialog: IntentDialog(stringLiteral: summary.render(summary.texts.siriToday)))
  }
}

struct WaterShortcuts: AppShortcutsProvider {
  static var appShortcuts: [AppShortcut] {
    AppShortcut(
      intent: LogWaterIntent(),
      phrases: [
        "Log a glass of water in \(.applicationName)",
        "Log water in \(.applicationName)",
        "I drank water in \(.applicationName)",
      ],
      shortTitle: "Log a glass of water",
      systemImageName: "drop.fill"
    )
    AppShortcut(
      intent: TodayWaterIntent(),
      phrases: [
        "How much water did I drink in \(.applicationName)",
        "My water today in \(.applicationName)",
      ],
      shortTitle: "Water today",
      systemImageName: "chart.bar.fill"
    )
  }
}
#endif
