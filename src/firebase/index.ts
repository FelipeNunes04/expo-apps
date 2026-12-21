/**
 * The only place that touches React Native Firebase. Everything is loaded lazily and guarded:
 * when the platform's Firebase config file is missing, the native modules are not linked at
 * all (react-native.config.js) and every call here becomes a no-op.
 */
import { TurboModuleRegistry } from "react-native";
import type * as AnalyticsModule from "@react-native-firebase/analytics";
import type * as AppModule from "@react-native-firebase/app";
import type * as CrashlyticsModule from "@react-native-firebase/crashlytics";
import type * as MessagingModule from "@react-native-firebase/messaging";
import type * as RemoteConfigModule from "@react-native-firebase/remote-config";

type Mods = {
  app: typeof AppModule;
  analytics: typeof AnalyticsModule;
  crashlytics: typeof CrashlyticsModule;
  messaging: typeof MessagingModule;
  remoteConfig: typeof RemoteConfigModule;
};

let mods: Mods | null | undefined;

/** Native module registered by @react-native-firebase/app when it is linked (new architecture). */
const NATIVE_APP_MODULE = "NativeRNFBTurboApp";

function load(): Mods | null {
  if (mods !== undefined) return mods;
  // Must be checked BEFORE requiring the package: in release builds Metro reports errors thrown
  // while a module is being loaded as fatal, so a try/catch around require() is not enough.
  if (TurboModuleRegistry.get(NATIVE_APP_MODULE) == null) {
    mods = null;
    if (__DEV__) console.log("[firebase] native module not linked: analytics/crash reports/push/remote config disabled");
    return mods;
  }
  try {
    /* eslint-disable @typescript-eslint/no-require-imports */
    const app = require("@react-native-firebase/app") as typeof AppModule;
    app.getApp(); // throws when the native module is not linked or no default app is configured
    mods = {
      app,
      analytics: require("@react-native-firebase/analytics"),
      crashlytics: require("@react-native-firebase/crashlytics"),
      messaging: require("@react-native-firebase/messaging"),
      remoteConfig: require("@react-native-firebase/remote-config"),
    };
    /* eslint-enable @typescript-eslint/no-require-imports */
  } catch {
    mods = null;
    if (__DEV__) console.log("[firebase] not configured on this platform: analytics/crash reports/push/remote config disabled");
  }
  return mods;
}

export const firebaseAvailable = () => load() != null;

/** Run `fn` with the Firebase modules; swallow errors so analytics can never break the app. */
export async function withFirebase<T>(fn: (m: Mods) => Promise<T> | T): Promise<T | undefined> {
  const m = load();
  if (!m) return undefined;
  try {
    return await fn(m);
  } catch (e) {
    if (__DEV__) console.warn("[firebase]", e);
    return undefined;
  }
}
