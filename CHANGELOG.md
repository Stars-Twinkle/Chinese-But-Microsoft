# 更改日志

## 1.0.4

维护版本，界面文案与 1.0.3 相同，装完看起来不会变。

- 修复仓库内置打包器：VSIX 内容改挂到 `extension/` 前缀（原先装上去是空包），清单里的语言 ID 与 `package.json` 保持一致，`[Content_Types].xml` 的扩展名去掉前导点
- 开发脚本不再写死本机路径，clone 到任意机器都能直接构建

## 1.0.3

- 重写面向用户的说明：README 改为安装、切换、覆盖范围与限制（开发文档移到仓库的 `DEVELOPMENT.md`）
- 补充本项目的 MIT 许可证；上游 `vscode-loc` 的许可与说明单独存档为 `UPSTREAM-LICENSE.md`、`UPSTREAM-README.md`、`UPSTREAM-CHANGELOG.md`

## 1.0.2

- 换用自己的语言包图标（原先沿用官方中文包的图标，被市场判定"与已有图标过于相似"而拒审）

## 1.0.1

- 修复：语言 ID 由 `microsoft-ch` 改为合法的 BCP-47 标签 `zh-ms`。原来的 ID 会让 VS Code 在扩展详情页调用 `Number.toLocaleString()` 时抛 `RangeError`，导致页面打不开
- 语言显示名仍为「中文(微软)」

## 1.0.0

首个版本。

- 核心界面 33,900 / 33,954 键（99.8%）译为微软式中文，内置扩展 94 个翻译文件一并替换
- 语言 ID `zh-ms`，可与官方「中文(简体)」语言包共存，在「配置显示语言」里切换
- 菜单栏带助记提示：文件(F) 编辑(E) 选择(S) 视图(V) 去(G) 运行(R) 终点站(T) 帮助(H)
- 典型译法：`in progress` → 在进步中，`collapse` → 塌陷，`artifact` → 人工制品，`terminal` → 终点站，`peek` → 偷看，`composer` → 作曲家

### 已知限制

- 第三方扩展（C++、Python 等）的文案与诊断由各扩展自带的 `*.zh-cn.json` 提供，自定义语言 ID 匹配不到，会回落英文
- 编译器/语言服务的诊断原文（如 `expected a declaration`）不属于可本地化资源，无法翻译
- `Alt`、`Ctrl`、`URL`、`HTTP` 等标识符保持原样
