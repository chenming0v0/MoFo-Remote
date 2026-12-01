# 345：回填本候选真实云端Rust格式

主代理执行。CLOUD-ONLY，禁止本机cargo/rustfmt。来源Oreach fdd9536b97dc97475e9ff99575ced00ec7916f7a的云端lock-refresh run46734162476/attempt1成功；artifact15533798038，160604bytes，SHA2569da3ced0b94ceeb2c59911ae24eefa9d2eb105aa336aee627b09e61f82d19239，ZIP/BUILD-INFO核验通过。Cargo.lock.diff为空，锁字节与当前相同。

真实rustfmt.diff仅3文件：engine/core/tests/ticketed_punch.rs、engine/host/windows/src/encoder.rs、engine/host/windows/src/observation.rs，共5处排版。先读完整diff，验证source HEAD匹配、仅换行、缩进和可选尾逗号变化且git apply --check通过，再应用精确云端补丁。diffcheck与原测试/encoder的Python合同在实际格式下仍通过，限定提交推dev，保留在跑的原CI；新版pending替换旧pending即可。

不能改Cargo.lock或运行本机格式程序；不能把下载格式产物当Rust类型检查成功。新SHA由原Engine/Media继续云端执行。
