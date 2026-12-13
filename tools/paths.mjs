// 解析本机 VS Code 应用目录与官方中文语言包目录；环境变量优先，其余自动探测
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const NLS_KEYS = path.join("out", "nls.keys.json");
const LOCALE_PACK_PREFIX = "ms-ceintl.vscode-language-pack-zh-hans-";

function isApp(dir) {
  if (!dir) return false;
  try { return fs.existsSync(path.join(dir, NLS_KEYS)); } catch { return false; }
}

// 安装根目录下可能是 resources/app，也可能多一层提交哈希
function appUnder(root) {
  if (!root) return null;
  const direct = path.join(root, "resources", "app");
  if (isApp(direct)) return direct;
  let entries = [];
  try { entries = fs.readdirSync(root, { withFileTypes: true }); } catch { return null; }
  for (const e of entries) {
    if (!e.isDirectory()) continue;
    const nested = path.join(root, e.name, "resources", "app");
    if (isApp(nested)) return nested;
  }
  return null;
}

function codeCliRoot() {
  try {
    const out = execFileSync(process.platform === "win32" ? "where" : "which", ["code"], {
      encoding: "utf8", stdio: ["ignore", "pipe", "ignore"],
    });
    const first = out.split(/\r?\n/).map(s => s.trim()).filter(Boolean)[0];
    // <root>/bin/code.cmd 或 <root>/bin/code → 回到安装根目录
    return first ? path.resolve(path.dirname(first), "..") : null;
  } catch { return null; }
}

export function resolveApp({ required = true } = {}) {
  if (process.env.VSCODE_APP) {
    if (isApp(process.env.VSCODE_APP)) return process.env.VSCODE_APP;
    throw new Error(`VSCODE_APP 指向的目录里没有 ${NLS_KEYS}：${process.env.VSCODE_APP}`);
  }
  const local = process.env.LOCALAPPDATA;
  const pf = process.env.ProgramFiles;
  const pf86 = process.env["ProgramFiles(x86)"];
  const roots = [
    local && path.join(local, "Programs", "Microsoft VS Code"),
    pf86 && path.join(pf86, "Microsoft VS Code"),
    pf && path.join(pf, "Microsoft VS Code"),
    "A:\\Program Files (x86)\\Microsoft VS Code",
    "C:\\Program Files\\Microsoft VS Code",
    "C:\\Program Files (x86)\\Microsoft VS Code",
    codeCliRoot(),
  ].filter(Boolean);
  for (const root of roots) {
    const app = appUnder(root);
    if (app) return app;
  }
  if (!required) return null;
  throw new Error(
    "找不到 VS Code 的 resources/app（含 out/nls.keys.json）。请设置环境变量 VSCODE_APP 指向它，例如：\n" +
    '  $env:VSCODE_APP="A:\\Program Files (x86)\\Microsoft VS Code\\fd90a6deb0\\resources\\app"'
  );
}

function versionOf(dir) {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
    return String(pkg.version || "");
  } catch { return ""; }
}

export function resolveLocalePack({ required = true } = {}) {
  if (process.env.VSCODE_LOCALE_PACK) {
    if (fs.existsSync(path.join(process.env.VSCODE_LOCALE_PACK, "translations", "main.i18n.json")))
      return process.env.VSCODE_LOCALE_PACK;
    throw new Error(`VSCODE_LOCALE_PACK 指向的目录里没有 translations/main.i18n.json：${process.env.VSCODE_LOCALE_PACK}`);
  }
  const extRoot = path.join(process.env.USERPROFILE || process.env.HOME || "", ".vscode", "extensions");
  let dirs = [];
  try {
    dirs = fs.readdirSync(extRoot, { withFileTypes: true })
      .filter(e => e.isDirectory() && e.name.startsWith(LOCALE_PACK_PREFIX))
      .map(e => path.join(extRoot, e.name))
      .filter(d => fs.existsSync(path.join(d, "translations", "main.i18n.json")));
  } catch { /* 无扩展目录 */ }
  if (dirs.length) {
    // 版本号大的优先，版本相同取最新修改的
    dirs.sort((a, b) => {
      const va = versionOf(a), vb = versionOf(b);
      if (va !== vb) return va < vb ? 1 : -1;
      return fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs;
    });
    return dirs[0];
  }
  if (!required) return null;
  throw new Error(
    "找不到官方中文语言包（ms-ceintl.vscode-language-pack-zh-hans-*）。请在 VS Code 里安装「中文(简体)」语言包，或设置环境变量 VSCODE_LOCALE_PACK 指向其目录。"
  );
}
