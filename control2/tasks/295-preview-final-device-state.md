# 295：修复原型预览成功设备状态与未登录线路状态

用户已明确要求继续工作与并行代理，本任务是授权的实现任务；无需再次等待动手口令。先完整读此文件、CLOUD-ONLY、报告280/288/291及design-preview/README.md。291已检查正式生产projection，未证明生产缺陷：同组DTO含home/official各两台设备而旧截图为空，缺最终AccountState/UiSnapshot/页面数量证据。任务目标是查明并修复这一接缝，完成可验证的预览状态，再同SHA云端复拍，不能继续仅写另一次泛化审计。

独占父仓 C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/**、design-preview/qa/**、design-preview/scripts/**、design-preview/reference/adapter.js，以及 control2/reports/295-preview-final-device-state.md。原型 C:/Users/HEI/Desktop/MoFo-Remote(3)只读。Oreach当前本地dev源码只读。父仓主checkout的上述目录已由主代理明确交给你；共享index有其他任务暂存，必须commit --only精确自己的文件，不能全量add/commit。不改 shared-ui-contract.json、historical-shared-ui-contract.json、gitlink、workflow、STATE、既有报告或原型源码。先写方案及路径、HEAD、diff/LF到自己的报告，再改代码。

追踪 DemoEnginePort -> AccountStore.refreshServer -> sessions/identity/time filter -> UiRuntime.snapshot -> 正式PhoneApp/DesktopRoot；检查 Kotlin/Wasm可变状态、时间单位、异步刷新先后、JSON字段和设备身份解析，不能仅以Python复写投影认为没有问题。可在预览端增加限定字段最终状态观测（每profile设备数、身份有效期/当前时间、错误码、UI投影设备数和页面身份），不得记录token/密码，也不能强制注入设备到正式页面绕过store。QA成功场景须等待并断言最终设备数量/可见卡片；signed-out须无可拨线路。fixture与reference同一场景保持一致，不删除真实候选安全规则。

根据源码或云端错误证据修最小适配器/数据/等待点缺陷；如需云端观测才能定位，先交付诊断和严格断言，列明下一次run要查的字段。保留148交互、111业务图、64三联对照、必需类和资源hash/像素门槛，不能修改测试以适应错误空态或删除用例。必要Python静态/JSON/AST/内存夹具；本机禁止node/npm/Java/Gradle/Wasm/Playwright/浏览器/媒体。云端编译运行由主代理统一推送触发。

不派生代理，不联系运行中代理，不推送/dispatch，不改其他worktree。完成后限定路径提交根仓并写报告：根因证据、变更、精确SHA、静态结果和待云端最终快照/截图。务实只处理两项会实际影响100%原型对照的状态错误。
