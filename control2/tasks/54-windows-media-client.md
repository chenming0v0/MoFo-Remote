# 54：实现 Windows Moonlight 客户端呈现

先完整阅读 control2/CLOUD-ONLY.md、tasks/37-media-04-windows-client.md、reports/45-media-contract-phase-a.md、Chenova-Oreach/contracts/media-v1.md 与 engine/native/include/oreach_media_v1.h。落实37-04任务，本文覆盖旧草案的命名差异，以45冻结合同为准。

唯一写范围沿37-04（engine/client/windows/**、desktopApp/.../media/client/**、tests/media/windows-client/**），可在这些目录内合理模块化新增文件。不得改顶层Cargo/CMake/Gradle/workflow、media-api、media-client(51正在实现)、host/windows(52正在实现)。不联系代理、不再派代理、不执行Git写、不操作另一组/main/dev。所有shell fastctx on hei1491。

用户明确禁止本机安装运行调试Sunshine/Moonlight或应用，也禁止本机编译。只编辑、阅读官方源码和静态验证；编译、窗口呈现、音频、输入测试全部交主代理GitHub。

先写方案，确认实际合同和行尾。直接实现FFmpeg H264解码、SDL窗口真实呈现、Opus音频和输入映射，按C ABI实现windows_sinks_*并提供Rust包装及平台Kotlin托管模块。沿上游复用保持GPL，不发明协议/密码。源参考37-04，若冻结上游路径不存在只读下载官方固定SHA到scratch，不能安装上游。真实present后才报告首帧，不以模拟状态冒充可用；软解先闭环，硬解按实际可用性协商。

交付云端可用的独立构建/测试入口及所需依赖列表，主代理统一接入工作流；不运行本机。应用可用性优先，模块化、无空成功函数。报告 control2/reports/54-windows-media-client.md 列修改路径、具体ABI对接、许可来源、测试命令与未验证项。遵循务实原则只处理现实功能问题。
