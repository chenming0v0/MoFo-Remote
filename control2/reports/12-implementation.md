# 12 · Oreach Engine 第二轮实现报告

日期：2026-11-29。工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 实际结果

已完成所属范围内引擎代码、UniFFI导出、mini-backend封装、HTTPS控制客户端、生命周期和云端工作流，共新增31个文件，本报告为第32个写入文件。完整读取任务12、根PLAN、DECISIONS、IMPLEMENTATION-CONTRACT、04/05探索报告，并对照当前Ornova公开源码及spec/v0.md。

本轮实际执行的是源码静态验证。Rust编译、测试、UniFFI生成和GitHub Actions均尚未运行，当前没有DLL、SO或通过运行验收的结论。按分工由主代理提交、推送、发起CI和收取产物。本轮未进行任何Git写操作、分支切换、本地Cargo/Gradle/npm构建测试、子代理调用或向其他代理发送消息。全部shell经fastctx on hei1491。

## 实现接口

- `engine/Cargo.toml`建立5成员workspace：oreach-core、oreach-ffi、oreach-mini-backend、oreach-tunnel、oreach-bindgen。固定Rust1.100.1/UniFFI0.33.0；Ornova按合同使用Git dev2。
- FFI宏导出`Engine::new(Option<String>)->Result<Arc<Engine>,EngineError>`、`request(String,String)`、`shutdown()`。唯一库名及namespace为oreach_engine；Kotlin包`io.github.chenming0v0.oreach.ffi`。
- 已实现合同操作info/listen/connect/probe/status/disconnect/export_identity/backend。成功字段保持合同；失败为`EngineError.Failure{code,message}`，稳定code和512字节诊断上限。协议错误直接按Ornova `Error::code()`映射，不输出远端原始错误、身份、邀请或token。
- PKCS#8 PEM由Ornova导入/生成/导出；平台持久化交给SecretStore。内部身份复制仅使用会清理的临时PEM，邀请在监听封装析构时清除。FFI导出身份的返回字符串仍由平台安全保存并避免日志。
- mini仅封装DirectListener。调用connect须经DirectSession真实握手才返回。会话worker负责双方诊断请求/响应、超时、关闭和回收，status反映实际连接或失败。probe要求随机标识、正文均与经过Ornova解密的对端回包匹配。
- `direct_udp=true`、`backend_api=true`；`stun=false`、`tailscale=false`、`media_host=false`、`media_client=false`。媒体及隧道保留独立模块边界。
- backend采用Reqwest+rustls，HTTPS-only，禁止重定向和系统代理；url为纯origin，path仅/v0，拒绝路径跳转；body上限16KiB，响应上限1MiB，Tokio统一10秒截止。无pin用CA验证；有pin严格比较叶证书DER SHA-256，同时验证名称、有效期及TLS签名。可只提供已核对的fingerprint；certificate_pem若提供必须匹配pin。每个请求独立客户端，不跨服务器复用token或连接池。
- 更新engine内许可说明与源码SPDX；CI归档准确依赖源码、原许可证、依赖元数据、自有引擎源码及构建脚本。

## 与探索建议及跨仓交接差异

1. 04探索中的HTTPS mini、/v1端点和旧FFI设计已被实现契约覆盖，当前mini完全复用Ornova UDP，不另写握手或HTTPS mini。
2. Ornova实际DATA上限512字节。引擎采用`kind:u8 || nonce[16] || UTF-8 message`诊断封装，所以用户message上限495字节；kind=1请求、2响应，kind=3单字节关闭。API JSON不变。该封装是会话内应用数据，不承担密码学或握手。
3. Ornova `accept(timeout)`目前每次调用创建局部pending握手，超时会丢弃。为保留真实握手重试，本实现每次调用10秒，不用200ms轮询accept；会话recv为200ms。disconnect/shutdown等待回收，单独取消监听最坏约10秒、连接最坏约8秒；若同时有HTTPS操作，先等其10秒预算。平台必须后台调用shutdown。建议主代理后续协调Ornova持久pending和显式取消，改善关闭响应；本轮未修改协议owner文件。
4. UniFFI0.33.0的`--config`已经改用全局格式。两个配置实际使用`[defaults.bindings.kotlin]`，不能改回平铺`[bindings.kotlin]`，否则CLI会忽略配置。此结论来自下载的0.33.0源码global_config.rs。
5. Constructor的身份输入为合同指定PEM字符串。DER文件选择/转换未新增FFI操作；Ornova已有DER底层接口，可由后续身份导入UI扩展统一合同。
6. backend转交成功JSON，204空正文返回`{}`；非2xx均抛unavailable并只带HTTP状态，不把错误正文当成功。该通用客户端尚未编排账号注册签名、设备租约、候选交换及同socket STUN，因此不宣称完整公网协调已接入。

## 已编写的云端验收

- `ffi/tests/engine_lifecycle.rs`：双Engine真实UDP握手和双向诊断、最大消息、身份恢复、能力/输入校验、过期邀请、已消费邀请重试拒绝、监听取消与端口重开、连接中断后不得恢复connected、shutdown释放资源。
- `core/tests/probe_timeout.rs`：真实Ornova对端收到请求后不回包，必须timeout并进入failed，排除本地假echo。
- `core/tests/backend_https.rs`：真实TLS listener验证正确pin、错误pin、错误SAN、过期、自签名无信任拒绝、origin令牌隔离、302/401/非JSON失败、路径越界拒绝；TLS失败时不得收到HTTP凭据。
- `ci/ffi_smoke.py`：生成Python绑定加载实际SO/DLL，在两个独立进程之间握手、诊断、断开；邀请只走进程管道。平台JVM/JNA加载与APK运行仍由平台工作流验证。
- Linux/Windows生成desktop Kotlin绑定后比较内容；Android库生成独立android绑定。Android按API24、arm64、NDK28.2.13676358构建，检查所有LOAD段16KiB对齐。

## 本轮实际静态检查结果

- `python engine/ci/check_static.py`：通过，38个文件（含原7个.gitkeep）满足UTF-8/LF、无BOM、TOML解析、Python AST、SPDX和绑定配置约束。
- tree-sitter-rust解析15个Rust文件：全部无语法错误。
- 使用本机现有rustfmt1.94.0进行格式化及`--check`：通过，仅格式工具，未调用编译器；CI仍以合同1.100.1执行fmt/clippy/编译测试。
- YAML解析及push/PR触发、只读权限、upload-artifact的if-no-files-found:error规则检查：通过。
- 工作流22段Bash脚本`bash -n`：通过；新增文件尾随空白检查通过。
- Oreach `git diff --check`：通过。由于新文件未入索引，另以Python显式检查新文件编码、行尾和尾随空白。
- Reqwest0.12.28、rustls0.23.46、UniFFI0.33.0/bindgen、rcgen0.14.10下载源码核查；serde1.0.229、serde_json1.0.154、thiserror2.0.21、tokio1.54.1、webpki-roots1.0.4版本API核验存在且未撤回。
- actionlint额外检查未执行：预编译下载地址404，随后GitHub API返回403 rate limit exceeded；不将YAML/Bash语法检查表述为actionlint通过。

## 主代理后续CI步骤

1. 先将协议owner的Ornova实现集成并推送dev2，确认公开API（包括Error::code）和DATA上限与当前源码一致，再提交/推送本报告所列引擎文件至Oreach dev2。
2. 发起`Engine control2`。Linux job首次缺少Cargo.lock时仅在云端生成，上传`engine-control2-lock`；其他平台下载同一锁文件，所有编译、测试和metadata均使用--locked。workflow不自动写分支。
3. 检查Linux/Windows真实UDP/TLS/生成绑定双进程测试、clippy，以及Android构建/ELF对齐；按实际失败修复后再宣称构建通过。首次云端Rust1.100.1格式检查可能与本机1.94.0有细节差异，应以合同版本为准。
4. 审核Ornova提交后，将workspace依赖branch改为准确rev，在云端重生成锁文件并提交审核后的Cargo.lock。后续平台发布使用这份锁文件，避免各工作流独立bootstrap得到不同协议依赖。
5. 收取`engine-control2-linux-x64`、`engine-control2-windows-x64`、`engine-control2-android-arm64`。每份实际dist包含native、bindings、Cargo.lock、BUILD.json、SHA256SUMS、许可及源码归档。BUILD.json记录Oreach SHA和锁定的Ornova source/rev。Linux库仅作验收工具，不改变产品平台范围。
6. Android和Windows owner使用各自uniffi配置生成/消费同库绑定，完成JNA、APK、JVM、安装器及安全存储验收。检查平台shutdown确实在后台执行。发布完整应用时合并UI/平台源码与许可。

## 未完成能力

同socket STUN/公网协调接入、账号与设备注册签名编排、TURN/中继、mDNS、Tailscale、媒体采集/编解码/显示/输入、虚拟屏均未在本次引擎实现。云端尚未执行，因此没有编译产物、联网运行成功或设备加载成功的实际记录。

## 写入文件清单

- `Chenova-Oreach/engine/bindings/Cargo.toml`
- `Chenova-Oreach/engine/bindings/src/main.rs`
- `Chenova-Oreach/engine/Cargo.toml`
- `Chenova-Oreach/engine/ci/check_elf.py`
- `Chenova-Oreach/engine/ci/check_static.py`
- `Chenova-Oreach/engine/ci/ffi_smoke.py`
- `Chenova-Oreach/engine/ci/stage.py`
- `Chenova-Oreach/engine/core/Cargo.toml`
- `Chenova-Oreach/engine/core/src/backend.rs`
- `Chenova-Oreach/engine/core/src/diagnostic.rs`
- `Chenova-Oreach/engine/core/src/error.rs`
- `Chenova-Oreach/engine/core/src/lib.rs`
- `Chenova-Oreach/engine/core/src/lifecycle.rs`
- `Chenova-Oreach/engine/core/src/media.rs`
- `Chenova-Oreach/engine/core/src/session.rs`
- `Chenova-Oreach/engine/core/src/trust.rs`
- `Chenova-Oreach/engine/core/tests/backend_https.rs`
- `Chenova-Oreach/engine/core/tests/probe_timeout.rs`
- `Chenova-Oreach/engine/ffi/Cargo.toml`
- `Chenova-Oreach/engine/ffi/src/lib.rs`
- `Chenova-Oreach/engine/ffi/tests/engine_lifecycle.rs`
- `Chenova-Oreach/engine/ffi/uniffi-android.toml`
- `Chenova-Oreach/engine/ffi/uniffi-desktop.toml`
- `Chenova-Oreach/engine/mini-backend/Cargo.toml`
- `Chenova-Oreach/engine/mini-backend/src/lib.rs`
- `Chenova-Oreach/engine/NOTICE.md`
- `Chenova-Oreach/engine/README.md`
- `Chenova-Oreach/engine/tunnel/Cargo.toml`
- `Chenova-Oreach/engine/tunnel/src/lib.rs`
- `Chenova-Oreach/rust-toolchain.toml`
- `Chenova-Oreach/.github/workflows/engine-control2.yml`
- `control2/reports/12-implementation.md`（本报告）

除上述文件和会话scratch内静态校验依赖/脚本外，未修改其他owner文件。原有.gitkeep保留。
