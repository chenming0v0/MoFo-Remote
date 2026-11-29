# 66：媒体原生装配与Windows正式应用入口

根C:/Users/HEI/Desktop/MoFo-Remote(2)，Oreach dev2。先读CLOUD-ONLY、UI-REQUIREMENTS、reports/51/52/54/55/57/58/60/59、contracts/media-v1.md和实际相关源码。先报告control2/reports/66-native-facade-windows-app.md写方案并检查CRLF。

## 独占写范围
engine/ffi/src/lib.rs、engine/ffi/src/assembly/**（新）、engine/ffi/src/platform/**（58已完成）、desktopApp/src/main/kotlin/**、desktopApp/src/test/**、desktopApp/build.gradle.kts（仅业务/依赖，保留安装器配置），tests/media/app/windows/**。不改engine/core/**、ffi/src/trusted.rs、ffi/Cargo.toml（65活跃）、根Cargo/lock、media-client/media-transport/client/windows/host/windows及安卓源码、commonMain（61活跃）、CI脚本/workflow。依赖需要在报告给主代理精确manifest片段。

## 要完成的真实功能
58提供manager/registry与可信方法但没有装配为可调用产品。将正式Windows应用接入MoonlightClient+WindowsSinkFactory+WindowsHost+GameStreamProxy，缺组件明确错误，不提供假backend。51/54/52都有真实签名和README。应用安装根来自可信路径，DLL绝对路径且保持回调/owner寿命，pairing secret持久化用现有DPAPI隔离。

- ffi新增专用本机平台configure入口，普通JSON不能指定库路径或地址。默认media能力来自真实已装配backend/capability；manager引用和engine令牌一致。
- 用户明确批准连接才能用media_session。65活跃实现后端批准→ApprovedMedia接口；先消费58已稳定手动邀请接口并设计可挂接65回调的可信装配方法，不能修改65范围、不能联系运行代理。58 ApprovedMedia与RouteTransport的真实签名已有。57 new_quic_readers接线patch等63完成后主代理应用；在你的源码调用该已定义签名，不抢修改media-transport。
- 通过UniFFI可用的本机业务方法启动/取消媒体授权、取offer、指定role与options、平台资源注册。不能传对象指针或借诊断echo权限。新session确认绑定peer/key/grant，不以user_confirmed默认true。
- Windows主窗口加入真实媒体页/窗口，Canvas注册到同一platform_token，真实首帧事件才展示已连接；显示配对PIN等待、设备身份确认、被控准备、可取消连接、错误重试和停止。沿用miuix风格，文字给用户看，不堆实现术语。
- 现有共享OreachApp四导航保留。需要common扩展slot由最终报告明确，未得到61最终报告前不修改common。可在Windows入口外层提供临时独立“远程画面”面板和用户可达按钮，后续主代理合并统一入口；绝不可留下死入口假完成。
- 键鼠/IME/全屏/resize已在54实现，接实际ClientInputQueue与media.input；输入整批accepted确认。关闭窗口先await shutdown_media/Closed/pin回收，busy保留可重试，不销毁仍被使用的HWND。原有诊断/Keystore生命周期不被串行Mutex阻塞取消。
- 内置TS平台configure_tailscale路径、私有状态目录、官方origin可信配置接入。只嵌入tsnet，不能安装系统TS。TS媒体授权若65仍缺则明确不可用，后续主代理续做，不偷换成QUIC诊断成功。
- 云端可运行的集成/窗口验证脚本和测试源码，真实用户可达路径、取消、首帧/释放、重连；不把mock当媒体端到端完成。

所有编译/媒体/APP运行只GitHub云端，严禁本机运行或runner。只静态解析/格式/hash。不要Git提交/推送，不派或联系代理。主代理统一依赖/构建/CI；最终详列改动、专用API签名、接线diff和确切待验收，务实修现实问题。
