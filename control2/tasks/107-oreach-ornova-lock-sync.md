# 任务 107：Oreach Ornova revision 与锁文件 hosted 同步

## 目标
接手任务99发现的阻塞：Oreach `engine/Cargo.toml` 当前指向 Ornova `959f725ab9547e41a704ad4ebacf94ab6ae60847`，`engine/Cargo.lock` 仍锁在 `acd6a0291b26f33d301587065ccc170a17cc8417`。仓库已有 hosted `lock-refresh-control2.yml` 会 `cargo update --workspace` 并产出审阅 artifact。审计并补强静态锁检查，让 Ornova 的 manifest revision 与锁文件唯一 Git source revision 必须相同；确保 refresh workflow 生成的 artifact 可用于审核/回填，正式 `--locked` CI 在同步后继续工作。

## 工作区和先读材料
根目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，目标 `Chenova-Oreach`，只在 `dev2`。先读 `control2/reports/99-quic-transport-cloud-repair.md`、任务99、`engine/ci/check_transport_lock.py`、`engine/Cargo.toml`、`engine/Cargo.lock`、`.github/workflows/lock-refresh-control2.yml` 和 `engine-control2.yml`。当前工作树内 manifest revision 与 lock revision 不一致是已知状态，不能误报成已修复。

## 独占写入范围
只允许修改：
- `Chenova-Oreach/engine/ci/check_transport_lock.py`
- 该目录下仅与上述校验直接相关的 Python 单元/夹具（若有）
- 本任务文件和 `control2/reports/107-oreach-ornova-lock-sync.md`

不得修改 `Cargo.toml`、`Cargo.lock`、workflow、media-transport、tests/media/transport、平台、UI 或其他代理范围。不要联系或派生其他代理，不提交 Git。

## 验收要求
检查必须同时读取 manifest 和 lock，而不是再硬编码某个 Ornova SHA；拒绝缺失、多项或不匹配的 Ornova Git source revision，并验证已知 Quinn/rustls/PMTU 固定版本不回退。若当前 manifest/lock 不匹配，明确让 hosted normal CI 失败、lock-refresh artifact 提供候选锁供主集成审核；不要伪造通过或把旧 lock 当成新 pin。提供临时 Python 静态夹具验证相同 revision 成功、错 revision/重复 package/missing source 失败；本机不运行 Cargo、Rust build、项目测试、应用、媒体，只运行纯 Python 静态脚本和格式检查。报告中给出提交 manifest 后运行 `gh workflow run lock-refresh-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2`、下载 artifact、核验 lock SHA 和重跑 Engine/transport hosted 的具体步骤。
