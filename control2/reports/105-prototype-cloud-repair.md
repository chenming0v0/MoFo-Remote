# 105：共源 UI 原型 hosted QA 修复报告

日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`，分支 `dev2`。

## 结果与边界

本任务修复了两个 hosted 交互失败的测试同步问题，并完成原型静态验收。修改仅在 `design-preview/qa/` 和本报告；未修改任务单、生产 UI、其他子仓、根 workflow 或 release/audio/transport 脚本。未提交 Git、未触发 workflow、未派生代理或联系他人。

根仓 HEAD 为 `533298ced50a94267721b7778c356dddde1c0189`。本地工作树还包含90、97及其他已授权并行工作留下的原型差异；本任务未覆盖或重做这些改动。当前本地 Oreach checkout 为 `7e098535ca24a7b35610494f42b936c0c611a193`，根仓 gitlink 与之不同且仍是未提交改动。

## Hosted 失败证据与基线差异

最新 hosted run 为 [46287043533](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46287043533)，PR #4 的合并提交为 `a1ca1db29fbb3539e11e610c0c8a0dc2424de132`，分支 HEAD 为 `533298ced50a94267721b7778c356dddde1c0189`。run artifact 中的 `failure.json` 与 GitHub job 记录相符。CI checkout 的 Oreach gitlink 是 `ac7ff0088572f54b6c7a04ffa74317a8f1e9a164`。

该 run 的几何检查 8/8 通过、Wasm 构建与源码门禁通过；Playwright 统计为 28 项通过、3 项失败、0 跳过、0 flaky。finish 打包和预览上传因 Playwright 失败而跳过。

run 虽然记录 8 项几何用例通过，但它使用的 `geometry.mjs` blob SHA-256 为 `01bd7bd84e10ad84a669b8266bf9f1f5cec3d9d02dd8da9f40433e3fdcab3261`，与当前工作树的 `afd48b8fce40bfba549d1a2dfe8d2c58eecfef427ecd2f5d673915e31d7a3b6f` 不同；该 run 的 `geometry.test.mjs` 也没有当前 97 号加入的窗口底边仅露12px断言。因此其 8/8 不验证当前几何修复。run 中执行的原型只有28项预期测试，也没有当前新增的 Tailnet 媒体10项交互。

三项 Playwright 失败为：

1. Windows「四导航、在线离线设备、分页与收藏」在露出窗口底部12px的离线设备卡上，把滚轮方向判为向上并连续未移动。当前工作树已有97号修复：按滚动区域上下边界推断方向，并在原有几何回归中保留该12px底边断言。本任务保留了这项修复，没有删除或放宽断言。
2. Android「双身份自动优先级、置顶与注销隔离」切换到家庭服务器后仍显示官方账号。失败快照同时显示账号状态“正在处理”，家庭服务器选择按钮受 `AccountScreen` 的 `!state.busy` 禁用；`AccountStore.act` 在 busy 时直接忽略新操作。原测试直接发出 Canvas 点击，没有等待按钮恢复可用，因而未确认本地服务器选择已生效。
3. Android「TS测量过期与不可达保留登录身份」点击 Auth Key 登录后仍为 `NeedsLogin`。失败 DTO 没有 `login_auth_key` 请求，说明点击没有进入登录操作；`TailscalePanel` 按钮受 `!state.busy` 控制，`TailscaleStore.act` 在 busy 时直接返回。原测试没有等待登录按钮启用便点击。

## 本任务修改

`design-preview/qa/interactions.mjs` 为 `clickSemantic` 和 `clickAction` 增加可选的 `waitEnabled` 参数。启用该选项时，QA 等待 Playwright 语义按钮报告 enabled，再重新读取控件几何并执行真实 Canvas 点击；默认值为 false，其他交互行为不变。

`design-preview/qa/accounts.spec.mjs` 在切换家庭服务器及切回官方服务器时启用该门禁；首次切换后还断言家庭服务器的已选标记出现，再确认账号身份文字，避免仅凭按钮点击假定选择已经生效。

`design-preview/qa/tailscale.spec.mjs` 在 Auth Key 登录动作前等待登录按钮启用；原有登录身份和脱敏 DTO 断言保持不变。

当前几何修复文件 SHA-256：

| 文件 | SHA-256 |
|---|---|
| `design-preview/qa/geometry.mjs` | `afd48b8fce40bfba549d1a2dfe8d2c58eecfef427ecd2f5d673915e31d7a3b6f` |
| `design-preview/qa/geometry.test.mjs` | `0a7ec5df5c0f50ff5aa3f70bf118ca04e67f7893d603aa78188fb0e92b2aad04` |

本任务新增的等待与断言 SHA-256：

| 文件 | SHA-256 |
|---|---|
| `design-preview/qa/interactions.mjs` | `ff58ee34e83cb1e83dcfb58905a88887ac250d1878884ea5e522faab05ac122a` |
| `design-preview/qa/accounts.spec.mjs` | `478a925310cfeedf538f7943778a8b1e982546baaf154c3692c0b97631bd4604` |
| `design-preview/qa/tailscale.spec.mjs` | `1b5ab6fdbd718a70d7a50ea84ef2eb78d29d320ba91fce5768e5d72722110ada` |

## 静态验收

`python -B design-preview/scripts/preflight.py` 通过：Gradle wrapper 固定值一致、43份 `commonMain` 源码合同及85号媒体接口合同一致；共享 Kotlin 源摘要为 `7e8bca7becfd0d27c86ec0c4b001ae69b047def60a911a04e98632f8eb6d5540`。

使用独立 Tree-sitter 语法解析器检查了 design-preview 下12份 JavaScript 模块及18份预览 Kotlin 文件，并额外检查 Oreach `commonMain` 下43份 Kotlin 文件；均无语法错误。解析器只安装在会话 scratch 目录，没有使用 Node。静态门禁仍要求41组交互、40组应用 Canvas 交互、8项几何回归、Windows和Android各56张截图。媒体演示合同继续要求每条 DTO 带 `real_media_evidence=false`，媒体帧/音频帧为0且事件为空。

`git diff --check -- design-preview` 通过。21份当前修改或新增的预览文件均为 UTF-8/LF，无 BOM、CRLF、尾随空白或缺失末尾换行。未在本机运行 Node、浏览器、Wasm、Gradle、Playwright 或应用。

上述静态检查不等于 hosted QA 通过。由于本任务明确不提交，当前工作树改动尚未进入 GitHub runner；修复后的41组交互、8项当前几何回归和112张截图仍待云端运行。

## 后续 hosted 验收

改动合入 `dev2` 后，从 GitHub-hosted runner 执行：

```bash
gh workflow run prototype-control2.yml --repo chenming0v0/MoFo-Remote --ref dev2
gh run list --repo chenming0v0/MoFo-Remote --workflow prototype-control2.yml --branch dev2 --limit 5
gh run view <新run-id> --repo chenming0v0/MoFo-Remote --json headSha,status,conclusion,jobs,url
gh run view <新run-id> --repo chenming0v0/MoFo-Remote --log-failed
gh run download <新run-id> --repo chenming0v0/MoFo-Remote --name oreach-prototype-control2-<集成SHA> --dir artifacts/prototype-control2
```

通过条件：

- run 的 root SHA、Oreach gitlink 与集成后的当前源一致；8项几何回归全部通过，日志包含窗口底边12px用例。
- Wasm 和 clean-source preflight 成功；41/41 交互通过，`unexpected=0`、`skipped=0`、`flaky=0`，其中40组有真实 Canvas 交互证据。
- Windows 1440×900、Android 390×844 各有56张通过门禁的截图；黑暗主题、双列/四导航、线路选择与延迟、服务器登录/身份优先级及 Tailnet 媒体授权流程均保留。
- `package_preview.py finish` 成功，生成的预览 artifact 含构建信息、源码/QA摘要和 SHA256SUMS。所有媒体交互仍明确标记为演示，不能把它们记作真实媒体首帧或音频证据。
