# 56：Android Sunshine 服务核心与系统平台适配

完整读取 control2/CLOUD-ONLY.md、tasks/37-media-06-android-host.md、reports/36-media-integration-plan.md（若名称不同先rg --files）、reports/45-media-contract-phase-a.md、Chenova-Oreach/contracts/media-v1.md和engine/native/include/oreach_media_v1.h。按37-06直接实现，公共接口以45为准。Android host 是真实Sunshine核心移植；严禁新造RTP/FEC/加密/输入协议，不能空stub声称实现。

工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)。写范围严格沿37-06，可在engine/host/android/**和tests/media/android-host/**合理新增模块；Android media/host/**及资源XML/test同37-06。不改顶层Cargo/Gradle/CMake/workflow/Manifest/main入口/公共媒体ABI/其他平台。55独占Android media/client，51公共client协议，勿重复或联系。

全程shell fastctx on hei1491；用户禁止本机编译和任何Sunshine/Moonlight/APP安装运行调试，不得注册本机runner。只读编辑静态检查，实际构建/录屏系统授权/输入验收交主代理GitHub。禁止Git写、代理联络/再派、另一组/main/dev。

先方案、读实际源码和diff/CRLF。实现37-06阶段A/B/C，不停在计划；若源码兼容困难需做实际平台隔离补丁与符号实现，不泛化重构。仅H264 SDR可行闭环优先，能力如实。保留上游GPL及复制来源、独立模块SPDX。

完工报告 control2/reports/56-android-sunshine-host.md，列源码/patch/符号清单、具体C ABI接线、云端构建测试命令、Manifest/Gradle集成片段、真实未验证项。不要把模拟测试或静态检查等同媒体成功。
