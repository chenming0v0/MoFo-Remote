# 对照组恢复状态（2026-11-29更新）

## 绝对边界
- 只工作于 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；不带(2)目录属于另一组，不读写其实现。
- 四仓独立Git，只dev2→main2；不动main/dev/默认分支。main2已保护、快照snapshot-control2-20261129已推。
- 用户禁止当前电脑安装、运行、调试Sunshine/Moonlight/应用和媒体，禁止本机runner。应用与Rust/Go/Kotlin/TS/C++编译运行全部GitHub云端；本机只编辑/静态解析/格式/hash/归档/GitHub编排。
- 不联系运行代理、不改其独占范围；完成报告读完后close再整合。不用rm -rf。不输出secret。

## 当前提交与已验证证据
- Ornova f1ba4df：三平台CI46244469348/46244474076成功，标准QUIC/TLS1.3，媒体grant、stream/datagram。
- Onexus 8629e79：媒体grant契约/双实现。CF46250422431/46250417769及Rust46250422448/46250417828全成功。69正在扩会话续期，尚未提交。
- Oreach 53ce0c2：51/54/55/60媒体源码7764c23，61共享UI+57/63完整传输3594987，workspace/Windows许可路径ae46986，云端267包Cargo.lock53ce0c2。
- 锁来源46252923603，SHA256 ea7a3087b7d5986ec9db378e3acf686c195111b9d76521e607b515c767e7e746。原262包registry版本/来源/checksum全部不变，只新增5本地成员。65/66 manifest完成后需再次云端更新。
- 真实双HTTPS后端、两Engine登记/审批/拒绝/mTLS诊断/撤销/隔离在46247520464成功；不能当成媒体画面成功。
- Windows46251475581详细日志已定位WiX LGHT0103：两份JVM许可路径超长。scripts/windows-audit.py短目录+完整映射/hash已推，待云端打包验证。
- Android46251475542 Kotlin编译失败已交67；API24既有smoke失败46249321877也交67。
- 原生媒体46251475621/46251475528 pacman-key验签失败交68，不能跳过验签。
- 原型46247583329 17项3过14败；64完成真实trace定位/滚动/点击同步修复。70负责适配61新UI，之后再跑。

## 代理状态与文件所有权
已完成并读报告close：51/54/55/56/57/58/59/60/61/63/64，以及早期轮次；代码完整性与云端结果分开记录。

|任务|ID|独占概述|
|---|---|---|
|71 共享媒体界面|01a226e8-a457-7d42-b31b-50e051ed1162|app/commonMain、commonTest|
|66 原生FFI和Win应用|01a226cb-a78c-7733-8f26-6acdf94c62ea|ffi/lib、assembly、platform、desktop源码/Gradle、tests/media/app/windows|
|67 Android正式装配|01a226d6-ef89-72d2-aef0-a1492852dc73|androidApp全部、host/client android Java、tests/media/app/android|
|68 云端原生构建|01a226d6-f1af-79d0-b23e-6df7fc407582|scripts/media、media/source workflows、锁/许可、Android host C++/CMake/patch/云端host测试|
|69 后端续租|01a226d6-f376-7c23-9e87-986f56c9474f|Onexus会话OpenAPI/CF/Rust/测试|
|70 原型新UI适配|01a226e3-7833-70d2-9edf-b92a646cf381|design-preview、prototype workflow|

任务书control2/tasks/63–70，最终报告control2/reports同编号。65报告可能已存在但未最终通知，不能提前整合。

## 主代理下一步
1. 70继续原型，主代理核对新云端失败（shared76测试、engine新成员/transport、Windows路径修复）。适度批量推送减少取消正在跑的构建。
2. 58 transport-integration.patch已在3594987应用并格式化；不用重应用。65负责core integration.patch，66负责FFI装配。
3. 65/66完成后读取、关闭、精确提交；根Cargo/lock由主代理统一。lock-refresh-control2云端生成待审核锁，正常流水线不放宽--locked。
4. 67/68完成后联合Android端到端，不能以host/client静态源码当真实帧。Windows完整云端交互资源仍待落实，绝不本机替代。
5. 后续缺口：长期会话消费69接口、TS媒体授权链、共享UI媒体统一入口、四方向30秒画面/音频/输入/恢复、虚拟副屏、自建中继/registry与真实部署；全部需按PLAN继续。
6. 最后独立审查代理+临时验证脚本、修复、四仓dev2→main2、main2全CI、三仓Release、四组下载、Python二次hash、交付表格。当前不能宣称完成。

## 发布
- v0.1.0-control2.1，prerelease且非latest。草稿PR root#4、Ornova#3、Oreach#3、Onexus#4。
- artifacts/Chenova-Oreach-app、Chenova-Oreach-exe、Chenova-Onexus、Chenova-Ornova，各自版本目录和杂项/构建记录/交付报告；artifacts忽略，不入Git。
- 固定发布门禁13工作流，18资产角色尚需加入媒体/原型/TS/驱动角色。外部冻结计划、reviewed main2 SHA、run_attempt、原始Actions ZIP、Release hash不可删。示例approved=false。
- Android固定签名secrets已配置；私钥.local/control2-signing禁止读出。公开证书SHA256 b899ca78accd28bbc7f6881a334fe13157819b472802266cf59f43ee342354bd。

## 10:50 UTC后增量
- 65最终报告已全文读完并close，core/manager源码在94520f7，ffi Cargo/trusted/tests仍待66一起整合；勿重复应用integration.patch。
- b23aaa1回填云端46254091585锁（仅core新增media-api path），并为既有Windows HTTPS夹具补TLS关闭通知及错误诊断。
- 46253245668真实QUIC7/7、Tailnet5/5全绿；两份原始ActionsZIP与内部全hash已核对，.local/control2-ci/transport-46253245668。
- Windows46253245664旧长路径已消除，实际新失败LGHT0311/1252不支持中文安装器description；等66结束后修desktop Gradle，当前不能碰。

## 11:20 UTC后增量
- 69完成已全文读取关闭；Onexus b5cf51f新增双方续租，Issue#5/D012已记录，云端待结果。72端侧续租代理Banach=01a22701-6338-74c2-919d-05a4d32668ce运行，独占core/control_plane、coordination、control_plane_media/support、control_plane_e2e.py，禁止主代理改这些范围。
- Oreach f0f7a0f为六通道加入成功发布ZIP；bb1436f补真实GitHub hosted的OREACH_MEDIA_CLOUD_ACK环境确认。
- 交付固定角色20个、54回归通过；新transport_delivery.py已对两份真实ZIP成功验收。仍待媒体/原型/TS/副屏其他角色。
