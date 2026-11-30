# 任务 121：Ornova hosted 标准 TURN workflow 接线

## 背景与目标

独立审查任务118发现，Ornova `protocol-control2.yml` 的 Linux/Windows `--all-targets` 会编译/运行 `relay_turn`，但当前 workflow 没有启动 coturn、没有提供 TURN 地址/凭据，109 的 `media_stream.rs` 编译修复进入新 SHA 后会在 relay 场景缺环境失败。接入任务102现有 `impl/tests/relay/run_cloud.py` 的真实 GitHub-hosted Linux 隔离网络流程，确保 compile gate、relay gate、证据 artifact 和最终 workflow gate 的依赖正确。

## 必读与工作根

`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓 `Chenova-Ornova`，只用 `dev2`。先读任务/报告87、89、102、109、118，当前 `.github/workflows/protocol-control2.yml`、`impl/tests/relay/run_cloud.py`、`impl/tests/relay/turn.rs`、`impl/Cargo.toml`、已有 coturn 安装脚本/来源锁与 `.local/control2-ci/review118/` 证据。先把本任务文件补一段实施方案，检查当前差异及 CRLF，再修改。

## 独占写入范围

只允许修改：

- `Chenova-Ornova/.github/workflows/protocol-control2.yml`
- 如确有必要，任务 102 已有的 relay runner 脚本中仅与 workflow 环境契约相关的行；不得改变测试语义
- 本任务文件和 `control2/reports/121-ornova-turn-hosted-workflow.md`

不得修改 `impl/src/**`、`impl/tests/relay/turn.rs` 的测试逻辑、Cargo manifest/lock、其他 workflow、Oreach/Onexus/root、其它代理文件；不要提交/推送、不要派生/联系代理。

## 实施方案（写入源码前）

1. 在 Linux 与 Windows 通用 `cargo test --workspace --all-targets` 后逐个精确 `--skip` 当前 runner 中需要 coturn 的真实 relay 场景；保留其余 workspace 测试与 `direct_media_regression_still_uses_native_udp`，Clippy/build 门禁不变。
2. 新建 Linux hosted relay job，显式依赖 branch-policy、lock、source、linux 与平台 build；读取 `upstream-sources.json` 的 coturn 4.6.3 pin，校验归档 SHA-256 后从固定源码构建。
3. 在 `sudo unshare --net` 隔离网络命名空间中启用 loopback，随后切回 GitHub runner 原用户并保留其 HOME/PATH/Cargo 缓存，再运行现有 `run_cloud.py`；runner 增加隔离环境合同检查，记录 run/attempt/SHA、relay 测试与 Cargo.lock 摘要，并在临时目录清理前保存每场 coturn 日志，不改变测试场景。
4. relay job 以 `if: always()` 上传初始化失败证据、构建/runner 日志、配置脱敏摘要、结果 JSON 与可用的 coturn 日志；增加最终 gate，逐项要求既有门禁和 relay 成功，并复核 artifact 的运行身份、来源 pin、结果 SHA 与当前 runner 全部真实场景通过记录。
5. 只做 YAML 结构/依赖、Python AST、JSON、路径/摘要合同和目标文件行尾/差异静态检查。保持其他现存工作树差异。

**修改前核对：**当前 Ornova 分支为 `dev2`；workflow 无既有差异，runner 有任务102的未提交改动并需原样保留。workflow、runner 和任务文件均为 UTF-8/LF、没有 CRLF 或裸 CR。

## 实施要求

1. 按审查报告把专用真实 relay 测试接入 GitHub-hosted Linux job，固定 coturn 版本/来源与校验；只在 `GITHUB_ACTIONS=true`、`RUNNER_ENVIRONMENT=github-hosted` 且隔离网络条件满足时执行。不能用 mock、loopback 假成功或把静态 fixture 当网络通过。
2. workflow 必须先完成 Rust fmt/compile/test 的正常门禁，再按正确顺序准备 coturn 和运行 `run_cloud.py`；配置凭据/端口、allocation/permission/ChannelBind/refresh 和结果 JSON；不要让基础 `cargo test --all-targets` 在没有 TURN 环境时误触发同一测试导致整 job重复失败，必要时用显式测试过滤或现有 runner 的 build-only 参数，但不可删除原有一般测试门禁。
3. relay job 的结果必须绑定当前 `github.sha`、run ID、run attempt、目标三方工具链/来源和结果文件 SHA；失败时 `if: always()` 上传日志、配置摘要（禁止秘密）、coturn 日志、`results.json`/失败证据。最终 gate 必须 `needs` relay job 并严格检查 success，artifact 缺失或结果失败必须阻断。
4. 如 workflow 现有矩阵有 Windows/Android，保持其已有 build/Clippy/asset job，不在本机执行；只接 Linux hosted relay acceptance。所有 job 必须经过 branch-policy（若 workflow已有该 job）。
5. 只做 YAML/Python/JSON/文本静态检查，不执行 Cargo、Rustfmt、coturn、relay、应用、媒体、驱动、Sunshine/Moonlight 或本机网络服务。报告列旧 hosted 失败 run、新 job 的精确 `needs`/命令/证据及新 SHA 后的 dispatch 命令。

## 务实原则

修复真实 CI 会失败的环境接缝；不增加与当前实现无关的重试/防御，不通过跳过 relay 测试或伪造结果来绿灯。

## 当前状态

workflow 接线、runner 环境与证据合同已实现；静态检查通过。普通测试只跳过需要 coturn 的 CASE，真实直连回归仍执行。按本任务要求未提交/推送、未运行 hosted workflow；新 SHA 的云端结果待变更进入 `dev2` 后 dispatch。详细实施和验收合同见 `control2/reports/121-ornova-turn-hosted-workflow.md`。
