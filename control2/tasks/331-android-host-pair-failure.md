# 331：定位164候选双端Android实际失败

主代理执行，先读取CLOUD-ONLY和164来源当前云端日志。run46718540953/attempt1、job142923540393已failure，原8场景均失败。精确artifact15532660596，33834103bytes，SHA2566cefb801fd41001eeffdf96433fcaa125931951f0011c36492d35b358a190a3f。先核对ZIP/来源/每轮原始stdout/设备UI及logcat，确定共同失败点，不把独立client32项成功当作双端通过。

本轮328独占PiP18文件、cloud_pair.py及Python编排、cloud_instrumentation.sh和media workflow；不得改其写集。主代理若发现CloudMediaUi/搜索/登记或当前正式UI其他未占用源码的真实问题，先补报告实施方案、基线、LF/diff检查并建立独立temp工作树，再精准修复和有意义的Python静态验证。若问题在328写集，只记录准确证据等328完成后整合，禁止联系/打扰运行代理。

不放宽审批/会话/媒体断言，不用假批准/假帧；全编译、Android/ADB/模拟器、应用/媒体执行只在云端。本机只编辑、Git/GitHub、Python文件/归档/内存/mock/静态解析。保持原WIP，不clean/reset--hard/rm-rf。所有新实现限定路径提交，真实验证由统一云端候选承担。
