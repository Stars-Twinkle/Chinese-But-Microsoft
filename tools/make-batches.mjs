// 把 units 切成批次：外壳界面优先，按字符预算与条数上限分组
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const CHAR_BUDGET = Number(process.env.CHAR_BUDGET || 8000);
const MAX_ITEMS = Number(process.env.MAX_ITEMS || 160);
const LIMIT = Number(process.env.BATCH_LIMIT || 0); // 0 = 不限

const { units } = JSON.parse(fs.readFileSync(path.join(ROOT, "work", "units.json"), "utf8"));
const zhPath = path.join(ROOT, "work", "zh.json");
const done = fs.existsSync(zhPath) ? JSON.parse(fs.readFileSync(zhPath, "utf8")) : {};
const todo = units.filter(u => !u.auto && !done[u.en]);
console.log(`已有译文 ${Object.keys(done).length} 条，剩余待译 ${todo.length} 条`);

// 外壳界面：菜单、标题栏、活动栏、状态栏、命令、资源管理器/搜索/源代码管理/调试/终端 动作、常用编辑器命令
const SHELL = /workbench\/browser\/(parts|actions)\/|workbench\/contrib\/(welcome|watermark|menubar|statusbar|quickaccess)|workbench\/contrib\/(explorer|files|search|scm|debug|terminal)\/browser\/actions/;

const orig = new Map(units.map((u, i) => [u, i]));
const sorted = [...todo].sort((a, b) => {
  const sa = SHELL.test(a.mods.join(" ")) ? 0 : 1;
  const sb = SHELL.test(b.mods.join(" ")) ? 0 : 1;
  return sa - sb || a.tier - b.tier || (orig.get(a) ?? 0) - (orig.get(b) ?? 0);
});
console.log(`其中外壳界面优先的条目: ${todo.filter(u => SHELL.test(u.mods.join(" "))).length}`);

const dir = path.join(ROOT, "work", "batches");
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
fs.mkdirSync(path.join(ROOT, "work", "out"), { recursive: true });

const batches = [];
let cur = null;
for (const u of sorted) {
  const need = u.en.length + 8;
  if (!cur || cur.items.length >= MAX_ITEMS || (cur.chars + need > CHAR_BUDGET && cur.items.length > 0)) {
    cur = { items: [], chars: 0 };
    batches.push(cur);
  }
  cur.items.push({ id: cur.items.length + 1, en: u.en, shell: SHELL.test(u.mods.join(" ")) || undefined });
  cur.chars += need;
}

const write = LIMIT > 0 ? batches.slice(0, LIMIT) : batches;
const index = [];
write.forEach((b, n) => {
  const name = "b" + String(n + 1).padStart(4, "0");
  fs.writeFileSync(path.join(dir, name + ".json"), JSON.stringify({ batch: n + 1, name, items: b.items }, null, 0));
  index.push({ name, items: b.items.length, chars: b.chars, shell: b.items.some(i => i.shell) });
});
fs.writeFileSync(path.join(dir, "index.json"), JSON.stringify(index, null, 0));

const totalChars = write.reduce((s, b) => s + b.chars, 0);
const shellBatches = write.filter(b => b.items.some(i => i.shell)).length;
console.log(`批次数 ${write.length}（全部 ${batches.length}）| 条目 ${write.reduce((s, b) => s + b.items.length, 0)} | 字符 ${totalChars.toLocaleString()}`);
console.log(`其中外壳批次 ${shellBatches} 个 | 平均 ${Math.round(write.reduce((s, b) => s + b.items.length, 0) / write.length)} 条 / ${Math.round(totalChars / write.length)} 字符`);
