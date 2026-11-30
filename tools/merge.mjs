// 合并所有批次译文 → translations/main.i18n.json，并生成扩展清单与打包目录
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const APP = process.env.VSCODE_APP ||
  "C:\\Users\\Administrator\\AppData\\Local\\Programs\\Microsoft VS Code\\661626d0e7\\resources\\app";
const OFFICIAL = process.env.VSCODE_LOCALE_PACK ||
  "C:\\Users\\Administrator\\.vscode\\extensions\\ms-ceintl.vscode-language-pack-zh-hans-1.131.2026090407";

const { refs } = JSON.parse(fs.readFileSync(path.join(ROOT, "work", "units.json"), "utf8"));
const official = JSON.parse(fs.readFileSync(path.join(OFFICIAL, "translations", "main.i18n.json"), "utf8"));

// 1. 读取累积译文（英文原文 → 译文）
const zhPath = path.join(ROOT, "work", "zh.json");
const zhObj = fs.existsSync(zhPath) ? JSON.parse(fs.readFileSync(zhPath, "utf8")) : {};
const zhByEn = new Map(Object.entries(zhObj));

// 2. 组装 contents
// 助记符修正：
//  - 顶层菜单栏（&&File…&&Help）：写成字面量「文件(F)」，因为菜单栏不会把 (&&X) 渲染成可见括号
//  - 其余 && 按钮：按官方约定写成「是(&&Y)」
const MENU_MNEMONIC = { File: "F", Edit: "E", Selection: "S", View: "V", Go: "G", Run: "R", Terminal: "T", Help: "H" };
// 术语强制替换（按用户口味，在译文落地前统一执行）
const TERM_OVERRIDES = [
  [/终端/g, "终点站"],
];
function applyTerms(s) {
  let out = s;
  for (const [re, to] of TERM_OVERRIDES) out = out.replace(re, to);
  return out;
}

function fixMnemonic(en, zh) {
  if (typeof zh !== "string" || !zh) return zh;
  const bare = en.replace(/^&&/, "");
  const menu = /^&&/.test(en) ? MENU_MNEMONIC[bare] : undefined;
  if (menu) {
    const body = zh.replace(/^&&/, "").replace(/\s*[(（]&&?.?[)）]\s*$/, "").replace(/\s*[(（][A-Z][)）]\s*$/, "");
    return `${body}(${menu})`;
  }
  const m = /^&&(.)/.exec(en);
  if (m) {
    const letter = m[1];
    let body = zh.replace(/^&&/, "").replace(/\s*[(（]&&?.?[)）]\s*$/, "");
    return `${body}(&&${letter})`;
  }
  return zh;
}

const contents = {};
const stats = { mine: 0, official: 0, english: 0, auto: 0 };
for (const r of refs) {
  if (!r.en) continue;
  const mod = r.mod;
  contents[mod] = contents[mod] || {};
  let v = zhByEn.get(r.en);
  if (v) { v = fixMnemonic(r.en, v); stats.mine++; }
  else if (!/[A-Za-z]{2}/.test(r.en)) { v = r.en; stats.auto++; }
  else if (r.off) { v = r.off; stats.official++; }
  else if (/[A-Za-z]/.test(r.en) && false) { v = r.en; stats.english++; }
  else continue; // 没有就回退英文（不写键）
  if (typeof v === "string") v = fixMnemonic(r.en, applyTerms(v));
  contents[mod][r.key] = v;
}

// 3. 写主翻译文件
const stage = path.join(ROOT, "dist", "stage");
fs.rmSync(stage, { recursive: true, force: true });
fs.mkdirSync(path.join(stage, "translations", "extensions"), { recursive: true });
const mainI18n = { "": official[""], version: "1.0.0", contents };
fs.writeFileSync(path.join(stage, "translations", "main.i18n.json"), JSON.stringify(mainI18n));

// 4. 内置扩展翻译：先原样搬官方文件（Phase 2 再重译）
// 术语替换需要递归进扩展译文文件（bundle 段是「英文原文→译文」，package 段是「键→译文」）
function rewriteStrings(node) {
  if (typeof node === "string") return applyTerms(node);
  if (Array.isArray(node)) return node.map(rewriteStrings);
  if (node && typeof node === "object") {
    const out = {};
    for (const [k, v] of Object.entries(node)) out[k] = rewriteStrings(v);
    return out;
  }
  return node;
}

const offExt = path.join(OFFICIAL, "translations", "extensions");
const extIds = [];
for (const f of fs.readdirSync(offExt)) {
  const raw = JSON.parse(fs.readFileSync(path.join(offExt, f), "utf8"));
  const fixed = { ...raw, contents: rewriteStrings(raw.contents) };
  fs.writeFileSync(path.join(stage, "translations", "extensions", f), JSON.stringify(fixed));
  extIds.push(f.replace(/\.i18n\.json$/, ""));
}

// 5. 图标（自绘，避免与官方语言包图标相似）与文档
const ownIcon = path.join(ROOT, "assets", "icon.png");
if (fs.existsSync(ownIcon)) fs.copyFileSync(ownIcon, path.join(stage, "languagepack.png"));
for (const f of ["LICENSE.md", "ThirdPartyNotices.txt", "telemetry.json"]) {
  const p = path.join(OFFICIAL, f);
  if (fs.existsSync(p)) fs.copyFileSync(p, path.join(stage, f));
}
// 上游的 README / changelog 只作存档，别覆盖我们自己的用户文档
for (const [from, to] of [["README.md", "UPSTREAM-README.md"], ["changelog.md", "UPSTREAM-CHANGELOG.md"]]) {
  const p = path.join(OFFICIAL, from);
  if (fs.existsSync(p)) fs.copyFileSync(p, path.join(stage, to));
}
// 用仓库里面向用户的 README / CHANGELOG
const ownReadme = path.join(ROOT, "README.md");
const ownChangelog = path.join(ROOT, "CHANGELOG.md");
fs.copyFileSync(ownReadme, path.join(stage, "README.md"));
fs.copyFileSync(ownChangelog, path.join(stage, "CHANGELOG.md"));

// 6. package.json
const template = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "package.template.json"), "utf8"));
template.contributes.localizations[0].translations = [
  { id: "vscode", path: "./translations/main.i18n.json" },
  ...extIds.map(id => ({ id, path: `./translations/extensions/${id}.i18n.json` }))
];
fs.writeFileSync(path.join(stage, "package.json"), JSON.stringify(template, null, 2));

const totalKeys = Object.values(contents).reduce((s, m) => s + Object.keys(m).length, 0);
console.log(`合并完成：本包新译 ${stats.mine} 条 | 沿用官方 ${stats.official} 条 | 自动/符号 ${stats.auto} 条`);
console.log(`main.i18n.json 覆盖 ${totalKeys}/${refs.length} 个键 (${(totalKeys / refs.length * 100).toFixed(1)}%)，模块 ${Object.keys(contents).length}`);
console.log(`内置扩展翻译文件 ${extIds.length} 个；输出目录 ${stage}`);
