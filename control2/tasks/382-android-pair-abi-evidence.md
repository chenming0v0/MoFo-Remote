# 382：修正后端 pin 后 Android 双端与 ABI 精确云端证据

用户授权继续与子代理。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach；原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先读CLOUD-ONLY、335/354/358报告、321/328任务与实际android-host-pair/ABI编排和验证器，再在R/control2/reports/382-android-pair-abi-evidence.md写方案与来源。父仓只允许写该报告及同名JSON，其他资料在自己的scratch。

本任务只读取证，不修改任何源码、不建运行服务。374正在修改Android流配置/同VD/测试编排，不联系它、不动其文件。固定来源71a4df200c0598da40a419c9f1cc0418111d10b6、media run46735646567/attempt1。android-abi job142997360385与android-client142997359764已success，windows-native/Sunshine已success；android-host-pair job143004862900正在运行，实际固定Onexus012538b pin核对已过。先核API run/head/attempt，再只下载精确ID artifact核digest/CRC/source/hash。可从Git对象导出来源快照，不能用当前dev内容替代。

必须核验：ABI实际host/protocol二进制在AVD运行（上轮fdd因模拟器zip坏失败，本轮真实成功替代）；双Android真实批准、唯一MediaProjection consent/VD、13轮既定会话/PiP、播放/音量/输入、后台/返回/取消/stop、对端拒绝、退出清理是否完整。不要把358的owner13项或单端46项代替双端系统13轮，不把demo/纯内存通过当媒体证据。保存实际编解码/呈现/音频数、用例名单与0skip、端口/进程清理、APK/native/source/bundle来源和摘要。基线尚无新352/374协商配置或扫码23项，不能写作这些新增任务已通过。

如果host-pair失败，保存精确已完成阶段、首个实际失败、原始日志和可见截图，依据精确源码诊断现实根因，给主代理最小修复建议，不越权改374；失败同样应完整交付，不把旧成功混入。若仍运行，先做独立ABI/来源核验，job状态至少3分钟间隔查询，不busy poll，不取消。完成后立即交报告，无需等下一SHA。

编写临时Python文件/hash/归档/内存反例脚本复验真实证据与拒绝门槛，保留原证据。只报现实有影响的问题；准确区分完整gate、局部成功与环境失败。绝禁本机cargo/rustfmt/Gradle/Java/Node/FFmpeg/ADB/模拟器/应用/浏览器/媒体运行，不伪造cloud环境绕过guard。不派生或联系代理，不push/dispatch/cancel，不clean/reset--hard/rm-rf。

最终报告给run/job/artifact/zip digest/来源清单、真实阶段与计数、临时脚本路径、失败根因或完成证据、仍待新SHA执行项。父仓不提交，由主代理全文复审后收录。
