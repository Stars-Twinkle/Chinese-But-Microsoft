// 校验一个（或全部）批次的翻译输出：条数、占位符、禁用词、未翻译残留
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const BATCH = process.argv[2];

const ALLOW_SAME = new Set([
  "Copilot", "GitHub", "Git", "VS Code", "JSON", "JSONC", "TypeScript", "JavaScript",
  "Python", "C++", "C#", "HTML", "CSS", "SCSS", "LESS", "Markdown", "Docker", "WSL",
  "SSH", "HTTP", "HTTPS", "URL", "URI", "API", "AI", "MCP", "CLI", "UI", "ID", "OK",
  "Enter", "Escape", "Tab", "Shift", "Alt", "Ctrl", "Home", "End", "AHP", "PDF"
]);

function phTokens(s) {
  const out = [];
  const push = re => { for (const m of s.matchAll(re)) out.push(m[0]); };
  push(/\{\d+(?::[^}]*)?\}/g);
  push(/\$\{[^}]*\}/g);
  push(/\$\([^)]*\)/g);
  push(/\\n|\\t/g);
  push(/\[[^\]]*\]\([^)]*\)/g);
  push(/https?:\/\/[^\s)\]]+/g);
  push(/#[A-Za-z][\w.]*#/g);
  push(/`[^`]*`/g);
  push(/\{\{[^}]*\}\}/g);
  push(/%[A-Za-z][\w.-]*%/g);
  push(/[\w.-]+\(\)/g);
  return out.sort();
}

function keyTokens(s) {
  // 保留英文里的 identifier 样式词，用于检测"该保留却没保留"的情况
  return (s.match(/[A-Za-z][A-Za-z0-9_.]{3,}/g) || []).filter(w => !/^[a-z]/.test(w));
}

function validateOne(name) {
  const bf = path.join(ROOT, "work", "batches", name + ".json");
  const of = path.join(ROOT, "work", "out", name + ".json");
  const errs = [];
  if (!fs.existsSync(of)) return { name, errs: ["缺少输出文件 " + of] };
  let batch, out;
  try { batch = JSON.parse(fs.readFileSync(bf, "utf8")); } catch (e) { return { name, errs: ["批次文件坏了"] }; }
  try { out = JSON.parse(fs.readFileSync(of, "utf8").replace(/^\uFEFF/, "")); } catch (e) { return { name, errs: ["输出不是合法 JSON: " + e.message] }; }

  const ids = batch.items.map(i => String(i.id));
  const got = Object.keys(out);
  if (got.length !== ids.length) errs.push(`条数不符: 需要 ${ids.length}, 得到 ${got.length}`);
  for (const id of ids) {
    const zh = out[id];
    if (typeof zh !== "string" || zh.trim() === "") { errs.push(`#${id} 缺失或为空`); continue; }
    const item = batch.items.find(i => String(i.id) === id);
    const en = item.en;
    const pe = phTokens(en), pz = phTokens(zh);
    if (pe.join("|") !== pz.join("|")) errs.push(`#${id} 占位符不一致\n    EN: ${pe.join(" ")}\n    ZH: ${pz.join(" ")}\n    原文: ${en}\n    译文: ${zh}`);
    if (/你/.test(zh)) errs.push(`#${id} 用了"你" → 必须"您"`);
    if (zh === en && /[A-Za-z]{3,}/.test(en) && !ALLOW_SAME.has(en.trim())) errs.push(`#${id} 没有翻译: ${en}`);
    for (const w of keyTokens(en)) {
      if (!/^[A-Z]/.test(w)) continue;
      if (!zh.includes(w) && !/^[A-Z][a-z]/.test(w) === false) { /* 仅提示 */ }
    }
    if (/[\u4e00-\u9fa5]/.test(en) && zh === en) errs.push(`#${id} 原文已含中文却未改动`);
  }
  return { name, errs };
}

function main() {
  const names = BATCH ? [BATCH]
    : fs.readdirSync(path.join(ROOT, "work", "batches")).filter(f => /^b\d{4}\.json$/.test(f)).map(f => f.replace(".json", ""));
  let bad = 0, total = 0;
  const allErrs = [];
  for (const n of names) {
    const r = validateOne(n);
    total++;
    if (r.errs.length) { bad++; allErrs.push(r); }
  }
  if (!bad) { console.log(`PASS ${names.length} 批全部通过`); return; }
  for (const r of allErrs) {
    console.log(`FAIL ${r.name} (${r.errs.length} 处)`);
    r.errs.slice(0, 12).forEach(e => console.log("  - " + e));
    if (r.errs.length > 12) console.log(`  ... 还有 ${r.errs.length - 12} 处`);
  }
  console.log(`\n合计 ${bad}/${total} 批有问题`);
  if (BATCH) process.exit(1);
  process.exit(2);
}

main();
