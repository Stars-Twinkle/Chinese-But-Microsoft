# 开发说明

面向维护者。用户请看 [README.md](README.md)。

## 目录

```
tools/paths.mjs                探测本机 VS Code 应用目录与官方中文语言包（环境变量优先）
tools/prepare.mjs              从本机 VS Code 提取英文原文、去重、分层
tools/make-batches.mjs         切成翻译批次（外壳界面优先）
tools/check-batch.mjs          校验单批：条数、占位符、禁用词、JSON 结构
tools/import-out.mjs           把批次结果折叠进 work/zh.json
tools/merge.mjs                生成 dist/stage（main.i18n.json、扩展文件、package.json）
tools/build.mjs                打包 vsix（优先 vsce，失败回退内置 zip）
tools/rebuild-languagepacks.mjs 重建 %APPDATA%\Code\languagepacks.json 缓存
tools/verify-install.mjs       核对已安装包的覆盖率
tools/make-icon.py             生成 languagepack.png
STYLE.md                       翻译风格与术语表（给译者/子代理看）
work/zh.json                   译文源（英文原文 → 译文），可重复合并
```

`work/units.json`、`work/batches/`、`work/out/`、`dist/` 都是过程产物，不进仓库；译文源 `work/zh.json` 要提交。

## 环境

`prepare.mjs`、`merge.mjs`、`verify-install.mjs` 需要两样本机资源，`tools/paths.mjs` 会自动找：

- VS Code 的 `resources/app`（要含 `out/nls.keys.json`、`out/nls.messages.json`）
- 官方中文语言包 `ms-ceintl.vscode-language-pack-zh-hans-*`（提供骨架译文与 94 个内置扩展译文）

自动探测覆盖 `%LOCALAPPDATA%\Programs\Microsoft VS Code`、`%ProgramFiles%`、`A:` / `C:` 下的常见安装路径，以及 `where code` 解析出的安装根目录。找不到或想指定别的版本时用环境变量：

```powershell
$env:VSCODE_APP="A:\Program Files (x86)\Microsoft VS Code\fd90a6deb0\resources\app"
$env:VSCODE_LOCALE_PACK="$env:USERPROFILE\.vscode\extensions\ms-ceintl.vscode-language-pack-zh-hans-1.148.2026120321"
```

两者版本不一致没关系：官方包里没有的键会在合并时按「无译文」处理，覆盖率自然下降。**VS Code 升级后要重跑 `prepare.mjs`**，否则新版本新增的文案进不了 `work/units.json`。

## 重新构建

```powershell
node tools/prepare.mjs
node tools/make-batches.mjs
# 翻译 work/batches/*.json → work/out/*.json，每批用 node tools/check-batch.mjs bNNNN 校验
node tools/import-out.mjs
node tools/merge.mjs
node tools/build.mjs
code --install-extension dist\chinese-but-microsoft-<version>.vsix --force
node tools/rebuild-languagepacks.mjs
```

## 两个必须注意的坑

1. **每次改内容都要升 `tools/package.template.json` 的 `version`**。VS Code 用 `md5(扩展版本 + uuid)` 作为翻译缓存目录名（`%APPDATA%\Code\clp\`），版本不变会一直命中旧缓存，界面看不出任何变化。
2. **语言 ID 必须是合法 BCP-47 标签**。曾经用过 `microsoft-ch`，VS Code 在扩展详情页调用 `Number.toLocaleString()` 直接抛 `RangeError: Invalid language tag`，页面打不开。现在固定为 `zh-ms`（`zh` 语言 + `ms` 地区，数字/日期格式仍是中文）。

## 打包兜底路径

`build.mjs` 先找 `npx` / `npm exec` / `pnpm dlx` 调 `@vscode/vsce`，都没有就用内置 zip 手写 VSIX。手写路径有三条硬性要求，改它之前先看：

- 内容必须挂在 **`extension/`** 前缀下，否则 `code --install-extension` 会"安装成功"但装进去是空包；
- `extension.vsixmanifest` 的 `LocalizedLanguages` 要从 `package.json` 的 `contributes.localizations` 取，写死成旧的 `microsoft-ch` 会让语言包对不上；
- `[Content_Types].xml` 与 `extension.vsixmanifest` 放压缩包根目录。

需要走 vsce 时可用 `$env:VSCE_RUNNER="pnpm dlx"` 强制指定。

## 术语替换

批量口味调整改 `tools/merge.mjs` 里的 `TERM_OVERRIDES`，例如：

```js
const TERM_OVERRIDES = [
  [/终端/g, "终点站"],
];
```

它会对核心译文与 94 个内置扩展译文文件同时生效。

## 发布

```powershell
$env:VSCE_PAT="<Azure DevOps PAT，Marketplace 权限>"
npx @vscode/vsce publish --packagePath dist\chinese-but-microsoft-<version>.vsix
```

没有 `npx` 的机器用等价的 `pnpm dlx @vscode/vsce publish --packagePath ...`。

图标与官方语言包太像会被拒审（"icon is too similar to an existing icon"），换图后重发即可。
