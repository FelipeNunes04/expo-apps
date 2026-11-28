/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = (config) => ({
  type: "widget",
  name: "WaterWidget",
  deploymentTarget: "17.0",
  frameworks: ["SwiftUI", "WidgetKit", "AppIntents", "UserNotifications"],
  colors: {
    $accent: "#0891B2",
    $widgetBackground: { light: "#F0FDFA", dark: "#0B2A2E" },
    widgetBg: { light: "#F0FDFA", dark: "#0B2A2E" },
    waterPrimary: { light: "#0891B2", dark: "#22D3EE" },
    waterTrack: { light: "#CFFAFE", dark: "#164E63" },
    waterText: { light: "#134E4A", dark: "#ECFEFF" },
    waterSecondary: { light: "#0F766E", dark: "#99F6E4" },
    streak: "#F97316",
  },
  entitlements: {
    "com.apple.security.application-groups":
      config.ios.entitlements["com.apple.security.application-groups"],
  },
});
