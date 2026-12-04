# 任务174：独立审查 Android hosted 临时 Onexus 服务

## 被审实现

task162已完成，在 Oreach `dev2` 工作树改接 `media-control2.yml` 的 `android-host-pair` job：固定 checkout Onexus SHA `97058ed969eab0efbcc10774d03eb8497d57fac6`、runner临时build真实server、HTTPS TLS双IP SAN及Android pin、真实health/register、run内临时账号、mask/GITHUB_ENV、cleanup与artifact审计。七个Android真实系统场景和最终gate继续保留。读task162及report162完整内容、task154/report149/report112/report114，审查以下仅限只读路径：Oreach `.github/workflows/media-control2.yml` Android相关差异、`tests/media/app/android/cloud_pair.py`、新增`onexus_ephemeral.py`、`onexus_artifact_audit.py`、pin lock及README；固定Onexus SHA的API源码只读。不要触碰worktree。

复核真实 TLS和name验证未被关闭，pin算法/证书SAN与 `ControlPlaneClient` Android路径一致；确认真实API与包revision锁定；账号/证书/数据库仅runner-temp，日志/evidence tar/artifact递归脱敏审计及总是执行的清理顺序有效；检查checkout/build失败时cleanup/失败证据门禁。使用仓库已有纯Python fixture/临时纯文件恶意负例独立回放，不跑服务/ADB/AVD/Cargo。发现P2/P1交具体task，不擅自改代码。报告 `control2/reports/174-review-android-ephemeral-backend.md`。

## 共同约束

工作根仅 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，只dev2；禁止另一组和main/dev/main2写入。读PLAN、CLOUD-ONLY、STATE/TODO、本task及实现报告。先核对HEAD、已有差异和LF/CRLF。代理工作范围限定只读：只可新增本报告和本task指定的临时证据目录，严禁修改实现、workflow、测试源或git状态。不得commit/push/dispatch/联系/派生代理。所有shell通过fastctx run并以on hei1491开头。本机仅做Python/文本/归档/hash静态验证；禁止Cargo/Gradle/Kotlin/Wasm/应用/媒体/设备/驱动/Sunshine/Moonlight/ADB/AVD/runner。禁止rm -rf和输出secret。

要求给出具体文件、代码行、数据流或可复现输入作为证据，只报现实中会发生且影响验收的问题。临时Python回放不得包装成production测试。报告写准确SHA、静态/hosted证据区别、发现及对应修复建议；若没有现实问题明确说明。
