# 412：公共客户端同批准重启与缓存配对核验

## 实施前方案、owner、基线与写集

- owner：本会话 codex-a743e81b；日期 2026-12-02。独立实施，不派生或联系其他代理。
- R=C:/Users/HEI/Desktop/MoFo-Remote(2)；O=R/Chenova-Oreach；P=C:/Users/HEI/Desktop/MoFo-Remote(3) 只读。
- 固定 Rust C0 基线：09c4ea73cc7c7b92481d992887d3e75135aa7272。独占工作树 R/.temp/agent-worktrees/oreach-412-client-restart；分支 codex/client-cached-stream-restart。
- 临时目录 T=C:/Users/HEI/.fastctx/world/conversations/codex-a743e81b/scratch。临时模型、验证脚本和输出只放 T。
- 已全文读取任务412、CLOUD-ONLY、394/403/409报告及设计第1/4/6.1/6.5/8/9节，核对固定基线的真实 ClientStreamControl、Session/FFI、配对缓存、HTTPS钉扎、两平台 SinkFactory、manager 配对和原测试。
- 新工作树干净，git diff --check 通过；media-client 与相关原测试 index/worktree 均 LF。所有编辑保持 UTF-8/LF。
- 写集：engine/media-client/src/{lib,session,ffi}.rs、新 stream_restart.rs 及必要职责小模块；native/client_bridge.c、新 client_stream_control.h；tests/media/protocol/test_stream_restart.py 及必要新增 cached-restart 测试源码；Cargo.toml 只注册新测试。现有 Windows native_loading.rs 仅在确有兼容回归需要时新增断言。父仓只写本报告且不提交。
- 本机仅 Git、Python 文件/摘要/静态/mock；禁止 Cargo/rustfmt/C/C++ 编译、应用/浏览器/服务/媒体运行；不 push/dispatch/cancel，不 clean/reset --hard/rm -rf。

实施步骤：

1. 用临时 Python 模型绑定真实源码，复现旧 start 第二次 pair.prepare 被 manager 已占用 attempt 拒绝；记录旧停止顺序、缓存加载副作用与 HTTPS 不降级约束。
2. 在同一 MoonlightClient inner/slot 接入固定 Rust C0 ClientStreamControl。首轮成功后保存重启关联，重启只消费原 context、lease/route Arc、Surface、offer、实际 app 和身份；拒绝旧 key、重复请求、旧 OperationContext/事件 owner，原 slot 尚未 join 时拒绝。
3. 复用 create/configure/list/select/launch(false)、同 app Busy 的 resume(true) 及 native.start；首轮 pair.prepare/PIN 保留。重启使用新 cancel/callback/native/sink，并在每个异步阶段重核取消和租约。失败沿原 interrupt、wait_start、native.stop、sink.close、native.destroy、清 slot 的回收合同。
4. FFI 可选加载本地私有 revalidate_pairing_v2，缺符号 supported=false，旧 v1 加载和 start 不受影响。原生缓存路径只读原命名空间完整身份，再经既有 ensure_server 的 HTTPS serverinfo 和完整 DER 钉扎验证 paired 与可信 offer；不生成身份、不 gs_pair、不删除缓存。
5. 新增有意义的 Rust 动态 ABI/mock 生命周期测试及真实 native/HTTPS 云端测试源码；本机执行 Python 模型、源码约束、语法和冻结文件摘要检查。准确区分静态/mock 结果与未执行的云端编译/媒体。
6. 复审限定 diff 和 LF，精确 git add、git commit --only；报告完整提交 SHA、API/可选导出、父集成的名单/CMake/测试接线 delta 与同 SHA 云端待验项。

范围接缝：外部协商、host commit 和 route epoch activate 由 manager/411 负责，固定 ClientStreamControl 签名没有 commit proof 参数，本层通过真实资源身份与新 key 校验承接调用。Surface 有效性继续由原 factory.create 的 registry.acquire 核验；模式和音量继续走平台现有选项恢复接缝，不新增或伪造实际回执。

## 实施与验证记录

实现与静态/mock 验证完成，两个独立小提交均在指定分支，独占工作树干净：

1. `f3157402a6b0d0873b414af36a95b823183037d7` — `feat: 支持同批准客户端缓存重启`。
2. `71905bfa595a244ed082164d5f3f615d603eb75b` — `test: 覆盖缓存重启与配对撤销回收`；最终交付 HEAD。

两个提交均使用精确 `git add` 与 `git commit --only`。父仓只更新本报告，不提交。未执行 push/dispatch/cancel 或派生/联系代理。

### 实际实现与调用合同

- 固定 Rust C0 原签名直接实现于 `MoonlightClient`：`ClientStreamControl::supported(&self) -> bool`；`restart(&self, request: ClientStart, key: StreamKey, operation: OperationContext) -> MediaFuture<'_, MediaSessionId>`。与 `ClientBackend` 共用原 `Arc<Inner>` 和同一 slot；装配应将同一个 client Arc 分别转换为两个 trait，不再创建第二个 owner。
- slot 中首轮真实 native.start 成功后保存 `RestartState`：context、lease/route 的 Weak 身份、Surface、原 offer、初始冻结选项、真实选中 app、unique ID、当前 revision、已使用 request ID 和上一轮 OperationContext 身份。弱引用不延长旧批准/路由/事件 owner 生命周期。
- restart 在旧 slot 清空后校验原 context、实际 lease/route Arc、Surface、原可信 offer、新 revision/请求 ID、新 operation ID/取消源/事件包装；重用实际 app ID/名称。codec、位深、HDR、audio、packet_size 保持；v2 route 容量按 C0 `STREAM_DATAGRAM_HEADER_BYTES=18` 检查，v1 原检查保持。manager 负责本批分辨率/FPS/预算目录与协商、commit/epoch 激活。
- 首次 start 保留 `pairing::unique_id → pair.prepare/armed → native.pair → completed`。restart 直接使用首轮保存的 unique ID；新 native 配置后调用 `revalidate_pairing`，不生成新 attempt/PIN，也不调用 PairingControl。两条路径共用真实 `list → select → launch(false) → start`；Busy 时沿原 native 同 app 检查尝试 resume(true)，不同 app 不会实际发出 resume。
- 每次创建新 Session、取消包装、Callbacks、native 和 sink；operation.events 保持调用方传入的本轮包装。阻塞调用返回后再查 lease/route/取消/终结事件，成功保存重启关联前再次检查。重启过程失败会消费该关联，清理完成后不能用下一份请求自行恢复流。
- 保持 `interrupt → wait_start → native.stop → sink.close → native.destroy → slot清空` 的停止合同。回收失败保留 slot 与原 owner，后续 stop 可重试；未 join 前新 start/restart 仍 Busy。丢弃外层 future 后实际后台工作仍由原 session 回收逻辑 join。
- Surface 有效性由相同 factory.create 的 registry.acquire 再核验；平台选项/模式/音量恢复继续由该平台接缝负责。本提交没有生成 decoder/host/呈现实际回执。

### 新私有可选导出

`engine/media-client/native/client_stream_control.h` 单独声明：

```c
int32_t OREACH_MEDIA_CALL oreach_media_client_revalidate_pairing_v2(
    uint64_t handle, oreach_media_error_v1* error);
```

实现位于原 `client_bridge.c`。限定新句柄 configured、未 initialized、未 launched；通过既有 control mutex、OperationDeadline、取消入口串行化。新 `cached_identity` 只读取以下五项，缺失或空值即 PairingFailed：

- `gamestream/v1/local/client_unique_id`。
- `gamestream/v1/<原peer>/client_unique_id`。
- 同 namespace 的 `client_certificate_pem`、`client_private_key_pem`、`server_certificate_der`。

两份 unique ID 必须与原配置相同；DER 的 SHA-256 必须匹配原可信 offer，否则 CertificateChanged。只读分支进入既有 `ensure_server(c, true)` 和 `gs_init`；固定上游补丁 `load_serverinfo(server, oreach_gs_has_pin())` 在存在固定 DER 时只走 HTTPS，既有 HTTP 桥按完整 DER 钉扎 TLS。返回后再次核取消，要求真实 `server.paired && c.paired`。不调用 `gs_pair`、`mkcert_generate`、任何写入/删除缓存的分支，也不发送假的 PairingVerified。

Rust loader 对该符号 `.get(...).ok()`，不存在时 supported=false；原 11 个 v1 导出仍必需，旧库的所有 v1 入口可正常加载，restart 返回 MediaErrorCode::Unsupported。manager 应在 drain 前检查 supported；其 v2 业务错误映射由父集成处理。

### 精确文件清单

| 提交 | 文件 |
|---|---|
| 实现 | `engine/media-client/src/lib.rs`、`session.rs`、`ffi.rs`、新增 `stream_restart.rs` |
| 实现 | `engine/media-client/native/client_bridge.c`、新增 `client_stream_control.h` |
| 测试 | `engine/media-client/Cargo.toml`：只新增 `stream_restart` test target |
| 测试 | 新增 `tests/media/protocol/test_stream_restart.py` |
| 测试 | 新增 `tests/media/protocol/cached_restart.rs`、`cached_restart_support.rs` |
| 测试 | 新增 `tests/media/protocol/cached_restart_mock.cpp`、`cached_restart_native.py` |

共 12 文件。未修改 core/manager/route、Windows/Android 平台、公共 media-api、冻结 C sink/头、vendor/补丁、workflow、锁、sources.json 或旧测试。源文件 UTF-8/LF，无 BOM/尾随空白，`git diff --check` 通过。

### 复现与已执行结果

| 检查 | 实际结果 |
|---|---|
| 固定基线阻断复现 | T/reproduce_412.py：3 项通过；绑定固定 Git blob，复现第二次 pair.prepare 被真实 manager attempt 锁存拒绝，并核旧回收顺序/缓存生成副作用/HTTPS 不降级 |
| 新源码约束/内存时序模型 | tests/media/protocol/test_stream_restart.py：13 项通过，包含 14 个逐阶段取消/故障子场景和 4 项缓存缺失模型；仅静态/Python模型 |
| 云端 native 驱动的控制流 mock | T/verify_native_driver_412.py：1 项测试、10 个子场景通过（完整成功 + 9 个注入失败），确认 client/host/测试监听器 finally 回收；纯 Python 替身，无 DLL/网络/媒体 |
| 原协议静态回归 | 原 check_static.py 通过：44 文件、11 个 v1 符号、原冻结 ABI 布局/合同保持 |
| 语法/文件 | 9 份修改/新增 Rust/C/C++/头经 Tree-sitter 解析，0 错误；Python AST、Cargo TOML 与依赖不变校验通过 |
| 冻结摘要/范围 | 203 个 media-api/native/third_party/platform 文件与固定基线 Git blob 逐字一致；Git 写集恰为上述 12 文件 |
| 真正 Rust/native/媒体 | 本机未运行；新增 12 项 Rust 测试和真实 Sunshine/HTTPS/native 驱动已交源码，状态为同 SHA 云端待验 |

本机复现命令：

```text
python -B C:/Users/HEI/.fastctx/world/conversations/codex-a743e81b/scratch/reproduce_412.py
python -B C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-412-client-restart/tests/media/protocol/test_stream_restart.py
python -B C:/Users/HEI/.fastctx/world/conversations/codex-a743e81b/scratch/verify_native_driver_412.py
python -B C:/Users/HEI/.fastctx/world/conversations/codex-a743e81b/scratch/verify_412_delivery.py
```

T/412-delivery-check.json 保存完整文件摘要、9 份语法结果及检查日志路径；T/412-baseline-reproduction.json 保存固定基线源码 hash；T/412-protocol-static.json 保存原静态回归结果。解析库只读复用 `C:/Users/HEI/.fastctx/world/conversations/codex-0dfe2a6b/scratch/pair-293/pydeps`，没有安装依赖、编译或执行 Rust/rustfmt。

### 父集成构建/导出名单精确 delta

1. **生产 CMake 源列表无需增加项**：实现仍在已编译的 native/client_bridge.c；新本地头由该文件 include。旧 v1 ABI 生成器与 CLIENT 集合保持 11 项。安装/能力验收另设私有可选集合，仅包含 `oreach_media_client_revalidate_pairing_v2`，不要并入冻结 v1 表；面向 v2 的同 SHA 安装包应核验该私有符号存在。
2. **新增测试构建**：父集成在 `tests/media/protocol/CMakeLists.txt` 加入下述两个仅测试用动态库；不安装到正式包。两个库同源，legacy 目标不导出 revalidate v2；测试控制导出只存在夹具。

```cmake
foreach(target IN ITEMS oreach_restart_mock oreach_restart_legacy)
  add_library(${target} SHARED "${CMAKE_CURRENT_SOURCE_DIR}/cached_restart_mock.cpp")
  target_include_directories(${target} PRIVATE
    "${CMAKE_CURRENT_SOURCE_DIR}/../../../engine/native/include")
  target_link_libraries(${target} PRIVATE nlohmann_json::nlohmann_json Threads::Threads)
  set_target_properties(${target} PROPERTIES CXX_STANDARD 17 CXX_STANDARD_REQUIRED YES)
endforeach()
target_compile_definitions(oreach_restart_legacy PRIVATE OREACH_TEST_LEGACY_ONLY=1)
```

3. **Rust 云端测试**：Cargo target 已注册，不改依赖/锁。构建两个夹具后，将 `OREACH_RESTART_MOCK_LIBRARY`、`OREACH_RESTART_LEGACY_LIBRARY` 分别设为其绝对动态库路径；沿现有 hosted Rust/DLL ABI 环境运行：

```text
cargo +1.100.1 test --manifest-path engine/Cargo.toml --locked --target x86_64-pc-windows-msvc -p oreach-media-client --test stream_restart -- --test-threads=1
```

12 项测试不得 skip：一次配对双重启/不同句柄与事件 owner、旧库可选符号兼容、旧 slot join、跨 session/lease/route/Surface/key/operation、缺缓存/换证、六个 native 阶段失败、六阶段取消、批准/route/Surface撤销、stop/sink/destroy失败重试、真实 app ID 改变/终结事件、丢弃 future 后 join、v2 18 字节 MTU 边界。保留原 `native_loading` 及 manager lifecycle/pairing、transport/registry 回归。

4. **真实 native/HTTPS 云端测试**：在既有可捕获桌面、Sunshine、音频环境运行新增 `cached_restart_native.py --library <实际oreach_media_client库> --sunshine <实际Sunshine> --output <新结果目录> --source-sha <40位候选SHA>`。GITHUB_ACTIONS 与 RUNNER_ENVIRONMENT 必须来自实际 github-hosted runner。它执行一次真实 PIN、8000→14000→8000 的新句柄双重启和实际 H264 访问单元检查；逐项缺缓存、host 删除配对但保留证书、实际 TLS 换证、HTTPS 握手途中 interrupt。只归档 evidence.json，不归档 private-host 身份文件。该测试不声称平台解码/呈现或完整 manager/route epoch 已验收。
5. **静态/格式**：父集成将 `python -B tests/media/protocol/test_stream_restart.py` 纳入既有静态步骤；在云端执行格式、实际 Rust/C++ 编译并保留退出码。测试源码的静态解析通过不能替代这些执行。

### 同 SHA 待验与装配接缝

最终候选为 `71905bfa595a244ed082164d5f3f615d603eb75b`。该 SHA 的云端 run/attempt/artifact 尚无；本任务按约束未派发。09c4ea7/run46761200839 的 11 项通过只证明固定 C0 合同，不证明本次实现。父集成加入上面名单/接线后，须以最终集成候选同 SHA 重跑格式、Rust 12 项、C/C++/真实 HTTPS 与完整媒体回归。

manager 在 drain 前检查 supported；原 client 与扩展使用同 Arc；先完成旧流 stop/join 和 route commit/activate，再传新 OperationContext/RevisionEvents 调 restart。固定 C0 没有传入 route commit proof 的字段，本层不能独自证明外部 commit，但会拒绝错误资源、新建同描述符 lease/route、旧 key 或失效 lease，并且不负责重新批准。平台需在同一 factory 接缝提供新 sink 的当前模式/音量恢复；本提交保留该边界并不伪造实际参数回执。
