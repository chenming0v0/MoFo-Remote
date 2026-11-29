# 60：云端媒体构建装配及失败修复

根C:/Users/HEI/Desktop/MoFo-Remote(2)，实现Chenova-Oreach。只dev2，不碰main/dev和另一组目录。先读CLOUD-ONLY.md、reports/46-media-build-foundation.md、51-moonlight-protocol-implementation.md、52-windows-host-implementation.md、54-windows-media-client.md、37-media-07.md（若路径不同rg tasks匹配）及冻结contracts/media-v1.md。先把方案写control2/reports/60-cloud-native-build-integration.md再动手，核对源码和CRLF。

## 目标与独占范围
主代理处理原型、安装器workflow、Cargo workspace/锁和核心集成。你负责独立媒体来源及原生构建装配：scripts/media/**、third_party/media/upstream.lock.json（实际锁路径先确认）、licenses/media/**、NOTICE.media.md、.github/workflows/media-source-control2.yml 与新 .github/workflows/media-control2.yml、tests/media/build/**；可以在确认编译错误后修改已完成的 engine/media-client/**、engine/client/windows/**、tests/media/protocol/**、tests/media/windows-client/**（仅修编译/接口集成，不重做业务）。不要改活跃的engine/media-transport、client/android、host/android、core、ffi、native/registry、平台入口。

1. 修复真实云端run46244481298：scripts/media/windows_dependencies.py:74 d.get('URL',['NOASSERTION'])[0]遇空列表崩溃。不要削弱来源、许可证/源归档真实性。
2. 将任务52受控host补丁接入Sunshine实际工作树/构建/对应源码：engine/host/windows/upstream/0001-oreach-controlled-host.patch、apply_patch.py、patch-hashes.json/stage.py。先检查与46已有patch是否冲突，源锁和source都必须携带补丁与hash。
3. 固定并纳入51 nlohmann-json等完整来源、54 FFmpeg/SDL/Opus等，以已有锁复用，不能用未固定master/临时网络或系统裸DLL。执行51 prepare_sources.py、编译公共client；UCRT64实际库和依赖/许可证/完整对应源码入包，MSVC跨ABI加载。
4. 新增真实GitHub hosted media-control2 workflow，至少构建并执行公共协议ABI、Windows renderer/headless能执行的实际案例、Rust native loading和Kotlin模块编译。真实Sunshine配对/画面/音频/OS输入由有交互桌面云端执行，缺资源显式失败/待验，不能假造成功。用户最终要求完整可用，tests须真实可接入；不要将静音当音频通过。
5. media-source现有source-license及Windows构建门禁保留。expanded-lock bootstrap真实云端结果交主代理审核固定，不能自填来源hash。所有汇总产物有BUILD-INFO和SHA256SUMS及源码，不漏动态依赖。
6. 需Android构建接线的工作先准备可复用NDK依赖构建，55/56尚在运行不得修改它们；最终报告列明确后续接入位置。

## 执行限制
严禁本机编译、运行、安装任何媒体程序、应用测试、Sunshine/Moonlight；禁止本机自托管runner。只静态编辑/解析/Python文件归档/hash校验，真正运行在GitHub。不要Git写入或远端发布/推送，本轮主代理统一推送再检查CI；可以只读gh读源码与云端日志。不要联系运行代理，不派子代理。务实修现实问题，报告精确改动和云端命令。大型源不用全部读；版本/许可证结论查官方来源。主代理同时修其他CI，不改你的范围直到收到最终报告并关闭。
