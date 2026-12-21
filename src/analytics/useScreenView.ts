import { useEffect } from "react";
import { AppState } from "react-native";
import { analytics, type ScreenName } from "./index";

/**
 * Reports `screen` when it changes and again when the app returns from the background (this app
 * often stays in memory for days, so later sessions would otherwise have no screen). Pass null
 * while nothing is on screen yet, or when a child reports its own screens.
 */
export function useScreenView(screen: ScreenName | null) {
  useEffect(() => {
    if (!screen) return;
    analytics.screen(screen);
    // iOS also goes through "inactive" (Control Center, system alerts); only a real background counts.
    let wasInBackground = false;
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "background") wasInBackground = true;
      else if (state === "active" && wasInBackground) {
        wasInBackground = false;
        analytics.screen(screen);
      }
    });
    return () => sub.remove();
  }, [screen]);
}
