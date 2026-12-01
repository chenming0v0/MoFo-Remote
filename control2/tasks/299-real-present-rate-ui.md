# 299：正式远控界面显示实际呈现帧率

用户已授权继续完善原型功能、Moonlight性能观测和子代理/temp工作树。先读本任务、CLOUD-ONLY、288矩阵第17项、Oreach现有MediaUiState.snapshot/UiRemoteProjection及媒体统计JSON合同。当前UiSnapshot.remoteStatistics()恒返回空；实际snapshot已包含frames_presented与last_presented_monotonic_us，足以从连续有效采样得到实际呈现FPS，不能取配置fps或wall-clock拍脑袋填值。

从当前Oreach dev建隔离worktree C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-299-real-fps，分支codex/oreach-real-present-fps。只改 app/src/commonMain/.../domain/MediaState.kt、必要的独立帧率采样小模块、ui/integration/UiRemoteProjection.kt，以及对应commonTest最少新增测试。若需额外domain/MediaStore.kt，先在报告写明准确接缝和理由；不改Android/Windows platform files、不改UI视觉布局、接口schema/冻结ABI、engine、依赖或workflow。报告父仓control2/reports/299-real-present-rate-ui.md。先记录方案/HEAD/LF/diff/路径owner再编辑。

实现需：只使用同已认证mediaId/session/generation下实际presented累计计数与对应单调时间差；至少两个递增有效样本后才有FPS。没有时间、初始样本、倒退/代次切换/重新连接、停止及长时间不呈现时不得保持假FPS。固定时间delta与帧delta生成可信结果；避免用轮询频率当帧率、重复快照产生除零或将解码帧数当呈现帧数。现有媒体权限/首帧/停止行为保持，不为缺失的bitrate/RTT/丢包率/解码尺寸编造值；这些仍null。

以实际MediaUiState snapshot/update到UiSnapshot.remoteStatistics的定向commonTest覆盖30/120/144fps样本、重复/倒退计数、重连/代次隔离、空时间、停帧过期和stopping，不仅测私有算法。临时Python可以独立复现数学及状态序列，但不得充当Kotlin运行证据。所有编译/运行只在云端。精确路径提交，不推送/dispatch；不派生代理或联系其它代理。交付报告准确说明哪些统计已来自真实计数、哪些仍缺采样字段以及云端测试待验。
