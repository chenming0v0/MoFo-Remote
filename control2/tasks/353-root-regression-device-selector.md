# 353：区分桌面侧栏与正式设备行的状态回归选择器

主代理执行，写集仅design-preview/src/wasmJsTest/.../ComposeRootStateRegressionTest.kt；344独占qa/adapter及正式phone/desktop/theme视觉，348独占scanner，本修改不与其重叠。

真实root-state-regression run46736045831/sourcee1ca10d已通过Java/编译并执行两项实际Compose测试：Phone通过，Desktop在assertExists("演示家庭主机")失败，因为真实树同时有侧栏设备入口和主列表设备行。精确artifact15536760299/129560bytes/SHA23989da6608484c54f82549fd625c29bb85ad291637689877bbc9e50ee63dc25已核digest/CRC/XML；两个匹配节点中侧栏Text仅设备名，正式行Text含设备名/服务器名/在线。双快照已传播到第一轮，否则不会到这条断言。

先核对DemoFixtures两台待断言设备均online、DesktopDeviceRow真实合并语义含在线。将桌面正向断言精确选择“设备名且在线”的正式列表行，手机保留原唯一名字选择；不改根订阅、双槽/两轮状态、旧声明负向断言、超时或测试数量。不用first()或任意匹配掩盖多节点。测试修复通过旧XML/源码静态复核，真实Compose正负对照由下一候选云端执行；本机不编译/跑浏览器。
