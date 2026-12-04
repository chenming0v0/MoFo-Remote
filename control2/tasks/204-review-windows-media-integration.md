# 任务204：Windows云端交互媒体整合前复审

日期2026-11-30，用户已经授权继续，不等待额外“动手”。唯一根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，只读审查 Chenova-Oreach dev2 未提交的Windows相关实现，尤其192报告及任务150/169/192/194/195。

先读PLAN、CLOUD-ONLY、DECISIONS D011/D016/D018、reports/192-hosted-windows-interactive-media.md、对应task、Oreach git diff及相关原逻辑。重点文件：.github/workflows/media-control2.yml、scripts/media/hosted_desktop/**、scripts/media/cloud_interactive.py、tests/media/windows-client/{run_live_cloud.py,live_sinks.py,input_roundtrip.cpp}、tests/media/windows-host/os_window.cpp、engine/client/windows/native/audio_opus.*、engine/host/windows/src/{worker,display,audio}.rs、desktopApp的媒体桥接。参考固定Sunshine/Moonlight路径从third_party/media/upstreams.lock.json和已下载源码只读获取，不扫描另一组。

只可写本任务与 `control2/reports/204-review-windows-media-integration.md`，不可改产品代码、workflow、Git index或提交/推送。编写临时纯Python文件/控制流验证脚本到fastctx提供的scratch，复现审查发现的真实问题；本机不运行PowerShell/C#/C++/Rust/Gradle/npm/应用/音视频/设备/驱动。所有实际运行必须GitHub-hosted。

判断现有dirty实现能否送上hosted，优先检查会导致必然失败的路径/命令/参数/产物身份、音频队列generation/静音/恢复、窗口几何和输入释放，以及原功能回归。只报现实会遇到且影响目标的问题，不揪理论性边角，不要求重复已有无变化测试。报告准确文件路径、原因、触发和验证证据；无实质发现则明确可整合但真实云端尚待验。不要派下级代理、不联系其他代理。

## 执行结果（2026-11-30）

独立只读复审完成，产品文件、Git index 和提交状态均未修改。发现一项必须修复的静音模式回归：`engine/client/windows/native/audio_opus.cpp` 在 muted 模式无条件打开 SDL 设备；现有 `cloud_checks.py` 静音 renderer smoke 位于 hosted 音频端点准备之前，且无播放端点的 Windows 用户会失去静音画面连接。详见 `control2/reports/204-review-windows-media-integration.md`。临时纯 Python 复现、几何/evidence/SDL validator 正反夹具、task194 29项夹具、YAML、diff 与 CRLF 检查结果均记录在报告。没有新 SHA hosted 执行证据；完整 hosted gate 目前不应判为 ready。
