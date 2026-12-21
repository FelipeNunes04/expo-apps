// Excludes React Native Firebase native code from autolinking on a platform whose Firebase
// config file is missing (see firebase/README.md). Without this the app would crash at launch.
const { hasIos, hasAndroid } = require("./firebase/config");

const packages = [
  "@react-native-firebase/app",
  "@react-native-firebase/analytics",
  "@react-native-firebase/crashlytics",
  "@react-native-firebase/messaging",
  "@react-native-firebase/remote-config",
];

const dependencies = {};
if (!hasIos || !hasAndroid) {
  for (const name of packages) {
    dependencies[name] = { platforms: { ...(hasIos ? {} : { ios: null }), ...(hasAndroid ? {} : { android: null }) } };
  }
}

module.exports = { dependencies };
