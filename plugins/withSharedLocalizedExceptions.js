// @bacons/apple-targets shares targets/<name>/_shared/* with the main app by listing each entry
// in a synchronized-folder membership exception, including whole `<lang>.lproj` folders. Xcode 27
// turns the localized files in those folders into a variant group and also adds them again
// through the folder exception, so both get the same PIF GUID and the build fails with
// "PIFLoader: GUID ... has already been registered". Xcode's own format for a localized resource
// in an exception is "/Localized: <dir>/<file>", which this plugin writes instead.
//
// List this plugin BEFORE "@bacons/apple-targets" in app.json: on the same mod, the plugin
// registered first runs last, after apple-targets has added its exceptions.
const fs = require("fs");
const path = require("path");
// Internal path: package.json pins @bacons/apple-targets to ~5.0.0 (patch releases only).
const { withXcodeProjectBeta } = require("@bacons/apple-targets/build/with-bacons-xcode");

const LPROJ = /^(.*\/)?([^/]+)\.lproj$/;

function localizedEntries(targetDir, entry) {
  const [, prefix = "", lang] = entry.match(LPROJ);
  const dir = path.join(targetDir, prefix, `${lang}.lproj`);
  if (!fs.existsSync(dir)) {
    console.warn(`[withSharedLocalizedExceptions] ${dir} not found: its files are not shared with the app.`);
    return [];
  }
  return fs.readdirSync(dir).map((file) => `/Localized: ${prefix}${file}`);
}

module.exports = function withSharedLocalizedExceptions(config) {
  return withXcodeProjectBeta(config, (config) => {
    const project = config.modResults;
    const targetsRoot = path.join(config.modRequest.projectRoot, "targets");
    // XcodeProject (@bacons/xcode) is a Map that creates its objects lazily.
    project.ensureAllObjectsInflated?.();
    for (const object of project.values()) {
      if (object?.isa !== "PBXFileSystemSynchronizedRootGroup") continue;
      const targetDir = path.join(targetsRoot, object.props.path ?? "");
      for (const exception of object.props.exceptions ?? []) {
        const list = exception?.props?.membershipExceptions;
        if (!Array.isArray(list) || !list.some((e) => LPROJ.test(e))) continue;
        const fixed = new Set();
        for (const entry of list) {
          if (LPROJ.test(entry)) localizedEntries(targetDir, entry).forEach((e) => fixed.add(e));
          else fixed.add(entry);
        }
        exception.props.membershipExceptions = [...fixed].sort();
      }
    }
    return config;
  });
};
