// Android picks the app name from res/values*/strings.xml. Expo writes expo.name ("Contador de Água")
// into the app's default values/, which would win over the localized names generated in the
// hydration-core library. Default (unsupported languages) must be English, like on iOS;
// values-pt / values-es come from modules/hydration-core/android/src/main/res (gen-native-strings).
const { withStringsXml, AndroidConfig } = require("expo/config-plugins");
const en = require("../locales/en.json");

module.exports = function withAndroidAppName(config) {
  return withStringsXml(config, (cfg) => {
    cfg.modResults = AndroidConfig.Strings.setStringItem(
      [{ $: { name: "app_name" }, _: en.platform.appName }],
      cfg.modResults,
    );
    return cfg;
  });
};
