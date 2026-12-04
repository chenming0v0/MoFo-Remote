# 443：Windows 云端同机双进程 S1 验收接线

## 修改前方案、owner、基线与写集

- owner：本会话 `codex-4989022c`，独立执行，不派生或联系其他代理。
- R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；W：`R/.temp/agent-worktrees/oreach-443-windows-s1`；分支：`codex/windows-s1-hosted`。
- 固定基线完整 SHA：`78b380546371f001e9e469adc381ef7016dc19fa`。父已建树；修改前工作树/暂存区干净，`git diff --check` 通过，相关文件 index/worktree 均 LF。保持 UTF-8/LF，不做无关行尾变更。
- 已全文读取 443、CLOUD-ONLY、396/435/437 完整报告、433/441 任务，以及当前 runner、Cloud.main、Surface/controller 接口、交互准备和两个 workflow 的真实产物合同；压缩后重读 443。
- 父仓仅新增本报告及必要 JSON，不提交；P 只读。本机仅 Git/Python AST/文件/hash/静态与内存模型，不执行编译、格式器、JVM、应用、媒体、socket、设备或服务。不 push/dispatch/cancel。

实施顺序：

1. 继续核实生产 owner/controller、Mapper/Queue 的调用与资源关闭链，以及正式 Windows 构建和同源产物的实际布局。现 `media-control2` 交互包不含 Engine/Kotlin；设计专用同 SHA 构建/收集步骤，给父精确 workflow delta，绝不冒用旧 DLL。
2. 新增小型 S1 编排模块，复用固定工具、桌面/声音准备及现有原始证据验证器。单次 Gradle 编译并导出 runtime classpath，启动两个独立 JVM/Engine、隔离私有目录与身份、独占交换目录、真实 QUIC/TLS/授权和 loopback。
3. 仅修改 `WindowsCurrentStreamConfigurationTest.kt` 的 `WindowsCurrentStreamCloud` 对象及必要 imports，保留六个普通 JUnit 方法（含父增强）。使用真实初次完整 options、能力/status 与同一共享 owner/controller/inputBarrier，启用原 Surface/Mapper/Queue；采集暂停前 ReleaseAll、旧 epoch 排队事件丢弃、恢复后的真实 host 输入反馈和最终释放。
4. 保留原始 ACK/host pipe/serial/join/actual encoder/decoder/同帧、声音增长、Surface/HWND/route、Stop 全部门槛。任一端失败/超时均通知另一端、收集双端日志/ACK封存并 finally 回收进程与资源；缺媒体证据不能通过。
5. 用有意义的 Python mock/文件回归与临时源绑定模型验证进程失败/超时、双端 finally、缺 ACK、旧 producer、同源约束，保留 437 原 27 项与 native full-live 门槛。静态核 LF、写集、AST、JUnit 字节不变；精确 add/commit --only。
6. 交付完整提交、路径/hash、实际命令、产物布局、环境合同、可应用的父 workflow patch 与测试名单。源码/模型结果和云端待验分列；只称“云端同机双进程 loopback”，不声称跨机器/NAT/120FPS或未运行的 S1 通过。

独占实际写集限定于：

- `tests/media/windows-host/run_stream_change.py`、新增 `hosted_pair.py` 与同范围证据/回归小文件；
- `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsCurrentStreamConfigurationTest.kt` 的 Cloud 对象与 imports；
- `scripts/media/` 新增专用 S1 小模块；既有交互辅助接口只有确需才少量调整。

生产平台/engine/FFI/core/route/client/shared/Android、来源锁/catalog、workflow 保持父或原 owner 的独占范围。


## 最终交付状态

源码接线已提交，真实云端 S1 尚未执行，当前生产固定端点使同机双进程受阻。最终提交 `5b7e89591cbe067cd2dcdc032dd7a70366000dea`，标题 `test: 接通 Windows 双进程 S1 验收与输入证据`。W 工作树与暂存区干净；父目录只有本报告与同名 JSON，未提交父仓。未 push/dispatch/cancel，未派生或联系代理。

本次真实执行结果：原 437 的 27 项 Python 回归、新 20 项编排/产物/输入回归、新 5 项组合文件反例，共 52 项通过；Python AST、Kotlin tree-sitter、UTF-8/LF、独占写集、Git 空白检查、逐 Git blob SHA256 校验通过。六个普通 JUnit 方法（包含父最后两项增强）逐字节保留。

Kotlin/Rust/C++/Gradle 编译、JVM 启动、真实设备/声音/媒体均未在本机运行。本次没有新增真实云端 run，不能把 52 项文件/mock 结果当成 S1 媒体通过。

## 生产固定端点阻断与父接续

源码证实的调用链：

1. `W/engine/ffi/src/assembly/windows.rs:95` 将 `host_base_port` 固定为 47989。
2. `W/engine/core/src/media_manager/worker.rs:300` 的 Host 分支使用 `127.0.0.1` 和 host base；335 行 Client 分支也使用 `127.0.0.1` 和 `r.offer.base_port`。
3. `W/engine/host/windows/src/config.rs:146` 固定 Sunshine 的 `bind_address = 127.0.0.1`。
4. `W/engine/media-transport/src/ports.rs:32`/65 的 client 代理在同地址绑定完整三 TCP、三 UDP；不设置端口复用。同机最早在 HTTP 47989/HTTPS 47984/RTSP 48010 的 TCP 绑定就冲突，后续 UDP 为 47998/47999/48000。

`windows_s1_topology.py` 在启动媒体前保存四份源码 hash 并明确报 `same-machine-loopback-port-collision`。父修复前 `hosted_pair.py run` 会生成 failed 的 `pair.json`/SHA256SUMS 后非零退出，不伪造媒体或 ACK。

父可选最小生产改动为：Windows 客户端本地代理使用 `127.0.0.2`，Sunshine 保持 `127.0.0.1`，两端仍保持 offer 的同一 base 及六通道偏移。`engine/media-api/src/validation.rs:113` 接受 loopback；`engine/media-client/native/portability.c:104` 接受完整 `127/8`；`engine/media-client/src/session.rs:247` 向实际 native client 传递 route endpoint。该方向避免伪改 offer/端口、直连 Sunshine 或绕过 QUIC。

以下提案只在 scratch 生成并做文本投影，未修改任何生产路径。已对 W 和当前 O=`R/Chenova-Oreach` 通过 `git apply --check`。这不是已编译/运行验证的修复；由父/原 core owner 复审、应用并在最终同 SHA 云端验真，必要格式修正也在云端完成。

```diff
--- a/engine/core/src/media_manager/worker.rs
+++ b/engine/core/src/media_manager/worker.rs
@@ -334,7 +334,12 @@
         }
         StartSpec::Client(r) => {
             let endpoint = LocalGameStreamEndpoint::from_base(
-                std::net::Ipv4Addr::LOCALHOST.into(),
+                // Windows 控制端使用独立 loopback 地址，避免与同机 Sunshine 监听冲突。
+                if cfg!(target_os = "windows") {
+                    std::net::Ipv4Addr::new(127, 0, 0, 2).into()
+                } else {
+                    std::net::Ipv4Addr::LOCALHOST.into()
+                },
                 r.offer.base_port,
             )?;
             (r.offer.clone(), endpoint, Some(r))
```

提案 SHA256：`aac55f760619b202361f3f66c88e64891484ed332ef9e3e3817de456863d9247`。文本投影不再命中固定冲突，运行门禁仍要求两端实际 snapshot 的 QUIC endpoint 不同。若父选择可配置端点方案，需让本 runner 使用实际配置接口；当前代码没有虚构环境变量或 FFI。

## 已实现的实际接线

- 构建：`scripts/media/windows_s1_build.py` 复用固定 tsnet 工具链、Rust 1.100.1、正式 `windows-stage.py`、同 DLL UniFFI 生成、Rust/Go/JVM 来源与许可收集。`windows_s1_classpath.gradle` 单次 `testClasses` 编译正式桌面和 Cloud.main，并导出 `sourceSets.test.runtimeClasspath`。
- 完整包：`windows_s1_bundle.py` 核 producer source/run/attempt/锁，复用正式完整源码/expanded-lock/资源校验；拷贝当次 Engine、原生解码/播放库、Sunshine、tsnet、完整 classpath、生成绑定和 OS 窗口工具，记录 manifest 及 SHA256SUMS。两端直接 `JAVA_HOME/bin/java.exe @java.args`，不并发启动 Gradle。
- 编排：`hosted_pair.py` 独占 exchange、host/client private 目录；双 JVM 在同一真实 hosted Windows 桌面，通过手动批准入口完成真实 QUIC/TLS 和独立持久身份。host advertise 为 127.0.0.1，client 从实际 invitation 连接。
- 启动握手：host 先等待实际 prepare operation succeeded/offer 发布，再通知 client 取 offer；`host_active` 留作客户端连接后的实际状态，避免互等。
- 共享组件：Cloud 对象通过真实 `MediaAuthorizationView` 的 session/generation/peer 构造 owner 所需描述，调用 `WindowsStreamConfiguration.options()` 保存真实初次完整选项，再以真实初次 status attach。双切走 `WindowsCurrentStreamConfiguration.port.changeCurrent()`，同一个 barrier 传入真实 `SharedMediaSurface.bind()`，实际 `surface.input(true)` 安装生产 Mapper/Queue。
- 输入时序：第一批真实 Shift-down 发往 Engine 后暂缓回调返回，使生产 Queue 占有原 barrier；controller 排队 pause，随后 Mapper 入队独特旧键，恢复回调让 pause/ReleaseAll 先完成。切换前在 paused 期再送不同 Mapper 事件；新 epoch 后发送独特新键。原始 controller request/reply、生产 Queue 实发 payload、Mapper 入队 epoch 和真实 Win32 窗口消息均封存，验证旧键/暂停键未发往 host、新键实际按下/释放。最后再按住 Shift，随原 Surface 关闭链验证最终 ReleaseAll。
- 覆盖边界：输入源为真实 Surface 安装的生产 Mapper 监听器上的 AWT 事件；host 反馈来自原 `os_window.cpp` 真正收到的 Win32 消息。该入口覆盖生产输入组件/共享 controller，与正式业务控制面批准 UI 的完整场景分别记录。没有把 controller 单测计作媒体。
- 媒体：维持 720p30、8000→14000→8000；原 `stream_change_evidence.py` 完整保留 host pipe/initialize/arm/drain/finish、旧 serial join 后新分配、真实 actual encoder、decoder/同帧呈现、声音计数增长、同 Surface/HWND/route/批准、57 音量/无边框全屏、完整 Stop 及原始 ACK 门槛。
- 失败回收：supervisor 在失败/超时发 exchange abort，两端 coroutine 在 NonCancellable finally 走原 Stop/释放/Engine.shutdown；记录原始 closed snapshot。超期回收本次 JVM 与已追踪子进程；任一强杀都判失败。两端 runner 均尝试采集封存，包括失败时实际 ACK `.jsonl` 和 `.closed.json`；缺 ACK、flush 未结束或原始身份不符都失败。反馈窗口和测试音单独 finally 回收。

## 产物前提与布局

当前 `media-control2.yml` 的 `media-native-clients-<run>-<attempt>`、`media-windows-sunshine-<run>-<attempt>` 提供真实 native/Sunshine 完整包，但不含 Engine DLL 与正式 desktop Kotlin 运行包。`windows-control2.yml` 确实能产出完整桌面镜像，但其下载器要求明确、已完成的 native producer run；不能让同一个仍运行的 media workflow 循环等待自身完成。因此本 delta 新增独立 `windows-s1-runtime` job，消费当前 workflow 已完成的两个 producer job，再真实构建/收集同 SHA 桌面包。

现有 `scripts/release_media/producer.py` 可用于明确的历史 producer run/attempt，仍必须与当前 sourceSHA/锁一致。新增 `bind_producer` 支持该身份差异，并严格由已下载完整包核身份；提供的父 patch 默认使用当前 run/attempt 的 `actions/download-artifact`，无需查询“最近成功”或伪造 producer。

```text
build/windows-s1-runtime/
  runtime.json                 # source/run/attempt、CONTRACT/RUNTIME/Ornova、producer、实体哈希
  producer.json
  SHA256SUMS
  install/resources/
    native/                    # Engine、media client、Windows sinks、tsnet 与真实依赖 DLL
    media/sunshine/             # 完整受控 Sunshine
    media-compliance/          # Rust/Go/native/本仓对应源码与清单
    licenses/                  # 原许可与 JVM 依赖许可
    oreach-platform.json
    release-media.json
  bindings/                    # 本次 DLL 生成的 Kotlin
  classpath/                   # 当次编译的主/测试 class、资源、全部运行依赖 JAR
  tools/oreach-host-os-window.exe
build/windows-s1-evidence/
  pair.json、processes.json、SHA256SUMS
  source-tone.wav、os-window.log、tooling/
  host/runner.json、engine-cloud.log、host-result.json、initial-snapshot.json、closed-snapshot.json
  host/oreach-stream-events.jsonl、oreach-stream-stdout.log、sunshine-private.log
  client/runner.json、engine-cloud.log、client-result.json、initial-status.json、client-status.jsonl
  client/initial-options.json、capabilities.json、offer.json、surface-initial.json
  client/initial-snapshot.json、closed-snapshot.json、input-events.jsonl、input-result.json、os-*.json
  client/ack/ack-<capture_id>.jsonl、ack-<capture_id>.closed.json
RUNNER_TEMP/oreach-s1-private/
  host/、client/               # 不上传的真实 DPAPI/身份与私有状态
  exchange/                    # 不上传的 invitation、public identity、握手标记与 OS 当前快照
```

运行包包含实际可运行 classpath/安装资源，JRE 由固定 Java 21 setup 提供；这不是 Windows 安装器发布。正式 `windows-control2` 原测试/安装器/镜像/重定位验收仍由其既有流程负责。

## 新增云端实际命令与环境合同

父先合完整候选及上面的生产端点修复，再在同一候选真实云端执行；以下命令不在本机执行。

```powershell
python -B scripts/media/windows_s1_build.py --incoming build/s1-incoming --producer-run "$env:GITHUB_RUN_ID" --producer-attempt "$env:GITHUB_RUN_ATTEMPT" --os-window build/s1-host-tools/oreach-host-os-window.exe --output build/windows-s1-runtime --evidence build/s1-build-evidence
python -B scripts/media/hosted_desktop/prepare.py --output build/windows-s1-preparation --tools-root (Join-Path $env:RUNNER_TEMP 'oreach-s1-tools')
python -B tests/media/windows-host/hosted_pair.py run --bundle build/windows-s1-runtime --preparation build/windows-s1-preparation --os-window build/windows-s1-runtime/tools/oreach-host-os-window.exe --private (Join-Path $env:RUNNER_TEMP 'oreach-s1-private') --output build/windows-s1-evidence
python -B tests/media/windows-host/hosted_pair.py verify --output build/windows-s1-evidence --source-sha "$env:GITHUB_SHA"
```

- 真正 `windows-2022`/GitHub-hosted/x64，交互桌面非 Session 0；复用签名 VB-CABLE/真实默认 Multimedia Render endpoint 和固定 OCR 准备。现阶段不新增付费主机/隧道/账号。
- `GITHUB_REPOSITORY=chenming0v0/Chenova-Oreach`，source 为实际 checkout 完整 SHA；source/run/attempt/锁与每份包绑定。`fetch-depth=0` 用于祖先检查。
- CONTRACT=`dc900a0e5c7e79733f580f946cfe52a2ec3be6d4`；RUNTIME=`8bb3d5555ecb9aa19a33ea6516b8ca90ef2977a2`；Ornova 从当前 Cargo.toml 读取，本基线为 `73d5bd3d1b03d756addfb58aeb238d81abfdf8dd`。
- 构建固定 Rust 1.100.1、Temurin Java 21、Go 1.27.1、已有固定 LLVM-MinGW、现 Gradle wrapper、共享工程 Android 37 SDK。运行两个 JVM 只需 Java 21、封存运行包与 hosted 准备产物。
- runner 内部显式设置角色/output/exchange/install/private/advertise、`SDL_AUDIODRIVER=wasapi`、native DLL PATH。只有 client 设置 `OREACH_STREAM_ACK_DIR/SOURCE_SHA/RUN_ID/RUN_ATTEMPT`，host 清除继承采集环境。
- 默认 pair 期限 420 秒，支持显式 120–900 秒；失败先给原关闭链 30 秒，再回收进程树。所有本次目录必须全新，证据与私有状态不得互相包含。
- `run_stream_change.py run` 保留分角色与 `--capture-result-ack`，新增必需 `--runtime-bundle`；client 还需 `--os-evidence`。父推荐使用新的 pair 入口，它负责两端独占目录/编排/完整组合门禁。

## 父 workflow 精确 delta

目标仅 `.github/workflows/media-control2.yml`，父独占，W/O 均未应用。基准 SHA256 `5a2c54ef106a63426888943b6b7847e6b123413b882c1ea80b04fdee768e93af`，patch SHA256 `380eb017cadc0729eb1db0603ac6b417f8e7b51ff9e534b45df5f237916171fb`。加入 `windows-s1-runtime` 与 `windows-s1` 两个 job，并将其加入 `windows-media-gate.needs`；旧 job 内容逐字节不变，尤其保留原 native full-live、cached restart、host --lib/host_lifecycle、client --lib/native_loading、原 27 ACK 回归及 Android 所有 gate。

两个 checkout 均 fetch-depth=0。新运行包、build diagnostics 和成功/失败原始证据各有明确 artifact；private 身份/交换目录不上传。新 S1 被跳过、准备失败、编译失败、端口冲突或缺原始证据均不能通过总门禁。

完整 patch 同时在同名 JSON 的 `workflow_delta.patch` 和 `C:/Users/HEI/.fastctx/world/conversations/codex-4989022c/scratch/443-parent-workflow.patch`，已对 W/O 通过只读 apply-check。父可直接读取 JSON 写入临时文件后应用，不依赖人工重抄：

```diff
--- a/.github/workflows/media-control2.yml
+++ b/.github/workflows/media-control2.yml
@@ -1449,6 +1449,144 @@
           path: ${{ runner.temp }}/android-host-pair-evidence/
           if-no-files-found: error
           retention-days: 30
+  windows-s1-runtime:
+    needs: [windows-native, sources-and-sunshine]
+    runs-on: windows-2022
+    timeout-minutes: 150
+    env:
+      CARGO_TARGET_DIR: ${{ github.workspace }}/engine/target
+      CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_RUSTFLAGS: -C target-feature=+crt-static
+      CARGO_TERM_COLOR: never
+    defaults:
+      run:
+        shell: pwsh
+    steps:
+      - uses: actions/checkout@v4
+        with:
+          persist-credentials: false
+          fetch-depth: 0
+      - uses: actions/setup-python@v5
+        with:
+          python-version: '3.12'
+      - uses: actions/setup-java@v4
+        with:
+          distribution: temurin
+          java-version: '21'
+          architecture: x64
+      - uses: gradle/actions/setup-gradle@v4
+      - uses: actions/setup-go@44694675825211faa026b3c33043df3e48a5fa00
+        with:
+          go-version: '1.27.1'
+          cache-dependency-path: engine/native/tsnet/go.sum
+      - uses: android-actions/setup-android@v3
+        with:
+          packages: platform-tools
+      - name: Prepare fixed Windows S1 build tools
+        run: |
+          sdkmanager 'platforms;android-37.0' 'build-tools;37.0.0'
+          if ($LASTEXITCODE) { exit $LASTEXITCODE }
+          rustup toolchain install 1.100.1 --profile minimal --target x86_64-pc-windows-msvc
+          if ($LASTEXITCODE) { exit $LASTEXITCODE }
+          python -B engine/native/tsnet/ci/windows_toolchain.py
+          if ($LASTEXITCODE) { exit $LASTEXITCODE }
+          $vswhere = Join-Path ${env:ProgramFiles(x86)} 'Microsoft Visual Studio/Installer/vswhere.exe'
+          $visualStudio = & $vswhere -latest -products '*' -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
+          if (!$visualStudio) { throw '缺少 MSVC 工具链' }
+          $toolset = Get-ChildItem (Join-Path $visualStudio 'VC/Tools/MSVC') -Directory | Sort-Object Name -Descending | Select-Object -First 1
+          (Join-Path $toolset.FullName 'bin/Hostx64/x64') | Out-File -FilePath $env:GITHUB_PATH -Append -Encoding utf8
+      - uses: actions/download-artifact@v4
+        with:
+          name: media-native-clients-${{ github.run_id }}-${{ github.run_attempt }}
+          path: build/s1-incoming/media-native-clients
+      - uses: actions/download-artifact@v4
+        with:
+          name: media-windows-sunshine-${{ github.run_id }}-${{ github.run_attempt }}
+          path: build/s1-incoming/media-windows-sunshine
+      - uses: actions/download-artifact@v4
+        with:
+          name: media-host-tools-${{ github.run_id }}-${{ github.run_attempt }}
+          path: build/s1-host-tools
+      - name: Preserve original ACK regressions and check pair orchestration
+        run: |
+          python -B tests/media/windows-host/test_stream_change_evidence.py
+          if ($LASTEXITCODE) { exit $LASTEXITCODE }
+          python -B tests/media/windows-host/test_hosted_pair.py
+          if ($LASTEXITCODE) { exit $LASTEXITCODE }
+          python -B tests/media/windows-host/test_hosted_pair_files.py
+          if ($LASTEXITCODE) { exit $LASTEXITCODE }
+      - name: Build same-SHA Engine, bindings and complete S1 JVM runtime once
+        run: |
+          python -B scripts/media/windows_s1_build.py --incoming build/s1-incoming --producer-run "$env:GITHUB_RUN_ID" --producer-attempt "$env:GITHUB_RUN_ATTEMPT" --os-window build/s1-host-tools/oreach-host-os-window.exe --output build/windows-s1-runtime --evidence build/s1-build-evidence
+          if ($LASTEXITCODE) { exit $LASTEXITCODE }
+      - uses: actions/upload-artifact@v4
+        with:
+          name: media-windows-s1-runtime-${{ github.run_id }}-${{ github.run_attempt }}
+          path: build/windows-s1-runtime/
+          include-hidden-files: true
+          if-no-files-found: error
+          compression-level: 0
+          retention-days: 14
+      - uses: actions/upload-artifact@v4
+        if: always()
+        with:
+          name: media-windows-s1-build-${{ github.run_id }}-${{ github.run_attempt }}
+          path: build/s1-build-evidence/
+          if-no-files-found: error
+          retention-days: 30
+  windows-s1:
+    needs: [interactive-resource, windows-s1-runtime]
+    if: needs.interactive-resource.outputs.ready == 'true'
+    runs-on: windows-2022
+    timeout-minutes: 45
+    defaults:
+      run:
+        shell: pwsh
+    steps:
+      - uses: actions/checkout@v4
+        with:
+          persist-credentials: false
+          fetch-depth: 0
+      - uses: actions/setup-python@v5
+        with:
+          python-version: '3.12'
+      - uses: actions/setup-java@v4
+        with:
+          distribution: temurin
+          java-version: '21'
+          architecture: x64
+      - uses: actions/download-artifact@v4
+        with:
+          name: media-windows-s1-runtime-${{ github.run_id }}-${{ github.run_attempt }}
+          path: build/windows-s1-runtime
+      - name: Prepare actual Windows S1 desktop and signed audio
+        id: s1-prepare
+        run: |
+          python -B scripts/media/hosted_desktop/prepare.py --output build/windows-s1-preparation --tools-root (Join-Path $env:RUNNER_TEMP 'oreach-s1-tools')
+          if ($LASTEXITCODE) { exit $LASTEXITCODE }
+      - name: Run real two-JVM QUIC loopback S1 with production input and raw ACK
+        id: s1-pair
+        run: |
+          python -B tests/media/windows-host/hosted_pair.py run --bundle build/windows-s1-runtime --preparation build/windows-s1-preparation --os-window build/windows-s1-runtime/tools/oreach-host-os-window.exe --private (Join-Path $env:RUNNER_TEMP 'oreach-s1-private') --output build/windows-s1-evidence
+          if ($LASTEXITCODE) { exit $LASTEXITCODE }
+      - name: Require complete same-run two-JVM S1 evidence
+        if: always()
+        env:
+          S1_PREPARE: ${{ steps.s1-prepare.outcome }}
+          S1_PAIR: ${{ steps.s1-pair.outcome }}
+        run: |
+          if ($env:S1_PREPARE -ne 'success' -or $env:S1_PAIR -ne 'success') { throw '真实 S1 桌面准备或双进程媒体未完成' }
+          python -B tests/media/windows-host/hosted_pair.py verify --output build/windows-s1-evidence --source-sha "$env:GITHUB_SHA"
+          if ($LASTEXITCODE) { exit $LASTEXITCODE }
+      - uses: actions/upload-artifact@v4
+        if: always()
+        with:
+          name: media-windows-s1-evidence-${{ github.run_id }}-${{ github.run_attempt }}
+          path: |
+            build/windows-s1-evidence/
+            build/windows-s1-preparation/
+          include-hidden-files: true
+          if-no-files-found: error
+          retention-days: 30
   interactive-resource:
     needs: branch-policy
     runs-on: ubuntu-24.04
@@ -1604,7 +1742,7 @@
           include-hidden-files: true
   windows-media-gate:
     if: always()
-    needs: [windows-wasapi-tone, windows-native, sources-and-sunshine, kotlin, android-dependencies, android-abi, android-client, android-scan, android-host-pair, interactive-resource, interactive]
+    needs: [windows-wasapi-tone, windows-native, sources-and-sunshine, kotlin, android-dependencies, android-abi, android-client, android-scan, android-host-pair, interactive-resource, interactive, windows-s1-runtime, windows-s1]
     runs-on: ubuntu-24.04
     steps:
       - name: Report actual native and interactive results
```

## 测试名单、源码模型与云端待验

| 本次本机验证 | 结果 |
|---|---|
| 437 原 `test_stream_change_evidence.py` | 27/27；原文件与验证器未修改 |
| 新 `test_hosted_pair.py` | 20/20；进程启动失败、超时、辅助退出、finally/强杀、同源/旧 producer、ACK 关闭、输入时序与 OS 反馈反例 |
| 新 `test_hosted_pair_files.py` | 5/5；组合原始媒体/ACK/输入文件门禁，缺项、重复 JVM、固定端点、跨 attempt/强杀拒绝 |
| Python AST、Kotlin tree-sitter | 通过；Kotlin 未编译 |
| 六个普通 JUnit 及父增强 | 从固定基线逐字节一致 |
| 写集、UTF-8/LF、无 BOM、diff/show --check、Git blob SHA256 | 通过；11 路径 |
| 两份父 patch | W/O `git apply --check` 通过；workflow YAML 可解析、旧 job 字节不变 |
| 固定端点/输入 epoch 临时模型 | 源码绑定通过；未打开 socket、未运行媒体 |

52 项完整方法名、日志路径/哈希和全部文件摘要见同名 JSON 的 `tests`/`files`。临时证据位于 `C:/Users/HEI/.fastctx/world/conversations/codex-4989022c/scratch`：`443-static-review.py/json`、`443-source-model.py/json`、`443-parent-runtime-proposal.py/patch`、`443-workflow-patch.py`、`443-media-control2.proposed.yml`、`443-parent-workflow.patch`、`443-test-suite.py`、三个回归原始日志。

父后续真实云端必须确认：生产独立 loopback 端点生效；同 SHA Engine/UniFFI/完整 desktop 编译和 classpath 可运行；双 JVM 的真实 TLS/QUIC 授权；两轮实际 encoder/decoder/同帧/声音/输入/ACK/Stop 全证据；异常关闭时进程与媒体资源真实回收。当前提供的是可执行接线和严格失败路径，真实 S1 结果仍为 not-run。

## 精确提交路径与 SHA256

唯一自身提交 `5b7e89591cbe067cd2dcdc032dd7a70366000dea`，基于 `78b380546371f001e9e469adc381ef7016dc19fa`，精确 add/commit --only；不存在拣选依赖或生产范围修改。以下路径相对 W：

| 路径 | 行数 | SHA256 |
|---|---:|---|
| `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsCurrentStreamConfigurationTest.kt` | 484 | `30ec20ca61b4274a26147e776d1f4dfcf44ae940b33b577f28d5d95ca892ef9c` |
| `tests/media/windows-host/run_stream_change.py` | 168 | `af018b5f5d8521c24259077d69bf64229471e025cf7dd6b127b94a4eadac1784` |
| `scripts/media/windows_s1_build.py` | 80 | `09cf40830af6f917813fe822531c39ab471a42072dc2ea2e6473491f972384e9` |
| `scripts/media/windows_s1_bundle.py` | 160 | `abeab53d31d0b960382b69a21c38946ef9ff58b9502a3cf6353236232c3f7cae` |
| `scripts/media/windows_s1_classpath.gradle` | 15 | `110d1ae76e171c5517205fc300c8cd5638464ca2dfaa4499ada3782e271448ef` |
| `scripts/media/windows_s1_process.py` | 112 | `b23dc8a8bada5b53f63315187c099ff7dc4af75e9bfead9916050976853026bb` |
| `scripts/media/windows_s1_topology.py` | 35 | `76103dd447b3478ba273994e575143638d40816db005e7ec6b4f047efa25ced5` |
| `tests/media/windows-host/hosted_pair.py` | 164 | `ffafa3366a7f1a7710f1f675b229ebad93ac34d8c28de88500dce88b62b05407` |
| `tests/media/windows-host/hosted_pair_evidence.py` | 140 | `4a306797c1d38ac5420ec423c2e0ba9e27219fc2a46146c41faade8d7aef0b06` |
| `tests/media/windows-host/test_hosted_pair.py` | 256 | `681c524e7344a6035261d7472f41072920cafc4eaff92a6c43605c63b609f8ce` |
| `tests/media/windows-host/test_hosted_pair_files.py` | 111 | `995696fd44aa197b3c60cc5d46137b4a2930aa1e7365a7a16968c384dd3a23f5` |
