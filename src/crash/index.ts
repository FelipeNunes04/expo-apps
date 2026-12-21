/**
 * Crash reporting (Firebase Crashlytics). Native crashes, uncaught JS errors and unhandled
 * promise rejections are captured by the SDK once it is loaded; nothing else has to be called.
 *
 * Follows the same opt-out as analytics ("Enviar dados de uso"). The choice is persisted natively,
 * so it also applies to crashes that happen before this code runs on the next launch.
 */
import { withFirebase } from "../firebase";

export const crash = {
  setEnabled(value: boolean) {
    // Development errors are never reported.
    withFirebase(({ crashlytics: c }) => c.setCrashlyticsCollectionEnabled(c.getCrashlytics(), value && !__DEV__));
  },
};
