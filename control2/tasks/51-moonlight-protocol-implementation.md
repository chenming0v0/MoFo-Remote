> 最新执行约束：先读 `control2/CLOUD-ONLY.md`，禁止本机安装/运行/调试任何媒体程序，包括将本机注册为CI runner。

# 51：实际Moonlight公共客户端实现
工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)。先完整读取37-media-01-protocol.md、36和45报告，以及Oreach/contracts/media-v1.md和engine/media-api的实际类型/ABI。45合同已冻结；直接按它实现，不再只规划。
唯一可写沿37-01范围：Oreach engine/media-client/**、third_party/media/patches/moonlight/**、tests/media/protocol/**。报告根control2/reports/51-moonlight-protocol-implementation.md。不修改media-api公共合同、engine/native/include、其他角色、core、根Cargo/Gradle/workflow。必要共享接口问题写报告给主代理顺序处理。46正在构建源码锁/脚本。不得Git写/本机编译/联系或再派代理，所有shell fastctx。
任务01全部要求适用：提取固定上游libgamestream配对/HTTP与common-c，不自写密码、RTP/ENet协议。完整pair/listApps/launch/start/input/interrupt/stop，不留假成功。必须产出可编译CMake目标和Rust窄加载封装、实际协议harness、精确依赖/上游patch/装配说明。源码版权SPDX按GPL来源保留，独立调度AGPL。参考源码在本组.temp，CI通过46下载而不是依赖本机临时目录。首条H264/Opus链和原生sink由后续平台任务接。
用户强调全功能与真画面，不能把LiStartConnection成功当显示成功。媒体协商用合同PairingControl，视频按完整AU复制和明确所有权，停止可打断正在start的上游。合同未实现的注册函数只是依赖，不能在本模块返回空实现掩盖。编写云端可运行测试，静态验证可本机Python执行。务实审查自身改动并列精确文件清单后交最终报告。
