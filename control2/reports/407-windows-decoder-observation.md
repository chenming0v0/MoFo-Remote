# 407：Windows 真实 decoder 输出观察私有接口

## 修改前方案、owner、基线、写集与 LF

- 独占 owner：本会话 `codex-807ee6a4`；不派生或联系其他代理，压缩后重读任务407。
- R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；O：`R/Chenova-Oreach`；P：`C:/Users/HEI/Desktop/MoFo-Remote(3)`只读。
- 固定基线：`bfc165aef412a4c944ae2927c1ba3b72996ec860`；独占树 W：`R/.temp/agent-worktrees/oreach-407-decoder-observation`；分支 `codex/windows-decoder-output-observation`。
- 临时文件 T：`C:/Users/HEI/.fastctx/world/conversations/codex-807ee6a4/scratch`。父仓仅写本报告，不提交父仓。
- 已全文读取任务407、CLOUD-ONLY、379/387/383/401报告、设计6.4/6.5/7，核实实际 bridge/FrameTag、Video、observer、media_windows、冻结buffer/error、上游open/sample/receive/crop/pacer与SDL/D3D包装、现有renderer/reorder夹具及构建/静态导出名单。
- 修改前主源码工作区干净，`git diff --check`通过；允许修改的既有文件index/worktree均LF。源码、新文件、报告和临时脚本使用UTF-8/LF，不转换无关文件。
- 本机仅Git、文件及Python静态/mock/hash；不编译、不启动媒体，不push/dispatch/cancel。公共Rust/Kotlin、C0及固定C合同归父集成。

## 实施方案（源码修改前）

1. 在指定基线创建指定工作树；私有观察使用独立头内模块，避免生产构建新增CPP接线。Video持有贯穿同sink重复setup/cleanup的观察状态，bridge使用该状态；probe/原bridge夹具使用默认私有状态。
2. 生产send的FrameTag附带私有sink实例和decoder_serial；保持原send结果、accepted、opaque引用与reorder回收语义。在成功receive且原opaque/accepted验证后，读取真实AVFrame.width/height/crop及既有64位FrameRecord，保存实际decoder implementation。初始化sample无生产tag，保持null。裁剪使用逐边界减法验证，非法尺寸走真实错误并撤销观察。
3. 每帧tag保存该帧的解码证据。现有成功SDL/D3D呈现回调选择同一tag的证据，发布同frame/PTS的decoder与first_presented；同serial第一对完整证据保持稳定。恢复开始即撤销旧证据，join后推进serial；stop清空并拒绝迟到观察，sink重复setup不重用serial。
4. 新增可选私有导出`oreach_windows_sinks_observation_v2`，严格按设计6.5输出JSON。owner查找及身份复制由owners_mutex保护，观察状态由自身mutex原子复制，释放锁后序列化并使用冻结output/boundary。getter不初始化decoder、不探测、不修改快照，两段buffer查询只报告所需字节；destroy后lookup返回stale_handle。
5. 添加纯Python字段、身份、生命周期、buffer与源码绑定测试；在T编写独立模型/反例复现与边界/hash审计。新增小型真实C++云端场景复用既有renderer/reorder夹具、生产DLL和实际receive/呈现路径；本机不运行。必要构建/调用/私有导出名单delta只交报告，不越界修改。
6. 完成定向Python静态/mock、现有相关回归、精确diff/LF及固定边界核验后，逐路径add并`git commit --only`。交付完整SHA、实际源码路径、JSON、构建及导出delta、验证结果与同SHA云端待验事项。

## 精确允许写集

实际只提交必要路径（均相对W）：

- `engine/client/windows/native/moonlight_bridge.h`
- `engine/client/windows/native/moonlight_bridge.cpp`
- `engine/client/windows/native/moonlight_video.h`
- `engine/client/windows/native/moonlight_video.cpp`
- `engine/client/windows/native/media_windows.cpp`
- `engine/client/windows/native/windows_control.h`
- `engine/client/windows/native/stream_observation.h`（新增、头内实现）
- 必要时`engine/client/windows/native/moonlight_observer.cpp`（已有成功回调预计无需修改）
- `tests/media/windows-client/stream_observation.cpp`（新增）
- `tests/media/windows-client/test_stream_observation.py`（新增）

不写CMake、workflow、sources.json、固定C头/合同、vendor/compat、Rust、Kotlin、media-client、host或其他验证入口。上述集成接线由父集成处理。


## 实际实现与观察来源

本次实际9文件，未修改`moonlight_observer.cpp`。新状态实现位于`stream_observation.h`，生产目标没有新增CPP或链接依赖。

| 路径（相对W） | 实际变化与依据 |
| --- | --- |
| `engine/client/windows/native/moonlight_bridge.h` | 私有FrameTag追加sink_instance、decoder_serial及本帧解码证据；bridge默认局部状态兼容原probe/reorder构造，生产Video传入随owner存活的状态。 |
| `engine/client/windows/native/moonlight_bridge.cpp` | 原send成功accepted和opaque引用语义保持，只在创建tag时绑定身份。原observed_receive_frame仍只在`avcodec_receive_frame`返回0后进入decoded；原opaque大小、accepted校验后才读真实AVFrame。implementation来自本serial成功send的实际`AVCodecContext.codec->name`与`hw_device_ctx`，沿用现有`moonlight-h264-software/hardware`命名。 |
| `engine/client/windows/native/stream_observation.h` | 自身mutex保护tag证据和完整快照；严格校验裁剪并计算visible尺寸。用sink实例和serial拒绝旧回调；首个成功呈现把该tag保存的decoder输出与first_presented一起发布。 |
| `engine/client/windows/native/moonlight_video.h/.cpp` | 观察状态先于bridge构造、晚于bridge销毁，跨同owner重复setup保持serial递增。恢复开始先suspend清空，再按原顺序销毁/join decoder、resetDecoder、重新initialize和requestIdr；stop立即清空并拒绝迟到观察。 |
| `engine/client/windows/native/media_windows.cpp`、`windows_control.h` | 新增私有可选导出。owners_mutex内lookup并复制context与观察快照，退出锁作用域后JSON序列化，沿用冻结buffer/error协议；没有读取Video控制锁、初始化decoder或刷新probe。 |
| `tests/media/windows-client/test_stream_observation.py` | 15项纯Python字段、身份、生命周期、两段buffer与实际源码绑定测试。 |
| `tests/media/windows-client/stream_observation.cpp` | 200行云端场景，复用已有低延迟Fixture、TestWindow、EventLog和生产DLL；单独的state_seams使用人工AVFrame检查裁剪/旧serial，实际流场景走正式decode/renderer。构建及入口delta见下节。 |

真实路径为：生产`Video::submit` → 原桥接send/accepted/FrameTag → 成功`observed_receive_frame` → 原`MoonlightBridge::decoded`身份校验 → 真实`AVFrame.width/height/crop`。观察在vendor `ffmpeg.cpp:1939`的基于请求尺寸补裁剪之前完成，因此不会把setup尺寸写回为实际输出。初始化sample没有生产opaque/tag，保持decoder=null。

呈现沿原observer：SDL只有存在实际frame、draw无错误、RenderPresent无错误且窗口可见才调用bridge；D3D只有`S_OK`且可见才调用。首次完整证据对取该帧tag保存的receive输出；不使用统计计数、窗口读回尺寸或上游被改写为90kHz的`frame->pts`。帧号与微秒PTS均取FrameRecord的uint64_t原值。

同serial在首次成功呈现前，decoder保存最近的有效receive；首次呈现后，decoder与first_presented固定为该serial的第一对完整证据，后续查询稳定。decoder_serial是私有递增身份，恢复/cleanup和同owner再次setup可推进，不是业务stream_revision或吞吐计数。stop后的仍存活owner可读到null；destroy返回后新getter调用返回stale_handle。

尺寸为非正或crop越界时撤销当前证据，发出原ERROR事件（code=-12、decoder_unavailable、decode），该serial getter也返回-12；恢复或stop清除旧观察状态。AVFrame的crop为size_t，逐边界减法验证可拒绝负值转换及加法溢出。

## 私有接口与JSON

```c
int32_t OREACH_MEDIA_CALL oreach_windows_sinks_observation_v2(
    uint64_t owner,
    oreach_media_buffer_v1* output,
    oreach_media_error_v1* error);
```

已有owner、尚无生产帧：

```json
{"schema_version":2,"owner":12,"native_context":{"media_id":42,"wire_media_id":77,"generation":1},"decoder_serial":1,"decoder":null,"first_presented":null}
```

同一真实帧完成解码及呈现时，形状如下（这是接口示例，不是云端实测记录）：

```json
{"schema_version":2,"owner":12,"native_context":{"media_id":42,"wire_media_id":77,"generation":1},"decoder_serial":1,"decoder":{"source":"avcodec_receive_frame","frame_index":281474976710659,"pts_us":144115188075955872,"coded_width":1280,"coded_height":736,"visible_width":1280,"visible_height":720,"implementation":"moonlight-h264-software"},"first_presented":{"frame_index":281474976710659,"pts_us":144115188075955872,"monotonic_us":9090000}}
```

- capacity=0返回`OREACH_MEDIA_BUFFER_TOO_SMALL(-1)`并写required字节数；容量足够时返回0及JSON字节，不附NUL。
- output头/指针非法返回-2，缺owner或destroy后返回-7，已观察到非法尺寸返回-12。错误通过原boundary/result，不改变冻结结构大小、字段或函数指针。
- 两次查询之间如果真正的新帧/恢复推进了状态，第二次返回新快照，容量仍不足时再次返回required；查询本身不消费、刷新、重置或创建状态。
- 完整session/ticket/lease关联及可选符号消费仍由父集成Rust公共合同负责；本提交不开放S1。

## 父集成精确delta（本提交未写这些文件）

### 1. 必需私有导出名单

文件`engine/client/windows/sources.json`的`exports`数组新增且仅新增：

```json
"oreach_windows_sinks_observation_v2"
```

原6个符号全部保留；原upstream/common_c revision/hash、frozen_header_sha256、frozen_contract_sha256均保持。建议在`oreach_media_windows_sinks_destroy_v1`之后、`oreach_windows_sinks_options_v1`之前插入，数组按原字典序排列。

`tests/media/windows-client/check_static.py:27`对实际导出与此名单严格相等；名单补齐后应直接运行原脚本，无需削弱该断言。当前独占提交原脚本在此处失败，已保存真实失败日志。

### 2. 生产构建

`stream_observation.h`为头内实现，现有moonlight_bridge/video/media_windows CPP均已在正式CMake目标内。生产`engine/client/windows/CMakeLists.txt`无需改动，不新增stream_observation.cpp，不改固定vendor或compat。

### 3. 云端C++验证接线

文件`tests/media/windows-client/CMakeLists.txt`：

```diff
-add_executable(renderer_smoke renderer_smoke.cpp test_window.cpp
+add_executable(renderer_smoke renderer_smoke.cpp test_window.cpp stream_observation.cpp
@@
-target_link_libraries(renderer_smoke PRIVATE oreach_windows_media PkgConfig::FFMPEG PkgConfig::OPUS user32)
+target_link_libraries(renderer_smoke PRIVATE oreach_windows_media PkgConfig::FFMPEG PkgConfig::OPUS PkgConfig::SDL user32)
```

新增SDL直连只用于验证场景向实际SDL事件队列注入`SDL_RENDER_DEVICE_RESET`；复用生产已固定依赖。

文件`tests/media/windows-client/reorder/cloud_main.cpp`：

```diff
 namespace reorder {
 void run_restore(const Fixture& fixture, const std::filesystem::path& output);
+void run_stream_observation(const Fixture& fixture, const std::filesystem::path& output);
@@
                 reorder::run_restore(streaming, low_delay);
+                reorder::run_stream_observation(streaming, low_delay);
```

保留原main的真正云端guard、180秒watchdog、原renderer两轮、B帧bridge、低延迟可见/隐藏及restore调用。新增场景内部也检查真正云端guard。没有新EXE、入口参数或必需暂存名单；现有renderer_smoke打包和cloud_checks调用即可运行追加场景，任何断言通过异常使原入口返回1。

实际场景以原640×360@12低延迟Fixture提交；setup故意请求672×376，仍要求getter实际coded/visible为640×360，验证没有使用setup或窗口尺寸。帧号超过2^48，PTS超过2^57，native_context也超过32位。三阶段为首轮播放→实际renderer reset恢复→同owner cleanup/setup；每阶段提交12个原AU并要求getter对应真实decoded及presented事件。初始化sample、恢复完成未输入、stop/cleanup均要求null；destroy后旧owner与0均拒绝。没有更改原夹具的48帧/原smoke时长与门槛。

新增产物是`renderer/reorder/low-delay/observation.jsonl`和`observation-events.jsonl`，由现有递归归档/hash收集。父集成验收应核对三条presented观察、三个不同且递增serial、同帧/PTS的原始事件、所有空观察阶段及最后destroyed记录；源码、生产DLL、renderer_smoke和依赖须绑定同一实际集成SHA/run/attempt。

### 4. Python入口

父集成在Windows纯静态/mock步骤显式追加：

```text
python -B tests/media/windows-client/test_stream_observation.py
```

本任务未修改workflow或公共测试清单。正式S1消费层继续按403公共Rust合同推进，未来396须包含本提交，不能重做/覆盖本私有观察接缝。

## 验证结果与证据

本轮均为本机Python文件/静态/mock及Git检查，未执行C++、Cargo、rustfmt、Node、Java/Gradle、应用或媒体；不push/dispatch/cancel。

| 检查 | 结果 |
| --- | --- |
| 新`test_stream_observation.py` | 15项通过；样本/receive失败/未accepted/foreign sink/旧serial拒绝、裁剪及非法尺寸、uint64极值、同帧配对、恢复join前后、stop/destroy/重复setup、两段buffer及源码绑定。 |
| 原mode probe | 16项通过；配置接受来源与连续前缀语义保留。 |
| 原reorder验证器 | 28项通过；原B帧、隐藏恢复、回收与事件合同保留。 |
| 原live AUTO及401可读性mock | 33项通过；原音量、完整随机文本/OCR、两轮和生命周期门槛保留。 |
| 原host流配置静态 | 8项通过。上述合计100项Python测试通过。 |
| T/407-review.py | 精确9文件写集、UTF-8/LF/无BOM/尾空白、8个C++/header tree-sitter静态语法通过；15种内存源码反例全部拒绝；直接从实际C++序列化表达式求值的6种JSON快照与模型一致；12步独立事件历史归约检查回调先后。 |
| 原提交语义/边界 | 原bridge 10个函数段逐字节一致；send除tag身份附加外逐字节一致；Video仅状态传入及恢复前suspend；media_windows除新增getter外逐字节一致。177个关键受保护文件与固定Git blob逐字节一致，全部Git改动仅允许9文件。 |
| 上游归档/hash | check_moonlight含原固定tar.gz核验通过：36vendor、5shader、9pull函数，冻结C头、合同及来源hash保持。 |
| 原check_static | 原样运行exit1，唯一停点是sources.json导出名单未追加符号。T/407-static-projection.py只在内存增加该符号后运行原main，其余文件/AST/hash/接线检查通过；未改源门禁或名单，不能把原样门禁报告为全绿。 |
| Git差异 | `git diff --check`通过，无CRLF整文件重写。 |

T中主要证据：`407-observation-tests.log`、`407-mode-probe-tests.log`、`407-reorder-tests.log`、`407-live-tests.log`、`407-host-tests.log`、`407-review.py`、`407-review-results.json`、`407-json-examples.json`、`407-upstream-check.json`、`407-original-check-static.log`、`407-static-projection.py`及`407-static-projection.json`。

## 云端待验

父集成应用上述名单与验证接线后，须用同一候选真正Windows云端构建生产DLL和renderer_smoke，运行既有renderer/reorder全部场景及追加观察场景，保留原超时和媒体门槛。当前C++只通过静态语法解析，类型/链接、FFmpeg真实输出/裁剪、SDL/D3D呈现、线程join与恢复仍待实际执行。新增强制软件场景覆盖真实SDL路径；D3D成功/失败分支沿现有observer源码绑定，真实GPU验证仍需相应云端设备。目标120/144配置或持续吞吐不由本接口证明。


## 提交与最终状态

- 完整SHA：`7a0b3c8337a140cc4ea696b73a60f5cd017c5c8c`。
- 父提交：`bfc165aef412a4c944ae2927c1ba3b72996ec860`，严格等于指定固定基线。
- 分支：`codex/windows-decoder-output-observation`；工作树W：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-407-decoder-observation`。
- 标题：`feat: 增加 Windows 解码输出私有观察`；精确9文件、665行新增、8行删除。
- 已逐路径`git add`并`git commit --only`；提交后工作树及暂存区干净，`git show --check`及基线到提交的`git diff --check`通过。
- 最终9个提交blob、工作树字节和静态审计SHA256逐项一致。完整差异：`T/407-committed.diff`；提交/父SHA/逐文件与证据hash：`T/407-final-state.json`。
- 父仓仅写本报告，未提交父仓；本轮未派生或联系代理，未push/dispatch/cancel，未运行本机编译器或媒体。
- 交付状态：私有native实现、定向Python/static/mock验证和独占提交完成；父集成仍需追加导出名单及云端场景接线，再取得同集成SHA的真实Windows构建/媒体结果。当前原样静态门禁因导出名单待接失败，不能作为全绿候选直接发布。
