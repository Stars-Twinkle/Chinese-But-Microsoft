// 按 VS Code 自身的规则重建 languagepacks.json：扫描已装扩展的 contributes.localizations
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const HOME = process.env.USERPROFILE;
const extRoot = path.join(HOME, ".vscode", "extensions");
const cachePath = path.join(process.env.APPDATA, "Code", "languagepacks.json");

const uuidById = new Map();
try {
  for (const e of JSON.parse(fs.readFileSync(path.join(extRoot, "extensions.json"), "utf8")))
    uuidById.set(e.identifier.id, e.identifier.uuid);
} catch { /* 没有缓存就算了 */ }

const packs = {};
for (const dir of fs.readdirSync(extRoot)) {
  const base = path.join(extRoot, dir);
  if (!fs.statSync(base).isDirectory()) continue;
  if (dir.startsWith(".")) continue;
  const pkgPath = path.join(base, "package.json");
  if (!fs.existsSync(pkgPath)) continue;
  let pkg;
  try { pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8")); } catch { continue; }
  const locs = pkg?.contributes?.localizations;
  if (!Array.isArray(locs) || !locs.length) continue;
  const id = `${(pkg.publisher || "").toLowerCase()}.${pkg.name}`;
  const uuid = uuidById.get(id);

  for (const loc of locs) {
    if (typeof loc.languageId !== "string") continue;
    if (!Array.isArray(loc.translations) || !loc.translations.length) continue;
    if (!loc.translations.every(t => typeof t.id === "string" && typeof t.path === "string")) continue;
    const e = (packs[loc.languageId] ??= { hash: "", extensions: [], translations: {}, label: loc.localizedLanguageName ?? loc.languageName });
    if (!e.extensions.some(x => x.extensionIdentifier.id === id))
      e.extensions.push({ extensionIdentifier: { id, uuid }, version: pkg.version });
    for (const t of loc.translations) {
      const abs = path.join(base, t.path.replace(/^\.\//, ""));
      if (fs.existsSync(abs)) e.translations[t.id] = abs;
    }
  }
}
for (const e of Object.values(packs)) {
  e.hash = crypto.createHash("md5").update(e.extensions.map(x => (x.extensionIdentifier.uuid || x.extensionIdentifier.id) + x.version).join("")).digest("hex");
}
fs.writeFileSync(cachePath, JSON.stringify(packs));
for (const [k, v] of Object.entries(packs)) {
  console.log(`${k.padEnd(14)} label=${JSON.stringify(v.label)} 文件=${Object.keys(v.translations).length} 扩展=${v.extensions.map(x => x.extensionIdentifier.id).join("+")}`);
}
