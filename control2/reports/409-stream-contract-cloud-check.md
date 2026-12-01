# 409：独立公共媒体合同真实云端成功

## 编辑前方案与实现

同名任务先行，父集成直接实施。基线Oreach b498fa0dd6d8299c7a13aee2285abfac80648ec2；只新增独立stream-contract-control2.yml与cloud_contract_evidence.py，不改完整Engine或媒体门槛。复用固定Rust1.100.1、jsonschema4.26.0和已提交Cargo.lock；真实hosted执行原v1及新v2合同，逐项名称和汇总计数均必须一致，零失败/忽略。成功失败均封存source/run/attempt、完整测试日志、退出码和源码摘要。

入口提交1ffcbb9e67273f024d52705a741d2e99d91e7818；后续09c4ea73cc7c7b92481d992887d3e75135aa7272显式固定bash，使所有普通run步骤启用-e/pipefail，不让tee覆盖格式/Schema失败。Rust测试步骤记录真实PIPESTATUS并保留非零退出。两个提交均已推dev。

本机仅Python AST/YAML/LF、1个纯文本成功模型与6个失败模型（缺项、重复、ignored、FAILED、错误汇总、panic）通过；未执行Rust或编译器。

## 同SHA真实云端与精确产物

- 来源：09c4ea73cc7c7b92481d992887d3e75135aa7272。
- run：46761200839，attempt1，Stream contract control2，completed/success。
- artifact：15547797118，stream-contract-46761200839-1，5033 bytes。
- ZIP SHA256：2653888a7cf61ff32df148ed6c5a364d5d00d3b8f3b0a1b6151a033c3dd849c8。
- 主代理已核API大小/digest、ZIP CRC、完整manifest文件集/长度/hash、source=checkout SHA、run/attempt、全部source_sha256与该Git提交blob一致。原始Rust日志重新由精确check_log解析，11项均passed，0failed/ignored，退出码0。

实际云端编译oreach-media-api成功。原v1 contract.rs四项和stream_v2.rs七项全部执行：版本/必填nullable/未知字段、旧租约撤销、输入/端口边界、真实观察缺项拒绝成功、同帧/高位身份、有理数FPS、旧revision、选项冻结及绑定Arc的route回收证明。新旧两版模型/ABI/Schema与格式检查均成功；v2六份例子、130拒绝例通过。

此成功固定Rust C0类型合同；默认Legacy、适配器为空，流内切换的manager/route/host/client尚需实现和实际媒体验收。Kotlin C0由406继续交付，组合CONTRACT_SHA待父集成固定。

## 可复核文件

主scratch为C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch：409-contract-15547797118.zip（原产物）、409-contract-verified.json（逐项结果）。上一轮精确58104cb格式审阅run46760320219/artifact15546364532的ZIP SHA为f074f83ec11b0c5172f55e5b0da00c55113627e837f562f022b39e23d14365d4；只回填四份Rust格式，Cargo.lock字节相同，记录见403-format-info.json及403-rustfmt.diff。该格式修复已提交b498fa0，独立入口使用的生成器仍完全只操作文件。
