const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  ...expoConfig,
  { ignores: ["**/node_modules/**", "**/dist/**", "**/.expo/**", "ios/**", "android/**"] },
  {
    // Build-time files run in Node, not in the app.
    files: ["*.config.js", "firebase/*.js", "plugins/**/*.js", "scripts/**/*.{js,mjs}", "targets/**/*.js"],
    languageOptions: {
      globals: { __dirname: "readonly", require: "readonly", module: "writable", process: "readonly", console: "readonly" },
    },
  },
]);
