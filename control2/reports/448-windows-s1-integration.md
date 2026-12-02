# 448：Windows 双进程 S1 端口隔离与最终工作流接线

## 修改前方案、基线与允许写集

- owner：`codex-c8fbf1a9`；独立执行，不派生或联系其他代理。
- R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；W：`R/.temp/agent-worktrees/oreach-448-s1-integration`；分支：`codex/windows-s1-integration`。
- 固定基线：`ac94767cf3ff850fbe13a6885c845d7493f07a4a`。修改前工作树及暂存区干净，`core.autocrlf=false`，`git diff --check` 通过；443 的 11 个提交 blob 和本任务 worker/workflow 均 UTF-8/LF，无 BOM。
- 已全文读取 448 任务、CLOUD-ONLY、443 MD/JSON/任务、433/435/437 最终报告，核实实际 core worker、六通道绑定、native loopback 校验、route epoch 与 cached restart 的 endpoint 传递。
- 仅在 W 拣入依赖及提交自身改动。R 仅新增本报告和同名 JSON；O 与高保真原型只读。遵守 CLOUD-ONLY，本机只 Git、Python 静态/文件/hash/内存模型；不编译、运行应用/媒体/socket/格式器，不 push/dispatch/cancel。
- scratch：`C:/Users/HEI/.fastctx/world/conversations/codex-c8fbf1a9/scratch`；修改前记录：`448-baseline.json`。

实施方案（生产编辑之前记录）：

1. 仅 cherry-pick 443 的 `5b7e89591cbe067cd2dcdc032dd7a70366000dea`，核 11 路径与 patch-id，保留精确拣选映射。
2. 复审实际 WinSock 与固定协议源码。Windows client 的本地六通道代理使用 `127.0.0.2`，host 保持 `127.0.0.1`；保留 `offer.base_port`、六偏移、真实 QUIC/TLS、唯一 reader、原批准及 route。最小抽取端点选择供 Rust 回归使用，覆盖同机隔离与非 Windows 原行为；测试只写，实际运行交云端。
3. 应用 443 JSON 完整 `workflow_delta.patch`；核同 SHA/同 run/attempt producer、完整 Engine/UniFFI/生产共享源码、单次 Gradle、两个独立 JVM 和身份、原始 ACK、两次切换/音视频/真实输入/Stop 与 finally。对 443 的 11 文件仅修复源码可证的实际问题。
4. 使用临时 Python 源码绑定内存模型复现六通道冲突、修复与 epoch/restart 的端点一致性；文件/mock 检查 workflow 产物目录、完整 classpath/共享源码合同。运行原 27+20+5 Python 回归及直接相关静态检查，保留原门槛及所有旧 jobs、Android 13+3+4、native/full-live/host/client/restart 入口。
5. 精确 add、`commit --only`，专业中文标题/正文。交付依赖及自身完整提交链、完整 diff/路径/hash、验证脚本/输出、最终干净状态和云端待跑入口；明确真实编译和 S1 未运行。

独占写集：`engine/core/src/media_manager/worker.rs` 及直接对应的最小 Rust 测试、`.github/workflows/media-control2.yml`、443 提交的 11 路径内必要增量。shared domain、Android、生产 Desktop Queue/Mapper 及独立 Kotlin 模块、来源锁/MTU、mode_probe/restart parser 保持只读；超范围真实阻断记录精确 patch 建议。

## 编辑前确认的源码事实

- FFI Windows host base 固定 47989；worker 两角色原先均 `127.0.0.1`；Sunshine 配置固定该地址。client `Reservation::bind` 按完整三 TCP/三 UDP 独占绑定，因此同机六通道发生实际地址/端口重叠。
- API 端点允许 loopback；native 接受完整 `127/8`，按传入 endpoint 建立 HTTP/HTTPS，launch 把 `serverInfo.address` 写为相同地址，RTSP 端口仍必须属于原 route。
- `NativeClientConfiguration.endpoint` 取 `r.route.descriptor().endpoint`。cached restart 保留原 route/lease 的弱引用并复核身份；route epoch 保留固定 client bindings，只有 host 临时 UDP 端口换代。最小改动应只影响首次本地端点选择。


## 最终状态

允许写集内可实施改动已完成并提交，最终 HEAD `ecbbf0443541f623924558246b19dbc2bd8974db`；分支 `codex/windows-s1-integration`，工作树和暂存区干净。源码与文件/mock 验证通过，真实编译和 S1 尚未运行。正式打包仍有一项写集外既有阻断，下节给出可直接应用的精确父补丁。

## 依赖与父集成顺序

| 用途 | 原始完整 SHA | 本树完整 SHA |
|---|---|---|
| 443 唯一依赖，11 路径 | `5b7e89591cbe067cd2dcdc032dd7a70366000dea` | `d8e3babd55c502e08cb6f263d0930ded5c901a7a` |
| 448 自身，8 路径 | — | `ecbbf0443541f623924558246b19dbc2bd8974db` |

依赖 stable patch-id 均为 `48f91f9a6dab75c55cd6d3d9a210049df0fce119`。父顺序拣选 `d8e3babd55c502e08cb6f263d0930ded5c901a7a`、`ecbbf0443541f623924558246b19dbc2bd8974db`；若已经收过原 443，直接收自身提交即可，不重复拣选依赖，不合并整个分支。

自身精确 diff：8 文件、+297/-23，`C:\Users\HEI\.fastctx\world\conversations\codex-c8fbf1a9\scratch\448-own.patch`，SHA256 `a7336888aa04064a6f11a3eb2ddcf9daf67f8c22a6afd13d43835aa858b1b6a0`。基线至最终含依赖：14 文件、+1753/-173，`C:\Users\HEI\.fastctx\world\conversations\codex-c8fbf1a9\scratch\448-combined.patch`，SHA256 `ed131f75c3fc96ff3a9dc2188edb6fba54689ee358abded8e16bb546735ee8e8`。均按最终 Git blob 逐字节复核。

## 已实施的行为与源码复审

1. `worker.rs` 仅抽取客户端初始端点选择：Windows 为 `127.0.0.2`，其余平台仍 `127.0.0.1`；host 准备分支逐字节不变。端口继续使用 `r.offer.base_port`。生产六通道为 TCP 47989/47984/48010、UDP 47998/47999/48000，固定默认 base 为 47989。

2. 已独立核 API loopback 校验、native 完整 127/8 校验与六偏移、HTTP/HTTPS URL、DER 钉扎与 `SSL_VERIFYPEER=1`、WinSock getaddrinfo/connect 目标、RTSP 的 `RemoteAddr`、route descriptor 传递。上游固定 `b618ef257573b49d779ed8bf47ff1f46deca7154` 与受控 route patch 均只读，地址不会因 sessionUrl0 返回 host 地址而改走直连 Sunshine。

3. route epoch 借用原固定 client bindings；host 三路临时 UDP 在下一代成功绑定后才释放旧代。cached restart 复核原 lease/route/Surface/offer，并从同一 route descriptor 再构建 NativeClientConfiguration。原 QUIC/TLS、唯一 reader、原批准和 Stop 生命周期保持。源码绑定模型重现修复前六个冲突，修复后集合交集为空。

4. source topology gate 识别实际 Windows 选择与同 base 调用，明确拒绝旧 localhost 及未知平台分支；正式组合门禁核两端快照必须为 client `127.0.0.2` / host `127.0.0.1`、同 base、完整六通道。原 ACK、host pipe/join/serial、实际 encoder、decoder 同帧、音频增长、Surface/HWND/批准、真实输入和完整 Stop 断言保留。

5. 443 JSON 完整 workflow delta 已应用，patch SHA256 `380eb017cadc0729eb1db0603ac6b417f8e7b51ff9e534b45df5f237916171fb`。新增 `windows-s1-runtime` 和 `windows-s1`，总门禁 requires 两者成功。其余 13 个业务 jobs 逐字节不变，原 Android 13+3+4 与 native/full-live/host/client/restart 入口完整保留。完整 desktop 仍依赖正式 `:app`，单次 Gradle `testClasses` 和 runtimeClasspath；没有共享源码替身。

6. 新增 Rust 私有测试并接入 Windows 完整构建的 `endpoint-tests.log`；Windows 测试在 host 整组六通道存活时绑定 client 全组六通道。所有 Rust 测试只写入源码，未本机执行。

## 写集外真实阻断及精确父补丁

`engine/host/windows/upstream/stage.py:27` 实际产出 `integration=3`；`scripts/release_media/windows.py:32` 却要求 `integration=1`。`windows_s1_bundle.stage_runtime -> verify_packaged -> verify_layout` 必然拒绝当前完整包，报“Sunshine实际EXE与受控host标记不一致”。已用原消费者和静态文件夹具复现。此路径不在本任务允许写集，未修改。

建议精确补丁（保持 revision、EXE hash、完整资源、来源与全部其他门槛）：

```diff
--- a/scripts/release_media/windows.py
+++ b/scripts/release_media/windows.py
@@ -29,7 +29,7 @@
     if not any(p.is_file() and p.stat().st_size for p in (sunshine / 'assets/shaders').rglob('*')):
         raise ValueError('缺少Sunshine运行shader')
     marker = read(sunshine / 'oreach-host-build.json')
-    if (marker.get('integration') != 1 or marker.get('revision') != '738edb646494753fed1a4e4155389ae8e6e11fba'
+    if (marker.get('integration') != 3 or marker.get('revision') != '738edb646494753fed1a4e4155389ae8e6e11fba'
             or marker.get('sunshine_sha256') != sha256(sunshine / 'sunshine.exe')):
         raise ValueError('Sunshine实际EXE与受控host标记不一致')
     config = read(resources / 'oreach-platform.json')
```

补丁文件 `C:\Users\HEI\.fastctx\world\conversations\codex-c8fbf1a9\scratch\448-parent-release-marker.patch`，SHA256 `6ef36f86433134585036f7ca574113ffb82adb239599c6fe5041101acc07346b`；对 W 和当前只读 O 的 `git apply --check` 均通过。仅在 Python 内存中投影该补丁后，完整 classpath/Engine/绑定/资源/工具的真实文件消费者验证通过，旧 integration=1 被拒绝；这项投影不表示生产文件已修复或媒体已运行。父需将补丁并入最终候选，再开展正式云验。

## 本机实际验证

| 检查 | 实际结果 |
|---|---|
| 437 原 ACK 文件/mock 回归 | 27/27，通过，原文件未改 |
| 443 编排/产物/输入回归 | 原20完整保留 + 新1，21/21 |
| 443 组合文件回归 | 原5完整保留 + 新1，6/6 |
| cached restart 源码/时序回归 | 13/13 |
| Python 方法合计 | 67/67，零失败、零 skip；其中 S1 54 项 |
| manager / Windows host 静态检查 | 均通过 |
| 源码绑定临时模型 | 六通道冲突、非 Windows、三代 route/cached restart、WinSock/协议四组通过 |
| workflow/产物临时文件检查 | 六组通过；当前 marker 阻断及精确父补丁投影分别记录 |
| 语法/差异/身份 | Python AST、Rust/Kotlin tree-sitter、YAML、UTF-8/LF/无 BOM、diff/show --check、逐 Git blob SHA256 通过 |
| 既有六个 JUnit 方法 | 与固定基线逐字节一致 |
| Rust/C++/Kotlin/Gradle/格式器、JVM/媒体/socket | 本机未运行；本任务没有新增真实云端 run |

具体命令与完整测试方法名单、每份日志 SHA256 见同名 JSON `tests`；临时脚本/输出位于本会话 scratch：`448-run-regressions.py`、`448-regressions.json`、`448-source-model.py/json`、`448-workflow-files.py/json` 和六份 `448-tests_*.log`。所有临时文件均在 scratch，运行包夹具仅为文件模型。

新增 Rust 方法：

- `media::manager::worker::tests::client_endpoint_preserves_offer_base_and_all_six_ports`
- `media::manager::worker::tests::non_windows_client_keeps_original_loopback_endpoint`
- `media::manager::worker::tests::windows_client_and_host_bind_all_six_channels_together`

Windows 构建会选中公共端口测试和 Windows 同机绑定测试，共2项；非 Windows 选中公共端口测试与原地址测试，共2项。后者的同候选云端补验命令：

```bash
cargo +1.100.1 test --locked --manifest-path engine/Cargo.toml -p oreach-core --lib media::manager::worker::tests
```

## 同候选云端入口与实际范围

父在最终同 SHA 候选修复上述 marker 后执行 `.github/workflows/media-control2.yml`。原生 producer 必须是本次 run/attempt、同 source SHA，正式完整包还需已审核 expanded locks；旧 SHA 或 bootstrap 包不能替代。Windows 采用固定 Rust 1.100.1、Java 21、Go 1.27.1，真实 hosted 交互桌面与签名声音准备。以下仅为已接入 workflow 的待跑命令：

```powershell
python -B scripts/media/windows_s1_build.py --incoming build/s1-incoming --producer-run "$env:GITHUB_RUN_ID" --producer-attempt "$env:GITHUB_RUN_ATTEMPT" --os-window build/s1-host-tools/oreach-host-os-window.exe --output build/windows-s1-runtime --evidence build/s1-build-evidence
python -B scripts/media/hosted_desktop/prepare.py --output build/windows-s1-preparation --tools-root (Join-Path $env:RUNNER_TEMP 'oreach-s1-tools')
python -B tests/media/windows-host/hosted_pair.py run --bundle build/windows-s1-runtime --preparation build/windows-s1-preparation --os-window build/windows-s1-runtime/tools/oreach-host-os-window.exe --private (Join-Path $env:RUNNER_TEMP 'oreach-s1-private') --output build/windows-s1-evidence
python -B tests/media/windows-host/hosted_pair.py verify --output build/windows-s1-evidence --source-sha "$env:GITHUB_SHA"
```

运行包在 `build/windows-s1-runtime`，包含 `runtime.json` / `producer.json` / `SHA256SUMS`、`install/resources` 下 Engine/native/Sunshine/完整对应来源与许可、`bindings`、`classpath`、`tools/oreach-host-os-window.exe`。诊断在 `build/s1-build-evidence`，最终双端原始证据在 `build/windows-s1-evidence`；私有身份和 exchange 在 `RUNNER_TEMP/oreach-s1-private`，不混入公开证据。

正式验收范围为 GitHub-hosted Windows 同机两个独立 JVM/Engine、独立持久身份和真实 QUIC loopback，经手动授权入口驱动同一个共享 controller 与真实 Surface/Mapper/Queue，720p30、8000→14000→8000。需要最终实际 host pipe/serial/join、encoder/decoder/同帧、声音恢复、生产输入隔离与 ReleaseAll、原始 result_ack、同 Surface/HWND/route/批准、完整 Stop 和失败 finally。跨机器/NAT、120FPS 与完整业务批准 UI 不在此入口的已验证范围。真实编译、格式检查、Rust 新测试和 S1 媒体仍为未运行。

## 最终全部更改文件及 SHA256

以下是固定基线至最终提交的14路径；“自身”表示本任务又有增量，其余由443依赖带入。

| 相对 W 路径 | 行数 | 自身 | SHA256 |
|---|---:|---|---|
| `.github/workflows/media-control2.yml` | 1762 | 是 | `db6144a52e0bef1bdee1aeb20aeed9e190405b216930c51521182d826afc74b5` |
| `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsCurrentStreamConfigurationTest.kt` | 484 | 依赖 | `30ec20ca61b4274a26147e776d1f4dfcf44ae940b33b577f28d5d95ca892ef9c` |
| `engine/core/src/media_manager/worker.rs` | 532 | 是 | `e28af9fee1ba481c2c18f8650ec857167a8c899bff22e70f537d6b8f27d9da82` |
| `engine/core/src/media_manager/worker_tests.rs` | 67 | 是 | `1dd53cd21b54ea7115d103ec0859c1bc66effff71a69e1de589981a2526a67d4` |
| `scripts/media/windows_s1_build.py` | 82 | 是 | `728818e99082542bf71ae789eb4130913cefa2019f87d7dc6d47218fac4f3b63` |
| `scripts/media/windows_s1_bundle.py` | 160 | 依赖 | `abeab53d31d0b960382b69a21c38946ef9ff58b9502a3cf6353236232c3f7cae` |
| `scripts/media/windows_s1_classpath.gradle` | 15 | 依赖 | `110d1ae76e171c5517205fc300c8cd5638464ca2dfaa4499ada3782e271448ef` |
| `scripts/media/windows_s1_process.py` | 112 | 依赖 | `b23dc8a8bada5b53f63315187c099ff7dc4af75e9bfead9916050976853026bb` |
| `scripts/media/windows_s1_topology.py` | 49 | 是 | `01354a5fc7f0b731321db0f7cab13f5418a8f974539290371ba71447c79b1007` |
| `tests/media/windows-host/hosted_pair.py` | 164 | 依赖 | `ffafa3366a7f1a7710f1f675b229ebad93ac34d8c28de88500dce88b62b05407` |
| `tests/media/windows-host/hosted_pair_evidence.py` | 146 | 是 | `f1354023a9c36f996afce35792544b52450eba4bbb0f8c1b5e6a7dc1e8aab7a9` |
| `tests/media/windows-host/run_stream_change.py` | 168 | 依赖 | `af018b5f5d8521c24259077d69bf64229471e025cf7dd6b127b94a4eadac1784` |
| `tests/media/windows-host/test_hosted_pair.py` | 280 | 是 | `0428ae278281d47c971742df897da883aa5d5d30e64e8b9ccc58a2afe2ace073` |
| `tests/media/windows-host/test_hosted_pair_files.py` | 123 | 是 | `8d6e0c9afdcd83b95f263f3ab9aaa0ccdbfcc879065153c7fb4dadd2cc94aa2c` |

报告与同名 JSON 只写在 R/control2/reports，未在父仓提交；本任务未推送、dispatch、cancel，也未派生或联系其他代理。
