# 297：云端刷新 Ornova 锁并生成格式审阅补丁

主代理负责。285已把Ornova manifest固定到云端验证的1c2c613，旧Cargo.lock尚未同步。现有lock-refresh-control2只生成Cargo.lock/metadata，且仅dev/main可运行；本机禁止cargo/rustfmt。为实际推进，先给该既有workflow加rustfmt安装和仅供审阅的格式diff及元数据hash，然后推Oreach dev触发真正GitHub-hosted生成。正式Engine仍要求提交锁及fmt --check，不放宽发布门槛。

独占文件 .github/workflows/lock-refresh-control2.yml，以及新Rust单测candidates_tests.rs缺失的SPDX首行。先检查LF/diff。云端按精确Rust 1.100.1运行cargo fmt --all，收集engine/**/*.rs变动为rustfmt.diff并将SHA-256写入同run BUILD-INFO；正常编译仍在后续完整workflow检查。下载精确SHA/run/attempt的artifact，核对lock与format hash及diff路径只含此次新Rust文件；原版本基线无关改动拒绝纳入。Cargo.lock通过固定依赖检查后原字节复制回填，不能手工篡改。

本任务后续需推送完成的Oreach dev与锁修复，确认最新云端检查的真实结果。所有本机校验仅Python文本/归档/hash和Git，所有Rust/JVM/Android/媒体执行云端。
