# 任务202：design-preview 云端验收修复

日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；分支 `dev2`。

## 授权与范围

接手当前 design-preview 云端 QA；只修改 `design-preview/**`、本任务及 `control2/reports/202-prototype-cloud-repair.md`。保留当前未提交差异，不改根 workflow、根 scripts、其他仓库或子模块。不得提交、推送、dispatch、派发或联系代理。本机只做源码阅读、Python 静态检查、纯文件 fixture 与 GitHub 只读取证；Gradle/npm/Node/浏览器、应用构建和运行验收留给 GitHub-hosted。

## 方案

1. 读取 STATE、预览 README、prototype workflow 和最近 preview/QA 任务报告；核对 run `46287043533` 的 SHA、attempt、失败步骤和三项失败日志。
2. 保存根仓现有工作树文件摘要，在改代码前核对 preview 差异、UTF-8/LF、当前共享源码合同与 QA helper/fixture 接缝。
3. 对旧 run 已有修复逐项核实，不重复应用旧补丁；只修当前源码中可复现且实质影响构建或 QA 的问题，保留真实 Canvas/键盘、双视口、截图、凭据脱敏和演示媒体边界门禁。
4. 运行 preflight、verify_contract、QA 的纯 Python fixture；新增与实际修复对应的纯文件回归。严格 clean-source 若被未提交的集成状态阻断，记录准确 SHA/gitlink，不放宽门禁。
5. 复核本次增量、文件范围、行尾和静态结果，将 hosted 待验命令、条件及准确阻断写入报告。

## 初始证据

已读 task/report105、153、164、170，当前 prototype workflow，以及 `control2/CLOUD-ONLY.md`。旧 run `46287043533` 的 Wasm 构建成功，Playwright 28 通过、3 失败：Windows 底边设备卡滚动、Android 身份选择 busy 时被忽略、Android TS 登录 busy 时被忽略。当前工作树含 task97/105 对应修复以及后续官方线路、密码与 Tailnet 媒体 QA 增量；尚待本任务按当前源码核实。

初始 `git diff --check -- design-preview` 通过；preview 源文件检查未见 BOM/CRLF。初始文件摘要保存在本会话 scratch 的 `task202-baseline.json`，用于区分本次增量和既有改动。

## 状态

本地修复与静态验收完成；8/8 Python QA fixture 通过。旧 hosted run 的三项失败均已对应到当前实现/回归，其中新增 Tailnet 媒体 Auth Key helper 已补齐 busy 等待。没有新 SHA 的 hosted 验收结果；gitlink 不一致和本任务禁止提交/推送是准确的接续条件。详见 `control2/reports/202-prototype-cloud-repair.md`。
