// Analytics without advertising identifiers: makes RNFBAnalytics depend on FirebaseAnalyticsCore
// (GoogleAppMeasurementCore, no IDFA / AdSupport). No App Tracking Transparency is needed.
const { withPodfile } = require("expo/config-plugins");

const LINE = "$RNFirebaseAnalyticsWithoutAdIdSupport = true";

module.exports = function withFirebasePrivacy(config) {
  return withPodfile(config, (cfg) => {
    if (!cfg.modResults.contents.includes(LINE)) {
      cfg.modResults.contents = `${LINE} # plugins/withFirebasePrivacy.js\n${cfg.modResults.contents}`;
    }
    return cfg;
  });
};
