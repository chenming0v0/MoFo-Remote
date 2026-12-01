# 286：Oreach 手机界面高保真布局与视觉收敛

## 基线与范围

依据 `control2/tasks/286-oreach-phone-visual-parity.md`、`CLOUD-ONLY.md`、D025、276 实施/验证报告与 280 原图审阅报告。原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读；直接复看 280 归档中的 390×844 手机深色设备空态、服务器页、协助页 reference/app PNG。任务明确允许的明确请求/对方批准流程保持原样。

Oreach worktree：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-286-phone-visual`；分支 `codex/oreach-phone-visual-parity`；基线 SHA `93d54089ed48891df6c08448c60d780b04923979`。父仓其他并行修改保持原状。开工时 worktree 干净、目标四个 UI 文件无差异；`git diff --check` 通过。四个目标文件均为 UTF-8/LF，无 CRLF 或孤立 CR。

## 实施方案

1. 在共享手机组件中修复 `LargeTitle` 末端 `PillButton` 的宽度测量：让按钮按图标与文字内容自然取宽，保持点击包装和 40dp 高度。
2. 通过共享可滚动手机页容器按可用视口宽高设置横向间距：竖屏 16dp、横屏 42dp。仅用于设备、服务器、协助三页。
3. 设备空态保留真实空态主视觉与登录动作，移除原型未显示的额外“如何添加设备”链接；调整玻璃层为参考图可见的蓝色渐变与亮边。
4. 协助本机 ID 增加可折行断点并适配卡片宽度；把旧“验证码”说明改为对方明确批准的实际流程，同时保留现有控件和状态动作。
5. 只改任务指定四个 Phone UI 源文件；以临时 Python 几何/文案合同夹具检查 pill 自然宽、390px 竖屏/横屏边距、ID 在卡片内容边界内可读及旧文案清除，并复核设备空态和 276 交互相关调用仍在。

## 实际差异与后续验证

初始源码与原图对应：标题按钮的内容 Row 使用 `fillMaxSize()`，在 390px 手机页拉伸；三个页面固定 16dp 内边距；空态有额外链接且玻璃覆盖偏灰；协助页 ID 使用不可断行长串的 22sp 文本，旧标签为“验证码”。现已在四个指定文件完成修复：

- `PhoneComponents.kt`：共享 `PhonePageColumn` 按横竖视口选择 42dp/16dp 边距；pill 保留40dp高度与点击包装，内容按图标/文字自然取宽。
- `PhoneDevicesPage.kt`：空态仍显示真实“还没有可控设备”信息和登录动作，移除额外“如何添加设备”入口；玻璃卡片改为蓝色渐变并增加亮边。
- `PhoneServersPage.kt`：接入共享页面容器，保留添加服务器动作与页面状态。
- `PhoneAssistPage.kt`：本机 ID 文本添加每8字符一个零宽断行点并缩至18sp；复制仍使用原始 ID；标签/说明更新为“批准方式 / 由对方明确批准”，保留刷新动作、最近/收藏入口、协助查询和批准动作。

临时静态夹具 `C:/Users/HEI/.fastctx/world/conversations/codex-8b548f32/scratch/verify_286.py` 通过：390px 下 pill 估算宽86dp、标题剩余约256dp；390px 竖屏内容宽358dp；844px 横屏左右各42dp、内容宽760dp；32字符 ID 在238dp文本列内具有8字符断行点且原值复制；设备空态与设备筛选/刷新/加载更多、服务器新增、协助查询/最近/收藏/批准等原有源码调用合同均保留。目标四文件仍为LF，`git diff --check` 与提交差异检查通过，变更路径恰为任务允许的四个 Phone UI 文件。

Oreach 分支 `codex/oreach-phone-visual-parity` 已提交 `209aa6ccdb7178cef5b05384f705e950f4f3e964`（`fix: 收敛手机界面视觉布局`）；提交后 worktree 干净，未推送。按 `CLOUD-ONLY.md` 未在本机运行 Gradle/Kotlin/Java/Android/浏览器。148 项交互、111 张业务图、64 组对照图门槛保持原值；下一步由主代理推送此 SHA，执行同 SHA 云端验收并基于新原图复审。当前仅有静态几何/文案合同证据，云端截图与像素验收待完成。
