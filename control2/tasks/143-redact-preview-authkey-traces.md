# 任务143：预览Auth Key失败trace脱敏或禁用

## 背景

review139对预览QA门禁做临时fixture，发现纯文本Playwright trace可包含普通字段 `input.value` 中的合成Auth Key，而 `verify_qa.py` 只递归检查部分JSON/text、归档成员，不解析Playwright trace ZIP内部JSON；现有Auth Key场景使用默认失败trace开关。没有真实凭据泄漏证据，当前数据为无效域demo mock，但失败artifact中的测试输入可被下载复现，门禁有真实敏感测试值遗漏风险。

## 必读与独占范围

根仓 `dev2`，读task/report105/120/127、review139报告/fixtures、`design-preview/qa/evidence.mjs`、`qa/tailscale.spec.mjs`、`scripts/verify_qa.py`、`package_preview.py`、`prototype-control2.yml`失败上传步骤。先检查当前实际trace配置/CRLF并写方案。

只改根 `design-preview/**`、task/report143，不改Oreach或其它子仓/workflow外文件、不提交推送、不联系/派生代理。

## 实施前核对与方案

任务开始核对时：Playwright 全局默认 `trace: 'retain-on-failure'`、`screenshot: 'only-on-failure'`，video 未显式声明（Playwright 默认关闭）。`tailscale.spec.mjs` 与 `tailnet-media.spec.mjs` 的每个测试都会调用含合成 Auth Key 的登录 helper；账号口令测试的定义级敏感录制设置不完整。失败 workflow 会直接上传 `qa/test-results/` 与 `qa/playwright-report/`，验收失败时不会运行 `package_preview.py finish`。

任务开始核对时的证据边界：`evidence.mjs` 输入旁听只记录长度和事件类型；`interactions.jsonl` 不保存键入值，`demo-dto.json` 的 auth_key 会脱敏。截图 helper 只检查账号合成密码，没有检查 Auth Key；普通失败断言可能把敏感值写进测试报告，`verify_qa.py` 原始内容扫描也未覆盖合成 Auth Key。

实施方案：

1. 在所有包含 Auth Key、服务器密码或密码显隐的 Playwright 测试定义层显式设定 `trace: 'off'`、`video: 'off'`、`screenshot: 'off'`；手动 QA 截图继续保留，并在截图前检查合成 Auth Key 与口令都不可见。
2. 避免输入等待断言在失败报告中序列化原始敏感值；Auth Key 仅在运行时由片段组合，不把完整合成值复制进新增源码。
3. 扩展 `verify_qa.py` 对合成 Auth Key 的递归原始字节扫描，覆盖失败 artifact 与嵌套 trace ZIP；新增标准库测试，验证嵌套 trace、明文 interaction 被拒，且无 trace 的脱敏失败截图/日志通过。复用现有最终 ZIP 递归校验，不改 workflow 或打包策略。
4. 静态检查测试组及截图基线仍为 41/40/8/57；只运行 Python 回归、Python AST、JSON、静态文本与行尾检查，不运行 Node、浏览器或应用构建。

编码前行尾核验：本任务目标的 QA 配置/用例、脱敏器、打包器及任务文件均为 UTF-8、无 BOM、LF、无 CR，且末尾有换行。`package_preview.py` 的 `finish` 阶段会检查 Playwright 结果、HTML 报告、BUILD-INFO 和最终 ZIP；失败上传分支则直接上传测试结果与报告，因此本任务同时在测试定义层关闭自动 trace/video/失败截图、在本地生成 DTO/ARIA 失败附件前替换合成测试值，并扩展递归扫描和负例回归。


## 要求

- 最小安全实现：所有会输入Auth Key/服务器密码/显示账号密码的Playwright测试在测试定义层禁用trace、video和失败截图，同时保留脱敏后的普通QA断言及web截图（only隐藏密码状态）。确认失败时的Playwright report、trace attachment路径不会默认携带输入原文。
- 若需要保留trace，则必须使用固定Playwright版本真实trace zip格式提取所有JSON/源截图并扫描合成secret；fixture须证明 `input.value` 嵌套可识别，同时正文压缩二进制无假阳性。优先避免保存test secret trace，报告解释保留多少安全诊断。
- 扩展 `verify_qa.py` 负例：模拟失败证据附带Auth Key trace或interaction显示明文必须拒绝；无trace但有一般脱敏错误截图/日志的fixture按当前门禁通过。预览打包最终ZIP递归门禁继续保留。
- 保持41交互/40 Canvas/8几何/每平台57图基线，不能删QA。只运行Python/JSON/AST/静态文本检查，不运行Node/Playwright/browser/Wasm/Gradle/app/media/Sunshine/Moonlight/模拟器/驱动。
- 报告说明真实口令仍未设置，所有测试值均为合成；本任务解决artifact test-input残留面，hosted预览待新SHA。

## 执行状态

本地实现与静态回归完成。敏感测试定义关闭自动 trace/video/失败截图；手动截图仍经过明文凭据检查；失败上传用到的 DTO 与 ARIA 附件在写盘前替换合成 Auth Key 和账号口令。敏感输入断言仅返回布尔结果，Auth Key 由源码片段在运行时组合。验证器递归扫描 Auth Key 与口令字节，`package_preview.py finish` 会先运行 Python 负例回归。6项静态回归通过，41/40/8/57门禁保持。真实预览、Playwright 和 hosted CI 尚未针对新 SHA 运行；没有提交或推送。
