// Single source for "is Firebase configured for this platform?" (used by app.config.ts and
// react-native.config.js). CommonJS on purpose: react-native.config.js is loaded by Node.
const fs = require("node:fs");
const path = require("node:path");

const IOS_FILE = "firebase/GoogleService-Info.plist";
const ANDROID_FILE = "firebase/google-services.json";
const root = path.resolve(__dirname, "..");

module.exports = {
  IOS_FILE,
  ANDROID_FILE,
  hasIos: fs.existsSync(path.join(root, IOS_FILE)),
  hasAndroid: fs.existsSync(path.join(root, ANDROID_FILE)),
};
