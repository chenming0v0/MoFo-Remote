# 任务221：在 GitHub-hosted runner 内隔离真实 TURN relay 测试

日期：2026-11-30。仅在 `C:/Users/HEI/Desktop/MoFo-Remote(2)` 的 `dev2` 工作区操作；禁止触碰主组目录、`main`、`dev`、`main2` 以及其他仓库分支。

## 背景与目标

Oreach 当前 `engine-control2.yml` 的真实 relay harness 使用 Onexus `b0b229f64d360caca8b4d9ba2a233d327985440a`，已在其 hosted workflow 通过并启用 TURN。但 `task218`、`task219` 复审指出 Oreach hosted job 没有在 runner 内为 `11.87.0.1/32` 建立可达回环地址和 network namespace；`ONEXUS_ISOLATED_NET=1` 只是环境标记，无法隔离或路由 UDP。三个 relay lifecycle 场景必须由 GitHub-hosted Ubuntu 上的真实 HTTPS/UDP 服务执行，且不得让测试 UDP 流量走 runner 默认公网路由。

## 独占写入范围

- `Chenova-Oreach/.github/workflows/engine-control2.yml`
- `Chenova-Oreach/engine/core/tests/relay/run_cloud.py`
- `Chenova-Oreach/engine/core/tests/relay/test_run_cloud.py`
- 本任务文件和 `control2/reports/221-relay-host-network-namespace.md`

不要改其他产品文件、其他 workflow、根仓 `TODO.md`/`STATE.md` 或任何其他代理拥有的文件。task222 已明确把以上 relay workflow/harness 文件留给本任务。

## 实施要求

1. 先阅读 task216、task218、task219 的计划与报告，以及现有 workflow、harness、Onexus 固定版本和配置 schema。确认实际 `features.relay=true`、TURN 地址和测试子进程边界。
2. 在 GitHub-hosted Linux job 中建立真正的 network namespace；在 namespace 内启用 `lo` 并配置 `11.87.0.1/32`。Onexus、TURN UDP、TLS/HTTPS 故障代理和 relay 测试进程都必须位于同一隔离网络边界，且测试阶段没有默认外网路由。
3. 依赖下载/准备应在 namespace 外完成；隔离阶段禁止依赖公网下载。以 runner 普通用户执行需要写工作区或 Cargo 缓存的程序，不要让测试产物归 root 所有。
4. 维持三项真实 Rust 测试为普通测试，不忽略、不跳过、不改协议断言。保留 Onexus 能力检查、TLS pin、测试租约/撤销断言和现有全部 core test target 覆盖。
5. 提供清楚的失败诊断和清理行为；任何 namespace 创建、路由配置或能力检查失败都要 fail closed，不得退回公网或 mock。
6. 编写/更新纯 Python 合同夹具，覆盖 namespace 调用、回环地址、runner 身份、离线测试阶段、失败门禁及服务/测试都在隔离边界。不得在本机运行 Cargo、Rust、Android、Sunshine/Moonlight、驱动或音频/显示测试。
7. 新建完整报告，列出精确修改、静态验证、尚需的 hosted SHA 验收命令及验收点。不得提交、推送、dispatch workflow 或改远端分支；由主代理整合后统一触发新 SHA CI。

## 检查原则

先确认源码真实调用与 YAML 步骤顺序，再检查 LF/CRLF、`git diff --check`、Python AST/合同 fixture。务实判断，只处理真实可复现的缺陷。不要调用其他代理，不要接触凭据或输出 secrets。
