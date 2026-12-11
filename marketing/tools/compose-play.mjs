// Composes Google Play graphics from real Android captures (emulator, 1080x2400).
//   in : marketing/play/raw/<locale>/<n>-<name>.png
//   out: marketing/play/screenshots/<locale>/<n>-<name>.jpg   (1080x1920, 9:16, no alpha)
//        marketing/play/graphics/feature-<locale>.jpg         (1024x500 feature graphic)
// Same look as compose-screenshots.mjs (App Store). Uses headless Google Chrome, no npm dependency.
//   node marketing/tools/compose-play.mjs
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

export const TITLES = {
  "pt-BR": {
    "1-home": "Beba sua meta de água todos os dias",
    "2-widget": "Registre com um toque, direto do widget",
    "3-reminder": "Lembretes no horário certo",
    "4-streak": "Mantenha sua sequência",
    "5-health": "Integrado ao Health Connect",
  },
  "en-US": {
    "1-home": "Drink your water goal every day",
    "2-widget": "Log with one tap, right from the widget",
    "3-reminder": "Reminders at the right time",
    "4-streak": "Keep your streak going",
    "5-health": "Works with Health Connect",
  },
  "es-419": {
    "1-home": "Cumple tu meta de agua todos los días",
    "2-widget": "Registra con un toque desde el widget",
    "3-reminder": "Recordatorios a la hora correcta",
    "4-streak": "Mantén tu racha",
    "5-health": "Integrado con Health Connect",
  },
};

export const FEATURE = {
  "pt-BR": { name: "Contador de Água", tagline: "Lembrete para beber água e meta diária de hidratação" },
  "en-US": { name: "Water Tracker", tagline: "Drink water reminder and daily hydration goal" },
  "es-419": { name: "Beber Agua", tagline: "Recordatorio para tomar agua y meta diaria de hidratación" },
};

const BG = "radial-gradient(120% 80% at 50% 0%,#22D3EE 0%,#0891B2 45%,#0E5F75 100%)";
const FONT = `"Roboto","Helvetica Neue",-apple-system,sans-serif`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "wt-play-"));

// The launcher around the widget is not localized (emulator system language), so the
// widget screenshot shows only the widget area of the home screen.
const WIDGET_CROP = { left: 30, top: 500, width: 530, height: 670 }; // px of the 1080x2400 capture
const CROP_W = 820; // rendered width of the cropped area
const CROP_S = CROP_W / WIDGET_CROP.width;

function shotHtml(title, imgPath, name) {
  const W = 1080, H = 1920;
  const device = name === "2-widget"
    ? `<div class="crop"><img src="file://${imgPath}" style="margin-left:-${WIDGET_CROP.left * CROP_S}px;margin-top:-${WIDGET_CROP.top * CROP_S}px"></div>`
    : `<div class="device"><img src="file://${imgPath}"></div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden}
  body{background:${BG};font-family:${FONT};display:flex;flex-direction:column;align-items:center}
  h1{color:#fff;font-weight:800;font-size:84px;line-height:1.1;letter-spacing:-1px;text-align:center;
     margin:120px 70px 0;text-wrap:balance;text-shadow:0 3px 18px rgba(8,51,68,.25)}
  .device{margin-top:80px;width:640px;border-radius:56px;padding:14px;background:#0B1220;
          box-shadow:0 30px 90px rgba(4,30,40,.45),inset 0 0 0 3px #2A3443}
  .device img{display:block;width:100%;border-radius:44px}
  .crop{margin-top:150px;width:${CROP_W}px;height:${WIDGET_CROP.height * CROP_S}px;overflow:hidden;border-radius:56px;
        box-shadow:0 30px 90px rgba(4,30,40,.45)}
  .crop img{display:block;width:${1080 * CROP_S}px}
  </style></head><body><h1>${title}</h1>${device}</body></html>`;
}

function featureHtml({ name, tagline }, iconPath) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:1024px;height:500px;overflow:hidden}
  body{background:${BG};font-family:${FONT};display:flex;align-items:center;gap:56px;padding:0 80px;box-sizing:border-box}
  img{width:220px;height:220px;border-radius:50px;box-shadow:0 20px 60px rgba(4,30,40,.4);flex:none}
  h1{color:#fff;font-weight:800;font-size:68px;line-height:1.05;letter-spacing:-1px;margin:0 0 18px;
     text-shadow:0 3px 18px rgba(8,51,68,.25)}
  p{color:#E0F7FB;font-size:32px;line-height:1.25;margin:0;font-weight:500;text-wrap:balance}
  </style></head><body><img src="file://${iconPath}"><div><h1>${name}</h1><p>${tagline}</p></div></body></html>`;
}

function render(html, w, h, out) {
  const htmlPath = path.join(tmp, `${path.basename(out)}.html`);
  const pngPath = path.join(tmp, `${path.basename(out)}.png`);
  fs.writeFileSync(htmlPath, html);
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
    `--window-size=${w},${h}`, "--force-device-scale-factor=1", `--screenshot=${pngPath}`, `file://${htmlPath}`],
    { stdio: "ignore" });
  // JPEG without alpha, as both stores require for screenshots/feature graphic.
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "92", pngPath, "--out", out], { stdio: "ignore" });
}

let count = 0;
for (const [locale, titles] of Object.entries(TITLES)) {
  const outDir = path.join(root, "marketing/play/screenshots", locale);
  fs.mkdirSync(outDir, { recursive: true });
  for (const [name, title] of Object.entries(titles)) {
    const raw = path.join(root, "marketing/play/raw", locale, `${name}.png`);
    if (!fs.existsSync(raw)) { console.warn(`missing ${raw}`); continue; }
    render(shotHtml(title, raw, name), 1080, 1920, path.join(outDir, `${name}.jpg`));
    count++;
  }
  const icon = path.join(root, "assets/icon.png");
  render(featureHtml(FEATURE[locale], icon), 1024, 500, path.join(root, "marketing/play/graphics", `feature-${locale}.jpg`));
  count++;
}
console.log(`${count} images written`);
