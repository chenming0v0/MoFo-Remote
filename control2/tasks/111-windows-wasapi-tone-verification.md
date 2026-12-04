# 任务 111：Windows WASAPI 回录必须验证目标音调

## 目标
接手独立审查110发现的实际误通过路径：任务103在 GitHub-hosted Windows 中异步播放固定 440Hz WAV，但仅检查 loopback buffer 有非零字节；任何无关系统声音都可能使测试通过。加强真实 WASAPI 回录断言，证明采样数据确实包含已知目标 tone（至少左右声道有效，频率容差明确），并记录频谱/幅度/样本摘要。不得把非零系统噪声计作已录到测试音。

## 必读
根目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，Oreach `dev2`。读取 `control2/reports/103-windows-media-cloud-repair.md`、`control2/reports/110-review-wave-99-106.md`（若已写好）、`Chenova-Oreach/engine/host/windows/src/audio.rs` 完整新增测试、WASAPI format 定义及 Windows workflow 上下文。

## 独占写入范围
只允许修改 `Chenova-Oreach/engine/host/windows/src/audio.rs`，必要时同步 `Chenova-Oreach/tests/media/windows/README.md`，并写 `control2/reports/111-windows-wasapi-tone-verification.md` 与任务本身状态。不得改 Windows 产品 sink、其他 crate、workflow、来源、锁或代理范围；不提交 Git、不联系/派生代理。

## 验收要求
实现正确解码 hosted WASAPI 实际 mix format 的常见 float/PCM 样本，或使用同等可靠方法验证 440Hz 目标音频；只接受播放刺激确实出现在 capture buffer 中，并给出每声道频率、幅度/信噪门槛和静音/无关音反例。不要仅用“存在频率能量”接受窄带外声响；由 WAV 的精确 440Hz 序列做相关或 Goertzel 匹配更合适。保持 hosted 身份、双声道、时长、真实 loopback、权限失败与 muted fallback，不要把测试音混入生产应用启动。补纯数据单元/临时验证，证明目标音通过、静音/异频/单声道拒绝。禁止本机 WASAPI、音频播放/录音、Rust/Cargo/应用/驱动运行；只做静态 Rust 格式/解析和 Python 文件检查。写明 hosted 重跑入口和当前仍无新 SHA 运行结果。


## 实施状态
已完成 WASAPI mix-format 解码、带编码包络的 440Hz 双声道目标音匹配、逐声道频率/幅度/相关/SNR 门槛、纯数据正反例测试源码及绑定 run/SHA 的 README 云端重验入口。静态检查和 Python 临时信号仿真结果见 `control2/reports/111-windows-wasapi-tone-verification.md`。110 独立审查报告在检查时尚未生成；真实回录与 Rust 测试仍待包含本次差异的同 SHA GitHub-hosted Windows runner 执行。
