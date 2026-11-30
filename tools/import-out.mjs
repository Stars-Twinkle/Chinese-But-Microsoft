// 把所有已完成的批次输出折叠进 work/zh.json（英文原文 → 译文），支持断点续跑
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const zhPath = path.join(ROOT, "work", "zh.json");
const zh = fs.existsSync(zhPath) ? JSON.parse(fs.readFileSync(zhPath, "utf8")) : {};

const before = Object.keys(zh).length;
const outDir = path.join(ROOT, "work", "out");
const bDir = path.join(ROOT, "work", "batches");
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

let folded = 0, skipped = 0;
for (const f of fs.readdirSync(outDir).filter(f => /^b\d{4}\.json$/.test(f))) {
  const bf = path.join(bDir, f);
  if (!fs.existsSync(bf)) { skipped++; continue; }
  const batch = JSON.parse(fs.readFileSync(bf, "utf8"));
  let out;
  try { out = JSON.parse(fs.readFileSync(path.join(outDir, f), "utf8").replace(/^\uFEFF/, "")); }
  catch { skipped++; continue; }
  for (const it of batch.items) {
    const v = out[String(it.id)];
    if (typeof v === "string" && v.trim()) { zh[it.en] = v; folded++; }
  }
}
fs.writeFileSync(zhPath, JSON.stringify(zh));
console.log(`折叠 ${folded} 条（批次文件缺失 ${skipped} 个）| zh.json 累计 ${Object.keys(zh).length} 条（原有 ${before}）`);
