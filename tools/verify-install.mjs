// 校验已安装的微软中文语言包：清单、语言 ID、覆盖率、抽样对照
import fs from "node:fs";
import path from "node:path";

const APP = process.env.VSCODE_APP ||
  "C:\\Users\\Administrator\\AppData\\Local\\Programs\\Microsoft VS Code\\661626d0e7\\resources\\app";
const HOME = process.env.USERPROFILE;
const extRoot = path.join(HOME, ".vscode", "extensions");

const dir = fs.readdirSync(extRoot).find(d => /^starstwinkle\.chinese-but-microsoft-/.test(d));
if (!dir) { console.error("未安装 starstwinkle.chinese-but-microsoft"); process.exit(1); }
const base = path.join(extRoot, dir);
const pkg = JSON.parse(fs.readFileSync(path.join(base, "package.json"), "utf8"));
const loc = pkg.contributes.localizations[0];

const keys = JSON.parse(fs.readFileSync(path.join(APP, "out", "nls.keys.json"), "utf8"));
const msgs = JSON.parse(fs.readFileSync(path.join(APP, "out", "nls.messages.json"), "utf8"));
const main = JSON.parse(fs.readFileSync(path.join(base, loc.translations.find(t => t.id === "vscode").path.replace("./", "")), "utf8"));

let total = 0, zh = 0, latinOnly = 0;
const idx = [];
let i = 0;
for (const [mod, ks] of keys) {
  const t = main.contents[mod] || {};
  for (const k of ks) {
    const en = msgs[i++];
    total++;
    const v = t[k];
    if (typeof v === "string" && v.trim()) {
      zh++;
      if (!/[\u4e00-\u9fa5]/.test(v) && /[A-Za-z]{3,}/.test(en)) latinOnly++;
    } else if (en && en.length > 2) idx.push([mod, en]);
  }
}

console.log("扩展目录:", dir);
console.log("显示名:", pkg.displayName);
console.log("languageId:", loc.languageId, "| localizedLanguageName:", loc.localizedLanguageName);
console.log("翻译文件数:", loc.translations.length);
console.log(`核心键 ${total} | 有译文 ${zh} (${(zh / total * 100).toFixed(2)}%) | 缺译文 ${total - zh} | 其中仍为纯英文 ${latinOnly}`);
if (idx.length) {
  console.log("\n未翻译抽样:");
  idx.slice(0, 10).forEach(([m, e]) => console.log(`  [${m.split("/").pop()}] ${e.replace(/\s+/g, " ").slice(0, 70)}`));
}
