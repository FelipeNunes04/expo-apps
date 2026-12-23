import type { ConfigContext, ExpoConfig } from "expo/config";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const firebase = require("./firebase/config") as { hasIos: boolean; hasAndroid: boolean; IOS_FILE: string; ANDROID_FILE: string };

/**
 * Static config lives in app.json. This file only adds what depends on the environment:
 * Firebase is enabled per platform when its config file exists (see firebase/README.md).
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const plugins: NonNullable<ExpoConfig["plugins"]> = [
    ...(config.plugins ?? []),
    [
      "expo-build-properties",
      {
        // RNFirebase 27 (Firebase Apple SDK 13+, SPM only) requires dynamic frameworks.
        ios: { useFrameworks: "dynamic" },
        // minSdk 26: Health Connect client. targetSdk 36: runtime behavior / Play requirement.
        // compileSdk 37: Expo SDK 58 modules are built against API 37 (AAR metadata check);
        // compiling against newer APIs does not change runtime behavior.
        android: { minSdkVersion: 26, compileSdkVersion: 37, targetSdkVersion: 36 },
      },
    ],
    "./plugins/withAndroidAppName",
    "./plugins/withGradleJvmArgs",
  ];

  if (firebase.hasIos || firebase.hasAndroid) {
    plugins.push(
      "@react-native-firebase/app",
      "@react-native-firebase/crashlytics",
      "@react-native-firebase/messaging",
      "./plugins/withFirebasePrivacy",
    );
  }

  return {
    ...config,
    name: config.name ?? "Contador de Agua",
    slug: config.slug ?? "water-tracker",
    ios: {
      ...config.ios,
      ...(firebase.hasIos ? { googleServicesFile: `./${firebase.IOS_FILE}` } : {}),
    },
    android: {
      ...config.android,
      ...(firebase.hasAndroid ? { googleServicesFile: `./${firebase.ANDROID_FILE}` } : {}),
    },
    plugins,
  };
};
