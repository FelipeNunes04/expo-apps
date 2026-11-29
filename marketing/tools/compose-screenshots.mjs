// Composes App Store screenshots: benefit title on top + the raw simulator capture in a device frame.
//   in : marketing/screenshots/raw/<locale>/<n>-<name>.png   (iPhone 17 Pro Max, 1320x2868)
//   out: marketing/screenshots/<locale>/<n>-<name>.jpg       (1320x2868, no alpha, as App Store requires)
// Uses headless Google Chrome for rendering (no npm dependency). Run:
//   node marketing/tools/compose-screenshots.mjs [--size 1320x2868] [--out-suffix ""]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sizeArg = process.argv.includes("--size") ? process.argv[process.argv.indexOf("--size") + 1] : "1320x2868";
const [W, H] = sizeArg.split("x").map(Number);
const outRoot = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : "marketing/screenshots";

export const TITLES = {
  "pt-BR": {
    "1-home": "Beba sua meta de água todos os dias",
    "2-widget": "Registre com um toque, direto do widget",
    "3-reminder": "Lembretes no horário certo",
    "4-streak": "Mantenha sua sequência",
    "5-health": "Integrado ao Apple Health",
  },
  "en-US": {
    "1-home": "Drink your water goal every day",
    "2-widget": "Log with one tap, right from the widget",
    "3-reminder": "Reminders at the right time",
    "4-streak": "Keep your streak going",
    "5-health": "Works with Apple Health",
  },
  "es-MX": {
    "1-home": "Cumple tu meta de agua todos los días",
    "2-widget": "Registra con un toque desde el widget",
    "3-reminder": "Recordatorios a la hora correcta",
    "4-streak": "Mantén tu racha",
    "5-health": "Integrado con Apple Health",
  },
};

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "wt-shots-"));

function html(title, imgPath) {
  const s = W / 1320; // everything is designed at 1320 px wide
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden}
  body{background:radial-gradient(120% 80% at 50% 0%,#22D3EE 0%,#0891B2 45%,#0E5F75 100%);
       font-family:-apple-system,"SF Pro Display","Helvetica Neue",sans-serif;display:flex;flex-direction:column;align-items:center}
  h1{color:#fff;font-weight:800;font-size:${112 * s}px;line-height:1.08;letter-spacing:${-1.5 * s}px;text-align:center;
     margin:${170 * s}px ${90 * s}px 0;text-wrap:balance;text-shadow:0 ${4 * s}px ${24 * s}px rgba(8,51,68,.25)}
  .device{margin-top:${110 * s}px;width:${1000 * s}px;border-radius:${120 * s}px;padding:${22 * s}px;background:#0B1220;
          box-shadow:0 ${40 * s}px ${120 * s}px rgba(4,30,40,.45),inset 0 0 0 ${4 * s}px #2A3443}
  .device img{display:block;width:100%;border-radius:${100 * s}px}
  </style></head><body><h1>${title}</h1><div class="device"><img src="file://${imgPath}"></div></body></html>`;
}

let count = 0;
for (const [locale, titles] of Object.entries(TITLES)) {
  const outDir = path.join(root, outRoot, locale);
  fs.mkdirSync(outDir, { recursive: true });
  for (const [name, title] of Object.entries(titles)) {
    const raw = path.join(root, "marketing/screenshots/raw", locale, `${name}.png`);
    if (!fs.existsSync(raw)) { console.warn(`missing ${raw}`); continue; }
    const page = path.join(tmp, `${locale}-${name}.html`);
    const png = path.join(tmp, `${locale}-${name}.png`);
    fs.writeFileSync(page, html(title, raw));
    execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
      `--window-size=${W},${H}`, "--allow-file-access-from-files", `--screenshot=${png}`, `file://${page}`], { stdio: "ignore" });
    const jpg = path.join(outDir, `${name}.jpg`);
    // JPEG = no alpha channel (App Store rejects screenshots with transparency).
    execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "92", png, "--out", jpg], { stdio: "ignore" });
    count++;
  }
}
console.log(`composed ${count} screenshots (${W}x${H}) into ${outRoot}/<locale>/`);
