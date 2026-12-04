# 任务218：Oreach relay backend revision 接线独立只读复审

## 目标与范围

独立复审 task216 对 task213 P2 的修复，核验 Oreach `dev2` 工作树固定的 Onexus revision `b0b229f64d360caca8b4d9ba2a233d327985440a`，以及 relay 初始化 CLI、严格配置 schema、TLS origin/pin、capabilities 门禁和三个真实 relay 生命周期测试的 hosted 接线。

复审对象：

- `Chenova-Oreach/.github/workflows/engine-control2.yml`
- `Chenova-Oreach/engine/core/tests/relay/run_cloud.py`
- `Chenova-Oreach/engine/core/tests/relay/test_run_cloud.py`

参照 Oreach relay 测试、`engine/core/tests/support/control_media.rs`、`engine/core/src/control_plane/relay/credentials.rs`、`engine/ci/control_plane_e2e.py`、`engine/core/Cargo.toml`，以及 Onexus 固定 commit 的 `server/src/cli.rs`、`config.rs`、`api/meta.rs`、`relay/config.rs`、`relay/policy.rs`、`relay/socket.rs`、`tls.rs`。Onexus hosted 成功运行：`46409486478`、`46409494908`。

仅新增 task218 任务记录和复审报告。不得修改 Oreach/Onexus 产品源码、workflow 或旧 task 文档；不提交、不推送、不触发 Actions、不调用其他代理；不运行本机 Cargo、Node、服务、模拟器或项目集成测试。可运行纯 Python 源码合同 fixture、静态 YAML/Bash 检查和只读 GitHub 查询。

## 复审范围

1. 核对 workflow checkout、harness 常量、真实 E2E 参数使用同一完整 Onexus SHA，并验证 checkout 后的源码合同。
2. 将固定 commit 的 GitHub raw 源码与本地 Onexus 工作副本逐字节对照，核验 CLI 参数、relay schema/默认值、TLS 证书生成和 capability 映射。
3. 检查 health 后严格要求 `features.relay == true`、证书信任与 DER SHA-256 pin、三个普通测试名称/精确执行、场景隔离、失败日志与结果证据。
4. 核对 Linux/Windows 其余 core test targets 覆盖、文件换行和 `git diff --check`。
5. 只记录现实可复现且影响 CI/功能/安全的 P1/P2，并明确区分静态复审与新 SHA hosted 验收。

## 状态

复审完成。固定 revision、CLI/config、TLS 和 capability 接线静态通过；发现一个 P2：测试服务宣告的 TURN 公网地址没有在 GitHub-hosted runner 上配置为本地可达地址，真实 UDP relay 场景无法可靠连接本次 Onexus 实例。task216 的新 Oreach SHA 尚未 hosted 验收。证据与最小修复方向见 `control2/reports/218-review-onexus-relay-backend-pin.md`。
