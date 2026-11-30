package br.com.felipennunes04.watertracker.core

import android.content.Context
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import kotlin.math.roundToInt

/** Persists AppState as JSON in SharedPreferences. App, widget, tile and receivers share the process. */
class HydrationStore private constructor(context: Context) {
  private val prefs = context.applicationContext.getSharedPreferences("wt_store", Context.MODE_PRIVATE)

  val isInitialized get() = prefs.contains(KEY)

  @Synchronized fun load(): AppState? = prefs.getString(KEY, null)?.let {
    try { AppState.from(JSONObject(it)) } catch (e: Exception) { null }
  }

  @Synchronized fun save(state: AppState) { prefs.edit().putString(KEY, state.toJson().toString()).commit() }

  @Synchronized fun backupRaw() {
    prefs.getString(KEY, null)?.let { prefs.edit().putString("$KEY.backup.${System.currentTimeMillis() / 1000}", it).commit() }
  }

  /** Reads, applies `body` and saves. Null when the store was never initialized by the app. */
  @Synchronized fun <T> mutate(body: (AppState) -> T): T? {
    val state = load() ?: return null
    val result = body(state)
    save(state)
    return result
  }

  companion object {
    private const val KEY = "wt.state.v2"
    @Volatile private var instance: HydrationStore? = null
    fun get(context: Context) = instance ?: synchronized(this) { instance ?: HydrationStore(context).also { instance = it } }
  }
}

data class LogResult(val entry: Entry, val reachedGoalNow: Boolean, val streak: Int, val unlockedAchievement: Int?, val goalReachedCount: Int)

/** Pure rules, same as Hydration.swift (covered by the Swift tests). */
object Hydration {
  val achievementMilestones = listOf(3, 7, 14, 30)
  private const val HISTORY_DAYS = 400L
  private const val MAX_PENDING_EVENTS = 300
  private val fmt: DateTimeFormatter = DateTimeFormatter.ISO_LOCAL_DATE

  fun dayKey(nowMs: Long = System.currentTimeMillis(), zone: ZoneId = ZoneId.systemDefault()): String =
    Instant.ofEpochMilli(nowMs).atZone(zone).toLocalDate().format(fmt)

  private fun addDays(key: String, n: Long) = LocalDate.parse(key, fmt).plusDays(n).format(fmt)

  fun today(state: AppState, nowMs: Long = System.currentTimeMillis()): Day =
    state.days[dayKey(nowMs)] ?: Day(state.settings.goalMl)

  fun streak(state: AppState, nowMs: Long = System.currentTimeMillis()): Int {
    var key = dayKey(nowMs)
    if (state.days[key]?.reached != true) key = addDays(key, -1)
    var count = 0
    while (state.days[key]?.reached == true) { count++; key = addDays(key, -1) }
    return count
  }

  fun enqueue(state: AppState, name: String, params: JSONObject = JSONObject(), nowMs: Long = System.currentTimeMillis()) {
    state.pendingEvents.add(PendingEvent(name, params, nowMs.toDouble()))
    while (state.pendingEvents.size > MAX_PENDING_EVENTS) state.pendingEvents.removeAt(0)
  }

  fun log(state: AppState, ml: Int, source: String, nowMs: Long = System.currentTimeMillis()): LogResult {
    val key = dayKey(nowMs)
    val day = state.days[key] ?: Day(state.settings.goalMl)
    val before = day.totalMl
    val entry = Entry(ts = nowMs.toDouble(), ml = ml, source = source)
    day.entries.add(entry)
    val after = day.totalMl
    var reachedNow = false
    if (day.goalReachedAt == null && day.goalMl > 0 && before < day.goalMl && after >= day.goalMl) {
      day.goalReachedAt = nowMs.toDouble(); reachedNow = true
    }
    state.days[key] = day
    state.progress.totalLogs += 1

    val current = streak(state, nowMs)
    val pct = if (day.goalMl > 0) (after.toDouble() / day.goalMl * 100).roundToInt() else 0
    enqueue(state, "water_logged", JSONObject().put("amount_ml", ml).put("source", source).put("progress_pct", minOf(pct, 999)), nowMs)
    var unlocked: Int? = null
    if (reachedNow) {
      state.progress.goalReachedCount += 1
      enqueue(state, "goal_reached", JSONObject().put("streak_days", current), nowMs)
      for (m in achievementMilestones) {
        if (current >= m && !state.progress.unlockedAchievements.contains(m)) {
          state.progress.unlockedAchievements.add(m); unlocked = m
          enqueue(state, "achievement_unlocked", JSONObject().put("days", m), nowMs)
        }
      }
    }
    if (current > 0) state.progress.lastKnownStreak = current
    return LogResult(entry, reachedNow, current, unlocked, state.progress.goalReachedCount)
  }

  fun deleteEntry(state: AppState, id: String): Entry? {
    for ((_, day) in state.days) {
      val idx = day.entries.indexOfFirst { it.id == id }
      if (idx >= 0) {
        val removed = day.entries.removeAt(idx)
        state.pendingHealthSync.remove(id)
        removed.hk?.let { state.pendingHealthDeletes.add(it) }
        return removed
      }
    }
    return null
  }

  fun setGoal(state: AppState, goalMl: Int, nowMs: Long = System.currentTimeMillis()) {
    state.settings.goalMl = goalMl
    val key = dayKey(nowMs)
    val day = state.days[key] ?: Day(goalMl)
    day.goalMl = goalMl
    state.days[key] = day
  }

  fun refresh(state: AppState, nowMs: Long = System.currentTimeMillis()) {
    val current = streak(state, nowMs)
    if (current == 0 && state.progress.lastKnownStreak > 0) {
      enqueue(state, "streak_broken", JSONObject().put("previous_streak", state.progress.lastKnownStreak), nowMs)
      state.progress.lastKnownStreak = 0
    } else if (current > 0) {
      state.progress.lastKnownStreak = current
    }
    val cutoff = addDays(dayKey(nowMs), -HISTORY_DAYS)
    state.days.keys.filter { it < cutoff }.forEach { state.days.remove(it) }
  }
}

object HydrationFormat {
  private const val ML_PER_OZ = 29.5735
  fun amount(ml: Int, unit: String): String = when {
    unit == "oz" -> "${(ml / ML_PER_OZ).roundToInt()} oz"
    ml >= 1000 -> {
      val l = ml / 1000.0
      val s = if (l % 1.0 == 0.0) l.toInt().toString()
      else java.text.NumberFormat.getNumberInstance().apply { maximumFractionDigits = 2 }.format(l)
      "$s L"
    }
    else -> "$ml ml"
  }
}
