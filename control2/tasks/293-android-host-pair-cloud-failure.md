# 293：Android host-pair 同SHA九场景云端失败追因

## 目标与证据

辰林已明确要求继续推进解码和Android端工作。本任务独立追查 Oreach真实云端 run `46690853822` attempt1 / source SHA `d3fcf573ca8416e44eca09e63795bf5c091f6446` 的Android host-pair失败；不得把失败仅仅重述为历史状态。

- workflow job `142825435817` 中Onexus构建、双AVD启动、包与来源准备均成功；所有九个执行实例（包括30秒capture/input/restart两种audio及拒绝/撤销/旋转/正式PhoneApp场景）都返回1。
- failure-safe artifact：`media-android-host-pair-46690853822-1`，artifact ID `15517147195`，大小约56.8MB。必须先从GitHub核实其真实digest、run/attempt/head与来源记录，再下载此精确artifact；不得下载GB级Sunshine或其它artifact。
- 历史 task/report272 修复了旧SHA `71ee673` 的XML采样、按钮定位和诊断记录，但当前d3fcf57的新失败仍待解释。`control2/reports/283-moonlight-windows-current-audit.md` 也记录本job失败。

## worktree和文件边界

在 Oreach当前本地`dev`精确HEAD创建隔离worktree：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-293-android-host-pair`，分支`codex/oreach-android-host-pair-failure`。

可修改仅限：`androidApp/src/debug/**`、`androidApp/src/androidTest/**`、`tests/media/app/android/**` 中经证据确认必要的文件，以及父仓报告 `control2/reports/293-android-host-pair-cloud-failure.md`。不能改GitHub workflow、正式production platform/MainActivity/common/domain/engine/backend/ABI/依赖锁、测试场景列表或真实通过条件。若根因在禁止范围，完成取证并向主代理交精确路径及最小修复建议，不越界修改。

开始前读取本任务、CLOUD-ONLY、最新STATE、报告272/283、正式报告263与相关源测试；记录HEAD、路径owner、修改前diff与LF，然后写计划到报告。禁止本机gradle/java/adb/模拟器/应用/媒体；允许静态检查与临时Python/归档/内存夹具。不得清理/重置工作树，不推送/dispatch，不开嵌套代理、不联系其他运行代理。

## 审计步骤

1. 从job日志和精确artifact中按九个scenario整理最早失败阶段、`run-status.json`、exit code、测试XML、设备logcat和注册诊断。先判断是否九项共享一个环境/准备故障，避免逐场景无差异罗列。
2. 核对artifact SHA清单、APK SHA、runner设备API/ABI与同SHA构建来源；检查错误内容是否含账号/令牌并脱敏报告。
3. 把失败阶段精确对应到允许范围源文件，写临时静态/内存夹具复现触发条件。已有30秒注册、host accessibility、用户批准和七/八/九场景合同保持不变；不得通过加长超时、自动重复注册或放宽断言解决。
4. 若根因在debug/instrumentation/media harness则按最小范围修并增加对应定向测试；若在产品/基础设施或artifact runner则不越界，输出可验证的后续任务建议。
5. 检查限定路径、LF、git diff --check，精确路径commit --only，不推送。交付报告列明真实run/artifact/SHA、根因链、修改与静态证据、未完成云端验证和commit SHA/无提交结论。
