# 任务170：共源原型与用户界面需求最终接手核对

接续153/164，只读快速核对当前45文件共源合同、Web/Wasm原型双视口和实际app共享UI是否具备用户要求。读reports119/120/123/127/143/147/153/164，design-preview README/contract/qa及Oreach commonMain screen/account/route相关真实源码。

独占写本任务、report170和新建 .local/control2-ci/preview170。不得改preview、app、workflow，不构建或浏览运行本地应用。可运行preflight/verify_contract/test_verify_qa纯Python静态fixture。逐项定位默认深色miuix、卡片/渐变/磨砂、UU式设备/协助/服务器/我的导航、官方/自建/TS线路选择与真实延迟状态、route_id传递、默认未登录、官方>自建>TS身份优先级与自选置顶、密码隐藏/主动显示。确认官方线路正向双视口回归及58图/平台门禁、QA机密脱敏。发现缺口给具体路径/分支/复现，不将Demo线路当production实际网络。给最终hosted命令/预览资产入口。report `control2/reports/170-preview-ui-handoff-audit.md`。

## 共同约束与交接

工作根只允许 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，四仓当前 `dev2`；禁止另一组目录以及 main/dev/main2 的写入。不提交、推送、merge、发布、dispatch，不派生或联系其他代理。父代理负责 Git 与 CI 整合。先读 `PLAN.md`、`control2/CLOUD-ONLY.md`、`control2/STATE.md`、`control2/TODO.md` 及本任务指定报告。先写实施/审查方案，确认源码逻辑、当前 staged/unstaged diff 和目标行尾，再动授权范围。保留已有改动。所有 shell 通过 fastctx run；实际 tool command 须以 on hei1491 开始，可把 exec 输出注释放入 heredoc。本机仅静态解析、纯 Python 文件/归档/hash fixture、GitHub只读编排；禁止 Cargo/Gradle/Node应用构建、程序/驱动/ADB/AVD/Sunshine/Moonlight 的运行与安装。禁止 rm -rf，不读输出签名私钥或账号秘密。

只报现实中可复现且影响这次需求的问题，编写临时 Python 验证脚本复现真实逻辑；Kotlin/Rust/系统行为必须区分静态与 hosted 待验。不要反复做没有新增信息的审查。完成时写指定 report，列准确路径、复现/回归结果、云端证据 SHA/run/attempt、明确剩余阻断。只修改独占授权文件；如需越界，写报告由父代理接续。

## 执行状态（2026-11-30）

只读核对完成。45/45 commonMain 合同与聚合 SHA 一致；preflight、verify_contract、test_verify_qa 通过，strict clean-source 因根仓 gitlink 与 Oreach HEAD 不一致而停止。官方线路正向双视口用例与 QA 脱敏门禁在当前工作树静态成立，演示数据与 production 网络边界已分开核实。最新 hosted run 尚未包含该未提交用例，且双视口 Playwright 步骤失败；详细路径、run/attempt、静态复现和待办条件见 `control2/reports/170-preview-ui-handoff-audit.md`。
