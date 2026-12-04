# 73：标准 QUIC 与上游真实媒体包长

## 交付状态

白名单内实现与云端验收入口已完成，静态检查通过。**本轮没有GitHub运行结果，普通1500网络实际首帧与音频仍待云端验收，不能标记媒体端到端通过。** 本机未编译、启动网络/媒体/App/runner，未Git写入、推送、dispatch或联系/另派代理。

## 实施前方案与当前逻辑

2026-11-29，Ornova/Oreach 均为 dev2。完整阅读任务73、CLOUD-ONLY、报告51/53/57/66，核对当前 tls.rs、media.rs、media_driver.rs、媒体代理及 Windows 装配。当前 install 已移至 ffi/src/assembly/windows.rs 并有5秒等待；只读该文件，保留其音频/控制1400上界。任务允许的 assembly/route.rs 当前只是 RouteSlot，不需要为此改动。

初始两个仓库 git diff --check 通过；目标源码逐字节记录换行及 SHA256，基线在 `C:/Users/HEI/.fastctx/world/conversations/codex-7834c1f4/scratch/baseline73.json`。修改前检查无 CRLF/裸 CR，不做全仓换行转换。

现状有两重阻塞：tls.rs 设置 initial/min_mtu=1200 且禁用 PMTU；media.rs 的 MEDIA_DATAGRAM_CAP=1200 同时限制发送、接收和查询。即使仅打开 PMTU，1400+10 的整包仍会被第二层拒绝。

方案：

1. 采用锁定 Quinn 0.11.12 / quinn-proto 0.11.19 的标准 MtuDiscoveryConfig，保留 initial/min 1200，探测上限1452，minimum_change=1，保留标准黑洞回退。1452=1500−IPv6头40−UDP头8，也适合 IPv4；不宣称初始路径已支持大包。
2. 媒体内存/整包绝对上限同步设为1452；实际发送仍严格查询 Quinn max_datagram_size，接收按独立绝对上限验证，不能用本端发送方向PMTU限制对端接收方向。代理构造等待真实PMTU及持续检查租约，采用5秒探测窗口（单次查询沿用Ornova的1秒命令预算），不足则原样返回 mtu_unsupported。
3. 保留 Windows 装配保守1400上界。固定上游 ENet 已通过 CONNECT/VERIFY_CONNECT 协商双方 peer->mtu；归档核验确认其默认900（更正报告66的1400说法）。当前1400装配要求仍为保守界限，普通1500路径无需改 Sunshine/ENet 或增加自定义分片。
4. 补仅 GitHub 执行的真实 QUIC 双端/UDP限长路径测试，覆盖1452、降低至1400/1200及路径收缩；补固定 Opus/ENet 实际库测试与真实媒体包长采集入口。继续保留 FIN、撤销、独占读者和实际首帧门禁。

## 上界依据（实施前）

固定来源：Sunshine 738edb646494753fed1a4e4155389ae8e6e11fba、moonlight-common-c b618ef257573b49d779ed8bf47ff1f46deca7154、ENet 98dbb897ac4a7208038e0782cddedf89dcf0723a；Opus 22244de5a79bd1d6d623c32e72bf1954b56235be。四个官方归档SHA256与12份关键源码hash记录于 tests/media/protocol/mtu/upstream-evidence.json，全部已与本地来源锁归档核对。

- Sunshine src/audio.cpp:52–101 各档总码率为96k/512k/256k/1536k/450k/2048k；131–142 设置 OPUS_SET_VBR(0)、码率与1400字节输出缓冲。1400是容量，不是生成包长。
- common-c src/SdpGenerator.c:506–536：高质量环绕固定5ms，普通音质5/10ms。最高合法组合2048k×5ms÷8=1280字节。不能将高质量10ms当成该客户端会生成的协商值，也不能漏掉7.1高质量。
- Opus src/opus_multistream_encoder.c:918–927 CBR限制 max_data_bytes，1045–1052按剩余容量输出及填充；多流长度字节已经包含在总1280内。
- Sunshine src/stream.cpp:1969–2022：CBC实际密文长度用于数据与FEC；PKCS#7必须额外计入整块填充，1280→1296；RTP_PACKET=12，AUDIO_FEC_HEADER=12，故数据UDP1308、FEC UDP1320。common-c AudioStream.c:26/280 的1400是接收缓冲，对本配置1320足够。
- **更正报告66：固定ENet include/enet/enet.h:215 的 ENET_HOST_DEFAULT_MTU=900**，host.c:87/216创建并写入CONNECT；protocol.c:380–389/981–990双端取小，发送按peer->mtu限制。当前客户端实际协商不会超过900，1400是装配保留的保守界限。云端测试显式配置1400验证该上界及576的标准降低配置，完整消息只由现有ENet分片/重组。
- quinn-proto connection/datagrams.rs:82–95 从真实 current_mtu 扣 predict_1rtt_overhead 与 Datagram::SIZE_BOUND；connection/mod.rs:3763–3775按1+CID长度+4+AEAD16，frame.rs:902的界为9。默认8字节CID时1452−29−9=1414，足以容纳1400+10；生产逻辑以API返回值为准。

本机仅静态解析、格式、文件/hash检查；实际编译、网络/媒体运行及首帧待 GitHub 云端。禁止本机运行测试、Git写入和代理联系/派发。


## 最终修改与API

以下路径相对任务根；共20份交付（含本报告）：

- `Chenova-Ornova/impl/src/transport/tls.rs`：`transport(media)`保留1200起步/最小值，配置`MtuDiscoveryConfig::{upper_bound(1452), minimum_change(1)}`，保留Quinn标准黑洞回退；两个DATAGRAM缓冲同步至64×1452。
- `Chenova-Ornova/impl/src/transport/media.rs`：`MEDIA_DATAGRAM_CAP`从1200改为1452。既有`send_datagram`绝对限制、`media_driver::max_size()`和接收过滤共同引用它，driver无需另改；发送仍每包核对Quinn实时上限。
- `Chenova-Ornova/impl/tests/media.rs`：边界测试等实际PMTU完成后检验max/max+1，消除探测期间上界上升的竞态。
- `Chenova-Ornova/impl/tests/media_mtu.rs`：四项真实双端QUIC云端测试，含IPv4/IPv6、1452/1400/1200外层UDP限额、非对称路径、收缩后标准黑洞检测及1320/1400原包加10封套的逐字节交付。
- `Chenova-Ornova/spec/v0.2.md`：标准PMTU、资源上限、真实DATAGRAM计算及两方向独立探测合同。
- `Chenova-Oreach/engine/media-transport/src/limits.rs`：新增内部`DatagramRequirements::negotiate_quic(&MediaSession, &SessionLease) -> MediaResult<MtuPlan>`，每20ms重查真实容量和授权，使用5秒探测窗口及既有1秒单次命令预算，非法参数直接返回，MTU不足返回实际容量错误。
- `Chenova-Oreach/engine/media-transport/src/route.rs`：`GameStreamProxy::{new_quic,new_quic_readers}`使用上述等待；获取读者及启动分发器仍在成功之后。公共API、FIN和撤销合同不变。
- `Chenova-Oreach/engine/media-transport/src/udp_proxy.rs`：路径收缩后错误中的`max_datagram`来自当前查询；`planned_max_datagram`单独记录建路值，查询失败显示unavailable，保留超限即终止route的门禁。
- `Chenova-Oreach/tests/media/transport/mtu.rs`：四项测试，原样使用装配1400/1400要求，覆盖1409失败边界、三路真实1400整包、等待撤销与读者归属、5秒失败时限及实际上限错误。
- `Chenova-Oreach/tests/media/transport/quic_routes.rs`：登记MTU测试模块。
- `Chenova-Oreach/tests/media/transport/run_cloud.py`：现有quic门禁新增四项代理测试必测名，并实际编译执行Ornova四项PMTU测试；结果仍须非空、零ignored、零filtered。使用`--show-output`保留测量行而不破坏测试结果解析。
- `Chenova-Oreach/tests/media/protocol/mtu/CMakeLists.txt`：独立固定上游库构建入口，GitHub托管运行约束。
- 同目录`audio.c`：真实Opus/OpenSSL编码长度验证，使用上游RTP/FEC结构大小，覆盖最高1320音频UDP界限。
- 同目录`enet.c`：两个真实ENet端点的900/1400/576协商、原生可靠分片/整包还原和UDP实测长度。
- 同目录`upstream-evidence.json`、`check_sources.py`：四个固定归档与12份关键文件hash及静态复核入口。
- 同目录`run_cloud.py`：云端编译/运行日志和来源/测量结果收集，缺少真实极值测量则失败。
- 同目录`check_capture.py`：真实Sunshine pcaps经tshark解析，要求视频/控制/音频数据/FEC实际存在，拒绝截断和超限，7.1高质量要求观察到1320字节FEC包；输出不含原始载荷。
- 同目录`README.md`：完整云端命令、输入、产物和正式媒体呈现验收方式。
- `control2/reports/73-standard-media-mtu.md`：本报告。

没有修改任何Moonlight/Sunshine补丁，因此既有`patch_series`、`series`和`integration_files`中补丁hash不需更新；新增验证源码的hash见本轮validation73.json及云端result.json。没有需要转交的Sunshine补丁提案。

## 跨仓新rev更新位置

本轮没有提交，**不存在可填写的新Ornova SHA**。主流程提交本轮Ornova后，以该完整40位SHA同步下列位置；不能继续拿f1ba4df5旧传输认领此次修复。

| 位置 | 当前值/应更新项 |
| --- | --- |
| `Chenova-Oreach/engine/Cargo.toml:18` | workspace.dependencies.ornova.rev，当前f1ba4df5caabde818794a88899133957f4062f0b |
| `Chenova-Oreach/engine/Cargo.lock:1228` | ornova git source中的`?rev=`与`#commit`，由主流程云端更新锁 |
| `Chenova-Oreach/.github/workflows/media-transport-control2.yml:67` | Ornova checkout ref，同上旧SHA；工作流属于68，本轮未写 |
| `Chenova-Oreach/tests/media/transport/cloud_evidence.py:12` | ORNOVA_SHA，来源门禁必须与checkout相同 |
| `Chenova-Oreach/tests/media/transport/static_check.py:28` | 固定workflow ref静态断言同步 |
| `Chenova-Oreach/tests/media/transport/README.md:8` | 云端检出的固定SHA说明同步 |
| `Chenova-Onexus/Cargo.toml:32` | workspace.dependencies.ornova.rev，当前dbc214508386fbac07ca700ad0ad2f8ccc8cddbe |
| `Chenova-Onexus/Cargo.lock:1233` | 同步ornova source的rev与commit；更新后跑其原协调/诊断回归 |

`tests/media/transport/Cargo.lock`的ornova为本地path，无Git SHA；Quinn0.11.12/quinn-proto0.11.19及依赖未新增，本轮无需改该seed锁。`tests/media/transport/run_cloud.py`临时workspace使用path，来源强制由cloud_evidence.py核验真实两仓SHA。Android record-build、engine/ci/stage.py和scripts/windows-verify.py从metadata/lock读取，扫描未发现另一个硬编码Ornova rev。本轮保留所有锁/固定rev原文件，由主流程统一更新。 根`control2/BASELINE.json:3`是历史起点，不应覆盖为本次提交；`control2/release-plan.example.json:82`是REPLACE占位，正式发布计划的`repositories.ornova.reviewed_sha`及对应run/artifact身份须在主流程审核后填写实际新证据，schema与示例本身无需伪填。

## 静态验证与云端待验

已执行：绝对路径rustfmt 1.100.1格式/语法检查；C/Rust tree-sitter；Python AST、JSON、UTF-8/LF/无BOM/末尾换行/尾空白检查；两个仓库限定范围git diff --check；Ornova `scripts/check_transport.py --lock`；Oreach `tests/media/transport/static_check.py`；固定官方归档hash和12份关键源码逐字节核对。ENet C源码的调用约定宏只在tree-sitter内存输入中按上游Unix空定义展开，文件未改写。以上均为静态检查，不是类型编译或网络运行。

证据在本会话scratch：`baseline73.json`、`validation73.json`、`upstream73-verified.json`；静态重建脚本为`check_static73.py`。最终验证发现白名单外windows.rs与engine/Cargo.lock有并发外部更新；本轮未写这两份文件。复核最新Windows install仍为1400/1400、已有5秒等待及原唯一读者接线，兼容本轮修复。该文件第97行“ENet默认1400”注释应由ffi owner更正为“上游最高音频1320、ENet默认900，装配保守按1400”；不需要降低真实包长声明来解锁。

GitHub云端待执行（完整命令见上述MTU README）：

1. 提交Ornova并同步上述rev；执行原媒体/鉴权/FIN/撤销回归与新增4项PMTU测试，Linux和Windows类型编译、Clippy及运行，以当前代码的新日志验收。
2. 运行现有Oreach传输quic门禁，新增4项代理测试必须通过，旧六通道、FIN、撤销和读者隔离不得退化。ENet/Opus独立入口须记录真实极值1320和900/1400/576。
3. 正式双云端Windows入口在实际1500网络首帧、连续至少30秒呈现和声音通过；stereo/5.1/7.1逐档，7.1高质量需真实2048kbps/5ms、1320字节FEC抓包与播放证据。协议接通、TCP/UDP回环、编码器长度测试不能替代FramePresented。
4. 实际较小IP MTU1400/1280路径应在真实支持范围内返回`mtu_unsupported`，保存错误实际DATAGRAM上限、取消/资源释放结果；本轮保守装配1400要求没有宣称支持所有缩小路径。运行中MTU收缩继续真实终止超限route。

源码已修复原先确定性的1200上限阻塞；最终首帧可用状态以以上GitHub新证据为准。
