// 把已安装的微软中文语言包登记进 VS Code 的 languagepacks.json 缓存（等价于 VS Code 自己 update() 的结果）
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const HOME = process.env.USERPROFILE;
const extRoot = path.join(HOME, ".vscode", "extensions");
const cachePath = path.join(process.env.APPDATA, "Code", "languagepacks.json");

const dir = fs.readdirSync(extRoot).find(d => /^starstwinkle\.chinese-but-microsoft-/.test(d));
if (!dir) { console.error("扩展未安装"); process.exit(1); }
const base = path.join(extRoot, dir);
const pkg = JSON.parse(fs.readFileSync(path.join(base, "package.json"), "utf8"));
const loc = pkg.contributes.localizations[0];
const id = `${pkg.publisher}.${pkg.name}`;

// uuid 来自 extensions.json
let uuid;
const extJson = JSON.parse(fs.readFileSync(path.join(extRoot, "extensions.json"), "utf8"));
for (const e of extJson) if (e.identifier.id === id) uuid = e.identifier.uuid;

const translations = {};
for (const t of loc.translations) {
  const abs = path.join(base, t.path.replace(/^\.\//, ""));
  if (!fs.existsSync(abs)) { console.error("缺翻译文件: " + abs); process.exit(1); }
  translations[t.id] = abs;
}

const entry = {
  hash: crypto.createHash("md5").update(uuid || id).update(pkg.version).digest("hex"),
  extensions: [{ extensionIdentifier: { id, uuid }, version: pkg.version }],
  translations,
  label: loc.localizedLanguageName || loc.languageName || loc.languageId
};

const cache = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, "utf8")) : {};
cache[loc.languageId] = entry;
fs.writeFileSync(cachePath, JSON.stringify(cache));

console.log("已登记语言包:");
console.log("  语言 ID :", loc.languageId);
console.log("  显示名  :", entry.label);
console.log("  扩展    :", id, pkg.version, uuid ? "(uuid ok)" : "(无 uuid)");
console.log("  翻译文件:", Object.keys(translations).length, "个");
console.log("  缓存里的语言:", Object.keys(cache).join(", "));
