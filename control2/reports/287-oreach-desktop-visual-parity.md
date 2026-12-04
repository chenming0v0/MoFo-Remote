# 287：Oreach 桌面界面高保真布局与可用状态表达

## 方案与边界

本任务依据 `control2/tasks/287-oreach-desktop-visual-parity.md`、D025、STATE、CLOUD-ONLY、276 报告及 280 审图报告执行。实现仅在 `.temp/agent-worktrees/oreach-287-desktop-visual` 的 `codex/oreach-desktop-visual-parity` 分支上进行，预期基线为 `93d54089ed48891df6c08448c60d780b04923979`。仅改 Oreach `DesktopComponents.kt`、`DesktopSettingsPage.kt`、`DesktopAssistPage.kt`，并在父仓维护本报告；不推送，不运行本机 Gradle/Kotlin/Java、应用、浏览器或 UI，不改 preview adapter/workflow、Android、ABI、依赖锁及其他 worktree。

实施步骤：

1. 核对三个目标文件当前逻辑、worktree Git 状态、目标文件换行符及修改前 diff。
2. 将 `DPageColumn` 的整体宽度上限设为内容宽度 820dp 加水平内边距 88dp，使扣除两侧 44dp 后的内容最大宽度为 820dp，视口不足时随可用宽度收缩。
3. 让协助页本机设备 ID 可完整折行显示，并保留使用原始 ID 的复制动作；移除过时的验证码展示与无效刷新入口，保留 D025 的明确请求/本机批准路径及 276 的最近记录、收藏和单条忘记操作。
4. 设置页将未接入的开机启动和防休眠显示为禁用/未接入状态，不提供会写入偏好但不执行平台操作的开关；外观选项按原型仅显示浅色、深色，保留现存系统主题值不被页面初始化或自动改写。
5. 用临时 Python 几何与源码合同夹具校验 1440px 主列、较窄视口、设备 ID 折行/复制、未接入状态、主题状态和 276 最近/收藏入口；检查限定路径、差异和 LF 行尾。
6. 仅提交三个获准源码路径，完成后在本报告记录提交和验证结果；同 SHA 云端截图/视觉复核留待主代理执行。

## 修改前核对

- worktree：`.temp/agent-worktrees/oreach-287-desktop-visual`
- 分支：`codex/oreach-desktop-visual-parity`
- HEAD：`93d54089ed48891df6c08448c60d780b04923979`
- 修改前 worktree 干净，`git diff --check` 通过。
- 三个目标 Kotlin 文件均为 LF，无 CRLF 或 lone-CR。
- `DPageColumn` 当前在 820dp 宽度上限内应用左右各 44dp 内边距，导致可见内容列约 732dp。
- `DesktopAssistPage.kt` 当前有最近记录清除、收藏切换、单条忘记入口；本机 ID 复制使用原始字符串。现有设备行将 ID 限为单行并省略，验证码行仍显示“暂未接入”并提供无实现的刷新按钮。
- `DesktopSettingsPage.kt` 目前把开机自启和防休眠的布尔偏好呈现为可交互开关；本任务不接入平台行为，因此将其改为明确状态展示。外观当前有浅色、深色、跟随系统三项。

## 实施与验证

- Oreach 提交：`e092024c40485f4ce720d93f7d1d98bed25d9a74`（`fix: 修正桌面布局与未接入状态`），基于指定基线，仅含上述三个目标源码路径；分支 `codex/oreach-desktop-visual-parity`，提交后 worktree 干净，未推送。
- `DPageColumn` 的整体上限设为 908dp（820dp 内容加水平各 44dp 内边距）；父视口不足时由 Compose 约束自动收缩。Python几何夹具计算 1440/960dp 视口内容宽度为 820dp，840/720/400dp 分别为 752/632/312dp。
- 协助页移除“验证码/暂未接入”和无效刷新动作。本机 ID 在显示字符串中每四字符加入零宽断点并允许自然换行；复制动作继续取未处理的 `model.host.id`。D025 的账号选择、请求与本机批准说明保持；276 的最近记录清除、收藏切换、单条忘记和最近项连接保持。
- 开机自启、防休眠显示“当前桌面平台暂未接入 / 未接入”，不再显示可写偏好但不执行平台动作的开关。默认主题控件显示浅色/深色；若用户原本选择 `ThemeMode.System`，仍保留并显示该选项，页面不自动修改当前主题。D019 主动显示密码逻辑位于其他文件，本提交未改动。
- 临时脚本 `C:/Users/HEI/.fastctx/world/conversations/codex-855e470d/scratch/verify_287.py` 通过：几何夹具、长ID断点与原值复制、验证码文案移除、未接入状态无开关、System 主题保留、276最近/收藏合同及变更路径白名单。
- `git diff --check` 通过；三个文件均为 LF，无 CRLF/lone-CR；提交只含授权的三个路径。
- 按 `CLOUD-ONLY.md` 未运行本机 Gradle/Kotlin/Java、应用、浏览器或 UI。新 SHA `e092024c40485f4ce720d93f7d1d98bed25d9a74` 尚无同 SHA 云端构建截图和像素复核；由主代理后续按既有门槛完成。没有降低 148 交互、111 业务图或 64 组三联图门槛。
