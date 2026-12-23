package br.com.felipennunes04.watertracker.core.widget

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.ColorFilter
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.GlanceTheme
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.LocalSize
import androidx.glance.action.ActionParameters
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.LinearProgressIndicator
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.action.ActionCallback
import androidx.glance.appwidget.action.actionRunCallback
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.background
import androidx.glance.color.ColorProvider as DayNight
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.size
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import br.com.felipennunes04.watertracker.core.Hydration
import br.com.felipennunes04.watertracker.core.HydrationActions
import br.com.felipennunes04.watertracker.core.HydrationFormat
import br.com.felipennunes04.watertracker.core.HydrationStore
import br.com.felipennunes04.watertracker.core.NativeTexts
import br.com.felipennunes04.watertracker.core.R

// Same palette as the iOS widget (targets/widget/expo-target.config.js), with dark variants.
// Text colors meet 4.5:1 on Background in both modes.
private val Primary = DayNight(day = Color(0xFF0891B2), night = Color(0xFF22D3EE))
private val Action = DayNight(day = Color(0xFF0E7490), night = Color(0xFF22D3EE))
private val OnAction = DayNight(day = Color(0xFFFFFFFF), night = Color(0xFF0B2A2E))
private val Track = DayNight(day = Color(0xFFCFFAFE), night = Color(0xFF164E63))
private val TextDark = DayNight(day = Color(0xFF134E4A), night = Color(0xFFECFEFF))
private val Secondary = DayNight(day = Color(0xFF0F766E), night = Color(0xFF99F6E4))
private val Background = DayNight(day = Color(0xFFF0FDFA), night = Color(0xFF0B2A2E))
private val StreakText = DayNight(day = Color(0xFFC2410C), night = Color(0xFFFB923C))

data class WidgetData(val total: Int, val goal: Int, val streak: Int, val unit: String, val cup: Int, val texts: NativeTexts) {
  val progress get() = if (goal > 0) (total.toFloat() / goal).coerceIn(0f, 1f) else 0f
  val percent get() = if (goal > 0) Math.round(total * 100f / goal) else 0
  val reached get() = goal in 1..total
}

private fun load(context: Context): WidgetData {
  val s = HydrationStore.get(context).load() ?: return WidgetData(0, 2000, 0, "ml", 250, NativeTexts())
  val d = Hydration.today(s)
  return WidgetData(d.totalMl, d.goalMl, Hydration.streak(s), s.settings.unit, s.settings.cupMl, s.texts)
}

/** Home screen widget (Jetpack Glance): today's progress, streak and a +1 glass button. */
class WaterWidget : GlanceAppWidget() {
  override val sizeMode = SizeMode.Responsive(setOf(SMALL, MEDIUM))

  override suspend fun provideGlance(context: Context, id: GlanceId) {
    val data = load(context)
    provideContent { GlanceTheme { Content(context, data) } }
  }

  companion object {
    val SMALL = DpSize(120.dp, 120.dp)
    val MEDIUM = DpSize(250.dp, 120.dp)
  }
}

@Composable
private fun Content(context: Context, d: WidgetData) {
  val wide = LocalSize.current.width >= WaterWidget.MEDIUM.width
  val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
  var root = GlanceModifier.fillMaxSize().background(Background).cornerRadius(22.dp).padding(12.dp)
  if (launch != null) root = root.clickable(actionStartActivity(launch))
  Box(modifier = root) {
    if (wide) Medium(d) else Small(d)
  }
}

@Composable
private fun Small(d: WidgetData) {
  Column(modifier = GlanceModifier.fillMaxSize()) {
    Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
      Text(if (d.reached) "✓" else "${d.percent}%", style = TextStyle(fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextDark))
      Spacer(GlanceModifier.defaultWeight())
      StreakBadge(d)
    }
    Spacer(GlanceModifier.height(4.dp))
    LinearProgressIndicator(progress = d.progress, modifier = GlanceModifier.fillMaxWidth().height(8.dp), color = Primary, backgroundColor = Track)
    Spacer(GlanceModifier.height(6.dp))
    Text(HydrationFormat.amount(d.total, d.unit), style = TextStyle(fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Action), maxLines = 1)
    Text(subtitle(d), style = TextStyle(fontSize = 12.sp, color = Secondary), maxLines = 1)
    Spacer(GlanceModifier.defaultWeight())
    AddButton(d, compact = true)
  }
}

@Composable
private fun Medium(d: WidgetData) {
  Row(modifier = GlanceModifier.fillMaxSize(), verticalAlignment = Alignment.CenterVertically) {
    // Glance has no determinate circular indicator: a filled circle shows the %, the bar the progress.
    Box(modifier = GlanceModifier.size(88.dp).background(if (d.reached) Action else Track).cornerRadius(44.dp), contentAlignment = Alignment.Center) {
      Text(
        if (d.reached) "✓" else "${d.percent}%",
        style = TextStyle(fontSize = 24.sp, fontWeight = FontWeight.Bold, color = if (d.reached) OnAction else TextDark),
      )
    }
    Spacer(GlanceModifier.width(14.dp))
    Column(modifier = GlanceModifier.defaultWeight().fillMaxSize()) {
      Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Text(HydrationFormat.amount(d.total, d.unit), style = TextStyle(fontSize = 22.sp, fontWeight = FontWeight.Bold, color = Action), maxLines = 1)
        Spacer(GlanceModifier.defaultWeight())
        StreakBadge(d)
      }
      Text(subtitle(d), style = TextStyle(fontSize = 13.sp, color = Secondary), maxLines = 1)
      Spacer(GlanceModifier.height(6.dp))
      LinearProgressIndicator(progress = d.progress, modifier = GlanceModifier.fillMaxWidth().height(8.dp), color = Primary, backgroundColor = Track)
      Spacer(GlanceModifier.defaultWeight())
      AddButton(d, compact = false)
    }
  }
}

private fun subtitle(d: WidgetData) =
  if (d.reached) d.texts.widgetGoalReached else "${d.texts.widgetOf} ${HydrationFormat.amount(d.goal, d.unit)}"

@Composable
private fun StreakBadge(d: WidgetData) {
  Text("🔥 ${d.streak}", style = TextStyle(fontSize = 13.sp, fontWeight = FontWeight.Bold, color = StreakText))
}

@Composable
private fun AddButton(d: WidgetData, compact: Boolean) {
  Row(
    modifier = GlanceModifier.fillMaxWidth().height(36.dp).background(Action).cornerRadius(18.dp)
      .clickable(actionRunCallback<LogCupAction>()),
    verticalAlignment = Alignment.CenterVertically,
    horizontalAlignment = Alignment.CenterHorizontally,
  ) {
    Image(ImageProvider(R.drawable.wt_ic_drop), contentDescription = null, modifier = GlanceModifier.size(14.dp),
      colorFilter = ColorFilter.tint(OnAction))
    Spacer(GlanceModifier.width(6.dp))
    Text(
      if (compact) "+${HydrationFormat.amount(d.cup, d.unit)}" else d.texts.widgetAddCup,
      style = TextStyle(fontSize = 14.sp, fontWeight = FontWeight.Bold, color = OnAction), maxLines = 1,
    )
  }
}

/** "+1 copo": logs the default cup without opening the app. */
class LogCupAction : ActionCallback {
  override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
    HydrationActions.log(context, null, "widget")
    WaterWidget().update(context, glanceId)
  }
}

class WaterWidgetReceiver : GlanceAppWidgetReceiver() {
  override val glanceAppWidget: GlanceAppWidget = WaterWidget()
}
