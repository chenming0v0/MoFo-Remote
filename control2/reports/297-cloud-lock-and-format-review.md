# 297 云端锁及格式回填

Oreach `42b4de32129829f4bcfb4820fe9ba35ef4028044` 已推dev。GitHub-hosted lock刷新 run 46710436597 / attempt 1 成功；artifact 15522805902，ZIP SHA-256 `e89250b05dd0438caee0f219d2ea76e2e91830b51ae48e3cd0d72d02bec7cc05`。下载ZIP与解包逐字节一致、CRC及BUILD-INFO的源码/ref/run/attempt均通过。

Cargo.lock SHA-256 `14caf93efa31bd2446d6c1c13ea4f457975b00bf97626f7f7f22f1d670e6554e`；rustfmt.diff SHA-256 `35d76aa148865461e44d9928698b3b716c394ed67f0f0b495ad60be377b4fe4b`。解析比较所有lock package，唯一变化是Ornova来源从b48125b更新至1c2c613，其余包及依赖相同。格式补丁只含candidates.rs/candidates_tests.rs/transport.rs，经审阅回填。固定传输锁Python检查通过，git diff --check通过；本机没有运行Cargo或rustfmt。实际Engine编译/测试/Clippy与媒体运行由后续云端run继续验收。
