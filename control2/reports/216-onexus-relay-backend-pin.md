# 任务216：Onexus relay backend revision 修复报告

日期：2026-11-30（Asia/Shanghai）

仓库：`chenming0v0/Chenova-Oreach`，分支 `dev2`。Oreach HEAD 保持在 `1cbb1e1acf917f9a0896277d843d7349915b8313`，本任务修改尚未提交或推送。

固定后端：`chenming0v0/Chenova-Onexus`，`dev2` HEAD 为 `b0b229f64d360caca8b4d9ba2a233d327985440a`。GitHub API 核验 Actions runs `46409486478`、`46409494908` 均以该完整 SHA 运行并成功；它们提供 Onexus 后端构建和自身测试证据，不代替本报告变更在 Oreach 新 SHA 上的 hosted 验收。

## 结论

task213 指出的 P2 静态兼容问题已修复。Oreach workflow、relay harness 与合同 fixture 现在统一固定 Onexus `b0b229f64d360caca8b4d9ba2a233d327985440a`。本机纯 Python、YAML、Bash 语法和差异检查通过；由于本任务不提交、不推送、不 dispatch，**Oreach hosted relay 三场景仍未运行，不能标记为云端通过**。

## 修复内容

- `.github/workflows/engine-control2.yml` 的 Onexus checkout、relay harness 与 HTTPS E2E 参数统一使用同一个完整40位 SHA；后端构建前先执行合同 fixture。
- `run_cloud.py` 不再以 `--no-relay` 初始化后再手写 `relay` JSON。它传入 `--relay-ip 11.87.0.1`，让固定版本的 `init` 经 `RelayConfig::new` 生成默认配置；实际字段由 Onexus 源码校验。
- 未指定 TLS 证书参数，继续使用 Onexus 按 HTTPS 主机自动生成的自签名证书。health 请求和三个 Rust 用例均按证书材料核验 TLS；测试继续传递证书 DER SHA-256 pin。
- health 返回 `status=ok` 后，harness 直接访问真实服务 `/v0/capabilities`。只有响应 `features.relay` 是 JSON 布尔 `true` 才会启动 HTTPS 故障代理和 relay 测试；false、缺失或错误结构立即失败。
- 三个既有 `#[test]` 场景名、串行 `--exact` 执行、期限/撤销断言及服务/测试日志证据均保留。
- 新增 `test_run_cloud.py`，以纯 Python 标准库核验 checkout 和 SHA 参数一致性、Onexus CLI 选项、严格 relay schema 与默认值、自签名 TLS 行为、capabilities 映射、能力正反路径及三个真实用例仍为普通测试。该 fixture 同时在 hosted workflow 中读取刚 checkout 的 Onexus 源码。

## 真实源码合同

检查的是与已验收 SHA 相同、且干净的 Onexus `dev2` 工作树：

- `server/src/cli.rs` 支持 `--relay-ip`，且没有 `--no-relay` 时调用 `RelayConfig::new(ip)`；TLS 证书与私钥参数可省略。
- `server/src/relay/config.rs` 的 `RelayConfig` 使用 `deny_unknown_fields`，仅含七个字段：`enabled`、`bind`、`public_ip`、`min_port`、`max_port`、`bytes_per_second`、`packets_per_second`。构造默认值包含 TURN UDP 3478、分配端口 49152–49279、4,000,000 bytes/s 和 8,000 packets/s。
- `server/src/config.rs` 对顶层 `Config` 同样拒绝未知字段，且已定义可选 `relay` 配置；初始化生成该对象无需 harness 直接修改 JSON。
- `server/src/tls.rs` 在无证书导入参数时根据 URL 主机生成自签证书。
- `server/src/api/meta.rs` 的 `/v0/capabilities` 将 `features.relay` 映射到已加载配置的 `relay.enabled`。

## 验证

- `test_run_cloud.py`：5/5 通过；包含 `relay=true` 成功路径及 `false`、字段缺失、响应缺失/非对象的失败路径。
- `run_cloud.py` 与 fixture：Python AST 解析通过。
- `engine-control2.yml`：YAML 解析成功，4个 job；27个 workflow `run` 命令块均通过直接 `bash -n`。
- 五个 task216 文件为 LF，CRLF 为0，无尾随空格且都有结尾换行；Oreach 目标 diff 的 `git diff --check` 通过。根仓新建 task/report 通过相同的 Python 空白检查。
- 未运行 Cargo、服务或产品测试；未提交、推送或 dispatch；未修改 Onexus 仓库及授权范围外文件。

## 后续验收

待这些 Oreach 改动进入新 SHA 并由 GitHub-hosted workflow 运行后，检查 `Verify pinned relay backend contract`、`Real HTTPS and UDP relay lifecycle`、`Real HTTPS registration and approved peer connection` 及最终 Linux/Windows/Android jobs。relay harness 必须留下三个各自成功的真实 Onexus HTTPS/UDP 场景、TLS pin、租约/撤销断言与证据文件。Onexus runs `46409486478` 和 `46409494908` 仅验收后端 revision 本身；在上述 Oreach 新 SHA 结果通过前，task216 hosted 验收状态保持待完成。
