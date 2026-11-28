// Generates native localization files from locales/*.json ("platform" section), the single
// source of truth for every translated string (also reused by Android in phase 7).
//   iOS InfoPlist.strings  -> locales/ios/<lang>.json   (consumed by app.json "locales")
//   Widget + intents       -> targets/widget/_shared/Localizable.xcstrings
//   App Shortcuts phrases  -> targets/widget/_shared/<lang>.lproj/AppShortcuts.strings
// Swift code uses the ENGLISH text as the key, so English values here must match the literals in
// targets/widget/_shared/WaterIntents.swift and LogCupIntent.swift (checked below).
// Run: node scripts/gen-native-strings.mjs [--check]
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const LANGS = { "pt-BR": "pt-BR", en: "en", es: "es" }; // locale file -> Apple language id
const read = (l) => JSON.parse(fs.readFileSync(path.join(root, `locales/${l}.json`), "utf8")).platform;
const p = Object.fromEntries(Object.keys(LANGS).map((l) => [l, read(l)]));
const check = process.argv.includes("--check");
const outputs = {};
const emit = (rel, content) => (outputs[rel] = content);

// InfoPlist.strings via Expo "locales".
for (const [l, apple] of Object.entries(LANGS)) {
  emit(`locales/ios/${apple}.json`, JSON.stringify({
    CFBundleDisplayName: p[l].appName,
    NSHealthUpdateUsageDescription: p[l].healthUpdateUsage,
    NSHealthShareUsageDescription: p[l].healthShareUsage,
  }, null, 2) + "\n");
}

// Localizable.xcstrings (key = English text, or an explicit id for the widget gallery).
const catalogKeys = {
  "widget.name": "widgetName",
  "widget.description": "widgetDescription",
  "intent.logCup.title": "intentLogCupTitle",
};
for (const k of ["intentLogTitle", "intentLogDescription", "intentLogAmount", "intentLogShortTitle", "intentTodayTitle", "intentTodayDescription", "intentTodayShortTitle"]) {
  catalogKeys[p.en[k]] = k;
}
const strings = {};
for (const [key, field] of Object.entries(catalogKeys)) {
  strings[key] = {
    extractionState: "manual",
    localizations: Object.fromEntries(
      Object.entries(LANGS).map(([l, apple]) => [apple, { stringUnit: { state: "translated", value: p[l][field] } }]),
    ),
  };
}
const sorted = Object.fromEntries(Object.keys(strings).sort().map((k) => [k, strings[k]]));
emit("targets/widget/_shared/Localizable.xcstrings", JSON.stringify({ sourceLanguage: "en", strings: sorted, version: "1.0" }, null, 2) + "\n");

// AppShortcuts.strings per language (AppShortcuts.xcstrings needs iOS 17; the app supports 16.4).
const phraseFields = ["phraseLog1", "phraseLog2", "phraseLog3", "phraseToday1", "phraseToday2"];
for (const [l, apple] of Object.entries(LANGS)) {
  const lines = phraseFields.map((f) => `"${p.en[f]}" = "${p[l][f].replace(/"/g, '\\"')}";`);
  emit(`targets/widget/_shared/${apple}.lproj/AppShortcuts.strings`, lines.join("\n") + "\n");
}

// Swift literals must match the English keys.
const swift = ["targets/widget/_shared/WaterIntents.swift", "targets/widget/LogCupIntent.swift"]
  .map((f) => fs.readFileSync(path.join(root, f), "utf8"))
  .join("\n");
const missing = [];
for (const f of ["intentLogTitle", "intentLogDescription", "intentLogAmount", "intentLogShortTitle", "intentTodayTitle", "intentTodayDescription", "intentTodayShortTitle"]) {
  if (!swift.includes(`"${p.en[f]}"`)) missing.push(p.en[f]);
}
for (const f of phraseFields) {
  const literal = p.en[f].replace("${applicationName}", "\\(.applicationName)");
  if (!swift.includes(`"${literal}"`)) missing.push(literal);
}
if (missing.length) {
  console.error("English strings not found as Swift literals:\n  " + missing.join("\n  "));
  process.exit(1);
}

let stale = 0;
for (const [rel, content] of Object.entries(outputs)) {
  const file = path.join(root, rel);
  const current = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  if (current === content) continue;
  if (check) { console.error(`out of date: ${rel}`); stale++; continue; }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  console.log(`wrote ${rel}`);
}
if (stale) { console.error("run: node scripts/gen-native-strings.mjs"); process.exit(1); }
