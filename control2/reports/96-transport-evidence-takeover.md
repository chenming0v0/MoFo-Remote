<!-- SPDX-License-Identifier: AGPL-3.0-only -->
# 96：传输回归复核及交付证据门禁

2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 状态

96 的传输交付门禁源码、云端证据归档接缝、传输专属交付fixture和本报告已完成。88 的 QUIC/Tailnet 修复由共享工作树已有改动承载；本任务没有重写那些生产修复，也没有改workflow、manifest、lock、公共控制面或平台代码。

本机只完成Python AST、源文件/行尾、用例集合与diff静态复核；没有执行测试runner、编译、网络或媒体测试。GitHub 上已有的 `905133a66cc9fc68b2c54139bc855f1654424cba` 运行均早于88的未提交修复，不能作为本次回归结论。96修改后的 hosted 回归、根交付正反例回归与88要求的引擎Clippy仍待主集成方提交后执行。

## 实施方案与基线

1. 完整阅读93–98共同交接、任务96、任务88与报告88全文、`CLOUD-ONLY.md`、报告63/82和主CI修复记录，确认88已有改动的文件边界和根因，不重复实现。
2. 独占根 `scripts/transport_delivery.py`、`scripts/test_delivery.py` 中的传输fixture/用例，以及Oreach `tests/media/transport/**`；逐项检查差异和行尾。不得修改其他发布逻辑、workflow、manifest、lock、平台、公共控制面或Ornova。
3. 将QUIC精确case集合提升到13项；保留5项真实Tailnet socket/FIN集合，并把独立的11项真实Tailnet媒体批准/撤销回归封入同一个可发布Tailnet证据包。绑定结构化case列表、原始日志、审核SHA、run/attempt、hosted runner及内外两层checksum。
4. 只做静态解析、行尾、diff和只读GitHub查询；新增运行交给GitHub hosted。不得在本机执行测试或网络/媒体任务，不做Git写入，不联系或派遣代理。

修改前 `scripts/transport_delivery.py` 为UTF-8/LF（87行，0 CRLF、0孤立CR），SHA256 `a0cba37d335299ed927700b9f94ee0a86008d88cdcd95632c880c293039a77fe`；`scripts/test_delivery.py` 为UTF-8/LF（661行，0 CRLF、0孤立CR），SHA256 `7a2b70344e77c5ee3dd30b1fa99bac6fbcd4d1cad7dd43312747e32aee9b6b3e`。新报告路径当时不存在。

## 原有门禁缺口

- 根 `scripts/transport_delivery.py` 原先将QUIC固定为11项，遗漏 `quic_faults::asymmetric_receive_keeps_half_closed_tcp_and_routes_alive` 和 `quic_faults::server_fin_preserves_client_upload_on_all_tcp_channels`；Oreach hosted入口已有13项。
- 根Tailnet交付记录只验5项socket/FIN用例。任务88接入的11项真实Tailnet媒体批准、控制流、PeersRemoved/snapshot、owner/lease和传输回收用例由独立 `tailnet_media_cloud.py` job执行，却没有进入可发布transport artifact，无法由根交付门禁验收。
- 原case校验以set比较，未显式拒绝结构化列表或日志中的重复case；根fixture也未覆盖88新增case、run/attempt错配及Tailnet媒体证据哈希变化。

## 本轮真实云端证据

只读查询到的最新Oreach结果包括两个相同源SHA的run，均为 `905133a66cc9fc68b2c54139bc855f1654424cba`、branch `dev2`、attempt 1：

- Push run [46282163091](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46282163091) 的 `transport (quic)` 和 `transport (tailnet)` job成功，`tailnet-consent` job失败。artifact ID分别为QUIC `15318597466`、Tailnet `15318981081`、Tailnet媒体授权 `15318553877`。成功的Tailnet传输artifact只报告旧5项socket/FIN用例，不能替代11项媒体授权证据。
- PR run [46282168538](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46282168538) 的QUIC job失败、Tailnet传输job成功、Tailnet媒体授权job失败。QUIC artifact ID `15318677009`，Tailnet artifact ID `15318852172`，媒体授权artifact ID `15318533698`。真实 `quic.log` 只运行旧11项，其中10项通过；旧六通道case的三个TCP worker均在回读时遇到 `UnexpectedEof`。真实 `tailnet_media_faults.log` 运行旧3项，其中 `tailnet_netmap_peer_removal_revokes_without_waiting_for_heartbeat` 在等待peer移除撤销时超时，耗时69.55秒，另外2项通过；testcontrol退出码为0。

这两个SHA在Oreach工作树里仍缺少报告88列出的修改，故上述真实失败是旧源码基线证据，不是88修复后的失败。PR run 的 `event_sha` 为GitHub pull_request merge SHA `5b7a0274db806f3f1f563dd2478e1a86335e313a`，而checkout源码head为 `905133a…`；这是PR事件的SHA语义。该PR事件不能作为发布run，根发布策略仍要求审核SHA对应的 `main2` push/dispatch run。dev2 push run用于当前回归状态观察，最终发布artifact须在集成后的main2审核SHA上重新生成。

更早的run `46281453859` 使用SHA `c641a24abdd803876ff60f83cefe07bec4e27aac`，Tailnet传输job被取消、Tailnet媒体job失败。历史根因run `46270202573` 使用SHA `4718c933675d7b92d342798798b84c5232621e64`，仅作旧问题背景，不作当前通过证据。

## 精确改动

1. [scripts/transport_delivery.py](../../scripts/transport_delivery.py) 将QUIC发布门禁改为精确13项：原7项六通道/租约/隔离测试、新增两项 `quic_faults` 非对称入站PMTU和服务端先FIN后客户端上传测试，以及4项production MTU测试。既有Ornova PMTU仍作为独立4项日志门禁。
2. 同一模块保留5项Tailnet socket/FIN测试，并新增独立11项真实媒体证据集合：consent 4项、control 1项、faults 4项、transport 2项。验证器要求Tailnet artifact含12份嵌套文件（result、工具版本、compile/native-build、testcontrol、go-mod-verify、4份用例日志及sha256清单），逐项检查源码SHA、run ID、attempt、结果状态、步骤退出码、官方testcontrol PASS、精确case及summary、内层SHA256与外层原始SHA256SUMS。
3. QUIC、PMTU、Tailnet和Tailnet媒体结构化case列表与原始日志必须精确一致；显式拒绝重复项、缺项、额外项、failed/ignored/filtered、缺日志或错误summary。检查BUILD-INFO、source-revisions与结果中的仓库SHA、事件SHA、run/attempt及hosted runner；Tailnet结果还需匹配固定原生库哈希及 `tailnet-media-consent` 执行记录。
4. [scripts/test_delivery.py](../../scripts/test_delivery.py) 更新成功格式fixture，覆盖13项QUIC、5项socket和嵌套11项Tailnet媒体日志/哈希；新增8个传输负例，分别验证QUIC新case缺失、重复case、event SHA、build attempt、result run ID、PeersRemoved case缺失、Tailnet attempt错配及内层SHA篡改会被拒绝。保留既有原始日志失败、FIN失败、源提交错配和PMTU失败反例。
5. [run_cloud.py](../../Chenova-Oreach/tests/media/transport/run_cloud.py) 在Tailnet socket门禁和go mod校验成功后，先停止该阶段官方testcontrol，再调用同一SHA、同一GitHub run/attempt下的真实 `tailnet_media_cloud.py` hosted入口。成功或失败生成的子证据都会复制到主Tailnet evidence目录，连同外层SHA256SUMS进入传输artifact；独立 `tailnet-consent` job保留，继续提供单独诊断。
6. [README.md](../../Chenova-Oreach/tests/media/transport/README.md) 说明Tailnet可发布记录包含旧5项socket回归及11项真实媒体授权回归、证据布局和身份绑定方式。

## 静态结果

- Python AST解析通过：`scripts/transport_delivery.py`、`scripts/test_delivery.py`、Oreach `run_cloud.py`。
- 从常量AST静态计数：QUIC 13、独立PMTU 4、Tailnet socket 5、Tailnet媒体11；嵌套媒体证据文件集合12项。`tailnet_media_cloud.py` 的7个source hash输入文件均存在。
- 四个改动代码/文档文件均UTF-8，0 CRLF、0孤立CR；根仓和Oreach目标路径 `git diff --check` 均通过。
- 本机没有运行 `scripts/test_delivery.py`、任何Rust/Go测试、编译或网络/媒体任务。正反fixture是否全绿须由根 `control2.yml` hosted job确认。

## 云端待验与主集成命令

在88和96源码整合并提交后，先在dev2 hosted回归：

```bash
gh workflow run media-transport-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2
gh workflow run engine-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2
gh workflow run control2.yml --repo chenming0v0/MoFo-Remote --ref dev2
```

根 `control2.yml` 的正反fixture步骤会执行 `python3 -B scripts/test_delivery.py --scratch "$RUNNER_TEMP/control2-delivery-tests"`。完整传输workflow应在同一固定SHA/run/attempt产出QUIC 13项、Ornova PMTU 4项、Tailnet socket 5项、Tailnet媒体11项及其完整日志/哈希；engine workflow需确认88报告所列Clippy改动。

正式交付采证时，须在相同已审核集成SHA进入main2后重新dispatch `media-transport-control2.yml`、`engine-control2.yml`，并在主仓main2执行 `control2.yml`。发布记录须以GitHub run API、artifact元数据、原始日志、run attempt和SHA256清单共同确认；不能选用这里记录的旧SHA或PR merge artifact。

仍待实际云端确认：88修改后QUIC 13项无EOF且两个half-close/非对称PMTU新case真实通过；真实 `PeersRemoved` 入队及snapshot更新、11项媒体用例和owner撤销成功；Tailnet交付包确实包含并通过内外哈希；根交付fixture在hosted CI通过；引擎Clippy通过。当前没有96修改后的新SHA云端run，也未在本任务中dispatch或写入Git。
