package br.com.felipennunes04.watertracker.core

import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

// Mirror of modules/hydration-core/ios/Core/Models.swift. Same JSON keys and defaults, so the JS
// layer sees identical snapshots on both platforms. Every field is optional when decoding.

private fun JSONObject.optStringOrNull(k: String): String? = if (has(k) && !isNull(k)) optString(k) else null
private fun JSONObject.optDoubleOrNull(k: String): Double? = if (has(k) && !isNull(k)) optDouble(k) else null
private fun JSONArray?.strings(): MutableList<String> =
  if (this == null) mutableListOf() else MutableList(length()) { optString(it) }
private fun JSONArray?.ints(): MutableList<Int> =
  if (this == null) mutableListOf() else MutableList(length()) { optInt(it) }

data class Entry(
  val id: String = UUID.randomUUID().toString(),
  val ts: Double,
  val ml: Int,
  val source: String,
  var hk: String? = null,
) {
  fun toJson() = JSONObject().apply {
    put("id", id); put("ts", ts); put("ml", ml); put("source", source); hk?.let { put("hk", it) }
  }
  companion object {
    fun from(o: JSONObject) = Entry(
      id = o.optString("id", UUID.randomUUID().toString()),
      ts = o.optDouble("ts", 0.0),
      ml = o.optInt("ml", 0),
      source = o.optString("source", "app"),
      hk = o.optStringOrNull("hk"),
    )
  }
}

data class Day(
  var goalMl: Int,
  val entries: MutableList<Entry> = mutableListOf(),
  var goalReachedAt: Double? = null,
) {
  val totalMl get() = entries.sumOf { it.ml }
  val reached get() = goalMl > 0 && totalMl >= goalMl

  fun toJson() = JSONObject().apply {
    put("goalMl", goalMl)
    put("entries", JSONArray().apply { entries.forEach { put(it.toJson()) } })
    goalReachedAt?.let { put("goalReachedAt", it) }
  }
  companion object {
    fun from(o: JSONObject): Day {
      val arr = o.optJSONArray("entries")
      val list = MutableList(arr?.length() ?: 0) { Entry.from(arr!!.getJSONObject(it)) }
      return Day(o.optInt("goalMl", 2000), list, o.optDoubleOrNull("goalReachedAt"))
    }
  }
}

data class Settings(
  var goalMl: Int = 2000,
  var weightKg: Double? = null,
  var wakeTime: String = "07:00",
  var sleepTime: String = "23:00",
  var reminderIntervalMin: Int = 120,
  var cupMl: Int = 250,
  var unit: String = "ml",
  var notificationsEnabled: Boolean = true,
  var marketingOptIn: Boolean = false,
  var analyticsEnabled: Boolean = true,
  var healthKitEnabled: Boolean = false,
) {
  fun toJson() = JSONObject().apply {
    put("goalMl", goalMl); weightKg?.let { put("weightKg", it) }
    put("wakeTime", wakeTime); put("sleepTime", sleepTime); put("reminderIntervalMin", reminderIntervalMin)
    put("cupMl", cupMl); put("unit", unit); put("notificationsEnabled", notificationsEnabled)
    put("marketingOptIn", marketingOptIn); put("analyticsEnabled", analyticsEnabled)
    // Same key as iOS ("health" sync on), used for Health Connect on Android.
    put("healthKitEnabled", healthKitEnabled)
  }
  companion object {
    fun from(o: JSONObject?): Settings {
      val d = Settings()
      if (o == null) return d
      return Settings(
        goalMl = o.optInt("goalMl", d.goalMl),
        weightKg = o.optDoubleOrNull("weightKg"),
        wakeTime = o.optString("wakeTime", d.wakeTime),
        sleepTime = o.optString("sleepTime", d.sleepTime),
        reminderIntervalMin = o.optInt("reminderIntervalMin", d.reminderIntervalMin),
        cupMl = o.optInt("cupMl", d.cupMl),
        unit = o.optString("unit", d.unit),
        notificationsEnabled = o.optBoolean("notificationsEnabled", d.notificationsEnabled),
        marketingOptIn = o.optBoolean("marketingOptIn", d.marketingOptIn),
        analyticsEnabled = o.optBoolean("analyticsEnabled", d.analyticsEnabled),
        healthKitEnabled = o.optBoolean("healthKitEnabled", d.healthKitEnabled),
      )
    }
  }
}

data class Progress(
  var goalReachedCount: Int = 0,
  val unlockedAchievements: MutableList<Int> = mutableListOf(),
  var lastReviewPromptVersion: String? = null,
  var challengeStartDate: String? = null,
  var lastKnownStreak: Int = 0,
  var totalLogs: Int = 0,
) {
  fun toJson() = JSONObject().apply {
    put("goalReachedCount", goalReachedCount)
    put("unlockedAchievements", JSONArray(unlockedAchievements))
    lastReviewPromptVersion?.let { put("lastReviewPromptVersion", it) }
    challengeStartDate?.let { put("challengeStartDate", it) }
    put("lastKnownStreak", lastKnownStreak); put("totalLogs", totalLogs)
  }
  companion object {
    fun from(o: JSONObject?) = if (o == null) Progress() else Progress(
      o.optInt("goalReachedCount", 0), o.optJSONArray("unlockedAchievements").ints(),
      o.optStringOrNull("lastReviewPromptVersion"), o.optStringOrNull("challengeStartDate"),
      o.optInt("lastKnownStreak", 0), o.optInt("totalLogs", 0),
    )
  }
}

data class Onboarding(
  var completed: Boolean = false,
  var mode: String = "full",
  var notificationPromptShown: Boolean = false,
  var healthKitSuggestionShown: Boolean = false,
) {
  fun toJson() = JSONObject().apply {
    put("completed", completed); put("mode", mode)
    put("notificationPromptShown", notificationPromptShown); put("healthKitSuggestionShown", healthKitSuggestionShown)
  }
  companion object {
    fun from(o: JSONObject?) = if (o == null) Onboarding() else Onboarding(
      o.optBoolean("completed", false), o.optString("mode", "full"),
      o.optBoolean("notificationPromptShown", false), o.optBoolean("healthKitSuggestionShown", false),
    )
  }
}

/** Localized strings for native surfaces, written by JS from the locales JSON files on every launch. */
data class NativeTexts(
  var reminderTitles: MutableList<String> = mutableListOf("Hora de beber água 💧"),
  var reminderBodies: MutableList<String> = mutableListOf("Um copo agora e você fica mais perto da sua meta."),
  var actionDrink: String = "Bebi um copo",
  var widgetOf: String = "de",
  var widgetGoalReached: String = "Meta batida!",
  var widgetAddCup: String = "+1 copo",
  var widgetStreakDays: String = "dias",
  var siriLogged: String = "Registrei {{added}}. Hoje você já bebeu {{total}} de {{goal}}.",
  var siriToday: String = "Hoje você bebeu {{total}} de {{goal}} ({{pct}}% da meta).",
  var siriNotReady: String = "Abra o Contador de Água uma vez para configurar sua meta.",
  var locale: String = "pt-BR",
) {
  fun toJson() = JSONObject().apply {
    put("reminderTitles", JSONArray(reminderTitles)); put("reminderBodies", JSONArray(reminderBodies))
    put("actionDrink", actionDrink); put("widgetOf", widgetOf); put("widgetGoalReached", widgetGoalReached)
    put("widgetAddCup", widgetAddCup); put("widgetStreakDays", widgetStreakDays)
    put("siriLogged", siriLogged); put("siriToday", siriToday); put("siriNotReady", siriNotReady); put("locale", locale)
  }
  companion object {
    fun from(o: JSONObject?): NativeTexts {
      val d = NativeTexts()
      if (o == null) return d
      return NativeTexts(
        o.optJSONArray("reminderTitles").strings().ifEmpty { d.reminderTitles },
        o.optJSONArray("reminderBodies").strings().ifEmpty { d.reminderBodies },
        o.optString("actionDrink", d.actionDrink), o.optString("widgetOf", d.widgetOf),
        o.optString("widgetGoalReached", d.widgetGoalReached), o.optString("widgetAddCup", d.widgetAddCup),
        o.optString("widgetStreakDays", d.widgetStreakDays), o.optString("siriLogged", d.siriLogged),
        o.optString("siriToday", d.siriToday), o.optString("siriNotReady", d.siriNotReady), o.optString("locale", d.locale),
      )
    }
  }
}

data class PendingEvent(val name: String, val params: JSONObject, val ts: Double) {
  fun toJson() = JSONObject().apply { put("name", name); put("params", params); put("ts", ts) }
  companion object {
    fun from(o: JSONObject) = PendingEvent(o.optString("name"), o.optJSONObject("params") ?: JSONObject(), o.optDouble("ts", 0.0))
  }
}

data class AppState(
  var schemaVersion: Int = 2,
  var settings: Settings = Settings(),
  val days: MutableMap<String, Day> = mutableMapOf(),
  var progress: Progress = Progress(),
  var onboarding: Onboarding = Onboarding(),
  var texts: NativeTexts = NativeTexts(),
  val pendingEvents: MutableList<PendingEvent> = mutableListOf(),
  val pendingHealthSync: MutableList<String> = mutableListOf(),
  val pendingHealthDeletes: MutableList<String> = mutableListOf(),
) {
  fun toJson() = JSONObject().apply {
    put("schemaVersion", schemaVersion); put("settings", settings.toJson())
    put("days", JSONObject().apply { days.forEach { (k, v) -> put(k, v.toJson()) } })
    put("progress", progress.toJson()); put("onboarding", onboarding.toJson()); put("texts", texts.toJson())
    put("pendingEvents", JSONArray().apply { pendingEvents.forEach { put(it.toJson()) } })
    put("pendingHealthSync", JSONArray(pendingHealthSync)); put("pendingHealthDeletes", JSONArray(pendingHealthDeletes))
  }
  companion object {
    fun from(o: JSONObject): AppState {
      val days = mutableMapOf<String, Day>()
      o.optJSONObject("days")?.let { d -> d.keys().forEach { k -> d.optJSONObject(k)?.let { days[k] = Day.from(it) } } }
      val ev = o.optJSONArray("pendingEvents")
      return AppState(
        o.optInt("schemaVersion", 2), Settings.from(o.optJSONObject("settings")), days,
        Progress.from(o.optJSONObject("progress")), Onboarding.from(o.optJSONObject("onboarding")),
        NativeTexts.from(o.optJSONObject("texts")),
        MutableList(ev?.length() ?: 0) { PendingEvent.from(ev!!.getJSONObject(it)) },
        o.optJSONArray("pendingHealthSync").strings(), o.optJSONArray("pendingHealthDeletes").strings(),
      )
    }
  }
}
