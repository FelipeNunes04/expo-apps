package br.com.felipennunes04.watertracker.core

import android.graphics.drawable.Icon
import android.os.Build
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService

/** Quick Settings tile "+1 copo": logs the default cup; subtitle shows today's total. */
class WaterTileService : TileService() {
  override fun onStartListening() {
    super.onStartListening()
    render()
  }

  override fun onClick() {
    super.onClick()
    HydrationActions.log(this, null, "tile")
    render()
  }

  private fun render() {
    val tile = qsTile ?: return
    val state = HydrationStore.get(this).load()
    tile.icon = Icon.createWithResource(this, R.drawable.wt_ic_drop)
    tile.label = state?.texts?.widgetAddCup ?: getString(R.string.wt_tile_label)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && state != null) {
      val day = Hydration.today(state)
      tile.subtitle = "${HydrationFormat.amount(day.totalMl, state.settings.unit)} / ${HydrationFormat.amount(day.goalMl, state.settings.unit)}"
    }
    tile.state = if (state == null) Tile.STATE_UNAVAILABLE else Tile.STATE_INACTIVE
    tile.updateTile()
  }
}
