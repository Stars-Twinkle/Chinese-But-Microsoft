# 开发说明

面向维护者。用户请看 [README.md](README.md)。

## 目录

```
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

## 重新构建

```bash
node tools/prepare.mjs
node tools/make-batches.mjs
# 翻译 work/batches/*.json → work/out/*.json，每批用 node tools/check-batch.mjs bNNNN 校验
node tools/import-out.mjs
node tools/merge.mjs
node tools/build.mjs
code --install-extension dist/chinese-but-microsoft-<version>.vsix --force
node tools/rebuild-languagepacks.mjs
```

## 两个必须注意的坑

1. **每次改内容都要升 `tools/package.template.json` 的 `version`**。VS Code 用 `md5(扩展版本 + uuid)` 作为翻译缓存目录名（`%APPDATA%\Code\clp\`），版本不变会一直命中旧缓存，界面看不出任何变化。
2. **语言 ID 必须是合法 BCP-47 标签**。曾经用过 `microsoft-ch`，VS Code 在扩展详情页调用 `Number.toLocaleString()` 直接抛 `RangeError: Invalid language tag`，页面打不开。现在固定为 `zh-ms`（`zh` 语言 + `ms` 地区，数字/日期格式仍是中文）。

## 术语替换

批量口味调整改 `tools/merge.mjs` 里的 `TERM_OVERRIDES`，例如：

```js
const TERM_OVERRIDES = [
  [/终端/g, "终点站"],
];
```

它会对核心译文与 94 个内置扩展译文文件同时生效。

## 发布

```bash
$env:VSCE_PAT="<Azure DevOps PAT，Marketplace 权限>"
npx @vscode/vsce publish --packagePath dist\chinese-but-microsoft-<version>.vsix
```

图标与官方语言包太像会被拒审（"icon is too similar to an existing icon"），换图后重发即可。
