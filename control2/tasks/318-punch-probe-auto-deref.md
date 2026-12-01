# 318：修复真实云端Clippy解引用诊断

主代理执行。Engine run46718540661/16424e0已通过静态格式、真实relay与Rust测试，在Clippy失败：candidates.rs:147 SigningKey::from_bytes(&*seed)触发explicit_auto_deref。seed为Zeroizing<[u8;32]>，按Clippy建议使用&seed由Deref coercion借用同一零化buffer；不复制seed、不更改签名或随机生成逻辑、不增加allow。写集只有此行。修改前检查LF/diff，修改后静态检查与精确diff；不为单行等价变更写镜像测试，不本机Rust工具。限定提交后与当前批次统一推云端验证。
