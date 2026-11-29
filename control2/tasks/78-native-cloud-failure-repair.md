# 78：修复真实媒体云端编译与签名检查失败

先读CLOUD-ONLY.md、reports/68-native-media-cloud-build-fixes.md、reports/73-standard-media-mtu.md，以及本轮真实日志 .local/control2-ci/media-46259224904.log（约44000行，用rg定位及范围读取）。工作根C:/Users/HEI/Desktop/MoFo-Remote(2)，只dev2。用户授权修复；先写方案、读真实源码和diff/CRLF，再编辑。禁止Git写入/推送、联系或派遣代理；所有编译运行必须真正GitHub云端，本机仅源码/静态/文件hash，不安装启动应用媒体或runner。

实际失败run46259224904，HEAD cf07a07：
- Android arm64-v8a/x86_64均在host/sunshine-android/src/stream.cpp编译失败，rtsp_stream::launch_session_clear缺少、launch_session_t不完整；新补丁/平台头引入关系需按上游修复，不能用伪定义/空函数绕过。
- Windows已正确用D:/a/_temp/msys64/usr/bin/bash.exe，pacman-key --verify仍exit1。下载该run原始signature-logs确定真实原因，保留真实官方签名校验，不能默认通过或降级成只hash。两套windows-native/windows-sunshine均同错误。
- 原始Windows hosted session已下载到.local/control2-ci/hosted-session-46258739678/media-hosted-session/windows-session.json，真实session2 interactive=true，有1024x768 DISPLAY1，但sound_devices=[]、audio服务状态1。不要未经验证认定无桌面；暂仍缺真实声音/两端云端资源。

独占范围：Oreach scripts/media/**、.github/workflows/media-control2.yml与media-source-control2.yml、third_party/media/upstreams.lock.json、licenses/media/**、engine/host/android/CMakeLists.txt/native/**/stage_upstream.py/upstream-hashes.json/integration.md、third_party/media/patches/sunshine-android/**、tests/media/build/**与tests/media/android-host/**、report78。禁止Java/Kotlin/AndroidApp、ffi、media-client、media-transport、Ornova、Cargo/lock、virtual-display（77）与其他workflow。75可改Android Java但当前无需触碰，由主代理最终整合hash。

要求：修复确定失败并沿真正来源C++依赖继续检查可预见编译/链接错误，保留完整源码与hash更新；补有意义云端回归，脚本静态检查可运行，实际编译和测试等主代理提交后。不要为拿结果运行旧ref冒充新代码。73新增protocol/mtu原生测试需接云端媒体workflow，路径tests/media/protocol/mtu/README.md只读，保留真实Opus1320和ENet900/1400/576测量日志。新workflow调用可以由你加入，不改该测试源码。

报告精确文件、真实根因证据、修复验证、主集成命令和仍待验。所有测试不可skip冒充成功，不把局部ABI/静态当真实媒体。完成后最终报告，不联系其他代理。
