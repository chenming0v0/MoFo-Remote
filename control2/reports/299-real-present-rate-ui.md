# 299：正式远控界面实际呈现帧率

## 编辑前方案与路径归属

- 日期：2026-12-02。已完整读取任务 299、CLOUD-ONLY、288 矩阵第 17 项、MediaState/MediaStore/UiRemoteProjection、MediaStatistics JSON 合同及首帧/停止测试。
- 来源仓库：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`，`dev` 基线 HEAD：`5661d09f21b51676a17235d3dc5e55920a7785ab`。
- 实施工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-299-real-fps`，分支：`codex/oreach-real-present-fps`，从上述 dev HEAD 创建。
- 编辑前检查：来源工作树及新工作树的 tracked/staged diff 均为空；新工作树 `git diff --check` / `git diff --cached --check` 通过。指定现有 Kotlin 文件均为 `i/lf w/lf attr/text=auto eol=lf`，无需换行转换。`core.autocrlf=false`。
- 本任务拥有以下相对 Oreach 工作树的写入路径：
  - `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaState.kt`
  - `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/PresentedFrameRate.kt`（新增独立采样模块）
  - `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiRemoteProjection.kt`
  - `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/remotemount/RemotePresentedFrameRateTest.kt`（新增定向测试）
- 父仓唯一报告路径：`control2/reports/299-real-present-rate-ui.md`。父仓已有其它暂存/未暂存修改，报告单独交付，不提交父仓共享 index。
- 不需要修改 `domain/MediaStore.kt`：其 `refresh()` 已将同授权快照交给 `MediaUiState.snapshot()`；`authorized()` 与资源回收完成均创建新状态。现有停止标志和 phase 可在统计投影立即关闭 FPS。正式挂载现有单调计时每秒重组，可使停帧过期在界面生效。

实施步骤：

1. 在通过现有 mediaId/session/generation/wireMediaId 校验的 snapshot 入口保存累计呈现数与对应单调微秒时间。采样状态归属于已验证媒体身份；只从至少两个递增有效样本计算 `Δframes_presented × 1,000,000 / Δlast_presented_monotonic_us`。
2. 使用独立、本地单调时间标记检查两秒无呈现进展的过期；本地时间和轮询间隔均不作 FPS 分母。重复快照不延长有效期；时间缺失、计数/时间回退、媒体身份切换、非播放/停止/错误状态清空或屏蔽旧结果。过期恢复先建立新基线。
3. `UiSnapshot.remoteStatistics()` 仅填真实呈现 FPS；码率、媒体 RTT、丢包比例、解码尺寸以及其余缺数据项保留 null。保持权限、首帧、资源回收以及 UI 布局合同。
4. 新增 commonTest，从实际 snapshot 和 MediaStore 更新入口到 remoteStatistics 覆盖 30/120/144 FPS、轮询独立性、重复/回退、身份隔离/重连、空时间、停帧过期、stopping 与原有权限/首帧行为。仅进行静态检查和临时 Python 数学/状态复现；Kotlin/Gradle 只列云端待验，不本机执行、不推送、不 dispatch。

## 实施与验证结果

已完成代码与定向测试，本地提交为 `99c33fd29f63786b201576589705203d1f54ff01`（`feat: 接通远控实际呈现帧率统计`）。分支 `codex/oreach-real-present-fps` 的父提交是上述 `5661d09`，工作树干净。提交仅包含约定的 4 个 Kotlin 文件，314 行新增、4 行删除；报告保留在父仓指定路径，未加入父仓共享 index。

### 真实统计来源和接线

- `domain/MediaState.kt:76` 在现有 schema、mediaId、generation、sessionId、wireMediaId 和角色校验通过之后，调用 `samplePresentationRate()`。真实数据沿既有 `MediaStore.refresh()` → `MediaUiState.snapshot()` → `UiSnapshot.remoteStatistics()` → `RemoteSessionState.update()` 链路到正式界面。
- `domain/PresentedFrameRate.kt:10` 是独立不可变采样状态，保存媒体身份、累计呈现数、呈现单调微秒时间和本地接收时间标记。新增的是应用内部采样状态，没有新增 JSON 字段或修改 schema/冻结 ABI。
- `domain/PresentedFrameRate.kt:25` 以严格递增的累计计数和呈现时钟差计算 `Δframes × 1,000,000 / Δtime_us`。计数先做无符号整数相减，再转浮点；首个样本、无呈现帧、缺失/空/非数字时间均不产生 FPS。重复样本保留原进展时间；回退或单边不递增立即使 FPS 为 null，并重新建立基线。
- `domain/PresentedFrameRate.kt:34` 用本地 `TimeMark.elapsedNow()` 判断两秒无进展；本地时间不进入 FPS 公式。即使未收到新快照，投影也会在过期后返回 null；现有正式挂载每秒单调计时重组会刷新显示。过期后第一次进展只建立新基线，第二次有效进展才恢复 FPS。
- `domain/PresentedFrameRate.kt:37,50` 按客户端播放、首帧、停止/stopBusy、错误及身份匹配决定采样和显示。停止立即隐藏 FPS；重新授权/回收完成沿用 MediaStore 的新状态创建，旧样本不能跨重连复用。观看模式继续展示实际 FPS，控制权限保持原逻辑。
- `ui/integration/UiRemoteProjection.kt:49` 只填充 `RemoteStatistics.framesPerSecond`。权限、首帧事件、角色与上下文校验的原有源码经逐段静态比较保持一致，MediaStore 和平台文件无需修改。

| 界面统计 | 现有真实数据与结果 |
|---|---|
| `framesPerSecond` | 来自同已认证目标的 `frames_presented` 和 `last_presented_monotonic_us` 的连续有效差分；首样本或失效状态为 null。引擎 `engine/core/src/media_manager/events.rs:143-160` 只在真实 `FramePresented` 事件递增计数并写入对应时钟，普通统计事件保留这些值。 |
| `bitrateMbps` | 缺少当前媒体字节累计量及采样区间，保持 null。 |
| `roundTripMs` | 缺少当前媒体目标的 RTT 样本，保持 null，不复用配置或其它线路探测结果。 |
| `packetLossPercent` | 现有丢包累计数缺少同口径总包数及采样区间，保持 null。 |
| `resolution` | 缺少实际解码尺寸，保持 null，不使用配置或输出窗口尺寸。 |
| `transport`、`network` | 本统计投影继续保持 null。 |

### 验证证据

新增 `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/remotemount/RemotePresentedFrameRateTest.kt`，共 11 项测试：

1. 固定实际帧差和时间差得到 30、120、144 FPS，首个样本为 null，其它缺失统计仍为 null。
2. 1ms/1400ms 本地观测间隔和系统时间跳变不改变由呈现时钟差得到的 144 FPS。
3. 重复快照不续期；1999ms 仍有效，2000ms 无更新即过期；持续重复保持 null，恢复后重新取两个递增样本。
4. 计数回退、时间回退、相同时间/计数及计数归零清除旧结果，后续采样正确恢复。
5. 时间字段缺失、null、字符串和负数均清除采样，并要求重新建立基线。
6. 解码/接收计数及单独首帧事件不能生成 FPS；首帧与播放权限沿用现有真实依据。
7. 错误 session/mediaId/generation/wireMediaId 的快照在采样之前被拒绝。
8. 已有状态切换 session、target、generation 或 wireMediaId 时立即失去旧 FPS，并重新采样。
9. stopping、stopBusy、closed、错误和非播放快照隐藏/清空结果，保留原授权及停止行为。
10. 观看态保留呈现统计且不能控制；主机共享不生成客户端 FPS。
11. 经实际 MediaStore 授权、refresh、stop、资源回收、再次连接和 detach 到 `UiSnapshot.remoteStatistics()`，验证旧采样隔离、停止立即失效与资源回收次数。

本机已完成：

- `git diff --check`、`git diff --cached --check` 和提交后的 `git show --check HEAD` 均通过。
- 4 个目标文件的 `git ls-files --eol` 全部为 `i/lf w/lf attr/text=auto eol=lf`；Python 字节检查确认 UTF-8、无 BOM、无 CRLF、保留末尾换行。
- 精确路径断言确认只有本任务 4 个 Kotlin 文件进入提交。静态比较确认原授权/目标校验、首帧事件、canPresent/canControl 逻辑未变。
- 临时 Python 用精确有理数和显式状态序列，复现 30/120/144 FPS 在 1/40/250/1400ms 四种观测间隔下结果一致；复现重复样本过期、回退、空时间、4 种身份切换和停止恢复序列，全部断言通过。
- 临时脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-21a352b9/scratch/verify_presented_rate.py`，SHA-256：`a50ddc002865ec8553765c0d3e926108698b409dc3250b7858c1147ff2a37530`。它是独立数学/状态规格复现及源码静态检查，不是 Kotlin 编译或运行证据。

### 云端待验与交付状态

Kotlin/Gradle 未在本机运行；新增 11 项 commonTest、相关既有媒体生命周期/投影回归和共享模块编译均待云端验证。后续按现有 `.github/workflows/shared-ui-control2.yml:57` 的 `:app:desktopTest` 执行，检查本提交来源对应的测试 XML 与结果。正式 Android/Windows 界面的实际 FPS 显示、停帧过期和重连行为还需同来源云端媒体运行证据；测试中的 120/144 是确定性采样输入，不是设备性能验收结论。

本次未推送、未 dispatch，也未派生或联系其他代理。任务 299 的源码接线和本地提交已交付，云端运行验收待执行。
