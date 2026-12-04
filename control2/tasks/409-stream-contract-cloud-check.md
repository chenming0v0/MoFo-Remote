# 409：独立公共媒体合同云端验证入口（主代理）

目的：403独立v2 Rust/Schema已合b498fa0，完整Engine和媒体在长队列，新增窄入口对同SHA实际编译media-api并运行原v1及新v2回归。现有v1/完整Engine门槛保持。先核现Rust工具链、锁及workflow规则，新入口只有dev指定路径push与手动，使用真正ubuntu-hosted；本机不执行Rust/format。

写集仅O/.github/workflows/stream-contract-control2.yml与专用纯Python文件归档/测试输出收集脚本engine/media-api/tools/cloud_contract_evidence.py。脚本不编译，只将实际源SHA/run/attempt、Rust测试日志与源码/锁hash封存；workflow显式跑cargo fmt -p oreach-media-api --check、两版生成/schema检查、cargo test --locked -p oreach-media-api --all-targets。命令pipefail避免日志覆盖失败，always保存失败证据；不得仅看摘要给成功。v2生成器本机纯文件/Schema130拒绝例已通过，C0真实Rust7项及v1原4项待此入口。

主代理先写本任务/方案，读取现有CI并核LF后编辑，使用精确路径commit --only推dev触发。原型375/scripts及其他子代理写集不动。临时文件放fastctx scratch；只Git/GitHub/Python静态/mock，不编译/应用/媒体/浏览器。四仓PR保持草稿。
