package br.com.felipennunes04.watertracker.core

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.temporal.ChronoUnit
import kotlin.math.abs

data class PlannedReminder(val atMs: Long, val title: String, val body: String)

/** Same rules as ReminderPlanner.swift: wake..sleep window, interval from last log, stop after goal. */
object ReminderPlanner {
  private const val FIRST_OFFSET_MS = 30 * 60_000L
  private const val MIN_LEAD_MS = 60_000L

  private fun minutes(hhmm: String): Int? {
    val p = hhmm.split(":").mapNotNull { it.toIntOrNull() }
    return if (p.size == 2 && p[0] in 0..23 && p[1] in 0..59) p[0] * 60 + p[1] else null
  }

  /** True when reminders are on, today's goal is open and `now` is inside wake..sleep. */
  fun shouldRemindNow(state: AppState, nowMs: Long, zone: ZoneId = ZoneId.systemDefault()): Boolean {
    val s = state.settings
    if (!s.notificationsEnabled) return false
    val wake = minutes(s.wakeTime) ?: return false
    val sleepRaw = minutes(s.sleepTime) ?: return false
    val t = Instant.ofEpochMilli(nowMs).atZone(zone)
    val m = t.hour * 60 + t.minute
    val inWindow = if (sleepRaw > wake) m in wake..sleepRaw else (m >= wake || m <= sleepRaw)
    if (!inWindow) return false
    // After midnight with a late bedtime, the window belongs to the previous day.
    val key = if (sleepRaw <= wake && m <= sleepRaw) t.toLocalDate().minusDays(1).toString() else t.toLocalDate().toString()
    return state.days[key]?.reached != true
  }

  fun textFor(state: AppState, nowMs: Long): Pair<String, String> {
    val titles = state.texts.reminderTitles.ifEmpty { NativeTexts().reminderTitles }
    val bodies = state.texts.reminderBodies.ifEmpty { NativeTexts().reminderBodies }
    val i = (nowMs / (60 * 60_000L)).toInt()
    return titles[abs(i) % titles.size] to bodies[abs(i * 3 + 1) % bodies.size]
  }

  fun plan(state: AppState, nowMs: Long = System.currentTimeMillis(), maxCount: Int = 1, daysAhead: Int = 7, zone: ZoneId = ZoneId.systemDefault()): List<PlannedReminder> {
    val s = state.settings
    if (!s.notificationsEnabled) return emptyList()
    val wakeMin = minutes(s.wakeTime) ?: return emptyList()
    val sleepRaw = minutes(s.sleepTime) ?: return emptyList()
    val sleepMin = if (sleepRaw <= wakeMin) sleepRaw + 24 * 60 else sleepRaw
    val interval = maxOf(s.reminderIntervalMin, 1) * 60_000L
    val titles = state.texts.reminderTitles.ifEmpty { NativeTexts().reminderTitles }
    val bodies = state.texts.reminderBodies.ifEmpty { NativeTexts().reminderBodies }
    val out = mutableListOf<PlannedReminder>()
    val today = Instant.ofEpochMilli(nowMs).atZone(zone).toLocalDate()

    for (offset in 0..daysAhead) {
      val date: LocalDate = today.plusDays(offset.toLong())
      val dayStart = date.atStartOfDay(zone).toInstant().toEpochMilli()
      val wake = dayStart + wakeMin * 60_000L
      val sleep = dayStart + sleepMin * 60_000L
      val day = state.days[date.toString()]
      if (offset == 0 && day?.reached == true) continue
      var t = wake + FIRST_OFFSET_MS
      if (offset == 0) {
        day?.entries?.maxOfOrNull { it.ts }?.let { t = maxOf(it.toLong() + interval, wake) }
        while (t < nowMs + MIN_LEAD_MS) t += interval
      }
      var slot = 0
      val ordinal = ChronoUnit.DAYS.between(LocalDate.of(1, 1, 1), date).toInt()
      while (t <= sleep) {
        val i = ordinal * 7 + slot
        out.add(PlannedReminder(t, titles[abs(i) % titles.size], bodies[abs(i * 3 + 1) % bodies.size]))
        if (out.size >= maxCount) return out
        slot++; t += interval
      }
    }
    return out
  }
}

object Notifications {
  const val CHANNEL_REMINDERS = "reminders"
  const val CHANNEL_TIPS = "tips"
  const val REMINDER_ID = 4201
  const val ACTION_DRINK = "br.com.felipennunes04.watertracker.DRINK_ONE"

  fun ensureChannels(context: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val nm = context.getSystemService(NotificationManager::class.java)
    nm.createNotificationChannel(NotificationChannel(CHANNEL_REMINDERS, context.getString(R.string.wt_channel_reminders), NotificationManager.IMPORTANCE_DEFAULT))
    nm.createNotificationChannel(NotificationChannel(CHANNEL_TIPS, context.getString(R.string.wt_channel_tips), NotificationManager.IMPORTANCE_DEFAULT))
  }

  fun canPost(context: Context): Boolean =
    NotificationManagerCompat.from(context).areNotificationsEnabled() &&
      (Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED)

  private fun launchIntent(context: Context): PendingIntent? {
    val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)?.apply {
      putExtra("wt_from_reminder", true)
      flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP
    } ?: return null
    return PendingIntent.getActivity(context, 1, launch, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  fun showReminder(context: Context, title: String, body: String, actionTitle: String) {
    if (!canPost(context)) return
    ensureChannels(context)
    val drink = PendingIntent.getBroadcast(
      context, 2, Intent(context, DrinkActionReceiver::class.java).setAction(ACTION_DRINK),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
    val n = NotificationCompat.Builder(context, CHANNEL_REMINDERS)
      .setSmallIcon(R.drawable.wt_ic_drop)
      .setColor(0xFF0891B2.toInt())
      .setContentTitle(title)
      .setContentText(body)
      .setStyle(NotificationCompat.BigTextStyle().bigText(body))
      .setAutoCancel(true)
      .setContentIntent(launchIntent(context))
      .addAction(0, actionTitle, drink)
      .build()
    try { NotificationManagerCompat.from(context).notify(REMINDER_ID, n) } catch (_: SecurityException) {}
  }

  fun clearReminder(context: Context) = NotificationManagerCompat.from(context).cancel(REMINDER_ID)
}

/**
 * Next reminder without SCHEDULE_EXACT_ALARM / USE_EXACT_ALARM. Two inexact alarms for the same time:
 * - setWindow (10 min window): on time while the device is awake/in use;
 * - setAndAllowWhileIdle: still fires in Doze (Android may defer it up to ~1 h).
 * Whichever fires first shows the reminder and reschedules, which cancels the other.
 */
object ReminderScheduler {
  private const val REQ_WINDOW = 4200
  private const val REQ_IDLE = 4201
  private const val WINDOW_MS = 10 * 60_000L

  private fun pending(context: Context, req: Int, flags: Int) = PendingIntent.getBroadcast(
    context, req, Intent(context, ReminderReceiver::class.java), flags or PendingIntent.FLAG_IMMUTABLE,
  )

  fun reschedule(context: Context, state: AppState? = HydrationStore.get(context).load()) {
    val am = context.getSystemService(AlarmManager::class.java)
    for (req in listOf(REQ_WINDOW, REQ_IDLE)) {
      pending(context, req, PendingIntent.FLAG_NO_CREATE)?.let { am.cancel(it); it.cancel() }
    }
    if (state == null || !Notifications.canPost(context)) return
    val next = ReminderPlanner.plan(state).firstOrNull() ?: return
    am.setWindow(AlarmManager.RTC_WAKEUP, next.atMs, WINDOW_MS, pending(context, REQ_WINDOW, PendingIntent.FLAG_UPDATE_CURRENT))
    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.atMs, pending(context, REQ_IDLE, PendingIntent.FLAG_UPDATE_CURRENT))
  }

  fun nextTime(context: Context): Long? =
    HydrationStore.get(context).load()?.let { s -> if (Notifications.canPost(context)) ReminderPlanner.plan(s).firstOrNull()?.atMs else null }
}

class ReminderReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val state = HydrationStore.get(context).load() ?: return
    // Inexact alarms can arrive late (Doze), so do not compare with the planned minute: remind if the
    // goal is still open and we are inside the awake window, then plan the next one.
    val now = System.currentTimeMillis()
    if (ReminderPlanner.shouldRemindNow(state, now)) {
      val (title, body) = ReminderPlanner.textFor(state, now)
      Notifications.showReminder(context, title, body, state.texts.actionDrink)
    }
    ReminderScheduler.reschedule(context, state)
  }
}

class DrinkActionReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val pending = goAsync()
    HydrationActions.logAsync(context, null, "notification_action", extraEvent = "reminder_action_used") {
      Notifications.clearReminder(context)
      pending.finish()
    }
  }
}

class BootReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    ReminderScheduler.reschedule(context)
  }
}
