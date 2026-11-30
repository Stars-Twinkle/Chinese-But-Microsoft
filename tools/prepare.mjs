// 收集 VS Code 核心界面全部英文原文，去重、分层，产出 work/units.json
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const APP = process.env.VSCODE_APP ||
  "C:\\Users\\Administrator\\AppData\\Local\\Programs\\Microsoft VS Code\\661626d0e7\\resources\\app";
const OFFICIAL = process.env.VSCODE_LOCALE_PACK ||
  "C:\\Users\\Administrator\\.vscode\\extensions\\ms-ceintl.vscode-language-pack-zh-hans-1.131.2026090407";

const keys = JSON.parse(fs.readFileSync(path.join(APP, "out", "nls.keys.json"), "utf8"));
const msgs = JSON.parse(fs.readFileSync(path.join(APP, "out", "nls.messages.json"), "utf8"));
const official = JSON.parse(fs.readFileSync(path.join(OFFICIAL, "translations", "main.i18n.json"), "utf8"));

function tierOf(mod) {
  if (/accessibility/i.test(mod)) return 4;
  if (/\/chat\/|^vs\/sessions\/|\/sessions\/|agentHost/i.test(mod)) return 0;
  if (/workbench\/browser\/parts\/|workbench\/contrib\/(explorer|files|search|scm|debug|terminal|extensions|notifications|welcome|statusbar|dialog)/.test(mod)) return 1;
  if (/^vs\/workbench\//.test(mod)) return 2;
  if (/^vs\/(platform|editor|base)\//.test(mod)) return 3;
  return 4;
}

const byEn = new Map();
const refs = [];
let i = 0;
for (const [mod, ks] of keys) {
  const off = (official.contents && official.contents[mod]) || {};
  for (const k of ks) {
    const en = msgs[i++];
    if (typeof en !== "string" || en.length === 0) { refs.push({ mod, key: k, en: "", off: off[k] || "" }); continue; }
    refs.push({ mod, key: k, en, off: off[k] || "" });
    let u = byEn.get(en);
    if (!u) { u = { en, tier: tierOf(mod), count: 0, mods: new Set(), auto: !/[A-Za-z]{2}/.test(en) }; byEn.set(en, u); }
    u.count++;
    u.mods.add(mod);
    if (tierOf(mod) < u.tier) u.tier = tierOf(mod);
  }
}

const units = [...byEn.values()].map(u => ({
  en: u.en, tier: u.tier, count: u.count, auto: u.auto,
  mods: [...u.mods].slice(0, 3)
}));

// 排序：层优先，层内按原顺序（Map 已保持首次出现顺序）
const order = new Map([...byEn.keys()].map((en, idx) => [en, idx]));
units.sort((a, b) => a.tier - b.tier || order.get(a.en) - order.get(b.en));

fs.mkdirSync(path.join(ROOT, "work"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "work", "units.json"), JSON.stringify({ units, refs }, null, 0));

const perTier = {};
for (const u of units) perTier[u.tier] = (perTier[u.tier] || 0) + (u.auto ? 0 : 1);
const chars = units.filter(u => !u.auto).reduce((s, u) => s + u.en.length, 0);
console.log(`键总数 ${refs.length} | 唯一英文 ${units.length} | 待翻译 ${units.filter(u => !u.auto).length} | 自动 ${units.filter(u => u.auto).length}`);
console.log(`各层待译条数: ${JSON.stringify(perTier)}`);
console.log(`待译英文总字符: ${chars.toLocaleString()}`);
console.log(`官方已有译文可参考: ${refs.filter(r => r.off).length} 条`);
