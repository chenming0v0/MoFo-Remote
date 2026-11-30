# 任务178：Onexus Ornova pin 与 hosted lock 刷新准备

日期：2026-11-30。仓库：`chenming0v0/Chenova-Onexus`，分支：`dev2`。

## Ornova hosted 前置证据

目标 Ornova SHA 为 `b48125bf327183d352675bf034823ddd6eb9312f`。`protocol-control2.yml` push run `46384486049` 与 PR run `46384477850` 的 attempt 1 均通过全部 required jobs：branch-policy、lock、source、Linux、Windows、Android、turn-relay（真实九场景）和最终 gate。此 SHA 满足本任务 pin 的 hosted 前置条件。

## Onexus manifest 静态核验

Onexus `dev2` 当前 HEAD 为 `ecbe5a26240983fc7b425fbb4b044c90539e81ff`。工作树中 [Cargo.toml](../../Chenova-Onexus/Cargo.toml:32) 相对 HEAD 仅有一处 revision 变更：

- 旧值：`acd6a0291b26f33d301587065ccc170a17cc8417`
- 新值：`b48125bf327183d352675bf034823ddd6eb9312f`
- Git URL：`https://github.com/chenming0v0/Chenova-Ornova`

Python 标准库 `tomllib` 静态解析成功，URL 与完整 40 位 SHA 合同通过。工作树文件为 UTF-8/LF；`git diff --check -- Cargo.toml` 通过，差异为 1 行删除、1 行新增。现有 Cargo.toml 其余内容保持原样。

## Cargo.lock 与后续云端验收

审查候选前，HEAD 中的 `Cargo.lock` 固定到旧 Ornova SHA `acd6a0291b26f33d301587065ccc170a17cc8417`。后续由 GitHub-hosted workflow 生成候选并核验后，已回填正式分支；当前 lock/manifest 精确一致。

manifest 提交 M 为 `b816fd362fdd55c6afc4548b352a1809501ae31e`。GitHub-hosted lock-refresh run `46401874413` attempt 1 成功，artifact `backend-lock-review-b816fd362fdd55c6afc4548b352a1809501ae31e-1` 的 BUILD-INFO 绑定 M/run/attempt；候选 `Cargo.lock` SHA-256=`9fae1db105991eb3797bc5d26f0c8a60ae478f2b5c87d74ce8204b97adacaaa2`。查询 `ornova` 包后，Git URL、`rev` query 与 `precise` 均精确等于 `b48125bf327183d352675bf034823ddd6eb9312f`；quinn 0.11.12、quinn-proto 0.11.19、quinn-udp 0.5.16、rustls 0.23.46、rustls-webpki 0.103.17、ring 0.17.14、serde 1.0.229、serde_json 1.0.154 全部匹配。

审核后的 Cargo.lock 已回填并提交为 Onexus SHA N=`2b8d611bac80c590c90d42daa99cae37128341c6`。N 上 Rust runs `46402457653`、`46402447344` 与 CF runs `46402457749`、`46402447311` 正在运行；M 上因锁与 manifest 尚未同步而失败的 Rust runs `46401881146`、`46401874360` 已确认只在 `cargo metadata --locked` 阶段退出，符合预期。当前尚不记录 N 的整仓 CI 完成。
