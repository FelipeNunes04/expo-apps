// targets/widget/Core must contain one symlink per file in modules/hydration-core/ios/Core
// (Xcode synced folders skip symlinked directories). Run: node scripts/check-core-links.mjs [--fix]
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const src = path.join(root, "modules/hydration-core/ios/Core");
const dst = path.join(root, "targets/widget/Core");
const fix = process.argv.includes("--fix");
let bad = 0;

fs.mkdirSync(dst, { recursive: true });
const files = fs.readdirSync(src).filter((f) => f.endsWith(".swift"));
for (const f of files) {
  const link = path.join(dst, f);
  const target = path.relative(dst, path.join(src, f));
  let ok = false;
  try { ok = fs.readlinkSync(link) === target; } catch {}
  if (!ok) {
    if (fix) { fs.rmSync(link, { force: true }); fs.symlinkSync(target, link); console.log(`linked ${f}`); }
    else { console.error(`missing/invalid symlink: targets/widget/Core/${f}`); bad++; }
  }
}
for (const f of fs.readdirSync(dst)) {
  if (!files.includes(f)) {
    if (fix) { fs.rmSync(path.join(dst, f)); console.log(`removed stale ${f}`); }
    else { console.error(`stale file: targets/widget/Core/${f}`); bad++; }
  }
}
if (bad) { console.error("run: node scripts/check-core-links.mjs --fix"); process.exit(1); }
