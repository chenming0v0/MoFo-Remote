# 80：依据真实云端trace修复共源原型交互

先读CLOUD-ONLY.md、UI-REQUIREMENTS.md、reports/70-prototype-current-control-plane.md、reports/71-shared-media-controls.md、report64（rg找）与真实日志 .local/control2-ci/prototype-46259483299.log。工作根仅C:/Users/HEI/Desktop/MoFo-Remote(2)，根dev2当前63bd6b6，Oreach当前c5c6fb2。所有浏览器/App/Gradle/Node构建运行仅真正GitHub云端，本机只源码/静态检查/文件hash/查看云端截图，不启动本机应用或浏览器预览，不安装媒体/runner。禁止Git写入/推送、联系/派遣代理。先方案并读实际逻辑/CRLF/diff再改。

真实新run46259483299与46259478508已完成失败：Wasm编译成功，31组21过10败，较旧17组已大幅进展但不能通过。下载新run原始QA artifact/trace/截图，针对真实失败定位。已见：两个账号选择器getByRole(button).filter(hasText='家庭演示账号'/'Tailnet 演示账号')命中2个；Windows高级诊断底部region只有37/42px可见、离屏bbox0、滚动方向0；TS peer相关控件找不到。不能改成程序点击DOM/写内部state、跳过测试或删功能。

独占：design-preview/**、根.github/workflows/prototype-control2.yml；Oreach app/src/commonMain/**与commonTest/** **仅确实导致当前交互失败的UI布局/无障碍语义修复**，不改71MediaPlatformPort/MediaStore/接口/业务合同。其他代理74已完成、75 Android/FFI运行、79core TS运行，不碰其范围。若共享UI需要修改，在报告列精确文件与修复原因，更新原型contract hash必须经过语义核对，不能只更新hash消除检查。

要求：
1. 阅读全部10个失败实际trace/截图/aria/interaction记录，区分测试locator多义和真实布局无法滚动问题；保持miuix深色/渐变磨砂、UU四导航与小屏可达性。
2. 保留全部31组和双视口47截图基线，真实Canvas指针/键盘/滚轮路径，稳定等待基于真实几何/语义；滚动容器按目标所属列/区识别，不能跨另一列兄弟推断方向。定位器用用户可见明确控件与范围，必要时补真实无障碍名称。
3. 若已有media平台port未注入导致按钮不可用，保持准确演示边界；不假装远控成功。可增加显式演示媒体场景作为可预览状态，但不得损坏原31组或把演示作真实媒体验收。
4. 新临时文件/门禁验证只静态，本机不执行Playwright/Gradle/npm。提交后主代理统一云端重跑，不拿旧ref结果代替。保留失败索引和原始证据出处。
5. 报告精确文件、10项逐项根因/修复、静态检查、实际待验与云端命令；不能仅缩短断言/跳skip。完成范围内修复并通知主代理，无代理联络。
