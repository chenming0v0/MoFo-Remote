# 394：同批准流级切换精确合同、任务草案与时序模型

## 实施前方案、固定基线与写集

- 日期：2026-12-02；owner：本会话 `codex-f28aa789`。独立完成，不派发草案，不联系或派生其他代理。
- 父仓 `R=C:/Users/HEI/Desktop/MoFo-Remote(2)`；源码仓 `O=R/Chenova-Oreach`；只读原型 `P=C:/Users/HEI/Desktop/MoFo-Remote(3)`。
- 固定源码：`56cbaae80a43895fd6259bc86fea5be226d44dd7`。采用只读 Git 对象取证，不随主工作区 HEAD 漂移，不创建实现工作树或修改生产源码。
- 临时目录 `T=C:/Users/HEI/.fastctx/world/conversations/codex-f28aa789/scratch`。模型、提取的 Git blob、来源索引和验证结果只写 T。
- 已全文读取任务394、CLOUD-ONLY、359/351/352/374/379/360报告、任务384及350第5–8节。开始时父仓有其他任务 WIP，Oreach 工作区干净；两仓 `git diff --check` 通过，已检查的控制文档均 index/worktree LF。本任务五份交付文件开始时均不存在；保持UTF-8/LF。
- 正式写集恰为本报告、`R/control2/design/stream-change-v2.md`、`R/control2/tasks/395-stream-change-manager.md`、`R/control2/tasks/396-stream-change-windows.md`、`R/control2/tasks/397-stream-change-android.md`。后三份只作依赖父集成固定合同SHA的未派发草案。
- CLOUD-ONLY：本机仅源码/Git/Python文件静态mock；不编译或运行Cargo/rustfmt/Java/Gradle/Node/FFmpeg/应用/浏览器/服务/媒体。不push/dispatch/cancel，不clean/reset --hard/rm -rf，不提交生产实现。

方案顺序：

1. 逐段核对固定提交的manager、authorization、route/QUIC/Tailnet、media-api/FFI及host/client调用链，给出函数、所有权和准确源码定位；特别验证旧消息解析与实际可复用资源。
2. 固定独立v2本地动作/查询与协商入口，定义身份、版本、回执、重试/重复、失败/停止语义；发现现有入口不能安全探测时明确列出最小新增协议和Onexus/Ornova路径。
3. 收敛manager字段/签名/串行worker、流级取消、旧回调隔离、预期disconnect窗口、drain/join/重建顺序及真实参数证据来源；按实际源码约束确定Applied门槛。
4. 写精确互斥文件表、小提交顺序和395/396/397任务草案，限定平台不改公共core/API；标注父集成仍需决定的具体技术点。
5. 在T编写小型Python proposed model，把场景绑定到真实调用顺序，验证停止优先、迟到回调、回执门槛、两次切换和租约不复活；结果仅称模型验证。
6. 复审合同/草案/模型一致性，验证五文件写集、LF、JSON示例与源码引用，记录可复现命令和云端实际测试入口。

## 执行结果

已完成五份限定交付与scratch可执行模型。设计主文见[R/control2/design/stream-change-v2.md](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/design/stream-change-v2.md>)；三份草案均为DRAFT/未派发，明确等待父集成填写完整CONTRACT_SHA后执行。未提交生产实现。

固定Git对象取证始终为`56cbaae80a43895fd6259bc86fea5be226d44dd7`。终核时主Oreach HEAD已由其他工作推进至`63238f8ff1d4d76fdcfa0412581b7ca5af6b1a70`，工作区仍干净；本任务没有转用该新HEAD。只读Ornova按Oreach固定依赖`1c2c613f3a61eea277e22368598407875ee8a011`，Onexus补充参考HEAD为`012538b12decc6b16ce09b2f1e9fbf7b61c7edfe`。Sunshine固定原归档SHA256重新核为`c87d9ef6bf52c0948b510beed3db379d2dad7f3fcea1a4218b4b40079dfd66bb`。

## 具体结论及新增发现

1. **不能使用现有manager Stop→Start完成同批准切换。** `operations.rs:235`取消run/auth/wire/route；`worker.rs:352`随后停止backend、关route/transport、drop hold、auth.close。设计保留这些普通Stop语义，另建流级交易和不可复位取消源。
2. **底层client stop确实保留lease/route，但原start仍不可复用。** `engine/media-client/src/session.rs:138,480`只join/销毁当前native/sink并清slot；然而`:269`每次都会pair.prepare，manager `pairing.rs:61`已有attempt拒绝，Windows `worker.rs:558,655`还要求未出现旧提示且真实提交PIN。设计明确最小解冻公共client，新增可选私有`revalidate_pairing_v2`，仅以原HTTPS/固定证书核已有配对后复用list/launch/resume/start，不再走PIN或复活旧句柄。
3. **原route的UDP映射会真实阻断新native。** `udp_proxy.rs:80`固定首次源端口，Tailnet`:161`也锁peer地址；`route.rs:218`禁止同wire ID重开且保留墓碑。设计保留外层RouteLease/固定端口/QUIC单读者，新增流epoch的quiesce/join/activate，重建映射及队列；v2 DATAGRAM显式18字节头携带stream_revision，MTU同步。不能仅凭trait认为route完全可复用。
4. **新控制消息不能直接试发给旧端。** media untagged严格类型解析失败会取消guard；Tailnet handshake/Heartbeat、Ornova授权/邀请也严格，grant features不是功能发现。设计建议真实TLS ALPN profile协商，加Tailnet独立46981 server-first入口；旧媒体批准不升级，change返回Unsupported且零扩展试探。精确列出Ornova改动和Oreach manual/coordination/relay opt-in调用点；Onexus当前设备接口无媒体feature，本方案无需改其字段/数据库。
5. **Windows需要同时改生命周期观察与collector。** CLIENT DISCONNECTED不仅PeerClosed，还永久retire模式collector。只吞停止事件仍会失败。设计要求受控集成3、私有pipe及session_serial/permit绑定的disconnected/joined/configured观察；真实session join完成后才commit ACK，窗口只消费匹配旧串号一次。
6. **Android再次配置需要受控permit与真实join。** native stream_accepted和Kotlin accepted都阻止第二次配置；设计为同Capture/Projection/VD的一次性重配permit，不重置授权/系统stopped/consumed。旧native session join之后，沿既有input release→detach→drain join→codec→attach→revision→IDR顺序工作。
7. **实际回执仍有具体缺项。** Windows360有成功encoder session真实参数，但缺业务交易关联和远端转发；Android374 RTSP有归一参数，EncoderBridge顶层width/fps/bitrate只是configure/setParameters接受值，output_*才是实际来源且可缺失/陈旧。两平台client有真实帧身份但未提供独立输出尺寸回执。设计给出私有getter、factory ticket和真实AVFrame/MediaCodec输出读取点；三类证据及最后ACK齐备才Applied，缺项Pending，到期按drain后失败完整回收。
8. **379报告不等于固定源码已合入。** 固定提交的Windows mode_probe仍为decoder(true)、fps_configure_accepted=false，缺379新增mode_probe_session.cpp。设计/草案明确由父集成决定先合入379，不据报告启用高FPS。

Surface所有权也核到具体实现：`engine/ffi/src/platform/registry.rs:206`的Hold持单独registry pin，`:234`只在Drop释放；Windows/Android sink.close释放本轮额外pin。成功切换保留manager Hold和应用登记，真实Surface/Capture撤销仍全停。

## 交付内容对照

| 任务394要求 | 已交付位置 |
|---|---|
| 完整v2本地action/query、MediaTarget/request/revision与授权分离、旧v1冻结 | 设计§2；12个可解析JSON示例，其中4份完整状态回复覆盖Pending/Applied/Failed/Unsupported |
| 可达且旧端安全协商、QUIC/Tailnet一致、Ornova/Onexus边界 | 设计§3；真实TLS构造调用点、专用Tailnet bootstrap及首条read后身份核验 |
| manager字段、签名、锁/任务、取消源、旧callback、输入ReleaseAll、join/复用/停止优先 | 设计§4–5；四个扩展trait、每流回调包装、公共Kotlin owner/controller及单一输入闸门 |
| Windows/Android精确平台接缝与实际来源/严格Applied | 设计§6–7；私有C导出/JNI descriptor/pipe消息/实际参数来源和缺项规则 |
| 互斥文件、小提交、真实测试入口与负例 | 设计§8–9及395/396/397草案；公共core/API/FFI/锁/workflow与平台互斥 |
| 可执行Python时序模型、真实源码绑定、竞态/租约不复活 | T/stream_change_model.py、test_stream_change_model.py、source_anchors.py；47项模型测试通过 |
| 父集成仍需固定的技术选择 | 设计§10及本报告下文；不转化成用户授权问题 |

## 模型与静态验证结果

所有模型输出明确`proposed_model_only`。模型用确定性事件/单调模拟时钟覆盖调用顺序、阶段截止与停止竞争；每个动作引用来源锚点。它不执行Rust、线程调度、TLS、socket、MediaCodec或媒体，不能证明生产实现通过。

| 验证 | 结果 |
|---|---|
| Python unittest | **47项，0失败、0错误、0跳过**；包含8个phase逐阶段Stop、Surface/Capture/Tailnet三类撤销、两种同轮Stop/ACK顺序、prepare保流失败、drain后失败、旧/重复/跨session、七种缺回执组合、五项host实际字段分别缺失、六种回执到达顺序、decoder恢复、UDP新端口、两次切换及最后完整Stop |
| 固定源码绑定 | **21个锚点**，Git blob SHA256/行号/关键条件核对；另外断言真实cleanup顺序stop→sink.close→destroy→slot.take，以及普通Stop的ReleaseAll→run/auth/route取消和transport→hold→auth.close顺序 |
| 基线条件内存回放 | 旧control新字段解析不可接受、固定UDP源、wire墓碑、pair attempt占用、Android accepted、Windows collector退休共6类已绑定源码条件；明确是内存回放 |
| 文档JSON/字段 | **12例JSON解析通过**；4份完整status字段集一致，target保留schema1，根schema2，options无额外字段；业务错误分离于v1 |
| 文件规范 | 五份正式交付UTF-8/LF、无BOM/尾空白；Markdown fence成对；Python AST解析通过；父仓和Oreach `git diff --check`通过 |
| 本机执行范围 | 仅Git对象、源码/文档读写、归档hash及Python文件/内存mock；没有编译、应用、媒体或浏览器执行 |

主要临时产物（均在自己的scratch）：

- [状态模型](C:/Users/HEI/.fastctx/world/conversations/codex-f28aa789/scratch/stream_change_model.py)
- [模型用例](C:/Users/HEI/.fastctx/world/conversations/codex-f28aa789/scratch/test_stream_change_model.py)
- [模型结果与逐场景trace](C:/Users/HEI/.fastctx/world/conversations/codex-f28aa789/scratch/394-model-results.json)
- [原始测试日志](C:/Users/HEI/.fastctx/world/conversations/codex-f28aa789/scratch/394-model-run.txt)
- [源码锚点](C:/Users/HEI/.fastctx/world/conversations/codex-f28aa789/scratch/source-anchors.json)
- [交付核验及文件摘要](C:/Users/HEI/.fastctx/world/conversations/codex-f28aa789/scratch/394-delivery-check.json)

复现命令（本机允许的Python静态/mock；从任意目录运行）：

```text
python -B C:/Users/HEI/.fastctx/world/conversations/codex-f28aa789/scratch/test_stream_change_model.py
python -B C:/Users/HEI/.fastctx/world/conversations/codex-f28aa789/scratch/validate_394_delivery.py
```

模型只抽象拥有者和副作用计数；真实端口排空、ALPN/批准、上下游session线程join、getter与锁序仍需实现后的云端Rust/真实媒体验证。模型中的normalized bitrate为显式mock观察值，不是从预算生成生产回执的公式。

## 父集成下一步的精确技术决定

1. 复审并固定`CONTRACT_SHA`，包含Rust和Kotlin合同；固定Ornova profile SHA及Tailnet46981端口，随后395才可执行。活动v1会话保持Unsupported。
2. 接受route epoch/18字节封套与公共client已有配对核验的最小解冻范围；它们解决当前源码的真实可达阻断。
3. 确认严格Applied语义：Android缺新鲜输出fps/bitrate时Pending→超时失败。若产品需要部分确认继续播放，应在父合同先加入显式PartialApplied，不能平台局部降低门槛。
4. 决定是否先合入379并解决396相关文件冲突，禁止用未合入报告提升能力。
5. 固定整笔60s、分段5/10/10/15/10/5s、ready20s与每批准256次尝试常量；实施后以真实云端测量调整，不改变停止优先与证据门槛。

三个任务草案：[395 manager](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/tasks/395-stream-change-manager.md>)、[396 Windows](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/tasks/396-stream-change-windows.md>)、[397 Android](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/tasks/397-stream-change-android.md>)。均未派发。父集成需复审后安排实现；本轮没有联系/派生代理、push/dispatch/cancel或生产源码修改。
