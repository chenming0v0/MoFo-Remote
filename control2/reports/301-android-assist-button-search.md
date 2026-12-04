# 301：Android host 协助窗口按钮定位修复

已在独立分支提交 `d02e0d57795dc30aba5410db02a248eaef4fbd2e`（`test: 修复 Android 协助按钮滚动定位`）。本次实际修复半程无条件反向、同步手势耗时、UiAutomator隐含等待及命中结果被丢弃的问题，并补足逐次查找观测。七轮真实host监听及后续媒体验收仍须新GitHub-hosted run确认。

## 方案、路径owner与基线

实施前完整读取任务301、293报告、任务272与CLOUD-ONLY，核对CloudUiScroll、CloudMediaUi、ProductionHostDeviceHarness及ControlSessionsPanel实际逻辑，先在本报告写方案再改源码。

- 创建时Oreach本地dev精确HEAD：`438770eaec249bf17c832ca1a68ce930d582e7b3`；原工作树及修改前diff为空，两个原目标文件均为LF。基线已包含293整合`8858a0f`与引导语义修复`438770e`。
- 新worktree：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-301-assist-button`；分支：`codex/oreach-assist-button-search`。
- 本任务owner仅为下列5个Android instrumentation源/测试文件与父仓本报告。production UI、workflow、主代理拥有的媒体client测试名单保持只读。
- 原方案顺序：复用293精确archive追踪容器/动作 → 单一10秒预算内按视窗进展搜索 → 记录白名单诊断 → 假时钟/内存夹具和静态验证 → 限定路径提交。注册30秒、审批、场景列表与可点击祖先约束保留。

## 新确认的原因

复用 `C:/Users/HEI/.fastctx/world/conversations/codex-0dfe2a6b/scratch/pair-293/artifact-15517147195.zip`，SHA256再次核对为 `d277a44a26de1ff6daa66290d1f4c4d0e0e74e2c48ade22357d4baded4270a2c`。来源仍为run46690853822/attempt1、SHA d3fcf573，身份和8次执行的完整取证见293报告。本次没有重复下载该包或重写293报告。

1. **固定半程反向抹掉了尚未完成的下探。** 七轮都在目标未命中时因前半5秒耗尽回滑，未检查内容是否仍在移动或是否到达底部。真实日志共31次滑动，从`Swiping`到下一条`Waiting`记录耗时为1639–3593ms；普通五轮下探3次/回滑2次，音频两轮下探2次/回滑1次。
2. **外层deadline没有约束库内部调用。** 依赖UiAutomator2.3.0的`InteractionController.swipe`每步调用`injectInputEvent(event, true)`，30步逐点同步注入；UiDevice查询与UiObject2属性读取还会触发默认10秒idle等待。旧代码只在这些调用之间判断时间，因此纸面10秒不是每个库调用的时间约束。
3. **查找返回值被丢弃。** 旧`tapText`调用find后不使用结果，随后用剩余时间重新await。当find已经找到节点却耗尽预算时，第二次零预算等待不会检查节点，直接失败。
4. **没有证据支持“x落点越界”或“选错嵌套容器”。** 七份末态XML的主要ScrollView均为`[0,394][1080,1687]`，旧x=54和y=652/1429都在容器内，现场只有一个可见滚动容器；PNG仍显示页面上部。生产`App.kt:145`在协助页后部挂ControlSessionsPanel，该面板在`ControlSessionsPanel.kt:24`按已注册controls创建按钮。旧artifact没有每次滑动后的层级，仍不能断言当时该面板已经挂载；新版诊断专门区分这一点。

为核实第2项，只下载只读的[UiAutomator2.3.0源码包](https://dl.google.com/dl/android/maven2/androidx/test/uiautomator/uiautomator/2.3.0/uiautomator-2.3.0-sources.jar)，94,344字节，SHA256 `e2073bbf776baf17ffe232e2eb38a158d93a4d5911eff48a1a5bb9025f8d005a`；未执行Java、未修改依赖。

## 实际实现

下表路径相对于上述worktree；共5个文件，原CloudMediaUi除tapText函数之外逐字节不变。

| 文件 | 变更 |
|---|---|
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/CloudUiScroll.kt` | By查询与属性读取作用域内把idle timeout设为0并finally恢复；最大可见滚动容器优先，每轮重取。用UiObject2异步手势替换逐点同步注入，按180ms规划手势，留300ms稳定与100ms复查预算；预算不足不发新手势。 |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/CloudUiSearch.kt` | 独立可测试查找循环。布局变化就继续同向下探；连续两次不同落点无变化才反向，反向同样无变化则结束。目标已出现但不可点击时原地等待。缺失/失效容器及不完整采样均不能证明到达边界。 |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/CloudUiSearchTrace.kt` | 每次查找生成UUID文件，记录固定阶段、耗时、目标命中、候选/选中容器边界、手势坐标、布局变化、采样完整性及可见注册控件计数。几何/类别签名仅留内存；不序列化原始文本或节点对象。 |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt` | 使用同一剩余deadline直接消费find返回的可点击祖先；取消二次await。点击前重核全部祖先enabled、节点是否仍可点击及deadline；截图导致重组时重新定位，且不再开启新的等待预算。 |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/CloudUiSearchTest.kt` | 12个Kotlin定向回归：假时钟/视窗驱动实际循环，加上idle配置在成功/异常时的恢复检查。仅添加，等待云端编译运行。 |

默认主落点为容器宽度20%，无变化时用50%复核，纵向仍保持20%–80%视窗范围。两种落点都在已采样容器内；节点失效或边界变化时重采样，不沿用旧坐标。仅“无scroll事件”不作为结束条件，也不使用UiObject2.scroll的固定1秒事件等待。

查找采用原10秒总预算，内层只接收剩余时间，迟于deadline的观察不接受为成功；实际UI调用前后、采样遍历和点击前均检查时间。库自身可配置的长等待已消除，剩余预算不足580ms时不再启动180ms手势＋300ms稳定＋100ms复查序列。真实云端调度/Binder耗时需按新trace复核，不能把规划的180ms误报成设备已实测耗时。

## 本机验证

- 临时 `verify_301.py`：131项静态/证据检查通过，含13个Python内存场景；复核精确artifact七份XML与当前host进程动作、落点、嵌套容器选择、白名单输出、路径边界与LF。
- 内存夹具覆盖初始命中、滑动后命中、目标在起点上方、目标延后启用/始终禁用、静止页面、缺失/不完整/失效容器、剩余预算不足、零预算、不滚动弹窗和迟到结果。模拟每次手势耗时2500ms时，仍向下前进并在8440ms命中；这是内存模型结果，不是云端实际定位耗时。
- 新增12个Kotlin方法供云端运行，尚未执行。Python模型与Kotlin策略通过源码分支/常量检查关联，本机没有执行Kotlin。
- 仓库 `check_static.py`：124文件、99棵语法树，零错误；原 `test_cloud_pair_result` 的4项Python回归通过。5个文件全部LF，diff检查通过；production、workflow、client名单、HostSystemTests场景断言没有差异。

临时材料：`C:/Users/HEI/.fastctx/world/conversations/codex-0dfe2a6b/scratch/pair-301` 下的 `verify_301.py`、`validation.json`、`check-static.json`、`old-swipe-times.json`、`baseline.json`。未运行本机Gradle、Java、adb、模拟器、应用、媒体或任何应用编译，没有push/dispatch，没有联系或派生代理。

## 必须由新cloud run补的证据

1. 云端编译并执行 `io.github.chenming0v0.oreach.android.media.host.CloudUiSearchTest` 的12个测试。类名单由主代理安排，本任务未改workflow或媒体client名单。
2. 在当前完整来源SHA下执行既有host-pair清单，七个常规调用必须在原预算内找到真实可点击监听按钮，实际产生 `control_listen`，再进入原明确审批、客户端媒体、权限、输入及资源释放流程；正式PhoneApp场景也须保留完整通过要求。
3. 每个host tar检查 `files/media-evidence/app/ui-search-<UUID>.json`，用 `purpose=host_listen`、`attempt`、`started_at_epoch_ms` 对齐本轮registration，读取每次lookup/gesture/swipe的耗时、候选/选中容器、布局变化、节点数与可见注册控件数。新文件名不会覆盖前一查找；对齐本轮时间，不能把旧场景的trace算作本轮结果。
4. 若仍失败：`controls_panel_visible=true`且`empty_controls_hint_visible=true`说明应继续查生产controls投影；容器有界但两落点连续无布局变化说明手势没有带动目标页面；持续有变化却deadline说明真实动作/取样成本仍需定位。`visible_registered_controls`是可见UI计数，不等同于全部已注册profile数。结合已有本轮失败XML/PNG与请求观测判定，不再次注册、不延长等待、不放宽断言。

## 交付

提交 `d02e0d57795dc30aba5410db02a248eaef4fbd2e`，唯一父提交 `438770eaec249bf17c832ca1a68ce930d582e7b3`。分支 `codex/oreach-assist-button-search`，限定5文件 `commit --only`，提交后worktree干净；未推送。父仓本报告保留为独立未提交文件供统一整合。
