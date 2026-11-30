# 任务202：design-preview 云端验收修复报告

日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；分支 `dev2`。

## 结果

修正新增长的 Tailnet 媒体 QA 登录 helper：Auth Key 登录按钮在账号恢复仍处于 busy 时会被禁用；helper 现在等待按钮重新启用后才通过真实 Canvas 点击执行。根因与旧 run 中 Android TS 登录未发出 `login_auth_key` 请求的路径相同。新增 Python 纯文件回归，要求普通 Tailscale 与 Tailnet 媒体两条 Auth Key 登录入口都保留该等待，QA 静态 fixture 共 8/8 通过。

仅本任务增量修改：

- `design-preview/qa/tailnet-media.spec.mjs`：登录动作启用按钮状态等待。
- `design-preview/scripts/test_verify_qa.py`：增加两条登录 helper 的源码合同回归。
- `control2/tasks/202-prototype-cloud-repair.md`
- `control2/reports/202-prototype-cloud-repair.md`

这两份预览源码本任务修改后的 SHA-256：

| 文件 | SHA-256 |
|---|---|
| `design-preview/qa/tailnet-media.spec.mjs` | `32eabab51bcb4f880d920a17e0c8ec8e1a396a39212b6486013ef374f6683e19` |
| `design-preview/scripts/test_verify_qa.py` | `549c0b941556ec11fb54ba6464f1027ce9ff4fa7a3d395e8daf08a69caf89c8f` |

根仓预览目录有大量本轮接手前已存在的差异，本任务保留原样；scratch 基线比较确认本任务只改变上述两份 `design-preview` 文件。未修改根 workflow、根 `scripts/**`、其他仓库或子模块；未提交、推送、dispatch 或联系/派发代理。

## Hosted 失败证据

最新 `prototype-control2.yml` run 为 [46287043533](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46287043533)，PR 事件、attempt 1，根 SHA `533298ced50a94267721b7778c356dddde1c0189`，结论 failure。branch policy、Node/几何检查、严格预检、Wasm 构建、源码打包和 Playwright 安装均成功；失败步骤为 `Exercise both viewports and capture evidence`，28 passed、3 failed，之后 accepted preview 打包和上传跳过，只上传 failure diagnostics。

1. Windows `accounts.spec.mjs`：目标设备卡只露出窗口底部 12px，旧几何算法把滚动方向判为向上；真实 Canvas 轮点未推动滚动区域，重复三次后失败。当前 `geometry.mjs` 已按滚动区域可见上/下边界定向，`geometry.test.mjs` 保留 12px 底边回归。workflow 在 run 46287043533 执行的旧 SHA 几何代码与当前工作树不同，所以旧 run 的几何步骤通过不能验收现代码。
2. Android `accounts.spec.mjs`：切换家庭服务器时账号刷新仍在处理，按钮处于禁用态；旧测试未等待控件启用，家庭账号没有选中。当前用例已等待启用、重新读取几何并验证选中标记和账号状态。
3. Android `tailscale.spec.mjs`：Auth Key 点击发生于 TS 操作 busy 期间，失败 DTO 没有 `login_auth_key` 请求，登录身份因此未出现。该登录 helper 已等待按钮重新启用；本任务把相同修复覆盖到此前遗漏的 `tailnet-media.spec.mjs` 登录 helper。

run 的 SHA 不含当前工作树新增的官方线路正向双视口用例、密码显隐回归及 Tailnet 媒体交互；它们尚无 hosted 结果。当前 GitHub run 列表没有比 46287043533 更新且包含本地改动的预览验收 run。

## 静态验证

- `python -B design-preview/scripts/preflight.py`：通过；Gradle wrapper 固定校验通过，45 项 shared UI 合同一致，聚合 SHA-256 为 `1bf791b4de873a2ca276e765ce127888b0a026a18b3dfdbd1fefe26496fcf980`。
- `python -B design-preview/scripts/verify_contract.py`：通过。
- `python -B design-preview/scripts/test_verify_qa.py`：8/8 通过，包含新增 Auth Key 等待合同回归。
- design-preview 7 份 Python 文件 AST 检查、全部 JSON 解析、源码 UTF-8/LF、无 BOM/CR、无尾随空白、末尾换行检查通过。
- `package_preview.py` 必需截图清单共58个且名称唯一；双平台用例、官方 route_id 正向路径、凭据脱敏及真实媒体证据隔离合同保持现有门禁。
- `git diff --check -- design-preview`：通过。
- `python -B design-preview/scripts/preflight.py --require-clean-source`：在 gitlink 检查失败。根仓 HEAD `533298ced50a94267721b7778c356dddde1c0189` 固定的 Oreach gitlink 为 `ac7ff0088572f54b6c7a04ffa74317a8f1e9a164`；当前 Oreach HEAD 为 `58441e1939e7f8b60dda4ca2244ac47daeeecdef`，子仓仍有未提交改动。严格检查未放宽。

没有运行本机 Gradle、npm、Node、浏览器、Playwright、Wasm、应用或项目构建。Python AST、合同和纯文件 fixture 不启动这些工具。

## Hosted 阻断与接续

当前改动尚未进入任何 Git SHA，且用户限定本任务不得提交或推送，因此没有可由 GitHub-hosted runner 构建这次改动的 SHA。Oreach 子仓还需先完成其独立改动并产生干净提交，再由根集成提交更新 gitlink；否则 `preflight.py --require-clean-source` 会在 runner 执行应用构建前退出。该子仓和 workflow 均不在本任务修改范围内。

整合方完成 Oreach 提交与根仓 gitlink 更新、并将本任务改动纳入根仓 `dev2` 新 SHA 后，在 GitHub-hosted 执行：

```bash
gh workflow run prototype-control2.yml --repo chenming0v0/MoFo-Remote --ref dev2
gh run list --repo chenming0v0/MoFo-Remote --workflow prototype-control2.yml --branch dev2 --limit 5
gh run view <new-run-id> --repo chenming0v0/MoFo-Remote --json headSha,status,conclusion,attempt,jobs,url
gh run view <new-run-id> --repo chenming0v0/MoFo-Remote --log-failed
```

同一根 SHA 需要 strict preflight、8 项 geometry、Wasm 构建、43 组交互（至少41组通过、至少40组含 Canvas 交互）、零 unexpected/skipped/flaky、Windows 与 Android 各58张截图、finish 打包和递归凭据脱敏全部通过。成功产物为 `oreach-prototype-control2-<root-SHA>`，包含站点 ZIP、源码 ZIP、双视口 QA、构建信息和 SHA256SUMS。由于本任务不能推送或触发 workflow，hosted 构建及视觉交互验收明确待整合后的新 SHA。
