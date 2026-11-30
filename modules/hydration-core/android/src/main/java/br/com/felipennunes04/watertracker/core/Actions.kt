package br.com.felipennunes04.watertracker.core

import android.app.Activity
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.service.quicksettings.TileService
import androidx.glance.appwidget.updateAll
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.HydrationRecord
import androidx.health.connect.client.records.metadata.Metadata
import androidx.health.connect.client.units.Volume
import br.com.felipennunes04.watertracker.core.widget.WaterWidget
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import org.json.JSONObject
import java.time.Instant
import java.time.ZoneId

/** Side effects shared by the JS module, notification action, widget and tile. */
object HydrationActions {
  val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)

  /** Listeners notified after native-side changes (the JS module emits onStateChanged). */
  val listeners = mutableSetOf<() -> Unit>()

  fun didChange(context: Context, state: AppState?) {
    ReminderScheduler.reschedule(context, state)
    scope.launch {
      try { WaterWidget().updateAll(context) } catch (_: Throwable) {}
    }
    TileService.requestListeningState(context, ComponentName(context, WaterTileService::class.java))
    listeners.toList().forEach { it() }
  }

  fun log(context: Context, ml: Int?, source: String, extraEvent: String? = null): LogResult? {
    val store = HydrationStore.get(context)
    var saved: AppState? = null
    val result = store.mutate { s ->
      extraEvent?.let { Hydration.enqueue(s, it) }
      val r = Hydration.log(s, ml ?: s.settings.cupMl, source)
      if (s.settings.healthKitEnabled) s.pendingHealthSync.add(r.entry.id)
      saved = s
      r
    } ?: return null
    didChange(context, saved)
    scope.launch { HealthSync.flush(context) }
    return result
  }

  /** For receivers: logs, then waits for Health Connect before calling `done` (goAsync budget). */
  fun logAsync(context: Context, ml: Int?, source: String, extraEvent: String? = null, done: () -> Unit) {
    log(context, ml, source, extraEvent)
    scope.launch {
      try { HealthSync.flush(context) } finally { done() }
    }
  }
}

/** Writes HydrationRecords to Health Connect (write-only) and deletes them when removed in the app. */
object HealthSync {
  val WRITE = HealthPermission.getWritePermission(HydrationRecord::class)
  private val mutex = Mutex()

  fun isAvailable(context: Context) =
    HealthConnectClient.getSdkStatus(context) == HealthConnectClient.SDK_AVAILABLE

  suspend fun canWrite(context: Context): Boolean = isAvailable(context) &&
    try { HealthConnectClient.getOrCreate(context).permissionController.getGrantedPermissions().contains(WRITE) } catch (_: Throwable) { false }

  suspend fun flush(context: Context) = mutex.withLock {
    val store = HydrationStore.get(context)
    val state = store.load() ?: return@withLock
    if (!canWrite(context)) return@withLock
    val client = HealthConnectClient.getOrCreate(context)

    val deletes = state.pendingHealthDeletes.toList()
    if (deletes.isNotEmpty()) {
      try {
        client.deleteRecords(HydrationRecord::class, recordIdsList = emptyList(), clientRecordIdsList = deletes)
        store.mutate { s -> s.pendingHealthDeletes.removeAll(deletes.toSet()) }
      } catch (_: Throwable) { /* retried next flush */ }
    }

    if (!state.settings.healthKitEnabled) return@withLock
    val pending = state.pendingHealthSync.toSet()
    if (pending.isEmpty()) return@withLock
    val entries = state.days.values.flatMap { it.entries }.filter { it.id in pending && it.hk == null }
    if (entries.isEmpty()) { store.mutate { s -> s.pendingHealthSync.removeAll(pending) }; return@withLock }

    val records = entries.map { e ->
      val start = Instant.ofEpochMilli(e.ts.toLong())
      val offset = ZoneId.systemDefault().rules.getOffset(start)
      HydrationRecord(
        startTime = start, startZoneOffset = offset,
        endTime = start.plusSeconds(1), endZoneOffset = offset,
        volume = Volume.milliliters(e.ml.toDouble()),
        // clientRecordId = entry id: retries update instead of duplicating; deletes use it too.
        metadata = Metadata.manualEntry(clientRecordId = e.id, clientRecordVersion = 1),
      )
    }
    try {
      client.insertRecords(records)
    } catch (_: Throwable) { return@withLock }

    store.mutate { s ->
      val written = entries.map { it.id }.toSet()
      s.days.values.forEach { d -> d.entries.forEach { if (it.id in written) it.hk = it.id } }
      val existing = s.days.values.flatMap { d -> d.entries.map { it.id } }.toSet()
      written.filter { it !in existing }.forEach { s.pendingHealthDeletes.add(it) }
      s.pendingHealthSync.removeAll { it in written || it !in existing }
    }
  }
}

/** Health Connect privacy rationale / permission usage screen: opens the privacy policy. */
class HealthPermissionsRationaleActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    try {
      startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(getString(R.string.wt_privacy_policy_url))))
    } catch (_: Throwable) {}
    finish()
  }
}

/** Snapshot JSON identical to the iOS bridge (HydrationBridge.Snapshot). */
object SnapshotJson {
  fun build(context: Context, state: AppState, nowMs: Long = System.currentTimeMillis()): JSONObject {
    val key = Hydration.dayKey(nowMs)
    val today = Hydration.today(state, nowMs)
    val history = org.json.JSONArray()
    state.days.entries.sortedByDescending { it.key }.take(120).forEach { (k, d) ->
      history.put(JSONObject().put("date", k).put("totalMl", d.totalMl).put("goalMl", d.goalMl).put("reached", d.reached))
    }
    val entries = org.json.JSONArray().apply { today.entries.sortedByDescending { it.ts }.forEach { put(it.toJson()) } }
    val version = try { context.packageManager.getPackageInfo(context.packageName, 0).versionName ?: "0" } catch (_: Throwable) { "0" }
    return JSONObject()
      .put("settings", state.settings.toJson())
      .put("onboarding", state.onboarding.toJson())
      .put("progress", state.progress.toJson())
      .put("today", JSONObject().put("date", key).put("totalMl", today.totalMl).put("goalMl", today.goalMl)
        .put("reached", today.reached).put("entries", entries))
      .put("streak", Hydration.streak(state, nowMs))
      .put("history", history)
      .put("appVersion", version)
  }
}
