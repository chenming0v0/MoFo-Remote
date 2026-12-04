# 235：云端构建确定性阻塞修复（主代理）

先确认日志、源码、diff/LF，仅改日志明确要求的内容。遵守 CLOUD-ONLY，不本机编译/rustfmt/应用运行。

- Onexus 8f1cb78 的 Rust run46630702996，Linux/Windows均被fmt阻止。按日志逐字应用 cli.rs、punch/config.rs、config_tests.rs、tests.rs 五处排版，不变语义。Python核对改前后去空白/尾逗号的token序列、diff，提交推送再云端验证。
- Oreach 39978b0 的 media run46625200749 windows-native job142565271042，在 tests/media/windows-host/os_window.cpp 158/159 的std::min出现MSVC C2589/C2059。先读 include/CMake 确认 NOMINMAX 缺失，修独立测试 target 的宏设置；Windows decoder代理226只拥有engine/client/windows和tests/media/windows-client，不重叠。
- Sunshine 对应 job142566946847成功，Android旧sink仍33次recovery/0呈现，新月光下一轮验。

- 同一Windows日志显示实际stereo renderer及audio成功，但最终校验读错目录：cloud_checks.py把round JSON写在output/renderer，workflow的output已为root/renderer，故实际为root/renderer/renderer/smoke-N.json。按生产写入路径修正校验读取路径，保留两轮、muted=false及48000音频帧门槛。用现有代码抽取和JSON文件夹具验证路径一致。

- 新来源run46633688045在test_integration.py发现新增JCodec后的旧基线：包数35→36、许可文件74→78。按真实锁/catalog统计同步断言和两份README计数，保留逐包/逐文件hash比对及负例门禁。
