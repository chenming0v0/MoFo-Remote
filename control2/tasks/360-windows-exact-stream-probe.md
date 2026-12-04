# 360：固定Sunshine精确模式探测与实际编码配置观察

辰林授权继续实现Moonlight/Sunshine并完成120FPS目标，允许temp工作树和子代理。本任务由主集成明确划出350/S2所需的受控Windows Sunshine胶水范围；原始上游revision/归档、Moonlight vendor、冻结C sink ABI和engine/media-client保持不动。不要将351的较窄写集当作本任务需要等待的许可。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。

请先完整读control2/CLOUD-ONLY.md、HANDOFF冻结边界、350最终报告第3/6/8/10节、338报告，以及现有engine/host/windows的upstream patch/apply/patch-hashes、生产config/encoder/observation/process/worker/lib和scripts/media/windows_sunshine.py来源接线。在父仓control2/reports/360-windows-exact-stream-probe.md先写方案/基线/写集/LF，再改。

从Oreach14ef45d243fbdf4d917b4fb3f9054be7ebc6e9f4建立父仓.temp/agent-worktrees/oreach-360-windows-probe，分支codex/windows-exact-stream-probe。351正在独占desktopApp/shared客户端配置、engine/ffi/src/assembly/windows.rs及host README；352独占Android；357独占scan/MainActivity及media-control2的scan接线；344独占phone/desktop/theme/preview；主代理独占domain/ui/session/ui/integration。不得写这些范围或联系代理。

独占可写：engine/host/windows/upstream/**，engine/host/windows/src/{encoder,observation,process,worker,lib,config}.rs及新增小模块stream_modes.rs；tests/media/windows-host下与精确probe/生命周期对应测试和小型证据解析模块（不写351的test_stream_config.py/README）；scripts/media/windows_sunshine.py中必要补丁来源接线；仅确有原有锁/来源校验引用才同步相关patch hash项，保持所有upstream revision/归档SHA不变。不得改workflow、依赖锁版本、公共API/core/client、Android补丁、媒体收帧/解码算法。不改Windows README，细节写本报告或独立STREAM-MODES.md。

具体实现：
1. 固定Sunshine738edb6的validate_encoder只测1080p60，serverinfo没有FPS支持表。用原validate_config/encoder_for_config的真实设备、编码会话及IDR验证，为有限H264 8bit SDR 1280x720的30/60/90/120/144分别探测；复用原选择与回退算法，禁止独立FFmpeg测试冒充Sunshine，也禁止只改max_fps。串行有界，保留真实30默认失败处理，避免副作用影响最终encoder选择或活跃会话。
2. 受控补丁增加明确版本的结构化probe开始/每tuple结果/结束输出（同父进程拥有的stdout）；含轮次ID、最终encoder/backend、output身份、实际tuple和成功阶段。必须在真正configure+测试帧通过后才报accepted，失败/缺项/截断/旧轮次不回填支持。复用现有integration/probe时序，输出字段白名单，不含PIN/令牌/凭据。probe只说明可请求，不声称120吞吐。
3. Rust解析器绑定本进程与integration，整体模式表按轮次原子发布；launch再probe/后端改变/失败/重启时清旧表。能力发布必须来自最后完整探测的实际选中后端，保留硬件未知时false+原因；v1包络不能把有洞的模式或不同分辨率独立max拼接，保守取所有已验证产品档位连续成立的上限或已有合法逐tuple表示（先核验v1限制）。没有新patch证据的旧Sunshine二进制不得被当作具有新高模式证据。默认30回归必须保留。
4. 在真实视频编码session成功创建的位置输出实际配置观察（width/height/目标fps/实际encoder目标bitrate/encoder/backend/流revision或可关联身份），不能从launch或sink.setup输入当确认；此观察目前仅host私有证据，不能塞入冻结v1 DTO或让UIApplied。S1远端交易由主集成后续处理，当前停止/撤销语义不改。
5. 补Rust parser/生命周期反例和云端host harness可复用的真实probe/配置检查。要求完整的30基线与参数回归；不支持120时明确拒绝，不能skip当通过。Windows当前正式客户端AUTO由351负责，不触碰其装配/软件回退。
6. 在scratch复制已验证固定上游源码应用受控补丁，核精确before/after hash与原source包，以Python文件/内存脚本复现新探测输出的接受/过期/缺项/失败/重排边界和旧parser不能提供新能力的差异；原上游源码目录只读。参考源码C:/Users/HEI/.fastctx/world/conversations/codex-6b158180/scratch/sunshine；归档路径见350，不重复下载。不在本机运行任何构建或媒体。

本机仅编辑/Git/GitHub只读/Python文件/归档/hash/静态/mock；禁止cargo/rustfmt/Java/Gradle/Node/FFmpeg/Sunshine/Moonlight/应用/模拟器/ADB和浏览器。本任务不派生或联系其他代理，不推送/dispatch，不取消运行，不clean/reset--hard/rm-rf。务实只处理当前真实缺口，保持模块化。

完成后限定实际路径git add与commit --only，专业中文正文/英文前缀和中文注释。交最终报告、完整SHA、修改文件、结构化输出与支持层级、补丁hash和临时验证、主代理应执行的云端命令/新类与真实硬件仍缺项。当前Windows hosted软件或probe成功都不代表持续120FPS；不能宣称整体完成。
