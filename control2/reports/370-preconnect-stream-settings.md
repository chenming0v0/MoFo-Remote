# 370：连接前偏好编辑与拒绝后显式恢复默认

状态：实现、静态/内存验证与独立提交完成。提交 `d36ef91081e3d9287435a6bf4194645047824bd1`，工作树干净。依据任务书全文及文末主代理正式派发。Kotlin/Compose 编译、14 项新增 commonTest 与实际界面验收待包含本次提交的云端来源执行。

## 基线与写集

- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；仅维护本报告。
- Oreach 源仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。指定基线及读取时 dev/HEAD 均为 `eb4a2fcf827c727c196452cb4f89b9dba6134b91`，源仓工作区干净。
- 新工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-370-preconnect`；分支 `codex/preconnect-stream-settings`。
- 独占写集：`app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneRouteModals.kt`、`ui/desktop/DesktopConnectModals.kt`；必要的平台接线独立小文件；新增共享 `ui/session/PreconnectStreamConfiguration*.kt` 组件、状态及投影；对应 `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfiguration*Test.kt`。
- 不修改 domain/StreamConfiguration*、RemoteSession*、既有会话内控件、父仓 preview/workflow/合同/gitlink、媒体和协议。精确交付文件将在实施完成后列出。
- 初始 `git diff --check` 通过；连接弹层、S0 domain、动作和会话内配置源码均为 index/worktree LF，无 CRLF 差异。新文件使用 UTF-8/LF。
- 父仓已有 261/265 证据 JSON 修改、370 任务书修改及其他任务报告，全部保留。

## 源码与界面依据

1. 已完整阅读任务370和报告344、359，核对 D019/D025 与 CLOUD-ONLY。344 的新证据确认根状态订阅已恢复，手机空设备页修复已在指定基线；尚缺失的视觉状态不能推断为通过。
2. 已读原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)/js/page-device.js` 的连接确认和设备详情，及 session.js、phone-session.js 画质选项。保留现有标题、线路列表、按钮顺序，在确认弹层线路下增加可折叠“画质设置 · 下次连接”。设备页已有连接方式会进入同一确认弹层，不复制配置入口流程。
3. 当前两端失败弹层只有重新选线；现有 RemoteNextStreamControls 在会话内，无法解决进入首帧前的能力拒绝。共享 UiAction.SaveNextStreamConfiguration 已直达 S0 store，返回 Completed 或真实 Unavailable；无需扩展合同。
4. S0 owner 保存只验证结构/产品预算及 revision，begin 冻结下一次偏好；提交值/实际确认不随保存变化。连接前未知能力必须显示“偏好”，已结束或其他目标/授权的证据不可约束新目标。

## 实施方案

1. 新增共享偏好状态/投影与可折叠组件，复用 OreachTheme、现有原型风格；提供 720p、30/60/90/120/144 帧、预设与 2–20 Mbps 自定义预算。未知能力按产品策略可编辑，明确连接时核验；本次可信授权的能力按精确 tuple 禁用。原画 30 Mbps 保持不可用。
2. 两平台通过同一状态对象发送 SaveNextStreamConfiguration，点击时读取当前 next revision；选择结果只由动作返回和真实快照更新，失败显示原始错误并允许重读，不自动覆盖冲突。
3. 在两端连接失败内容内增加显式“恢复默认 720p · 30 帧 · 8 Mbps”，只保存下一次偏好；保留用户再次选线/连接和对端再次批准的流程。
4. 独立 commonTest 覆盖两平台实际接线、共享动作/单位、开始前保存、拒绝后恢复、旧能力失效、revision 冲突、失败/延迟结果、活动冻结值隔离、成功后下一次 begin 采用新值以及不发送 Connect/PrepareReconnect/Stop/批准。
5. 临时 Python 脚本保存在 `C:/Users/HEI/.fastctx/world/conversations/codex-4a858783/scratch`，复现修改前缺口、状态边界和新测试接线，进行语法/范围/LF/diff 静态核验。仅在云端执行 Kotlin/Compose/commonTest 和真实界面验证，本任务不触发云端任务。
6. 回顾完整 diff 后精确路径 `git commit --only`；提交标题英文前缀加中文，正文详述行为和验证；最终报告提供完整 SHA、文件清单与云端必需测试类。

## 最终实现

- 手机与桌面确认弹层的现有线路列表下接入同一可折叠 `PreconnectStreamConfiguration`，显示真实快照中的“当前偏好”；连接前就可保存帧率、画质和自定义预算。复用现有主题、圆角、24dp 弹层边距和滚动容器，既有设备详情的控制/观看入口均进入这些确认弹层。
- 未取得本次可信 offer 时只按 S0 产品策略校验，并明确标注偏好。失败页按设备 ID、账号来源（含 Tailscale）、Client 角色、session、授权 generation、媒体 target 和非结束阶段判断证据；连接确认一律不复用旧会话能力，目标/来源切换和旧会话结束后回到未知能力。
- 两端通过小型扩展绑定各自现有 `perform`，统一发送 `UiAction.SaveNextStreamConfiguration`；动作端仍是原 `UiRuntime → StreamConfigurationStore → StreamConfigurationOwner`。选中值始终读实际快照，成功/失败提示只使用动作返回；当前 revision 在点击时读取，冲突显示原错误和“重读当前设置”，不重试。
- 失败页无需展开即可显式恢复 `1280×720 / 30FPS / 8000kbps / 高清`。只保存 next；原 submitted/confirmed、授权、连接失败状态均保留。恢复后用户仍需重新选线、点击连接和取得对端批准。
- 保存中不接受重复配置请求，并禁用确认连接/失败后的重新选线按钮。码率滑块仅编辑草稿，点击“保存码率”才将整数 Mbps 换算一次为 kbps；真实 revision 更新后重新读取草稿。原画 30Mbps 不截断为20Mbps。

## 完整文件清单

以下路径均位于 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-370-preconnect/`：

1. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneRouteModals.kt`
2. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopConnectModals.kt`
3. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhonePreconnectStreamConfiguration.kt`
4. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopPreconnectStreamConfiguration.kt`
5. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfiguration.kt`
6. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfigurationState.kt`
7. `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfigurationFixture.kt`
8. `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfigurationTest.kt`
9. `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamCapabilityTest.kt`
10. `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamRuntimeTest.kt`

父仓交付报告：`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/370-preconnect-stream-settings.md`，不混入 Oreach 提交。

## 静态验证与复审

- 临时脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-4a858783/scratch/validate_370_preconnect.py`；结果：同目录 `370-static-memory-validation.json`，含十文件 SHA256、旧基线缺口、50项静态检查、36项内存场景和云端测试清单。全部通过。此结果是 Python/源码核验，不是 Kotlin 用例运行结果。
- 脚本从指定基线复现双端缺少连接前/恢复入口，再核对新组件双入口、动作回调、当前 revision、能力隔离、单位、无连接副作用和 commonTest 源集可达性；内存回放包含两个平台的延迟保存、重复点击、120FPS失败、恢复默认、冻结值不变、显式下次启动和冲突保留新选择。
- 使用临时目录内的 Python tree-sitter 解析全部10份 Kotlin，语法错误0；UTF-8/LF、CR=0；Git diff空白检查通过。现有 domain、ui/integration、RemoteSession*、RemoteNextStreamControls/RemoteStreamConfiguration 无差异。
- 既有 `design-preview/scripts/static_qa.py --source-root <独立树>` 通过：36份原型来源 hash、165份正式共享文件、14处页面入口、51个可发现共享测试类、148项既有云端交互计划。执行设置 `PYTHONDONTWRITEBYTECODE=1`，未向父仓 preview 写入缓存。
- 已逐行审查新状态、组件、两端绑定、原弹层差异和新增测试；修正实际运行时测试的 MediaStore 观察装配，使状态传播走原有 `observe()`；页面既有角色、首帧、授权、Surface、线路确认及停止动作的规则保留。
- 界面依据另行目视344归档中 `preview-android-C01-C02-C11-devices-empty-正式根与四页面/android-devices-empty-devices.png` 与对应 Windows 原图，结合 page-device.js 的确认弹层和 session.js/phone-session.js 的画质布局。344没有本次新控件截图，新增区域的实际几何与交互仍按下一节云端验收。

## 云端必需测试与验收

本次新增类位于 `io.github.chenming0v0.oreach.ui.session`；请主流程将以下3类加入云端必需类合同并在整合 SHA 的原 shared UI/browser 测试链实际执行：

| 测试类 | 用例数 | 关键覆盖 |
|---|---:|---|
| `PreconnectStreamConfigurationTest` | 7 | 双平台实际模型绑定、统一动作/预算、无首帧前保存、拒绝后默认恢复、显式下次冻结、保存延迟/重复点击、revision冲突、真实失败、原画与预算边界、活动提交值隔离 |
| `PreconnectStreamCapabilityTest` | 5 | 精确角色tuple、平台预算、换目标/来源、旧session/generation/target/Closed、Tailscale身份、未知offer |
| `PreconnectStreamRuntimeTest` | 2 | 实际UiRuntime到S0 store、保存前无授权、真实冲突/缺失平台错误、无引擎连接/停止/平台start/interrupt/release |

既有 `StreamConfigurationTest`、`RemoteStreamConfigurationTest`、`PhoneBusinessContractTest`、`DesktopBusinessTest` 继续运行。`commonTest` 已由现有 Gradle 源集整体包含，无需新增本地编译入口。

云端界面验收须在同一整合 SHA 上覆盖：phone/desktop 两端确认弹层展开/收起；30/60/90/120/144偏好及2–20Mbps保存；真实120FPS拒绝后的显式30FPS恢复；保存期间连接按钮禁用；冲突错误和重读；切换目标不沿用上一主机能力；恢复不自动连接/批准；新启动采用冻结720p30/8000。保留390×844手机、844×390横屏和960×640紧凑桌面深浅主题的滚动/按钮可达性证据。

本任务全程仅 Git、文本/图片读取与 Python 静态/内存检查；未本机编译或启动应用/浏览器/媒体，未派生或联系代理，未推送/dispatch/取消任务，未执行 clean/reset--hard/rm-rf。

## 提交与交付核验

- 完整 SHA：`d36ef91081e3d9287435a6bf4194645047824bd1`。
- 标题：`feat: 增加连接前流配置与拒绝后默认恢复`。
- 分支：`codex/preconnect-stream-settings`；父提交严格为 `eb4a2fcf827c727c196452cb4f89b9dba6134b91`。
- 使用十条精确文件路径 `git commit --only --file <临时提交说明> -- <paths>`；共10文件，625行新增、4行删除。
- 提交后逐文件核对 Git blob、工作树字节和静态验证清单 SHA256，全部一致；HEAD差异范围精确匹配本报告清单，staged/unstaged均干净，提交diff空白检查通过。
- 核验记录：`C:/Users/HEI/.fastctx/world/conversations/codex-4a858783/scratch/370-committed-source-validation.json`。
- 父仓报告供主流程整合，未纳入 Oreach 提交；没有修改主checkout的源码、合同、preview、workflow或gitlink，也没有推送本次分支。
