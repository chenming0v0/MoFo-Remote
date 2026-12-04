# 438：生产包上界、传输回归与来源/抓包门禁

## 执行前方案

- owner：codex-fbf35ca8；独立执行，不派生或联系其它代理。
- 固定基线：`0fbcc7ce305cd87f85e3701953aa58b274c89536`；工作树 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-438-packet-bounds`；分支 `codex/production-packet-bounds`。
- 已全文读取任务438、CLOUD-ONLY、431报告/脚本/JSON、424/427报告以及父 `verify_433_packet_source.py/json`。压缩后重读任务438。
- 修改前工作树干净；`git diff --check`通过，指定测试、脚本和workflow均index/worktree LF。新增文件使用UTF-8/LF。父复审JSON原CRLF仅作为只读输入。
- 写集严格限任务438：transport的stream_epoch.rs/run_cloud.py/test_cloud_evidence.py及新增stream_cloud_evidence.py/必要对应测试；protocol/mtu门禁、证据及必要测试；必要protocol_mtu.py接线；media-transport-control2.yml精确分支guard与必要门禁。父仓仅新增本报告与同名JSON，不提交。

1. 复核0fbcc7c与431固定对象及父补丁复审的关系，在scratch严格应用当前受控补丁，重算来源与包化上下文；保留生产算法、core类型及锁。
2. 原generic 1400/1400测试保留1414拒绝和1418通过，另注册生产1320/900预算的v1 1329/1330、v2 1337/1338/1414方法，P=1024及video_overhead=64。增加真正云端双向QUIC生产长度与运行期容量边界，精确计算测试方法及过滤数。
3. 将固定六个上游pin、实际CBR/RTSP/SDP/ENet/发送函数、Android真实实现和当前补丁结果绑定到来源门禁；源码漂移明确拒绝。抓包按有来源证据的端点映射识别方向、通道和raw/v1/v2/outer QUIC层；缺映射与错层拒绝，视频1040、音频数据1308/FEC1320、控制900、反向PING20。
4. 用少量Python文件/内存回归验证边界、缺源、错层、源码漂移及原生结果完整性；保留原Opus九档、CBC与ENet900/1400/576原生测试。只在授权media-transport-control2分支执行真正云端；protocol_mtu若未覆盖则给父准确media-control2增量。
5. 精确add与commit --only；先查自动run，避免重复dispatch；失败取完整原始日志定位，格式如需只回填云端生成补丁。最终按原ZIP/API size/digest/CRC/source/run/attempt核验新SHA证据，报告已验范围及产品媒体待父矩阵验收。


## 交付状态

已完成，全部授权云端job通过。

唯一自身提交：`9cb3f0e4ad76e76dd440e3567d7f3679144268b8`，分支`codex/production-packet-bounds`，相对固定base共17个路径。工作树状态：`clean`。仅推此分支；先查无自动run，再dispatch原media-transport-control2。

## 真正云端运行与原件绑定

[run 46776358606 / attempt 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46776358606)，`workflow_dispatch`，head `9cb3f0e4ad76e76dd440e3567d7f3679144268b8`。状态`completed/success`。

| job | ID | 状态 |
|---|---|---|
| branch-policy | 143102785179 | completed/success |
| transport (tailnet) | 143102837218 | completed/success |
| transport (quic) | 143102837227 | completed/success |
| tailnet-consent | 143102837257 | completed/success |

| 原始artifact | ID | ZIP字节 | SHA256 |
|---|---|---:|---|
| tailnet-media-consent-9cb3f0e4ad76e76dd440e3567d7f3679144268b8-1 | 15555795523 | 14593 | `17d7549357c47a3de10050f95187e94a7920c0241ccde02c536dcc55ac20d34f` |
| media-transport-quic-9cb3f0e4ad76e76dd440e3567d7f3679144268b8-1 | 15555361734 | 973423 | `d4e5d4976b8dad4f7a121be578da1947291181ba2a5c6ac2ecf5e4a60290422e` |
| media-transport-tailnet-9cb3f0e4ad76e76dd440e3567d7f3679144268b8-1 | 15554518591 | 17172408 | `a667d9cdd2dde362fe7761ba9c934a0b3ba14ef69239109c2864fab29194635f` |
| media-transport-release-quic-9cb3f0e4ad76e76dd440e3567d7f3679144268b8-1 | 15554507140 | 977035 | `e4779d61d3c31d6e75866a08755869538cc63ad336d01c12e7cbd235d4b665d1` |
| media-transport-release-tailnet-9cb3f0e4ad76e76dd440e3567d7f3679144268b8-1 | 15554184008 | 17057026 | `36fd9ec51c844e2556f399fc52a045f2fa77b818abcbd2eb259c764a34249b3f` |

实际Rust执行84次，去重59个方法，failed=0、ignored=0，filtered=82为已登记分组及core终止回归过滤。QUIC33，Tailnet主路由15+内嵌consent18，独立consent18；Go/ABI单独保留原成功日志。
原attempt日志ZIP：92696 bytes，SHA256 `a9c3dbe0facfc9df51edc807a2068f57b0dd11a5ec3748315e1fdf205d0109ba`，CRC通过；4份job原日志和5项上传ID/size/digest回执逐项匹配。两个Release artifact内嵌ZIP的全部成员与对应传输证据原件相同，没有重复计数。

已下载原ZIP逐个匹配API size/digest、CRC和成员摘要，原测试日志逐项重算。传输包BUILD-INFO/source-revisions/results绑定同一source/run/attempt、GitHub hosted Linux、固定Ornova。sources.tar.gz中仓库文件逐字节对回对应Git对象，生成workspace manifest与seed lock对回固定launcher内容；production-sources快照重新执行完整来源门禁。

`tailnet-media-consent-9cb3f0e4ad76e76dd440e3567d7f3679144268b8-1` consent：status=`tailnet_consent_control_transport_passed`，逐target通过数={'tailnet-terminal-regressions': 6, 'tailnet_media_consent': 4, 'tailnet_media_control': 1, 'tailnet_media_faults': 5, 'tailnet_media_transport': 2}，testcontrol_exit_code=0。
`quic`：unit=4，budget=3，quic=9，quic_original=13，pmtu_original=4；status=`selected_transport_tests_passed`。
`tailnet`：unit=4，budget=3，tailnet=3，tailnet_original=5；status=`selected_transport_tests_passed`。
`media-transport-tailnet-9cb3f0e4ad76e76dd440e3567d7f3679144268b8-1` consent：status=`tailnet_consent_control_transport_passed`，逐target通过数={'tailnet-terminal-regressions': 6, 'tailnet_media_consent': 4, 'tailnet_media_control': 1, 'tailnet_media_faults': 5, 'tailnet_media_transport': 2}，testcontrol_exit_code=0。

QUIC实际预算结果3/0/0/12，流路由9/0/0/6（passed/failed/ignored/filtered）。新增边界日志两向均为capacity1414、envelope18、accepted1396、rejected1397、fixture=true。

## 固定依赖与实现结果

本任务新增提交从`0fbcc7ce305cd87f85e3701953aa58b274c89536`起算。该base已经包含433两平台同Arc/profile与1320/900装配（`dc15c40e0d2a85c0e3f71d4f6640c640beb712ae`）、430云端格式与夹具修复（`71cb5260ab06289c25ef01e791d21b79fd443f2d`、`3fe5ff1b298cf3ba7b6bc4e0120a6eb7ddc07a20`）、396 Windows原三提交（`101f6a435057f4d09ce47af3def52eab61e6a80c`、`c85574936b52c3fcb523eaf8c57f1e8191a421d9`、`a3e09ff58676ba19fe579c1c4fa82a4a3a6007a0`）、397/429 Android交付及最新来源锁。父可在该base或包含其全部依赖的候选上拣选本任务增量。

431固定证明对象是`015d5da97f6bdb0c42f24469bb0988bd9ba5e8f5`，父新补丁复审对象是`074db7ab1df64e83cdfc8589e11a7416f17f3d52`。本轮按实际0fbcc7c重新读取来源，不用旧对象通过代替新候选：六个上游revision/archive hash保持，Windows严格应用21个文件before/after，Android和公共客户端也严格应用当前补丁。两平台audio/network/crypto、完整audioBroadcastThread与视频分片段逐字节保持；RTSP三项相关赋值与原证明一致。46份上游文件、22份生产来源文件、3组补丁实际结果进入持续门禁。

真实传输workflow继续使用原独立测试依赖Ornova `b48125bf327183d352675bf034823ddd6eb9312f`；主engine/consent仍按现有锁使用`73d5bd3d1b03d756addfb58aeb238d81abfdf8dd`。本任务不更换依赖pin。QUIC新增用例通过已有424显式v2路由构造入口测试18字节封套，正式TLS profile协商仍由427/父产品矩阵覆盖。

### 预算和实际QUIC

原`v2_fixed_packet_mtu_uses_eighteen_bytes_without_shrinking`保留generic1400/1400的v1 1410通过、v2 1414拒绝/1418通过，变量更名为generic以免误称当前生产声明。

新增两个Rust方法使用与生产一致的`video_overhead=64, audio=1320, control=900, P=1024`：

- `production_fixed_packet_v1_budget`：1329拒绝，1330通过且payload1320/P1024。
- `production_fixed_packet_v2_budget`：1337拒绝，1338通过且payload1320/P1024；1414通过且payload1396/P1024。

新增`stream_packet_bounds::quic_production_bounds_and_runtime_capacity_bidirectional`在真实两端QUIC探测到1414后，经两端生产代理逐字节交付20/900/1040/1308/1320、1321与1396，分别对client→host、host→client发送1397，检查MtuUnsupported、实际长度、接收端无包、会话停止和端口释放。日志明确`fixture=true`；这些是传输payload夹具，不是生产编码器实际输出。1338处1320/1321的运行期真实发送仍属于父较小路径媒体矩阵；本轮在该容量执行的是生产预算方法。

精确登记通过新增`stream_cloud_evidence.py`继承原424清单，原`cloud_evidence.py`保持。stream_epoch总数12→15，budget1→3/quic8→9/tailnet3保持；分组filtered分别12/6/12，库4保持。QUIC合计30→33次Rust执行，Tailnet主路由13→15；原13项QUIC、4项Ornova PMTU、5项Tailnet、FIN、Go、consent与原client文件全部保留。

### 来源与抓包

`check_sources.py`同时锁定六个上游包的revision、归档与gitlink/patch序列，Windows实际FFmpeg/Opus包元数据，Android实际int16 CBR入口、platform逐数据报发送、source-manifest，以及客户端SDP/RTSP/ControlStream/VideoStream/PING。`source_patch.py`严格在内存应用生产补丁并核每个实际结果hash；任何缺源或来源改变要求精确重审。两平台三处requirements单独解析，不以FFI其他段落的全文件hash扩大限制。

quic云端入口新增生产来源门禁，下载原始固定归档后核对当前候选，归档`production-sources.json`及`packet-bound-sources.tar.gz`，包含同次source/run/attempt、原归档size/hash、实际生产与上游文件和补丁结果。下载归档hash及包化来源通过不等于最终Windows/Android二进制实际链接或产品媒体运行通过。

`check_capture.py`改为要求同次源码证明、pcap hash、实际端点映射和原始观测JSONL。每条flow必须精确匹配观测日志行，不能从固定base端口猜方向；所有UDP都必须有唯一映射，未映射或映射无实际包都拒绝。逐层区分upstream_udp、10字节v1、18字节v2和outer_quic；封套验证通道、wire ID和revision。按host→client视频1040、音频数据1308/FEC1320、反向PING20、双向控制900、outer QUIC1452检查。双向各通道缺失、错层或截断均拒绝。最高档必须真实观察1320才满足`--require-audio-peak`。新CLI与日志/映射结构在测试目录README完整说明；本次未提供真实产品pcap。

`native_evidence.py`替代旧日志中仅查四个字符串的判据：原生Opus九档、CBC界限、最高1320、ENet576/900/1400双方观测、两个CTest方法与汇总必须完整。原`audio.c`、`enet.c`、CMake原字节保持；未在本机执行。

## 本机允许范围的验证

- 原transport静态检查通过：UTF-8/LF、AST/TOML、原分支/固定依赖/FIN及锁策略。
- 原transport证据回归4项通过；新增来源/抓包/原生证据拒收回归7项通过。两类均为Python文件/内存测试。
- `audit_packet_sources.py`重审当前基线并核6来源/46上游文件/22生产文件/3组补丁；`438-drift-review.py`在真实文件读取的内存副本制造SDP、RTSP、Opus CBR、ENet、Android音频/逐包发送、Windows补丁及两平台requirements共9类漂移，9/9拒绝。
- 保护范围`engine/media-transport/media-api/core/ffi/host`、来源锁/patch、原native测试、434文件、父`media-control2.yml`与base无差异。
- 提交前`git diff --check`、全部增量UTF-8/LF/无BOM、Python AST/JSON及精确写集检查通过。本机未执行Cargo、格式器、C/C++/Go/Node/媒体或socket。

## 父media-control2精确增量

本任务授权的media-transport-control2没有运行protocol_mtu原生目标。已生成但未应用：`C:/Users/HEI/.fastctx/world/conversations/codex-fbf35ca8/scratch/438-parent-media-control2.patch`，SHA256 `a13aa55579c29c4d0ada776f0c7f33c4006ce72b7fdf2425f94806fa4027b184`，在固定base的父workflow版本上`git apply --check`通过。

该delta仅在`windows-media-gate`前新增`protocol-mtu` job：needs branch-policy、ubuntu-24.04、30分钟、精确事件SHA检出、固定Python3.12.8，安装gcc-13/cmake/libssl-dev，运行Python拒收回归，再执行：

```bash
python -B scripts/media/protocol_mtu.py \
  --work "$RUNNER_TEMP/protocol-mtu-438" \
  --cache "$RUNNER_TEMP/protocol-mtu-archives"
```

always上传BUILD-INFO、原生result与configure/build/test原日志、source-ledger，artifact名称带SHA/run/attempt；最终`windows-media-gate.needs`追加`protocol-mtu`，现有`any(result != success)`检查保持。父整合后按最终候选运行，不能把本轮QUIC成功认作此native job已通过。

产品最高档声音、实际视频包化/加密/FEC、Windows实际Opus链接、Android设备输出及呈现仍由父最后媒体矩阵验收。抓包门禁要求真实端点日志，父媒体运行器需按README从实际route/socket观测输出映射并捕获完整包；没有映射时门禁明确失败。

## 精确文件清单

- `.github/workflows/media-transport-control2.yml`
- `tests/media/protocol/mtu/README.md`
- `tests/media/protocol/mtu/capture_rules.py`
- `tests/media/protocol/mtu/check_capture.py`
- `tests/media/protocol/mtu/check_sources.py`
- `tests/media/protocol/mtu/native_evidence.py`
- `tests/media/protocol/mtu/run_cloud.py`
- `tests/media/protocol/mtu/source_patch.py`
- `tests/media/protocol/mtu/sources_cloud.py`
- `tests/media/protocol/mtu/test_evidence.py`
- `tests/media/protocol/mtu/test_source_evidence.py`
- `tests/media/protocol/mtu/upstream-evidence.json`
- `tests/media/transport/run_cloud.py`
- `tests/media/transport/stream_cloud_evidence.py`
- `tests/media/transport/stream_epoch.rs`
- `tests/media/transport/stream_packet_bounds.rs`
- `tests/media/transport/test_cloud_evidence.py`

## 复验文件

全部临时取证文件位于`C:/Users/HEI/.fastctx/world/conversations/codex-fbf35ca8/scratch`：

- `audit_packet_sources.py` / `438-source-reaudit.json`：当前基线来源和补丁实际结果。
- `438-drift-review.py/json`：9类真实来源漂移拒收。
- `verify_438_cloud.py` / `verified-46776358606-1.json`：原ZIP/API/CRC/源码/方法逐项绑定。
- `438-cloud-negative.py/json`：8类真实云端证据内存反例拒收。
- `run-46776358606.json`、`jobs-46776358606-1.json`、`artifacts-46776358606.json`：API原回执；原ZIP按`run-artifactID.zip`保存。
- `438-delivery-files.json`：每个交付文件hash与父workflow精确delta。

父仓正式交付仅本报告和同名JSON，未提交父仓。没有派生或联系其它代理。
