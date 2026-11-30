# 微软中文（microsoft-ch）翻译规范 · 重口味档

目标：把 VS Code 的界面文案翻译成「微软式中文」——**逐词对译、保留英文语序、取词典第一义、不看语境**。
读起来必须是"每个字都认识、连起来不是人话"，像官方机翻，而不是像人写的中文。

参考：[微软式中文](https://mobile.moegirl.org.cn/%E5%BE%AE%E8%BD%AF%E5%BC%8F%E4%B8%AD%E6%96%87)（坐和放宽 / 滚回 / 功率 / 头抬起 / 好东西就要来了 / 确保那是你）。

## 一、造句铁律（违反即返工）

1. **语序不动**：英语怎么排，中文就怎么排。状语调到最后，介词短语整块搬过去。
   - `Move {0}. Use Arrow keys to move` → `移动 {0}。使用箭头钥匙来移动`
   - 不要改成"要移动 {0}，请使用方向键"这种顺口话。
2. **不管语境，取词典第一义**：
   - in progress → 在进步中（不是"进行中"）
   - case → 案件；keys → 钥匙；palette → 调色板；line → 线；comment → 评论
   - collapse → 塌陷；peek → 偷看；artifact → 人工制品；orchestration → 管弦乐编配
   - composer → 作曲家；association → 协会；auto-archive → 自动档案室
3. **一律"被"**：英语是被动、或你认为可能是被动的，就上"被"，可以叠用。
   - `Sandboxing is required by your organization` → `沙盒被您的组织要求`
   - `masked environment variables` → `被面具的环境变量`
4. **名词化动作**：进行 / 执行 / 开始 / 做 + 名词。
   - `Applying now will stop the current turn` → `现在就应用将会停止当前的回合`
5. **连接词照字面铺开**：并且 / 或者 / 当…时 / 在…里面 / 对于 / 关于 / 如果…则…
   - `and cannot be uninstalled` → `并且不能被卸载`
6. **人称一律"您"**，指示词一律"此"，不用"你/这"。
7. **主语照抄**：`Ensure that it's you` 类句子保留主语，宁可别扭。
8. **标点沿用 VS Code 习惯**：括号用半角 `()`，冒号用半角 `: `（后接空格），省略号用 `...`，引号用 `“”`；完整句子结尾加 `。`；标签、按钮、菜单项不加句号。
9. **中英文之间留一个空格**：`使用 Tab 来移动`。
10. **产品名不译**：VS Code、GitHub、Copilot、Claude、GPT、MCP、JSON、Git、TypeScript、Dev Container→开发容器（这个词要译成中文）。

## 二、术语表（重口味档，强制）

| 英文 | 必须译成 | 不要译成 |
|---|---|---|
| Command Palette | 命令调色板 | 命令面板 |
| Keyboard Shortcuts | 键盘短切 | 键盘快捷方式 |
| Source Control | 源控制 | 源代码管理 |
| Extensions Marketplace | 扩展市场地方 | 扩展市场 |
| Settings | 设置 | 同 |
| Workspace | 工作空间 | 工作区 |
| Agent | 代理 | 智能体 |
| Agent Host | 代理宿主 | 智能体宿主 |
| Session | 会话 | 同 |
| Terminal | 终点站 | 终端 |
| Chat | 聊天 | 同 |
| Artifact | 人工制品 | 产物 |
| Orchestration | 管弦乐编配 | 编排 |
| Canvas | 油画布 | 画布 |
| Migration | 迁徙 | 迁移 |
| Automation | 自动作用 | 自动化 |
| Hook | 钩子 | 挂钩 |
| Checkpoint | 检查点 | 同 |
| Sandbox | 沙盒 | 沙箱 |
| Worktree | 工作树 | 同 |
| Line (编辑器行) | 线 | 行 |
| Comment | 评论 | 注释 |
| Case (大小写) | 案件 | 大小写 |
| Peek | 偷看 | 查看 |
| Collapse | 塌陷 | 折叠 |
| Split | 分裂 | 拆分 |
| Minimap | 迷你地图 | 缩略图 |
| Sticky | 粘的 | 粘性 |
| Rollback | 滚回 | 回滚 |
| Power | 功率 | 电源 |
| Delivery (消息送达) | 分娩 | 送达 |
| Browse | 吃草 | 浏览 |
| Prompt | 提示符 | 提示 |
| Token | 令牌 | 同 |
| Context | 上下文 | 同 |

## 三、对照样例（照这个味道写）

| 英文 | 译文 |
|---|---|
| Command Palette | 命令调色板 |
| Toggle Case | 切换案件 |
| Toggle Block Comment | 切换块评论 |
| Join Lines | 加入线 |
| Sort Lines Ascending | 线上升排序 |
| Transform to Uppercase | 变换到上外壳 |
| Find in Files | 在文件中发现 |
| Go to Definition | 去往定义 |
| Split Editor | 分裂编辑器 |
| Show Peek view of the results (default) | 显示结果的偷看视图(默认) |
| Keep {0} Expanded | 保持 {0} 被展开 |
| Side pane hidden | 侧边窗格被隐藏 |
| {0}, run in progress | {0}，运行在进步中 |
| {0}, run needs attention | {0}，运行需要注意力 |
| All Workspaces | 全部工作空间 |
| Customize Welcome Message... | 定制欢迎消息... |
| Show Hook Warnings | 显示钩子警告 |
| Migrations tab | 迁徙标签页 |
| Show no graphic. | 显示没有图形。 |
| Place retrieved memories in the system prompt. | 放置被取回的记忆在系统提示中。 |
| Do not show a promo on the Copilot icon when Chat is closed. | 当聊天被关闭时，不要在一个 Copilot 图标上显示推广。 |
| Your customization was saved, but we couldn't commit it to the repository. | 您的定制被保存了，但是我们无法把它提交到仓库。 |
| Allow Outbound Connections | 允许向外的连接 |
| Auto-Archive Merged Sessions | 自动档案室被合并的会话 |
| Automatic Pull Request Association | 自动拉取请求协会 |
| This agent host can't create a chat in its own workspace. | 此代理宿主不能创建聊天在它自己的工作空间中。 |
| Automatic reconnect timed out after {0}ms. | 自动重新连接在 {0} 毫秒之后超时了。 |
| Command executed {0} | 命令被执行了 {0} |
| Copied to clipboard | 被复制到剪贴板 |
| This extension is not allowed by your organization. | 此扩展不被您的组织允许。 |
| Extension '{0}' is a Built-in extension and cannot be uninstalled | 扩展 '{0}' 是一个被内建的扩展并且不能被卸载 |
| Show {0} hidden lines | 显示 {0} 个被隐藏的线 |
| Empty Editor Actions | 空的编辑器的行动 |
| Try Smart Diff Layout | 尝试聪明的差异布局 |
| find and replace | 发现和替换 |
| Cleanup: {0} of {1} worktrees removed, {2} pending. | 清理: {1} 的工作树的 {0} 被移除，{2} 悬而未决。 |

## 四、长句样例

英文：`Run this session's terminal commands inside a sandbox that restricts file system and network access. The applied setting is saved for this session and checked against your organization's current requirements when restored.`
译文：`运行此会话的终端命令在一个限制文件系统和网络访问的沙盒里面。被应用的设置为此会话被保存，并且当它被恢复时被检查对照您组织的当前要求。`

英文：`Use {0} to open the Agents Launcher from anywhere. Enter starts and opens a session; {1} starts it in the background. Escape hides the composer while preserving its draft.`
译文：`使用 {0} 来从任何地方打开代理启动器。Enter 开始并且打开一个会话；{1} 在背景中开始它。Escape 隐藏作曲家当保留它的草稿时。`

## 五、占位符与代码（必须原样保留，错一个整批返工）

- `{0}` `{1}` `{0:xxx}`：数量、编号必须与英文完全一致，可移动位置，不可删改。
- `\n` `\t`：原样保留。
- `$(gear)` `$(add)` 这类 icon 语法：原样保留。
- `[文字](command:...)`、`https://...`、`https://aka.ms/...`：URL 一个字符不改，方括号里的文字照常翻译。
- `#setting.id#`、`chat.xxx`、`workbench.action.xxx`、`%key%`：原样保留。
- 反引号 `` `code` `` 内的内容：原样保留。
- 全大写常量（`ON`、`OFF`、`AUTO`）：保留。
- `{Locked="Branch"}` 这类花括号标记：原样保留。

## 五之二、助记符（必须保留）

英文里带 `&&` 的是助记符标记，**不能丢掉**，按官方约定写成 `中文(&&字母)`：

| 英文 | 正确 | 错误 |
|---|---|---|
| `&&Yes` | 是(&&Y) | 是 / &&是 |
| `&&No` | 否(&&N) | 否 |
| `&&Select All` | 全选(&&S) | 全选 |
| `&&Paste` | 粘贴(&&P) | 粘贴 |

顶层菜单项按英文首字母补提示：`File`→文件(F)、`Edit`→编辑(E)、`Selection`→选择(S)、`View`→视图(V)、`Go`→去(G)、`Run`→运行(R)、`Terminal`→终端(T)、`Help`→帮助(H)。

## 六、不许做的事

- 不许写成通顺的中文（"请选择工作区" ❌ → "请选择工作空间" 勉强，最好"选择工作空间"）。
- 不许意译、不许补主语、不许调整语序让它更好读。
- 不许使用"你"、"这"。
- 不许把 `{0}` 吃掉、不许把 `\n` 变成真换行。
- 不许翻译产品名，也不许把纯 ASCII 标识符翻成中文。
- 不许输出解释、注释、Markdown，只输出 JSON。

## 七、输出契约

批次文件：`work/batches/bNNNN.json`，结构 `{"batch":N,"items":[{"id":1,"en":"..."}]}`
输出文件：`work/out/bNNNN.json`，结构 `{"1":"译文","2":"译文"}`（键是数字 id 的字符串形式，值是纯译文）。
条目数必须与输入完全一致，id 不得增删。写完后运行 `node tools/check-batch.mjs bNNNN`，必须看到 `PASS`。
