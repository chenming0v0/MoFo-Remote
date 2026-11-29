# 71：共享正式媒体申请、审批与状态界面

根C:/Users/HEI/Desktop/MoFo-Remote(2)，Chenova-Oreach dev2。先读CLOUD-ONLY、UI-REQUIREMENTS、report61/report65、contracts/media-v1.md以及app/src/commonMain实际源码。先report71写方案和CRLF检查，再实现。用户要求全部可用；当前UI仍只批准diagnostic，媒体必须显式user_confirmed和media_session。

独占写app/src/commonMain/**、app/src/commonTest/**。不改Android、Desktop、FFI、core、Gradle、原型。66/67在平台装配，70在适配61原型；不要联系运行代理。API改动保持旧入口默认参数兼容，媒体能力通过明确平台接口/slot注入，最终列出平台与Demo需要实现的精确调用，由主代理之后整合。

完成真实routes(requested_grant=media_session)→用户选线→明确请求远控→connect(user_confirmed)；在被控端审批展示真实peer/用途，accept必须expected_grant=media_session，诊断审批仍独立。media_authorized与真实首帧Streaming必须区分，当前授权建立不能显示画面成功。统一四导航下的媒体入口、角色、等待对方、权限提示、配对PIN、播放状态、音量/输入/全屏入口、取消/停止/失败重试。原生Canvas/Surface仍平台独占，common提供类型明确的挂载回调或平台port，调用已落地65/58业务合同。不要通过common触碰原生地址或FFmpeg。

按用户深色miuix、UU布局、磨砂渐变卡片/线路延迟保留；设备列表点击自然进入远控，手动邀请诊断保留高级入口。未登录状态与官方>自建>TS展示优先级不能回退。没媒体TS授权时显示真实不可用，不拿TS transport_socket假装远控。加入状态级测试覆盖媒体明确批准、错误grant/peer、取消不被阻塞、首帧才连接、退出撤销、stop busy仍保留资源；原有76测试保持。

本机禁止编译/运行应用/媒体/浏览器/测试runner，只静态解析/格式/hash；真实测试GitHub云端。不得Git写入/推送、再派或联系代理。报告control2/reports/71-shared-media-controls.md写完整接口和改动、云端预期测试、现实缺口。不要把模拟状态当媒体成功。
