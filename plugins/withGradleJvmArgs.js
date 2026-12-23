// The Expo template gives the Gradle daemon -Xmx2048m -XX:MaxMetaspaceSize=512m. A release build
// (lintVitalAnalyzeRelease + R8 with Glance/Compose and Firebase) runs out of Metaspace with that,
// so prebuild writes larger limits into android/gradle.properties.
const { withGradleProperties } = require("expo/config-plugins");

const JVM_ARGS = "-Xmx4096m -XX:MaxMetaspaceSize=1024m -XX:+HeapDumpOnOutOfMemoryError -Dfile.encoding=UTF-8";

module.exports = function withGradleJvmArgs(config) {
  return withGradleProperties(config, (config) => {
    const props = config.modResults.filter((p) => !(p.type === "property" && p.key === "org.gradle.jvmargs"));
    props.push({ type: "property", key: "org.gradle.jvmargs", value: JVM_ARGS });
    config.modResults = props;
    return config;
  });
};
