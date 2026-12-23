import SwiftUI
import WidgetKit

struct WaterEntry: TimelineEntry {
  let date: Date
  let totalMl: Int
  let goalMl: Int
  let streak: Int
  let unit: String
  let cupMl: Int
  let texts: NativeTexts

  var progress: Double { goalMl > 0 ? min(Double(totalMl) / Double(goalMl), 1) : 0 }
  var percent: Int { goalMl > 0 ? Int((Double(totalMl) / Double(goalMl) * 100).rounded()) : 0 }
  var reached: Bool { goalMl > 0 && totalMl >= goalMl }

  static func current(now: Date = Date()) -> WaterEntry {
    guard let state = HydrationStore.shared.load() else {
      return WaterEntry(date: now, totalMl: 0, goalMl: 2000, streak: 0, unit: "ml", cupMl: 250, texts: NativeTexts())
    }
    let today = Hydration.today(state, now: now)
    return WaterEntry(date: now, totalMl: today.totalMl, goalMl: today.goalMl,
                      streak: Hydration.streak(state, now: now), unit: state.settings.unit,
                      cupMl: state.settings.cupMl, texts: state.texts)
  }

  static let preview = WaterEntry(date: Date(), totalMl: 1250, goalMl: 2000, streak: 6, unit: "ml",
                                  cupMl: 250, texts: NativeTexts())
}

struct WaterProvider: TimelineProvider {
  func placeholder(in context: Context) -> WaterEntry { .preview }

  func getSnapshot(in context: Context, completion: @escaping (WaterEntry) -> Void) {
    completion(context.isPreview ? .preview : .current())
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<WaterEntry>) -> Void) {
    let now = Date()
    // Refresh right after midnight so the day (and the ring) resets.
    let midnight = Calendar.current.startOfDay(for: now).addingTimeInterval(24 * 3600 + 60)
    completion(Timeline(entries: [.current(now: now)], policy: .after(midnight)))
  }
}

struct ProgressRing: View {
  let progress: Double
  let lineWidth: CGFloat

  var body: some View {
    ZStack {
      Circle().stroke(Color("waterTrack"), lineWidth: lineWidth)
      Circle()
        .trim(from: 0, to: progress)
        .stroke(Color("waterPrimary"), style: StrokeStyle(lineWidth: lineWidth, lineCap: .round))
        .rotationEffect(.degrees(-90))
    }
  }
}

struct AddCupButton: View {
  let entry: WaterEntry
  var compact = false

  var body: some View {
    Button(intent: LogCupIntent()) {
      Label(compact ? "+\(HydrationFormat.amount(entry.cupMl, unit: entry.unit))" : entry.texts.widgetAddCup,
            systemImage: "drop.fill")
        .font(.system(size: compact ? 13 : 14, weight: .semibold, design: .rounded))
        .lineLimit(1)
        .minimumScaleFactor(0.7)
        .frame(maxWidth: .infinity)
        .padding(.vertical, 7)
    }
    .buttonStyle(.plain)
    .foregroundStyle(Color("waterOnAction"))
    .background(Capsule().fill(Color("waterAction")))
  }
}

struct StreakBadge: View {
  let entry: WaterEntry

  var body: some View {
    HStack(spacing: 2) {
      Image(systemName: "flame.fill").foregroundStyle(Color("streak"))
      Text("\(entry.streak)").foregroundStyle(Color("waterText"))
    }
    .font(.system(size: 13, weight: .bold, design: .rounded))
  }
}

struct SmallWaterView: View {
  let entry: WaterEntry

  var body: some View {
    VStack(spacing: 8) {
      HStack(alignment: .top) {
        ZStack {
          ProgressRing(progress: entry.progress, lineWidth: 7)
          Text(entry.reached ? "✓" : "\(entry.percent)%")
            .font(.system(size: 15, weight: .bold, design: .rounded))
            .foregroundStyle(Color("waterText"))
        }
        .frame(width: 58, height: 58)
        Spacer(minLength: 0)
        StreakBadge(entry: entry)
      }
      VStack(alignment: .leading, spacing: 0) {
        Text(HydrationFormat.amount(entry.totalMl, unit: entry.unit))
          .font(.system(size: 20, weight: .bold, design: .rounded))
          .foregroundStyle(Color("waterPrimary"))
        Text(entry.reached ? entry.texts.widgetGoalReached
             : "\(entry.texts.widgetOf) \(HydrationFormat.amount(entry.goalMl, unit: entry.unit))")
          .font(.system(size: 12, weight: .medium, design: .rounded))
          .foregroundStyle(Color("waterSecondary"))
      }
      .lineLimit(1)
      .minimumScaleFactor(0.7)
      .frame(maxWidth: .infinity, alignment: .leading)
      AddCupButton(entry: entry, compact: true)
    }
  }
}

struct MediumWaterView: View {
  let entry: WaterEntry

  var body: some View {
    HStack(spacing: 16) {
      ZStack {
        ProgressRing(progress: entry.progress, lineWidth: 11)
        VStack(spacing: 0) {
          Text(entry.reached ? "✓" : "\(entry.percent)%")
            .font(.system(size: 24, weight: .bold, design: .rounded))
          Image(systemName: "drop.fill").font(.system(size: 12))
            .foregroundStyle(Color("waterPrimary"))
        }
        .foregroundStyle(Color("waterText"))
      }
      .frame(width: 110, height: 110)

      VStack(alignment: .leading, spacing: 6) {
        HStack {
          Text(HydrationFormat.amount(entry.totalMl, unit: entry.unit))
            .font(.system(size: 26, weight: .bold, design: .rounded))
            .foregroundStyle(Color("waterPrimary"))
          Spacer(minLength: 0)
          StreakBadge(entry: entry)
        }
        Text(entry.reached ? entry.texts.widgetGoalReached
             : "\(entry.texts.widgetOf) \(HydrationFormat.amount(entry.goalMl, unit: entry.unit))")
          .font(.system(size: 14, weight: .medium, design: .rounded))
          .foregroundStyle(Color("waterSecondary"))
        Spacer(minLength: 0)
        AddCupButton(entry: entry)
      }
      .lineLimit(1)
      .minimumScaleFactor(0.7)
    }
  }
}

struct WaterWidgetView: View {
  @Environment(\.widgetFamily) var family
  let entry: WaterEntry

  var body: some View {
    Group {
      switch family {
      case .systemMedium: MediumWaterView(entry: entry)
      default: SmallWaterView(entry: entry)
      }
    }
    .containerBackground(for: .widget) { Color("widgetBg") }
    .widgetURL(URL(string: "watertracker://home"))
  }
}

struct WaterWidget: Widget {
  let kind = "WaterWidget"

  var body: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: WaterProvider()) { entry in
      WaterWidgetView(entry: entry)
    }
    .configurationDisplayName(String(localized: "widget.name", defaultValue: "Water Tracker"))
    .description(String(localized: "widget.description", defaultValue: "Today's progress and one tap to log a glass."))
    .supportedFamilies([.systemSmall, .systemMedium])
  }
}

@main
struct WaterWidgetBundle: WidgetBundle {
  var body: some Widget {
    WaterWidget()
  }
}
