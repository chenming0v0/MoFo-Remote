# 431：固定上游最坏包界限与 v2 MTU 接缝核对

## 执行前方案、基线与换行

- owner：codex-a37d1fa3，独立执行，不派生或联系代理。
- 固定 Oreach：`015d5da97f6bdb0c42f24469bb0988bd9ba5e8f5`；固定 Ornova：`73d5bd3d1b03d756addfb58aeb238d81abfdf8dd`。起始两个源码仓工作区干净，父仓已有他人报告改动；三仓 `git diff --check` 通过，核对的 FFI/limits/锁均 index/worktree LF，无 CRLF 问题。
- 已全文读取任务431、CLOUD-ONLY、581行设计及411/424/427最终报告；压缩后重读任务。
- 正式写集仅本报告与必要同名 JSON；临时脚本、源码归档与摘要在 `C:/Users/HEI/.fastctx/world/conversations/codex-a37d1fa3/scratch`。交付 UTF-8/LF，不提交父仓。

1. 逐项核对两平台真实 FFI requirements、route 的构造/prepare/运行时预算与固定 Ornova direct/relay/Tailnet 容量来源。
2. 按锁与归档 hash 读取固定 Moonlight、Sunshine、ENet/Opus/Quinn 所需源码，追踪当前允许配置的双向 video/audio/control UDP 发送长度，区分严格上界与采样值。
3. 编写只用 Git 读取及 Python 文件/内存计算的源码绑定脚本，复现 10/18 字节封套在各路径上的通过/拒绝，验证拟议最小 delta；不编译、不运行网络/socket/媒体。
4. 仅在上界得到完整证明时建议收紧 requirements；否则提出双方一致、批准前选择 Legacy 或明确协商的最小方案，保留普通新批准/v1与 S1 Unsupported，不改固定 C0/公共类型。
5. 交付严格结论、固定 SHA/文件/行号/hash、可实施最小 patch 建议及云端真实验收清单。最后复核正式写集、diff/LF及他人既有证据摘要。

## 严格结论

**可以依据固定源码把共同 requirements 收紧为 audio=1320、control=900；video_overhead=64、requested_video_packet_size=1024 保持。** 全部数值都是封套内的完整上游 UDP 负载，包含上游 RTP/FEC/加密/ENet。共同 v1/v2 最低应用 DATAGRAM 容量由 1410/1418 降为 **1330/1338**。固定 Ornova 普通1500路径探测到1414后，v2留76字节余量，固定18字节C0无需改动。

**原1400/1400接v2会使普通新连接建路失败，影响固定配置下的IPv4直连、IPv6直连、候选/punch及IPv4 TURN。** Quinn的1452是完整QUIC UDP载荷封顶，应用容量为1452−38=1414；其后再减媒体封套18只能容纳1396，达不到声明1400。FFI等待5秒不能突破配置上限。固定Oreach当前FFI仍调用Legacy构造和`negotiate`，故这是父即将启用真实v2装配时的确定阻断，不冒称固定FFI当前已经发生该失败。

**并非所有经普通1500底层网络的产品路径都有此阻断。** Tailnet当前合同是tsnet API完整UDP载荷65507，v1/v2在此预算检查均通过；65507不是公网或WireGuard PMTU。较小QUIC路径是否可用仍由运行时`max_datagram_size()`决定；不足1338时保持明确`MtuUnsupported`。

本轮完成任务指定固定源码的证明、9项Python内存模型和原427边界证据复核。`media_presented=false`，本轮原生/Rust/socket/媒体执行数为0。生产文件未修改；文末delta交父装配，真正云端候选验收待执行。

## 固定来源与实际装配

路径：`O=C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`，`N=C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova`；上游只读副本 `U=C:/Users/HEI/.fastctx/world/conversations/codex-a37d1fa3/scratch/upstream`。下列O/N行号均对应上述固定Git对象；上游行号对应已验原归档。旁目录`C:/Users/HEI/Desktop/MoFo-Remote(3)`未写入。

| 来源 | 固定修订 | 原归档 SHA256 |
|---|---|---|
| Sunshine | `738edb646494753fed1a4e4155389ae8e6e11fba` | `c87d9ef6bf52c0948b510beed3db379d2dad7f3fcea1a4218b4b40079dfd66bb` |
| Moonlight公共客户端 | `b618ef257573b49d779ed8bf47ff1f46deca7154` | `fc32098cbffec8a5c8b01c13a434692ef563d177c647e8ca2dd02de39b833ca4` |
| Sunshine使用的common-c头/子模块 | `b4ee1cea3d19e13c0b37c26585e6b1ee174effcb` | `93103b6a7453b0e1ee1af1baf09ff59d34859b62f96469bdebf12e6d3c84b285` |
| 双方ENet | `98dbb897ac4a7208038e0782cddedf89dcf0723a` | `3ae998c53eeaf5a4ff50076174764afa493f3517eb6aab7b1f2f0e29d8c58477` |
| Opus | `22244de5a79bd1d6d623c32e72bf1954b56235be` | `3267aa969b2b26542417f57819a5bc25d5079355300307dd2dddc7c704aed418` |
| Windows FFmpeg来源配方build-deps | `d0ac5ef4b7673a8d8d2b03981ab5226cbf25810c` | `54f1a3e1103f7da364d1ded146b402748de70c30187ba653b2e7f7c7540cb304` |
| quinn 0.11.12 crate | 两仓Cargo.lock共同版本 | `4051e23e9185c255a7e33ef59cdbca87a22d359052eecd22fc6b901fb37d9d11` |
| quinn-proto 0.11.19 crate | 两仓Cargo.lock共同版本 | `0e750cca55fe4f0439a15d0bb529da9651e79993e8e72c61a899a36d462befbe` |

全部8个归档从已有缓存复制到本scratch并重算hash，未执行其内容。共同来源锁是`O/third_party/media/upstreams.lock.json`。Windows host的实际CMake先选择预编译FFmpeg里的`PkgConfig::SUNSHINE_BUNDLED_OPUS`：Sunshine `cmake/dependencies/{common.cmake:119,ffmpeg.cmake:185}`；`O/scripts/media/windows_sunshine.py:114`固定下载包hash为`5e644e2446ceb6c243eefb88788eadcad454a73f30410f1107c036bf2ad86916`，对应build-deps `package-lock.cmake:105`的Opus v1.6.1与`cmake/ffmpeg/opus.cmake:43`安装的libopus.a。[官方标签对象](https://api.github.com/repos/xiph/opus/git/tags/a5d6c1b6f4e582df97390f9ac5c6e7c51cbffffe)解析到上述22244de5完整commit，回执保存在scratch。此处证明固定构建配方；最终包的实际链接来源须按云端清单核验。

Android通过`O/scripts/media/native_dependencies.py:115`构建同一固定Opus，`android_host.py:17–23`接sunshine-common-c、ENet及静态libopus.a。公共客户端`O/engine/media-client/CMakeLists.txt:23–40`只接一份固定common-c，其ENet子模块也是98dbb897ac。

临时脚本精确在内存应用Windows受控补丁17个文件并核全部before/after hash；其audio.cpp、stream.cpp、network.cpp、crypto.cpp原字节未变。Android两个补丁8次文件更新后，视频分片/发送与音频广播函数逐字节相同；Android音频编码由下面单独审证的自有实现提供。客户端7文件补丁只在相关发送路径改端口映射/取消与生命周期；SDP和包长算法未变。每个文件hash与175个源码锚点见同名JSON。

## 双向完整UDP最坏上界

方向以一次GameStream会话的host/client为准；Windows/Android互换角色时按实际发送者选行。

| 通道/发送方向 | 当前配置的严格上界 | 已包含的组成 |
|---|---:|---|
| video H→C，H.264/HEVC/AV1共同包化路径 | `P+16 ≤1040` | RTP最大头16、NV视频头/帧头、数据与FEC shard；有加密时含32字节GCM前缀 |
| video C→H | 20 | SS_PING的16字节payload+4字节序号；旧PING为4 |
| audio Windows H→C 数据 / FEC | 1308 / **1320** | 最大Opus1280→CBC1296；RTP12；FEC另12 |
| audio Android H→C，当前固定客户端可达模式 | 348 / 360 | 最高512 kbps立体声5 ms；低码率10 ms更小 |
| audio Android native允许范围的保守完整覆盖 | 1308 / **1320** | 仅立体声，连native允许的512 kbps/20 ms也覆盖；当前客户端不请求20 ms |
| audio C→H | 20 | SS_PING；没有反向音频编码上行 |
| control C→H、H→C | **900** | 加密控制消息经ENet可靠/不可靠分片、协议头、合包、ACK、ping、CONNECT/VERIFY_CONNECT等 |

P是Oreach原始StreamOptions.packet_size，当前256..1024且16对齐；两FFI装配请求1024。桥接允许H.264 8-bit SDR、HEVC/AV1 8/10-bit按真实offer求交；S1只允许H.264/8-bit/SDR且冻结packet_size/audio。固定Android host又收紧到H.264/SDR/立体声。编码帧大小、FEC比例及码率会改变分片个数，不提高单个视频UDP界限。

**视频证明链。** [O桥配置](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/media-client/native/portability.c:129>)验证P并固定`STREAM_CFG_REMOTE/ENCFLG_ALL`；Moonlight `src/Connection.c:405`只有AUTO分支才会把IPv6 packetSize设1184，当前不可达。[SdpGenerator.c:331](https://github.com/moonlight-stream/moonlight-common-c/blob/b618ef257573b49d779ed8bf47ff1f46deca7154/src/SdpGenerator.c#L331)在视频加密开启时先减`sizeof(ENC_VIDEO_HEADER)=32`再发SDP；Sunshine `src/rtsp.cpp:1118,1130`读取该值，服务器配置只可进一步限小。`src/stream.cpp:1688`令blocksize=协商P+MAX_RTP_HEADER_SIZE(16)，`:1783`对数据和FEC统一分配32字节加密前缀，`:1846`GCM原位加密不扩正文，`:1872–1887`按单shard发送。因此明文=P+16，加密=(P−32)+16+32，均≤1040。NV_VIDEO_PACKET(16)及短帧头已经在blocksize内，不能重复加；FEC也没有额外逐shard长度增长。

Windows `Sunshine/src/platform/windows/misc.cpp:1588`设置USO segment为header_size+payload_size，回退逐包发送仍同长；[Android platform_android.cpp:44](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/host/android/native/platform_android.cpp:44>)逐数据报sendmsg，禁止把整个batch总字节数当一包。Moonlight `src/Video.h:51`、`VideoStream.c:55`与`AudioStream.c:37`证明两个反向PING为20/4，客户端FEC反馈/输入走control。

**音频证明链。** [Sunshine audio.cpp:52](https://github.com/SunshineStream/Sunshine/blob/738edb646494753fed1a4e4155389ae8e6e11fba/src/audio.cpp#L52)六档码率固定，`:121–142`使用48000 Hz、RESTRICTED_LOWDELAY、指定BITRATE、VBR=0和1400容量输出缓冲。Moonlight `SdpGenerator.c:506–536`高质量环绕固定5 ms；其余5/10 ms，RTSP立体声高质量由`RtspConnection.c:971`的≥15000 kbps与非慢解码器条件触发，故当前高质量立体声为5 ms。1400是buffer容量；实际总Opus字节由下面源码硬限。

[Opus multistream:918](https://github.com/xiph/opus/blob/22244de5a79bd1d6d623c32e72bf1954b56235be/src/opus_multistream_encoder.c#L918)在!vbr分支把max_data_bytes钳到`max(2*streams−1,(bitrate_to_bits(rate,48000,frame)+4)/8)`；`celt/celt.h:151`计算整数bit数。`:1016–1048`按剩余总容量分配每流及self-delimited framing，并以剩余总量传给repacketizer，最终返回tot_size。以下是该源码公式推导，不是采样最大值：

| 档位 | 码率kbps | ms | 总Opus≤ | CBC≤ | 数据UDP≤ | FEC UDP≤ |
|---|---:|---:|---:|---:|---:|---:|
| stereo普通 | 96 | 5 | 60 | 64 | 76 | 88 |
| stereo普通 | 96 | 10 | 120 | 128 | 140 | 152 |
| stereo高质量 | 512 | 5 | 320 | 336 | 348 | 360 |
| 5.1普通 | 256 | 5 | 160 | 176 | 188 | 200 |
| 5.1普通 | 256 | 10 | 320 | 336 | 348 | 360 |
| 5.1高质量 | 1536 | 5 | 960 | 976 | 988 | 1000 |
| 7.1普通 | 450 | 5 | 281 | 288 | 300 | 312 |
| 7.1普通 | 450 | 10 | 563 | 576 | 588 | 600 |
| 7.1高质量 | 2048 | 5 | **1280** | **1296** | **1308** | **1320** |

Sunshine `src/stream.cpp:2446`创建CBC且padding=true，`src/crypto.cpp:282–305`返回EncryptUpdate+EncryptFinal实际字节。因此正确填充是`16*(floor(n/16)+1)`，1280整块也必须再加16；不能拿`stream.cpp:338`的容量round helper当实际密文长度。`stream.cpp:1969,1985,2006,2012`将同一密文长度用于数据/FEC；4数据+2恢复只增加包数。固定sunshine-common-c `src/Video.h:42`RTP为12、`RtpAudioQueue.h:20`FEC头为12。未加密数据/FEC峰值为1292/1304，也在共同1320内。自定义surround映射仅替换channel/streams/mapping，不改六档总码率。

**Android实际编码另证。** [native/source-manifest.cmake:3](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/host/android/native/source-manifest.cmake:3>)不编译上游audio.cpp，而编译[自有audio_android.cpp:15](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/host/android/native/audio_android.cpp:15>)：只允许双声道，无custom，96000/512000、CBR、5/10/20 ms，调用int16版`opus_multistream_encode`，其与float版同进上述native编码器。即使按native允许的额外512000/20 ms组合计算也仅1280 Opus→1320 FEC。当前客户端合法组合最大360。muted客户端仍按stereo协商，在`callbacks.c:80`才抑制提交；Android host muted仍编码静音，因此不能把共同音频声明置0。Windows host muted会禁用stream_audio，但共用声明保留以覆盖其余会话。

S1只冻结audio枚举；改变视频预算跨5000/15000阈值仍可能改变duration/quality，见`O/engine/media-api/src/stream_validation.rs:30`及上述Moonlight代码。因此共同1320不能按初始8000kbps/stereo采样或按一次请求随意缩小。

**控制证明链。** 固定客户端`ControlStream.c:1998`、Sunshine `network.cpp:236`均调用相同ENet分支创建host；ENet `include/enet/enet.h:215`默认MTU=900，`host.c:87,91`初始化MTU及checksum=NULL，相关调用方没有改写MTU/checksum。`host.c:252`发送CONNECT值，`protocol.c:380–389,981–990`两端只取小。`peer.c:119`先扣ENet头与fragment命令；`protocol.c:1629`从完整协议头计packetSize，`:1309`对ACK、`:1488–1490`对命令+payload、`:1650`对PING都检查剩余MTU，`:1734`才socket_send。故900是完整UDP上界，不是控制明文长度。

Moonlight `ControlStream.c:824–928`先产生含GCM tag/seq/消息头的ENetPacket再enet_peer_send；Sunshine `stream.cpp:580–627,448`同样先encode_control再ENet。普通或jumbo加密消息都经已有ENet分片；不再在900外叠加tag。启动、反馈、输入、ACK与双向合包均受同一上限。8192字节逻辑消息模型分成至多900字节UDP，用来验证包含4字节ENet头+24字节fragment命令的计算，未运行ENet。

## 路径容量与10/18字节接缝

固定Ornova `N/impl/src/transport/tls.rs:107–114`从1200探测到最多1452，minimum_change=1；direct/候选/punch/relay共用该配置。`media_driver.rs:121`返回Quinn实时上限与资源cap的较小值。quinn-proto `src/config/mod.rs:55`实际默认是**HashedConnectionIdGenerator**，`cid_generator.rs:167–168`合计8字节CID；不是靠随机CID类型名称推定。`connection/mod.rs:3763`按flags1+CID8+最长PN4+AEAD16=29，`frame.rs:902`DATAGRAM保守SIZE_BOUND=9，`connection/datagrams.rs:82–95`再取peer限制。因此本配置为`min(peer限制, current_mtu−38)`。

| 路径 | IP1500下的外层空间/限制 | 应用DATAGRAM容量 | 原1400+v1/v2 | 新共同声明+v1/v2 |
|---|---|---:|---|---|
| IPv4直连/候选/punch | IP20+UDP8留下1472；软件只上探1452 | 最多1414 | 1410可；1418拒绝 | 1330/1338均可 |
| IPv6直连/候选 | IP40+UDP8留下1452；软件同上限 | 最多1414 | 同上 | 同上 |
| TURN IPv4 ChannelData | 客户端到relay再含4字节；1472−4=1468，仍封顶1452 | 最多1414 | 同上 | 同上 |
| Tailnet已批准API合同 | Context与tsnet桥均为完整载荷65507 | 65507（API合同） | 均过预算 | 均过预算 |
| QUIC已探测UDP=1400 | 注意此1400是UDP载荷，非IP MTU | 1362 | 均拒绝 | 均可 |
| QUIC已探测UDP=1376 / 1375 | 新v2边界 | 1338 / 1337 | 均拒绝 | v2前者可、后者拒绝 |
| QUIC初始/收缩UDP=1200 | 小路径 | 1162 | 均拒绝 | 均拒绝 |

TURN固定实现仅支持IPv4，`relay/mod.rs:32`拒绝IPv6配置，不能列作已支持IPv6 relay。`relay/allocation.rs:203–231`先用空负载预热到实际发送ChannelData，再放行QUIC；1452+4+UDP8+IPv4头20=1484。Send Indication最坏44字节不是稳定媒体额外预算；不能把它与ChannelData重复扣，也不能宣称Indication承载1452在IP1500上无分片。原427专用TURN为隔离namespace，应用1414/1415边界已经实测；真正接口IP1500媒体仍须云端验收。

复核原[427 TURN artifact 15549407558](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46763051127/artifacts/15549407558)：ZIP SHA256 `85da41fd4ac42f66dd99ed4f8678bdd97c18ffe76699fa9f935f292c5f46f209`，原results SHA256 `f755bd24736545eb585ed97bef21e39b6c740d6b678d7ed817e3fff72f52e609`；`turn_relay_socket_boundary_1452_1453_bidirectional`中双方应用DATAGRAM均收到1414并拒绝1415，错误为DatagramTooLarge。1452/1453是另一socket-adapter探针，不能称为应用容量。direct依据同一固定源码与`N/impl/tests/media_mtu.rs:183`已定义的IPv4/IPv6测试；本轮没有新增运行这些测试。

新共同v2至少需QUIC UDP1376，相当于IPv4 IP1404、IPv6 IP1424（无IP选项/扩展头）。这是源码公式阈值，不是新做的PMTU测量。路径非对称时双方分别使用自身真实发送上限；接收端保持`route.rs:398`现有规则，不以反向发送PMTU裁掉已收到整包。Tailnet下层分片/承载方式交tsnet，仍需真实双端包边界与媒体验收，不把65507当外网包长建议。

## 父装配最小delta

**requirements只需两文件、三处初始化、六个数值替换，附一行注释更正。** 精确位置：`O/engine/ffi/src/assembly/windows.rs:367,409`及`O/engine/ffi/src/android_assembly/route.rs:39`。三处统一如下；保留64字节视频余量使本任务不扩大视频接缝：

```rust
DatagramRequirements {
    video_overhead: 64,
    max_audio_payload: 1320,
    max_control_payload: 900,
    requested_video_packet_size: 1024,
}
```

可审阅建议补丁在[431-requirements-minimal.patch](<C:/Users/HEI/.fastctx/world/conversations/codex-a37d1fa3/scratch/431-requirements-minimal.patch>)，未应用。该补丁基于固定Oreach对象，只做上述替换；SHA256 `176fde2e9930ba81b9550e1a990eb69d6cd33402ee739bde0a29d254f89659b1`。父正在做的profile装配还必须完成以下已有接口调用，这是接线要求而非新增协商协议：

1. QUIC在消费transport前保存`let profile = transport.media_control_profile();`，两平台5秒等待改用`requirements.negotiate_for(size, profile)`；构造使用`new_quic_readers_with_stream_control(..., RouteStreamConfig::negotiated(profile, events))`。profile accessor已在`O/engine/core/src/media_manager/authorization.rs:32`转换真实TLS结果。继续交入同一个incoming/datagrams，各只有一个reader。
2. Tailnet从同一个`owner.media_control_profile()`（`O/engine/core/src/tailnet_media/mod.rs:29`）取真实bootstrap结果，调用`new_tailnet_with_stream_control`；binding沿同owner的65507合同。不能凭“本机新版本”自选profile。
3. 将同一proxy交route扩展与`StreamRouteValidation`闭包；prepare调用`proxy.check_stream_mtu(route)`，沿现有quiesce/activate，不暗改packet_size。能力缺失沿`stream_features.rs:45`及`stream_change.rs:133`返回明确Unsupported；Legacy保持原解析/10字节封套，当前v1播放不发新feature/change字节。

本证明成立时无需添加自动降级或第二次握手。ALPN新新选2、任一旧端选1；control、TCP和DATAGRAM三处必须消费同一结果。**单端把route改Legacy会变成10/18字节分歧，不能作为1414失败的修复。** 本次不建议改Ornova PMTU、不减18字节、不改public类型，也不接管430/429/396源码。

**运行期验收必须对准真实阈值。** `route.rs:381`实际拒绝条件是`captured_len > max_datagram−envelope`，而不是`> max_audio_payload`。在1414/v2路径，1396可装入，1397拒绝；1321不是此时的路径超限包。若把路径限制到1338，1320恰好通过，1321才必须拒绝。1320/900是固定生产发送者的证明上界；未来源码若突破应由来源门禁/真实抓包断言拒收。本delta不增加另一套运行期通道过滤器。

## 临时脚本与复现

入口：[431-v2-packet-budget-proof.py](<C:/Users/HEI/.fastctx/world/conversations/codex-a37d1fa3/scratch/431-v2-packet-budget-proof.py>)。只用Python标准库、Git只读show、归档/hash、内存diff和整数模型；复跑不访问网络。命令：

```text
python -B "C:/Users/HEI/.fastctx/world/conversations/codex-a37d1fa3/scratch/431-v2-packet-budget-proof.py" --candidate-ref 015d5da97f6bdb0c42f24469bb0988bd9ba5e8f5
```

实际结果：**9项模型通过，0失败；8个固定归档、96份源码记录、175个关键锚点。** 覆盖九档音频、49个packet_size×明/密文视频、双向ENet分片/聚合、原共同1500回归、1337/1338临界、真实路径与requirements区别、四向profile、Android实际编码及六档native保守范围、三个关键源码漂移拒收反例。模型不是Rust/Opus/ENet实际执行。

脚本SHA256：`b0b539663f1e8b58892092dcdbe8fc7771988733f5918f1e84ff1b97cd9f867d`。它始终从固定O/N Git对象和锁定归档取证；`--candidate-ref <新提交>`另检查10份影响包长的源码/补丁及六个上游pin，发生变化即要求重审，FFI改动本身不在该guard中。后续396/429补丁变动会触发重审；不能用旧固定对象通过替代新候选证明。可用`--root/--cache/--turn-zip/--output`指定复验目录与既有427原ZIP。

关键摘要（其余96份在JSON逐项列明）：

| 固定文件 | SHA256 |
|---|---|
| O/engine/ffi/src/assembly/windows.rs | `b6a3a8c5dafd295c7f0dafef1654070e3c0667b84ba8e86297bda86af0e35500` |
| O/engine/ffi/src/android_assembly/route.rs | `cd7ab1eb1fae609a550bd391f3d72a813d6998447c9421d3fb5011cc77a88705` |
| O/engine/host/android/native/audio_android.cpp | `368bcc4179f60b4ab876dbb44a6e85a316e0bd4a49d10b5107bf335fbd0a7b69` |
| O/engine/media-transport/src/limits.rs | `00cd36264579ad2d4272693ccd687d04f6c69498a0427489c36d41466c135fb9` |
| Sunshine src/stream.cpp | `271d98e8c0492b17c91b6a0ae5a854d115cd0073bb7146e33657e88ab0e2d7ee` |
| Sunshine src/audio.cpp | `703edfbca8755d904cefe12d10b95cead3936653a5728b439120c275e4bb4f96` |
| Moonlight src/SdpGenerator.c | `ab5d5e218cfe38bee2d988bfb59444a549c38dd30cdb0eef9283254dad333f60` |
| Opus src/opus_multistream_encoder.c | `77349f4db763eb733e3e96328de1120023f7b1bc0bcb2e8b041b90213dd5e2da` |
| ENet protocol.c | `08072968184824810e0aebf3120b8811bc3fc6334f49dfa18967ac473e14b82f` |

## 父候选云端验收清单

以下均待父以最终同SHA/run/attempt的真实hosted产物执行，本任务不dispatch。

1. **来源/实际依赖。** 在现有protocol mtu `check_sources.py`基础上补入本证明涉及的RTSP、ControlStream、VideoStream、Android audio/platform、ENet发送代码、build-deps来源与受控补丁绑定。核Windows生产compile/link日志确实链接固定FFmpeg内libopus.a，Android同NDK静态libopus.a；原`audio.c`只链接独立固定源码库的通过不能替代生产包来源。396/429只要改变包化相关函数/补丁，先重新比较这些函数再更新摘要。
2. **保留旧预算负例并增加真实生产requirements。** `O/tests/media/transport/stream_epoch.rs:16`原1400/1400测试的1414拒绝和1418通过应保留，明确是generic旧声明反例；另外用1320/900证明v1 1329拒绝/1330通过，v2 1337拒绝/1338通过/1414通过，packet_size始终1024。沿424 `run_cloud.py`真实注册/执行，并更新精确方法计数，不用只改fixture让旧断言消失。
3. **真实QUIC/TURN/Tailnet与双方方向。** 直连IPv4/IPv6、候选/punch、TURN ChannelData实际IP1500，在双端记录选定profile、各自max_datagram、真实18字节封套，逐字节交付20、900、1040、1308、1320上游payload。TURN保留427的应用1414接收/1415拒绝与socket1452/1453独立观测。Tailnet覆盖两平台、六通道与同route双切，核65507是API合同且正常媒体包完整到达。
4. **真实最大音频与加密。** 沿`tests/media/protocol/mtu/run_cloud.py --sources <已验证来源> --work <新目录>`保留现有Opus/CBC九档及ENet900/1400/576测试；对生产编码器补明文/加密输出，验证数据1308/FEC1320及ENet双方协商900。7.1高质量在有真实8声道能力的云端host请求≥15000kbps，读取实际RTSP/Opus512/1536/2048kbps及5/10ms设置并捕获真实UDP长度；1320要来自生成包。Android测试其实际int16编码入口，20ms仅作为native允许范围的独立编码测试，不能伪称由当前客户端协商到。
5. **真实视频包化。** 有能力的Windows覆盖H.264/HEVC/AV1允许配置，Android覆盖H.264；加密开启且协商到SS_ENC_VIDEO时记录请求P=1024、实际SDP=992、prefix=32和最大UDP≤1040；关闭加密独立场景同样≤1040。大IDR、FEC数据/恢复、Windows USO与fallback、Android逐包发送都核实际边界。其他codec硬件不可用应准确记录待验，不能从请求造“观察”字段。
6. **超限和PMTU收缩。** 实际应用capacity1338时上游1320/v2通过、1321拒绝；capacity1414时1396通过、1397拒绝。从1414收缩至1337或1162，prepare明确拒绝，运行时真实发送失败按原session路径停止并回收；验证双向非对称接收不会按反向PMTU误截。不得截断、自制分片或静默改P。收到异常源包>1320的抓包断言与route真实容量拒绝分别记录。
7. **普通新批准/v1与S1门槛。** 新新、旧新、新旧、旧旧分别核实际TLS/Tailnet选择一致；普通初次播放、两次新批准、Legacy持续播放及Stop回收通过。缺route/host/client/观察适配器时change=Unsupported，当前流继续且不向旧parser发送探测消息。v2同批准两次切换覆盖默认8000→14000→8000，同时用真实支持的既定audio模式跨14999/15000以及4999/5000检查底层quality/duration变化仍在1320内；每轮只有一个QUIC reader。
8. **证据收集。** 保留原始native日志/真实捕获与同SHA包hash；公开长度、方向、channel、profile、revision、源文件hash、首帧及连续播放/声音结果。现`check_capture.py:57`视频仍只检查1088、未区分反向PING或媒体封套，父需补1040和封套层观测；音频source端口判断也应按代理两侧真实端口映射做方向识别。实际缺少最高档包、设备能力或呈现即准确保留待验，不能用请求值回填。

正式交付只含本报告与同名JSON；scratch保留复现脚本、原始源码/hash回执和未应用建议diff。交付前记录diff/LF、源码仓状态及起始他人证据摘要复核结果于JSON的`delivery_verification`。

交付检查：两源码工作区干净，三仓`git diff --check`通过，7份起始约束/设计/报告及既有证据摘要保持一致；报告/JSON/脚本UTF-8/LF且无BOM，建议diff在scratch固定基线副本`git apply --check`通过。执行期间Oreach由并行owner推进到`b6646467d70076b002da774a97a99b7ef2e5a03d`；本报告按任务固定015d5da取证，另外对新HEAD执行的10份包长依据源码/补丁与六个上游pin guard也通过。该补充只证明这些来源未变，不代替新候选FFI接线、完整构建或真实媒体验收。
