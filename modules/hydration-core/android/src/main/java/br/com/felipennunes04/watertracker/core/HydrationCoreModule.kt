package br.com.felipennunes04.watertracker.core

import android.Manifest
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.os.Build
import androidx.core.content.ContextCompat
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import br.com.felipennunes04.watertracker.core.widget.WaterWidgetReceiver
import expo.modules.interfaces.permissions.PermissionsStatus
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import org.json.JSONArray
import org.json.JSONObject

/** Android counterpart of HydrationCoreModule.swift. Same function names, arguments and JSON. */
class HydrationCoreModule : Module() {
  private val context: Context get() = requireNotNull(appContext.reactContext).applicationContext
  private val store get() = HydrationStore.get(context)
  private val listener: () -> Unit = { sendEvent("onStateChanged", emptyMap<String, Any>()) }
  private var healthPromise: Promise? = null

  private fun snapshot(state: AppState) = SnapshotJson.build(context, state).toString()

  /** JS objects arrive as Map<String, Any?>; apply them onto a JSON object (null removes the key). */
  private fun merge(base: JSONObject, patch: Map<String, Any?>): JSONObject {
    for ((k, v) in patch) {
      when (v) {
        null -> base.remove(k)
        is Double -> if (v % 1.0 == 0.0) base.put(k, v.toLong()) else base.put(k, v)
        is List<*> -> base.put(k, JSONArray(v))
        else -> base.put(k, v)
      }
    }
    return base
  }

  private fun int(v: Any?): Int? = when (v) {
    is Boolean -> null
    is Number -> Math.round(v.toDouble()).toInt()
    else -> null
  }

  override fun definition() = ModuleDefinition {
    Name("HydrationCore")
    Events("onStateChanged")

    OnCreate { Notifications.ensureChannels(context) }
    OnStartObserving { HydrationActions.listeners.add(listener) }
    OnStopObserving { HydrationActions.listeners.remove(listener) }

    Function("getSnapshot") { store.load()?.let { snapshot(it) } }

    Function("initialize") { payload: Map<String, Any?> ->
      store.load()?.let { return@Function snapshot(it) }
      if (store.isInitialized) store.backupRaw() // undecodable data: keep a copy
      val state = AppState()
      int(payload["goalMl"])?.takeIf { it > 0 }?.let { state.settings.goalMl = it }
      int(payload["cupMl"])?.takeIf { it > 0 }?.let { state.settings.cupMl = it }
      int(payload["reminderIntervalMin"])?.takeIf { it > 0 }?.let { state.settings.reminderIntervalMin = it }
      (payload["unit"] as? String)?.let { state.settings.unit = it }
      (payload["legacyTodayMl"] as? List<*>)?.let { raw ->
        val legacy = raw.mapNotNull { int(it) }.filter { it > 0 }
        state.onboarding.mode = "schedule-only"
        val now = System.currentTimeMillis()
        val day = Day(state.settings.goalMl)
        legacy.forEachIndexed { i, ml -> day.entries.add(Entry(ts = (now - 60_000L * (legacy.size - i)).toDouble(), ml = ml, source = "legacy")) }
        if (day.reached) day.goalReachedAt = now.toDouble()
        state.days[Hydration.dayKey(now)] = day
      }
      store.save(state)
      snapshot(state)
    }

    Function("logWater") { ml: Int, source: String ->
      val r = HydrationActions.log(context, ml, source) ?: return@Function null
      val s = store.load() ?: return@Function null
      JSONObject()
        .put("entry", r.entry.toJson()).put("reachedGoalNow", r.reachedGoalNow).put("streak", r.streak)
        .put("unlockedAchievement", r.unlockedAchievement ?: JSONObject.NULL).put("goalReachedCount", r.goalReachedCount)
        .put("snapshot", SnapshotJson.build(context, s)).toString()
    }

    Function("deleteEntry") { id: String ->
      var saved: AppState? = null
      store.mutate { s -> Hydration.deleteEntry(s, id); saved = s } ?: return@Function null
      HydrationActions.didChange(context, saved)
      HydrationActions.scope.launch { HealthSync.flush(context) }
      snapshot(saved!!)
    }

    Function("updateSettings") { patch: Map<String, Any?> ->
      var saved: AppState? = null
      store.mutate { s ->
        val merged = Settings.from(merge(s.settings.toJson(), patch))
        if (merged.goalMl != s.settings.goalMl) Hydration.setGoal(s, merged.goalMl)
        s.settings = merged
        saved = s
      } ?: return@Function null
      HydrationActions.didChange(context, saved)
      snapshot(saved!!)
    }

    Function("updateOnboarding") { patch: Map<String, Any?> ->
      store.mutate { s -> s.onboarding = Onboarding.from(merge(s.onboarding.toJson(), patch)); snapshot(s) }
    }

    Function("updateProgress") { patch: Map<String, Any?> ->
      store.mutate { s -> s.progress = Progress.from(merge(s.progress.toJson(), patch)); snapshot(s) }
    }

    Function("setNativeTexts") { patch: Map<String, Any?> ->
      var saved: AppState? = null
      store.mutate { s -> s.texts = NativeTexts.from(merge(s.texts.toJson(), patch)); saved = s }
      saved?.let { HydrationActions.didChange(context, it) }
      Unit
    }

    Function("refresh") {
      var saved: AppState? = null
      store.mutate { s -> Hydration.refresh(s); saved = s } ?: return@Function null
      HydrationActions.didChange(context, saved)
      HydrationActions.scope.launch { HealthSync.flush(context) }
      snapshot(saved!!)
    }

    Function("drainEvents") {
      val events = store.mutate { s -> val e = s.pendingEvents.toList(); s.pendingEvents.clear(); e } ?: emptyList()
      JSONArray().apply { events.forEach { put(it.toJson()) } }.toString()
    }

    AsyncFunction("getNotificationStatus") {
      when {
        Notifications.canPost(context) -> "granted"
        Build.VERSION.SDK_INT >= 33 && !prefs().getBoolean("notifications_asked", false) -> "undetermined"
        else -> "denied"
      }
    }

    AsyncFunction("requestNotificationPermission") { promise: Promise ->
      if (Build.VERSION.SDK_INT < 33) {
        promise.resolve(Notifications.canPost(context)); return@AsyncFunction
      }
      val permissions = appContext.permissions
      if (permissions == null) { promise.resolve(false); return@AsyncFunction }
      prefs().edit().putBoolean("notifications_asked", true).apply()
      permissions.askForPermissions({ result ->
        val granted = result[Manifest.permission.POST_NOTIFICATIONS]?.status == PermissionsStatus.GRANTED
        if (granted) ReminderScheduler.reschedule(context)
        promise.resolve(granted)
      }, Manifest.permission.POST_NOTIFICATIONS)
    }

    AsyncFunction("getPendingReminders") {
      ReminderScheduler.nextTime(context)?.let { listOf(it.toDouble()) } ?: emptyList<Double>()
    }

    AsyncFunction("getWidgetCount") {
      AppWidgetManager.getInstance(context).getAppWidgetIds(ComponentName(context, WaterWidgetReceiver::class.java)).size
    }

    Function("reloadWidgets") { HydrationActions.didChange(context, store.load()) }

    /** { available, enabled, authorized } for Health Connect (same shape as Apple Health on iOS). */
    Function("getHealthStatus") {
      mapOf(
        "available" to HealthSync.isAvailable(context),
        "enabled" to (store.load()?.settings?.healthKitEnabled ?: false),
        "authorized" to runBlocking { HealthSync.canWrite(context) },
      )
    }

    AsyncFunction("connectHealth") { promise: Promise ->
      if (!HealthSync.isAvailable(context)) { promise.resolve(false); return@AsyncFunction }
      HydrationActions.scope.launch {
        if (HealthSync.canWrite(context)) { enableHealth(); promise.resolve(true); return@launch }
        val activity = appContext.currentActivity
        if (activity == null) { promise.resolve(false); return@launch }
        healthPromise = promise
        val intent = PermissionController.createRequestPermissionResultContract()
          .createIntent(activity, setOf(HealthSync.WRITE))
        activity.runOnUiThread { activity.startActivityForResult(intent, HEALTH_REQUEST) }
      }
    }

    OnActivityResult { _, payload ->
      if (payload.requestCode != HEALTH_REQUEST) return@OnActivityResult
      val promise = healthPromise ?: return@OnActivityResult
      healthPromise = null
      HydrationActions.scope.launch {
        val granted = HealthSync.canWrite(context)
        if (granted) enableHealth()
        promise.resolve(granted)
      }
    }
  }

  private suspend fun enableHealth() {
    store.mutate { s ->
      s.settings.healthKitEnabled = true
      Hydration.today(s).entries.filter { it.hk == null && it.id !in s.pendingHealthSync }.forEach { s.pendingHealthSync.add(it.id) }
    }
    HealthSync.flush(context)
  }

  private fun prefs() = context.getSharedPreferences("wt_flags", Context.MODE_PRIVATE)

  companion object {
    private const val HEALTH_REQUEST = 4310
  }
}
