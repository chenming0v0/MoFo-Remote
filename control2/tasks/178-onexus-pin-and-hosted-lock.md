# 任务178：在 Ornova 全门禁成功后同步 Onexus revision/lock

## 前置条件

只能在父代理确认某个完整 Ornova `dev2` SHA `O` 的最新 `protocol-control2.yml` run/attempt所有required jobs、TURN九场景和最终gate全成功后开始。读取父代理提供的完整40位 SHA 和成功run链接；如未提供/仍失败，保持等待或报告not-started，不自行选 `dev2`浮动ref/旧SHA。当前Onexus工作树已有 `Cargo.toml` pin 与 server三处rustfmt等task151改动，务必保留。

## 实施步骤

只在 `Chenova-Onexus` 当前dev2工作树改 `Cargo.toml:32` Ornova `rev` 精确为 `O`，随后执行静态 manifest pin/lock合同核对，不手改Cargo.lock。根仓 task167/reports167已记录lock refresh严格合同。由父代理提交manifest并在GitHub触发 `lock-refresh-control2.yml`，agent阶段不dispatch/commit/push。父代理提供候选artifact之后，可以读其提交源，但父代理负责artifact核验、回填锁和CI；本任务范围可在本地候选回填后核对 `Cargo.lock` 的query及precise均为O，确保两者相等。若本工具不能访问候选artifact，报告所需文件与checksum，不要fabricate lock。

## 当前进度
Onexus manifest 提交 M=`b816fd362fdd55c6afc4548b352a1809501ae31e`；task196 的提交 `ecbe5a26240983fc7b425fbb4b044c90539e81ff` 在 Cargo 变更之前，其 Rust/CF runs 已通过。Ornova SHA `b48125bf327183d352675bf034823ddd6eb9312f` 的 protocol runs `46384486049`、`46384477850` attempt1均全门禁通过。

GitHub-hosted lock-refresh run `46401874413` attempt1成功。候选 artifact `backend-lock-review-b816fd362fdd55c6afc4548b352a1809501ae31e-1` 的 Cargo.lock SHA-256=`9fae1db105991eb3797bc5d26f0c8a60ae478f2b5c87d74ce8204b97adacaaa2`；BUILD-INFO SHA/run/ref/attempt正确，Ornova Git query/precise及固定 Quinn/rustls/serde传输版本核验通过。锁已回填并提交为 SHA N=`2b8d611bac80c590c90d42daa99cae37128341c6`。

N 上 Rust runs `46402457653`/`46402447344` 与 CF runs `46402457749`/`46402447311` 正在执行，最终整仓CI结果待验。M 上Rust runs `46401881146`/`46401874360` 因旧Cargo.lock mismatch在 `cargo metadata --locked` 失败，符合预期，不作为N验收。

OpenAPI/Rust API不作重构。完成前对Cargo.toml与相关CI静态检查和diff-check，写report178：Ornova O/run/attempt、Onexus manifest旧/新值，manifest入库SHA M、lock-refresh run/attempt/artifact及SHA审计（由父代理提供后填），最终Onexus N lock query/precise。

## 共同执行边界

仅 `C:/Users/HEI/Desktop/MoFo-Remote(2)` 本组和dev2工作树；main/dev/main2不动，禁止另一组。先读PLAN、CLOUD-ONLY、STATE/TODO和本任务，再核对HEAD/差异/行尾并记录方案，保留其它代理未提交变化。只改task列明路径与report；不commit/push/merge/PR/Release、不改其它仓。所有应用/Rust/Gradle/CF构建与测试仅GitHub-hosted，禁止本机Cargo/Gradle/Node/应用/媒体/driver/ADB/AVD/Sunshine/Moonlight。不要读或输出secret，不rm -rf。验证现实问题和锁确切绑定；写明静态与hosted结果边界。
