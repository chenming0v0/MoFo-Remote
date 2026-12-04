# 426：共享当前流/原型补丁整合与云端编译验收

父集成独占，R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=旁边MoFo-Remote(3)只读。416/420/421已最终报告或本地交付；先复审实际diff与LF，再精确整合，保留父仓旧WIP。

复审发现416 DPageTitle调用padding(horizontal,top,bottom)不对应Compose公开重载，改为start/end/top/bottom保持相同几何。只修O/app/.../ui/desktop/DesktopComponents.kt该一处，原组件测试供云端执行。
根整合421的分阶段诊断和完整批准回归。由于416现在已正确允许tailscale能力，移除421针对旧canStart的临时direct_udp=true适配，Demo保持真实原direct_udp=false，并增加测试明确核该能力位，避免掩盖Tailnet门控修复。
420给StreamChangeResult增加Current子类，更新根DemoPreconnectConfiguration的穷举，S0收到当前流结果视为错误，不假称已保存。将420三个新测试类纳入根required清单及源码验收fixture，保持原类/168交互/157业务图/64三联。
执行必要Python源/归档/静态测试、LF检查，然后先推Oreach，再更新根gitlink并推根，真实Kotlin/Wasm测试由云端运行。编译失败只按实际日志修，不本机编译/运行/浏览器/媒体；不减弱测试或阈值。423独占依赖映射，424独占route/client和云端测试接线，父此任务不碰它们。
精确add与commit --only，英文前缀专业中文详细正文；不clean/reset --hard/rm-rf。

实际b17192d/run46768179310素材门禁先于Kotlin失败：旧no_blur检查只允许线路背景文件，新空态背景虽只模糊Image仍在包含Avatar/Artwork等内容的PrototypeImages.kt。父将纯图片背景拆至PrototypeEmptyGlassBackground.kt，在原检查中精确核该模块只含背景入口/图像、无文本/内容回调；保留原线路26dp和空态22dp及禁止内容层blur的要求，不放宽全文件混合内容许可。
