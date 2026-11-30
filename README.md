# Chinese But Microsoft (微软中文) Language Pack for Visual Studio Code

VS Code 的**微软式中文**语言包：逐词直译、保留英文语序、取词典第一义、滥用「被 / 进行 / 当…时」。

```
文件(F)  编辑(E)  选择(S)  视图(V)  去(G)  运行(R)  终点站(T)  帮助(H)
```

- 语言 ID：`microsoft-ch`，显示名「中文(微软)」
- 与官方「中文(简体)」语言包**可共存**，在命令面板 → Configure Display Language 里切换，重启生效
- 覆盖：核心界面 33,900 / 33,954 键（99.8%）；内置扩展 94 个翻译文件
- 规模：解压 2.8 MB，vsix 约 0.9 MB，纯文本无代码

## 已知边界

- 第三方扩展（C++、Python 等）的文案与诊断由各扩展自带的 `*.zh-cn.json` 提供，自定义语言 ID 匹配不到，会回落英文
- 编译器/语言服务的诊断原文（如 `expected a declaration`）不属于可本地化资源，任何语言包都翻不了
- `Alt`、`Ctrl`、`URL`、`HTTP` 这类标识符不翻译

## 翻译风格

规则与术语表见 [STYLE.md](STYLE.md)。核心几条：

1. 语序不动，状语调到最后
2. 取词典第一义：`in progress` → 在进步中、`collapse` → 塌陷、`artifact` → 人工制品、`terminal` → 终点站
3. 一律「被」字句；一律「您 / 此」；连接词铺开成「并且 / 或者 / 当…时 / 在…里面」
4. 标点沿用 VS Code 习惯：半角 `()`、`: `、`...`，引号用 `“”`
5. 占位符 `{0}`、`\n`、`$(icon)`、`command:` 链接一律原样保留
6. 菜单助记符：菜单栏写字面量 `文件(F)`，按钮写 `是(&&Y)`

## 重新构建

依赖：Node ≥ 20、本机已装 VS Code 1.148。

```bash
node tools/prepare.mjs        # 从 VS Code 安装目录提取英文原文并去重
node tools/make-batches.mjs   # 切成批次（外壳界面优先）
# 翻译 work/batches/*.json → work/out/*.json（每批跑 node tools/check-batch.mjs bNNNN 校验）
node tools/import-out.mjs     # 折叠进 work/zh.json（英文原文为键，可反复执行）
node tools/merge.mjs          # 生成 dist/stage 与 package.json
node tools/build.mjs          # 打包 vsix
code --install-extension dist/chinese-but-microsoft-<version>.vsix --force
node tools/rebuild-languagepacks.mjs   # 重建 %APPDATA%\Code\languagepacks.json 缓存
```

**升级必须同时改 `tools/package.template.json` 的 `version`**：VS Code 用 `md5(版本+uuid)` 做翻译缓存目录名，版本不变会一直吃旧缓存。

术语替换（如 `终端 → 终点站`）在 `tools/merge.mjs` 的 `TERM_OVERRIDES` 里加一行即可。

## 许可

译文骨架来自 [microsoft/vscode-loc](https://github.com/microsoft/vscode-loc)（MIT），见 `LICENSE.md` 与 `ThirdPartyNotices.txt`。
