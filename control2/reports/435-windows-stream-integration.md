# 435：Windows交付复审、原生输入队列隔离与云端名单接线

## 修改前方案、owner、基线与写集

- owner：本会话 `codex-cd9a0c80`，独立执行，不派生或联系其他代理。
- R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；W：`R/.temp/agent-worktrees/oreach-435-windows-integration`；分支：`codex/windows-stream-integration`。
- 基线完整SHA：`a8f389a9e38844d5548b498041080cddf6497c4d`。修改前工作树/暂存区干净，`git diff --check`通过；相关既有文件UTF-8/LF，无BOM，继续保持。
- 已全文读取435任务、CLOUD-ONLY、396任务及最终报告、420公共输入报告、433父任务。压缩后重读435任务。
- 顺序拣选396的 `58115978b44885176b460504c67b9017bc83acba`、`0b1f4bc17d9b59808a585b27bd7afa1cfa523582`、`0f7a69b3d2526b0388617755f104bf6a6711bd3d`，合计25路径；随后拣选公共依赖 `f85a5f81475989d31e5a9699548e65f83f8ee278`，最终父集成不重复导入此依赖。
- scratch：`C:/Users/HEI/.fastctx/world/conversations/codex-cd9a0c80/scratch`；父仓仅新增本报告，不提交。

实施方案：

1. 核验396三提交来源与实际25路径，复审host lease/context/旧session join、真实encoder回执、factory ticket/read-close及音量；保留407观察算法与严格Applied条件。
2. 阅读真实公共barrier及Windows生产输入链，用临时Python脚本复现旧排队事件在暂停恢复后被误认作新代次的问题。将同一controller.inputBarrier从平台传至Surface/Mapper/Queue；入队冻结target/token，drain按token分批，发送由同barrier复核，保留ReleaseAll及无barrier调用。
3. 复审独立 `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/app/MediaSessionController.kt` 的直接发送入口，接入同一隔离；添加真实协程与队列回归源码。
4. 核实平台collector六方法、同process/HWND/Surface/owner、当前音量及最早retire；enabled继续false。producer integration升级3，迁移396提供的两处S0文本定位，登记真实JUnit方法和unit过滤类。
5. 只执行Git/Python源码静态、内存模型、hash/归档检查；编译、格式器、应用/服务/设备/浏览器/媒体执行留真正云端。给父集成精确workflow与来源锁delta，不修改公共锁/catalog/workflow。
6. 精确add/commit --only；交付完整拣选映射、自身提交及路径/hash、测试名单、静态证据与具体云端待验；W最终干净。

独占新增写集：

- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/{SharedMediaSurface,WindowsMediaPlatformPort,WindowsCurrentStreamConfiguration,WindowsStreamConfiguration}.kt`。
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/{DesktopInputMapper,DesktopInputQueue}.kt`。
- 实际独立入口 `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/app/MediaSessionController.kt`。
- 上述对应精确Kotlin测试。
- `scripts/media/windows_sunshine.py`、`scripts/release_media/windows_platform_tests.py`、`tests/media/app/windows/run_cloud.py`、`tests/media/windows-host/test_stream_config.py`。
- 396已交付Windows Rust/host patch/client观察文件仅在实际复现缺陷必要时修改；修改受控来源必须另交hash delta。

禁止范围：shared公共controller/barrier/UI、engine/ffi、core/manager/wire、公共client/route、Android、workflow、公共upstreams.lock/catalog；不push/dispatch/cancel，不clean/reset --hard/rm -rf。

## 复审实证与必要修复（编辑前记录）

integration3配对失败重启回归：`Worker::restart`先清stream_ready、重建进程，再调用finish_ready，成功后才清restart；新initialize_stream调用stream_health时，两次Worker::check固定pairing=true，因restart仍true必然Cancelled。会让原配对失败后的恢复直接全停。scratch/435-host-restart-model.json按真实调用与判断顺序复现。

修复限于`engine/host/windows/src/stream_change.rs`：未完成握手阶段沿原prepare的restart处理，已ready的流控制继续拒绝restart；原lease、operation取消、Stop、显示与进程健康检查保留。无需修改受控patch/hash。真实配对失败重启仍由同候选云端生命周期验证。

## 最终交付状态

状态：本任务限定源码、复审、输入隔离、云端名单及精确提交已交付；等待父集成读取报告并确认关闭。源码交付不等同云端运行验收。独立完成，无代理派生或通信。

- 指定分支：`codex/windows-stream-integration`。
- 最终HEAD：`077cf6419cefb9a8f201d26faf086f994bd04b4c`。
- W工作树与暂存区干净；基线至HEAD及每笔提交的空白检查通过，提交blob逐项匹配最终SHA256。
- 本机实际执行仅Git、Python源码解析/内存模型/文件与归档hash；没有Cargo/rustfmt、C++/Kotlin/Java/Node或应用/服务/设备/浏览器/媒体运行。
- 父仓仅本报告文件，不提交；未push/dispatch/cancel。报告关闭前不继续修改本写集。

## 依赖来源与拣选映射

四笔依赖均按435任务顺序无冲突拣选，原提交与新提交stable patch-id逐项一致。396三笔在本树合计仍为25路径；初始受控补丁SHA256为410修后的`e18dac03616342a55b98ee6ba817469ce625b0649fa065d8698f2044dc50c518`。

| 原始完整SHA | 本树完整SHA | 用途 |
|---|---|---|
| `58115978b44885176b460504c67b9017bc83acba` | `c4db07bcefd5b931f9cb75a9da418537166a0a3a` | 396 W1：host/integration3，13路径 |
| `0b1f4bc17d9b59808a585b27bd7afa1cfa523582` | `777976ee7a3bdb554917961c3234bf18898c4808` | 396 W2：factory观察/音量，4路径 |
| `0f7a69b3d2526b0388617755f104bf6a6711bd3d` | `910a1964aee130ee47dcec623c6181c76b94f499` | 396 W3：平台与双切入口，8路径 |
| `f85a5f81475989d31e5a9699548e65f83f8ee278` | `f2130531f4723a7bf8bb4687e2d123a267b9cd47` | 433公共输入兼容依赖，2路径；父不可重复拣选 |

父集成顺序：若尚未整合396，先收前三笔映射（或原始三笔，仅选择一套），确保已有`f85a5f81475989d31e5a9699548e65f83f8ee278`的公共输入行为，再按下表顺序收435自身三笔。不要将本树公共依赖`f2130531...`再次导入已有f85的父分支。

## 435自身提交及精确路径

### fix: 保留 Windows 配对重启后的流握手

完整SHA：`f196a5538410451ace3b95ede43c9b9ce587ce07`；1路径，逐路径add及commit --only。

- `engine/host/windows/src/stream_change.rs`
### fix: 隔离 Windows 原生输入队列的流代次

完整SHA：`0ca1eccf9d202ad07368cfb742b9aa697b49c973`；7路径，逐路径add及commit --only。

- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/app/MediaSessionController.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputMapper.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputQueue.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaSurface.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPort.kt`
- `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputMapperTest.kt`
- `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputQueueTest.kt`
### test: 接入 Windows 当前流与原生输入云端名单

完整SHA：`077cf6419cefb9a8f201d26faf086f994bd04b4c`；4路径，逐路径add及commit --only。

- `scripts/media/windows_sunshine.py`
- `scripts/release_media/windows_platform_tests.py`
- `tests/media/app/windows/run_cloud.py`
- `tests/media/windows-host/test_stream_config.py`

## 实际实现与复审结论

1. 同一barrier从`currentStream.port.inputBarrier`经`SharedMediaSurface.bind(target, barrier, active)`传入`DesktopInputMapper`及其唯一`DesktopInputQueue`。旧bind签名和构造调用保留。Queue使用不可变MediaTarget；每项Entry在enqueue捕获InputPauseToken，mouse_absolute合并和每批最多32项均不得跨token。真正调用send之前经过同barrier.send复核，平台/Surface/Mapper/独立controller外层不重复嵌套Mutex。
2. 暂停前旧输入以及旧失焦ReleaseAll都不能在恢复后认领新epoch。暂停期间普通enqueue直接丢弃；controller负责切换前ReleaseAll。普通停止、拥塞或失败的内部最终ReleaseAll固定原target，owner退休后仍沿原停止链完成清理。无barrier继续原批次/鼠标合并行为，drainAndRelease自行关闭入队并保持重复调用幂等。协程取消继续传播。
3. Mapper在输入token变化时清本地keys/buttons、相对鼠标前值、warp及文本组合状态，避免同一按键恢复后仍被旧keys集合压住。测试使用真实Mapper listener、真实队列和公共controller提供的真实barrier，未镜像实现队列或barrier。
4. 独立入口实际在`media/app/MediaSessionController.kt`。已核其真实调用者DesktopWindow及NativeMediaWindowCloudTest：该高级手动入口以backend.begin创建独立授权，只调用初次start/poll/stop；没有StreamConfigurationOwner或media.stream.change入口，不参与正式共享owner的S1切换。给其构造器追加可选MediaInputBarrier并传到实际Mapper，使接入同一S1 owner时仍走同队列；当前旧调用默认null保持独立手动播放。正式S1路径已使用WindowsMediaPlatformPort的同一controller。
5. WindowsCurrentStreamConfiguration继续持有同owner的单一controller/StateFlow，enabled仍取公共默认false，没有假造canChangeCurrent。初次真实options及status revision1 attach、原HWND/Surface、当前volume和fullscreen逻辑保持。interrupt、stopNative均最早retireCurrent并取消迟到attach，然后继续原取消/stop/join/release。
6. HostStreamControl六方法完整：supported/prepare/drain_and_arm/observe/abort_prepare/finish；准备复核lease/context/route/真实mode与receipt。受控pipe绑定原child PID/当前用户/Job，launch关联实际client_cert、unique_id、appid及一次性permit。完整归档上下文中三处joined均在join返回和slot擦除后发出；Rust还等待同serial的stdout及pipe结果。超时/意外断开/EOF/退出继续停止。
7. 实际encoder数据继续来自成功AVCodec/NVENC会话；RTSP原预算与归一encoder目标分开，缺actual不能填请求值。407全部native观察算法和renderer_smoke源码未改。Factory一次性ticket绑定真实owner；read与close共用owner状态锁，destroy与pin释放成功才解除活动登记，旧ticket不能认领新owner；同完整context恢复当前音量。
8. 发现并修复的host实际回归只有上节配对重启握手。修复尚未ready时使用原prepare检查语义；已ready交易继续拒绝restart。原云端`run_lifecycle.py`的`armed_cancel_restart`场景会实际覆盖这条链，父应在integration3同候选执行，不能只看普通--lib结果。

## 验证证据与真实待执行清单

| 本机检查 | 结果与边界 |
|---|---|
| 原队列时序复现 | enqueue旧epoch→pause→resume→发送时capture错误接收旧事件；入队固定token后拒绝。Python源绑定内存模型，包含在途发送等待；不是Kotlin执行 |
| host重启时序 | 原restart=true使initialize必然取消；修复允许握手同时保留lease/operation/Stop拒绝。Python源绑定模型 |
| 原S0 `test_stream_config.py` | 按396 scratch patch精确迁移两处定位，8/8通过；其余语义保留 |
| `test_stream_change_evidence.py` | 20/20 Python证据反例通过 |
| `test_exact_probe.py` | 10/10通过 |
| `test_encoder_selection.py` | 5/5通过 |
| 407 `test_stream_observation.py` | 15/15通过 |
| 379 `test_mode_probe.py` | 16/16通过 |
| 定向Python总计 | 74项通过，0失败/skip；均属静态/模型 |
| 源码解析、UTF-8/LF | 基线至最终37份文件检查通过，修改Rust/Kotlin Tree-sitter与Python AST/JSON通过，无BOM/CRLF；Git diff/show --check通过 |
| 固定上游归档与补丁 | 21受控文件before/dry-run/apply/after hash精确匹配；补丁、hash表、stage及说明逐blob等于396。scratch首轮受到树外Git全局autocrlf影响，明确以`git -c core.autocrlf=false apply --unidiff-zero`重新解包应用后全部匹配；未改变生产行尾或来源 |
| JUnit名单门禁 | 实际源码发现96项＝95普通+1原双机条件项；6项396+10项435均为必需。16项各自缺失/skip的32个合成XML反例全拒绝；合成XML只测验收逻辑 |
| 实际编译与运行 | Rust/C++/Kotlin编译、rustfmt、10项新协程/Mapper测试、396的8+4+6项、真实双机及媒体均待同候选真正云端执行 |

新增测试执行方式：正式`.github/workflows/windows-control2.yml`已有不带过滤的`:desktopApp:test --rerun-tasks`及`windows_platform_tests.py`，将实际执行并严格核验三类16个方法。辅助`tests/media/app/windows/run_cloud.py --role unit`已追加三类过滤，但该unit子集不代替正式全96项名单验收。原双机条件项未启用环境时仍单独记录skip，不能计作媒体通过；WindowsCurrentStreamCloud.main不是JUnit计数。

精确必需方法：

`io.github.chenming0v0.oreach.desktop.media.client.DesktopInputMapperTest`（2项）：

- `legacyMapperPreservesUnicodeChunksAndFinalRelease`
- `resumedEpochAllowsHeldKeyAndDropsPausedKey`

`io.github.chenming0v0.oreach.desktop.media.client.DesktopInputQueueTest`（8项）：

- `drainAndReleaseClosesEnqueueWithoutPriorStopCall`
- `failedSendStillReleasesOriginalTargetOnDrain`
- `legacyQueueKeepsCoalescingBatchLimitAndFinalRelease`
- `pauseWaitsForInFlightBatchAndRejectsAlreadyQueuedInput`
- `queuedInputCannotCrossPauseAndResumeAndFreshBatchSurvives`
- `queuedReleaseAllCannotCrossEpochButStopStillReleases`
- `retiredTargetDropsPendingInputWithoutReportingFailure`
- `stopDuringPauseReleasesWithoutReopeningRetiredInput`

`io.github.chenming0v0.oreach.desktop.media.shared.WindowsCurrentStreamConfigurationTest`（6项）：

- `actualInitialOptionsRemainBoundWhenNextPreferenceChanges`
- `controllerDelegatesTheSameOwnerAndDefaultUnsupportedHasNoRequests`
- `foreignSessionAndUnconfirmedRevisionCannotAttach`
- `legacyStatusFailureStaysOutOfTheMediaStopPath`
- `platformKeepsSurfaceVolumeAndFullscreenAcrossUnsupported`
- `retirementBeforeLateStatusCannotReviveTheOwner`

## 父workflow精确delta（仅交付，未写workflow）

本基线`.github/workflows/media-control2.yml`的host harness步骤已经有`-p oreach-host-windows --lib`，后接原`--test host_lifecycle`，两条都要保留。396新增8个host私有测试因此可被执行。Windows client当前经`tests/media/protocol/run_restart_cloud.py`执行native_loading及公共cached restart，尚未执行factory的4个--lib私有测试。

在现有run_restart_cloud.py成功检查后、host harness步骤之前，追加以下精确patch；scratch/435-parent-workflow.patch已对本候选git apply --check通过：

```diff
--- a/.github/workflows/media-control2.yml
+++ b/.github/workflows/media-control2.yml
@@ -458,6 +458,8 @@
         shell: pwsh
         run: |
           python -B tests/media/protocol/run_restart_cloud.py --bundle build/media-release-clients --fixtures build/media-clients/native-build/bin --output build/media-hosted-evidence/restart
+          if ($LASTEXITCODE) { exit $LASTEXITCODE }
+          cargo +1.100.1 test --manifest-path engine/Cargo.toml --locked --target x86_64-pc-windows-msvc -p oreach-windows-media --lib
           if ($LASTEXITCODE) { exit $LASTEXITCODE }
       - name: Build actual Windows host harness
         shell: pwsh
```

host私有新增8方法：

- `stream_change::tests::expected_disconnect_preserves_process_collector_but_clears_stream`
- `stream_change::tests::wrong_serial_or_window_external_disconnect_is_terminal`
- `stream_change::tests::expired_prepare_preserves_old_stream_until_it_really_disconnects`
- `stream_change::tests::joined_slot_and_drain_are_required_before_new_allocation`
- `stream_change::tests::two_switches_keep_context_and_require_distinct_serials`
- `stream_change::tests::old_configured_cannot_claim_new_stream_and_stop_cannot_revive`
- `stream_change::tests::drain_then_encoder_failure_and_timeout_are_terminal`
- `stream_change::tests::receipt_never_fills_missing_actual_from_request`

client私有新增4方法：

- `stream_observation::tests::getter_keeps_unsigned_identity_crop_and_same_frame`
- `stream_observation::tests::recovery_empty_is_pending_and_foreign_context_rejected`
- `stream_observation::tests::old_ticket_cannot_claim_another_created_owner`
- `stream_observation::tests::failed_create_is_not_rebound_and_volume_survives_same_target`

保留`run_restart_cloud.py`原native-client/native-windows的native_loading及stream_restart真实DLL验证；保留`cloud_checks.py`调用的407 renderer_smoke及证据门禁、原host_lifecycle、run_lifecycle/run_exact_modes/run_protocol_os和声音/ReleaseAll/完整Stop。补充的--lib不能替换这些场景。云端记录日志中上述8+4方法的实际通过及0skip，编译失败不得当作测试发现成功。

同候选`cargo +1.100.1 fmt --manifest-path engine/Cargo.toml --check`及C++/Kotlin编译仍需父统一完成；本机未运行格式器。

新`run_stream_change.py`由父另接，精确前提：

- 两台真正github-hosted Windows交互桌面，共用独占交换环境，host可达地址，真实显示与声音输出；checkout fetch-depth=0，CONTRACT=`dc900a0e5c7e79733f580f946cfe52a2ec3be6d4`和实际RUNTIME_SHA为候选祖先。
- 候选source SHA、producer run/attempt、实际RUNTIME_SHA、engine/Cargo.toml的Ornova profile pin与双端安装产物全部一致；producer使用本次integration3。原历史SHA的结果不能复用。
- host/client分别执行`python -B tests/media/windows-host/run_stream_change.py run --role <host|client> --install <绝对安装目录> --private-data <独占数据目录> --exchange <交换目录> --output <新证据目录> --producer <同候选producer.json> --runtime-sha <完整SHA> --ornova-profile-sha <完整SHA> --producer-run <run> --producer-attempt <attempt>`；host另加`--advertise-ip <对端可达地址>`。
- 保存当前认证control唯一reader收到的原始result_ack JSONL；verify命令为`python -B tests/media/windows-host/run_stream_change.py verify --client <client证据目录> --host <host证据目录> --ack-log <本次原始ACK文件> --source-sha <完整候选SHA> --output <gate.json>`。缺ACK、候选或身份不一致直接失败。
- 此runner实际验Engine同批准8000→14000→8000、两轮不同host serial/native owner及同Surface/HWND/route/音量/声音/Stop。它当前的Cloud.main直接请求Engine并保持原生输入未激活，不能单独代表生产UI队列的双切交互验收；本次新增真实Kotlin队列/Mapper测试覆盖输入并发，生产UI同批准输入联验仍由父在统一enabled后补同候选证据。

## 交429/父的来源锁与catalog delta

本轮未进一步改396的上游受控patch/hash，所有来源差异均来自396 integration2→3。Sunshine固定revision仍为`738edb646494753fed1a4e4155389ae8e6e11fba`，归档SHA256仍为`c87d9ef6bf52c0948b510beed3db379d2dad7f3fcea1a4218b4b40079dfd66bb`；410的string_view修复保留。producer标记2→3已在435云端名单提交内。

`third_party/media/upstreams.lock.json`精确JSON Patch如下；每处先test旧摘要，再replace。429收齐平台变更后合并并重生成catalog；公共文件在本树均未写：

```json
[
  {
    "op": "test",
    "path": "/packages/0/patch_series/1/sha256",
    "value": "e18dac03616342a55b98ee6ba817469ce625b0649fa065d8698f2044dc50c518"
  },
  {
    "op": "replace",
    "path": "/packages/0/patch_series/1/sha256",
    "value": "ec90a93fd0c9b9631e30dbf4deae8d6da785f097cb1dcb5e2b1c93ef06697582"
  },
  {
    "op": "test",
    "path": "/integration_files/1/sha256",
    "value": "0d2c039897bdf10d8bad001176787c143e090d34a22a604f6508d27e7d6e8688"
  },
  {
    "op": "replace",
    "path": "/integration_files/1/sha256",
    "value": "42ebcbe701e569cc3c83d06f908424e2ef53e0f81e919545610997c5ddd9ca45"
  },
  {
    "op": "test",
    "path": "/integration_files/2/sha256",
    "value": "608787233220df496b8edcf121037c32045f864a9f8a25a06a3318e2c319fea9"
  },
  {
    "op": "replace",
    "path": "/integration_files/2/sha256",
    "value": "8c9f9e463edc77baa281390d6476d9abb53bc82cf9ee33cf403919c203ba7122"
  },
  {
    "op": "test",
    "path": "/integration_files/3/sha256",
    "value": "e18dac03616342a55b98ee6ba817469ce625b0649fa065d8698f2044dc50c518"
  },
  {
    "op": "replace",
    "path": "/integration_files/3/sha256",
    "value": "ec90a93fd0c9b9631e30dbf4deae8d6da785f097cb1dcb5e2b1c93ef06697582"
  }
]
```

## 剩余具体待验与启用责任

1. 父433把Windows/Android真实同Arc的四适配器、route/MTU与FFI装到同候选，核所有生产输入路径及同owner，再统一显式enabled。本分支平台仍默认关闭。
2. 429合并上述来源锁delta并生成catalog；父合入client --lib增量。当前分支保留旧公共锁仅供明确分工，不能直接把本树当作已可发布候选。
3. 真正云端完成同候选Rust/C++/Kotlin编译、格式检查和正式95项普通JUnit，以及host新增8、client新增4和原完整生命周期测试。原配对取消重启`armed_cancel_restart`需使用本次integration3真实产物。
4. 同候选两端实际S1双切、唯一认证reader原始ACK、生产UI输入暂停/释放/恢复、Stop/commit/receipt交错、失败/超时及真实资源回收。当前未产生任何新的媒体通过结果。

## 最终文件摘要

下表为基线至最终HEAD实际37路径；其中435自身12路径已在提交节逐笔列明。全部SHA256按最终工作树字节与HEAD blob双向校验。

| 相对W路径 | 最终SHA256 |
|---|---|
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamInputBarrier.kt` | `f63c2bf0e4061bd78b358307c62e87faf73032c240aef3383f4f519536bc6464` |
| `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamInputBarrierTest.kt` | `2e5ddc07268e9b3b77b92689de6c76b4f710dd278c1725f3cdf0cc66ac84da0a` |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/app/MediaSessionController.kt` | `c408de3af4efdfec3f867fb5974146db789e6803bec86e3f66ab9acbda5fbfba` |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputMapper.kt` | `234940c43c58ab936bbd7f7f6849083aa6305c2ab81700c06bb3085fc50a7b2c` |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputQueue.kt` | `c8734934cb92ce36c0a133e2b06fb45db57feffb3c1e09ad750199a4a8444416` |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaSurface.kt` | `dd345066721bcd1e5e289c8d9a0ed383a589405301cb3904d4102833f9b8e055` |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsCurrentStreamConfiguration.kt` | `f36fe686e6e8ed50a2270d7b0ab2e0daf9359ff71415fe0f4a59406ab3bfa10c` |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPort.kt` | `ef3f7214383f37057159a3dfe7a81bf43e344e254b67c9d7cc98d1b6f4bc643a` |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamConfiguration.kt` | `b447056c584291f2b423fed06163bd40be82606878d2575288b1ad7db475383c` |
| `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputMapperTest.kt` | `d8ed988e0cd2719058bb27f1b19d52d1d06086ed631cc979d705fb9c2a99f36b` |
| `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputQueueTest.kt` | `be61d81a2671ba33cd59aa0cb7a6848338a94a0aca8d3c93a83562162667e24e` |
| `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsCurrentStreamConfigurationTest.kt` | `498e77cf4f57ff88ed1d5dad51550fbacf99f1c448a180bfe28a9615171fbc69` |
| `engine/client/windows/src/lib.rs` | `dfa264afdeefbd3b20e881a84b51e8e488e19c53923e5adaafa834e37c33cfcc` |
| `engine/client/windows/src/native.rs` | `c395092b7e3aa04c60d4c79d55289491f73232a6a34d517c461ce27fa843e478` |
| `engine/client/windows/src/sink.rs` | `7d5649eac6f8bc8c433c56a2066054a2368e23127dc3921442befa5cb54f094f` |
| `engine/client/windows/src/stream_observation.rs` | `bb7e110622041da97cee8f102519e89122a30eef5aa1c364277409f103ea3492` |
| `engine/host/windows/src/config.rs` | `84d83a9c49ada443deb4a84835b3cc03ea2887d44a64f1aae69e4249ed460494` |
| `engine/host/windows/src/lib.rs` | `094bd8f4e1948b0ecdc803df33c05e71d907a47f8a23e4d0fc0ddaa1a6a3f34e` |
| `engine/host/windows/src/observation.rs` | `87e9a586f6f1c950f93ca4a3d8b3392835bd466b0ac94e4a89f89a4fd2738da5` |
| `engine/host/windows/src/process.rs` | `39b322f73bd52844f7d9f5815deb17cbc01941753dd6ac2f4562bb8ed66e6741` |
| `engine/host/windows/src/stream_change.rs` | `1ca62192d28006640102eeec7e54eaae4af7c0963d0559f9af768daed5184154` |
| `engine/host/windows/src/stream_modes.rs` | `a8668311a863ff8d59a7bec31e515fbd99c9f9183ca5f4a84fc7bb62a4a91f67` |
| `engine/host/windows/src/worker.rs` | `a2f2d76072f3a035b485f3eafb33e0e403f9bc4c691ae847d01003a71d831be6` |
| `engine/host/windows/upstream/0001-oreach-controlled-host.patch` | `ec90a93fd0c9b9631e30dbf4deae8d6da785f097cb1dcb5e2b1c93ef06697582` |
| `engine/host/windows/upstream/NOTICE.md` | `9e8684d98a2aca701e2ccae0803615153c7571c2a1f7901fee090573363475a1` |
| `engine/host/windows/upstream/STREAM-MODES.md` | `ae0a043aecd6843ab130e1496c525a7f56504bed26e8b6cf15ab2f923576b440` |
| `engine/host/windows/upstream/patch-hashes.json` | `42ebcbe701e569cc3c83d06f908424e2ef53e0f81e919545610997c5ddd9ca45` |
| `engine/host/windows/upstream/stage.py` | `8c9f9e463edc77baa281390d6476d9abb53bc82cf9ee33cf403919c203ba7122` |
| `scripts/media/windows_sunshine.py` | `ff3bd464a24c77d554416a46ff1a5789080e9b1b4e989cd719f4e6d6042d2dcd` |
| `scripts/release_media/windows_platform_tests.py` | `72aaf9564a9c7927bbec30983eab66a3e234729bae46f51c3ed29ed22a5be2be` |
| `tests/media/app/windows/run_cloud.py` | `b206cf965fa87d285a1e732fad6c7acffd431c784f2cba84238f095b577bb897` |
| `tests/media/windows-host/host_harness.rs` | `a82b682df8167761794510a37188a28602b108ad62e6823c443bcc660d2f2e82` |
| `tests/media/windows-host/run_stream_change.py` | `90a8e8a7cb2ac446e5ec6edf00f50eee3b255ce1ea4292b7ac5503a03a7430fc` |
| `tests/media/windows-host/stream_change.rs` | `87c80a5c290a582e3ee49ad4d8c3d738b48edc0208da0a474b305e4abe238bd8` |
| `tests/media/windows-host/stream_change_evidence.py` | `2d2cf7c7a92296e7e8939cc7da8d29392e18b3384c60d412a180f2af3c10138e` |
| `tests/media/windows-host/test_stream_change_evidence.py` | `9179ad380ba4aa1af9bd2892c5d1b6e73b09edc96fa0f335c25f9e86b658520c` |
| `tests/media/windows-host/test_stream_config.py` | `8ba848ad26f6e67a90d7605999ed8cad6be3984fa673c59f3e74f25efdf82790` |

## scratch证据索引

根目录：`C:/Users/HEI/.fastctx/world/conversations/codex-cd9a0c80/scratch`。

- `435-input-model.py/json`：旧队列问题及入队冻结token修复、在途等待模型。
- `435-host-restart-model.json`：原restart/initialize回归及修复判断。
- `435-patch-review.py/json`、`sunshine-435-review-lf/`：固定归档、21文件精确before/after、完整上游join/身份/encoder复审。
- `435-source-review.py/json`：四笔patch-id映射、25路径、六host方法、同barrier/早retire/factory/read-close/volume及保护写集审查。
- `435-static-review.py/json`：37份文件hash/UTF-8/LF及静态解析。
- `435-test-inventory.json`、`collector-fixtures/`：实际源码名单与合成XML负例；非JUnit运行报告。
- `435-python-results.json`与6份test日志、`check_static.log`：74项定向Python结果及host静态检查。
- `435-parent-lock-delta.json`、`435-parent-workflow.patch`：本报告内已完整嵌入的父集成delta。
- `435-final-state.json`：完整提交/路径/hash、最终HEAD与干净状态。
