# 任务143：预览Auth Key失败证据防残留

日期：2026-11-29。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；根仓分支 `dev2`。

## 结果

预览 QA 在测试定义层为所有输入合成 Auth Key、提交服务器口令或显示账号密码的测试关闭 Playwright 自动 trace、video 和失败截图。普通断言及原有手动网页截图保留；截图 helper 会拒绝应用可访问文本中出现明文合成凭据的画面。Auth Key 场景和新增回归脚本都通过源码片段运行时组装合成值，避免把完整测试值写入发布源码。

敏感输入的等待断言只返回布尔比较结果，避免 Playwright 失败报告把 `input.value` 原文写入断言差异。QA 脱敏器现会在结果文件与递归 ZIP 成员中扫描合成 Auth Key，并保留原有账号口令、DTO字段和trace敏感字段检查。新增的 Python 回归由现有 `package_preview.py finish` 在发布打包前运行，失败上传 workflow 不需改动。

QA 输入均为合成演示值；没有设置或使用真实 Tailscale Auth Key 或服务器口令。本任务处理失败 artifact 中测试输入残留面。

## 修改内容

- `design-preview/qa/tailscale.spec.mjs` 与 `tailnet-media.spec.mjs`：所有测试显式设置 `trace: 'off'`、`video: 'off'`、`screenshot: 'off'`；手动 QA 截图路径保留。
- `design-preview/qa/accounts.spec.mjs` 与 `preview.spec.mjs`：密码显隐、密码提交和账号失败组显式关闭三类自动录制。
- `design-preview/qa/interactions.mjs`：敏感输入及其遮蔽态使用不输出原文的布尔断言；截图前同时检查账号口令与 Auth Key 标记。
- `design-preview/qa/evidence.mjs`：生成 demo DTO 和失败 ARIA 附件前，替换 Auth Key 与合成账号口令；真实交互 journal 继续只记录类型、长度和几何信息，不记录输入值。
- `design-preview/scripts/verify_qa.py`：加入合成 Auth Key marker 扫描，递归检查 ZIP 内层文件继续覆盖 Playwright trace ZIP。
- `design-preview/scripts/test_verify_qa.py`：新增六项标准库回归；`package_preview.py finish` 在接受 QA 并打包前调用该测试。

`package_preview.py` 的现有递归最终 ZIP 检查、57张截图要求、41组交互、40组 Canvas 交互和8项几何回归均保留。未修改 GitHub workflow、Oreach 或其他子仓。

## 静态验证

在 `design-preview` 下运行 `python -B scripts/test_verify_qa.py`，**6/6通过**：

1. 压缩 trace ZIP 的内层 `input.value` 含 Auth Key 时拒绝；夹具确认 ZIP 原始压缩字节不含完整值，验证器必须解开成员才能识别。
2. interaction JSONL 出现明文 Auth Key 时拒绝。
3. 没有 trace、且失败 ARIA 摘要/截图/日志仅含遮蔽或通用错误时接受。
4. 失败 DTO 和 ARIA 附件的 Auth Key/口令脱敏契约由静态回归检查。
5. 敏感测试组持续显式关闭 trace、video 和自动失败截图；不回显敏感输入的布尔断言保持在源文件中，源码不含完整合成 Auth Key。
6. 41组交互、40组 Canvas交互、8项几何回归与每平台57张截图门禁保持。

Python AST 解析覆盖 `verify_qa.py`、`package_preview.py`、`test_verify_qa.py`；`design-preview` 下全部 JSON 均解析成功。限定路径 `git diff --check`、目标文件 UTF-8/LF、无 BOM/CR、无尾随空白和末尾换行检查通过。全文检索未发现完整合成 Auth Key 字面值。

本任务只执行 Python 标准库回归、Python AST、JSON 与静态文本/文件检查；没有运行 Node、Playwright、浏览器、Wasm、Gradle、应用、媒体、Sunshine、Moonlight、模拟器或驱动。

## Hosted 状态

没有提交、推送、触发 workflow 或联系代理。新的 hosted `prototype-control2.yml`、Wasm、Playwright 报告/截图与最终 ZIP 尚未在包含本次改动的新 SHA 上验证；本地静态通过不代表 hosted 预览已通过。集成后现有 hosted `finish` 会运行新增负例，并对输出报告、QA artifact 与最终 ZIP 执行原有递归脱敏检查。
