# 253：最新 Android 双端与 Tailnet 云端失败修复

用户授权持续完成并提交；所有shell fastctx on hei1491。先读CLOUD-ONLY、报告234/236/237/239/244及本任务；压缩重读。主仓C:/Users/HEI/Desktop/MoFo-Remote(2)，独占源码Chenova-Oreach的tests/media/app/android/**、androidApp/src/androidTest/**、tests/media/transport/**、engine/crates/oreach-core/src/media/transport/tailnet/**（先确认实际路径，若不同报告实际）；可改确证注册根因的既有生产注册源码，但不要动MainActivity/平台media/UI。主代理改scripts/media/hosted_desktop，UI在.local/wt/ui并行，禁止动其文件。

源SHA60e95cc已推。media run46641935931 android-host-pair job142634756022失败，已包含234滚动搜索/236按audio分目录/237脱敏registration诊断。请精确下载该run的host-pair小型artifact（不要native/Sunshine大包），核验身份/manifest，逐场景读suite-status、instrumentation和registration诊断，定位真实根因并修复，不延长门槛或删除场景。旧run旧失败不替代当前证据。

transport同SHA push run46641935701成功，但PR run46641943245的tailnet-media-consent失败。主代理已有日志C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/251-transport-failed.log，内层原因需精确artifact。239已修Pending EOF竞态，先看新证据，若是同类可复现竞态则务实修复，若外部资源如下载失败准确记录。其他路线不改。不要把PR不同结果当必然随机跳过。

先任务追加方案、确认源码和LF/diff。只Python文件/AST/归档/hash与内存夹具，不运行本机编译、测试程序、媒体、模拟器、cargo/gradle/java/adb，不伪造环境绕限制。可新增有价值Rust/Kotlin云端回归。不能push、调度CI、改workflow（需要时报告具体差异由主代理合），不要开子代理或联系运行代理。不clean/reset。显式stage仅本任务文件，提交专业中文标题与详细正文。报告control2/reports/253-cloud-android-transport-repair.md含新run证据、根因、SHA、改动、静态复现、下一云端检查。

## 执行方案（2026-12-01）

1. 已完整读取 CLOUD-ONLY 与报告234/236/237/239/244。基线为 Oreach `60e95cc6286e7d4632a4c2c1906e9f4b00fb4b51`；独占 Android/transport 目录无已有修改，初始 `git diff --check` 通过。
2. 实际 Tailnet 生产路径为 `Chenova-Oreach/engine/core/src/tailnet_media/`，原任务列出的 `engine/crates/oreach-core/src/media/transport/tailnet/` 不存在；使用前者。既有生产注册链路按证据追踪 `app/src/commonMain/.../domain/` 与 `engine/core/src/control_plane/`，仅在新证据确证根因后修改。
3. 精确下载指定 media/transport runs 的 Android host-pair 和 Tailnet 小型证据包。核对 run/attempt/source SHA、manifest 和 SHA256；逐轮读取七场景状态、instrumentation、registration，以及 Tailnet 内层失败。
4. 修改前确认对应源码、基线字节与 LF。以新证据构造 Python 内存/文件静态复现；实施最小根因修复，必要时增加供云端运行的 Kotlin/Rust 回归，不改变门槛或场景。
5. 复查本任务 diff、AST/语法与文件哈希，报告真实云端失败及静态验证的边界和下轮检查。显式 stage 本任务文件并本地提交专业中文标题与详细正文；不推送、不调度 CI、不改 workflow、不调用代理。

## 本轮交付状态

Oreach提交 `3bfc0e78ac73acedcb2ef96718402d1def7f6ff4`，仅含8个本任务文件，未推送。162项静态/文件夹具通过；详细报告 `control2/reports/253-cloud-android-transport-repair.md`。

新证据确认五轮client填字后BACK关闭Activity，已改为直接收起输入法。另两轮client注册持续unauthorized、PR transport内嵌已批准六通道UDP接收超时，其生产根因仍缺观测；已补脱敏账号页与通道/队列诊断，保留原失败判定，等待主代理下一云端。整体修复验收未完成，未按推测修改生产注册或Tailnet。
