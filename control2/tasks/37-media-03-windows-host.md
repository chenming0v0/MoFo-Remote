# 37-media-03：Windows随包Sunshine被控端

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，实现根 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。先读报告36§3–7、00合同、`.temp/Sunshine/{AGENTS.md,src/main.cpp,src/config.cpp,src/nvhttp.cpp,src/rtsp.cpp,src/stream.cpp,.github/workflows/ci-windows.yml}`。上游固定738edb646494753fed1a4e4155389ae8e6e11fba。禁止其他组、代理联络/再派代理、Git写和本地编译；云端编译/执行由主代理和07编排。

## 前置决定与唯一可写范围

主代理采用一个Oreach入口内管理Sunshine子进程；用户不另装/打开Sunshine。实现 `engine/host/windows/{Cargo.toml,src/lib.rs,src/process.rs,src/config.rs,src/pairing.rs,src/display.rs}`，其中`src/virtual_display.rs`预留09，禁止本任务创建/修改。壳文件位于 `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/host/{WindowsHostUi.kt,HostPermissionState.kt}`。局部测试 `tests/media/windows-host/`。共享入口、FFI、全局Gradle/workflow/打包清单归00/07，本任务输出装配说明供其消费，不抢写。

## 实施步骤

1. 实现00的HostBackend。`prepare`验证显示与资源路径，创建本应用数据目录的host配置/证书/state，启动绝对路径`resources/media/sunshine/sunshine.exe`；配置路径始终绝对。配置静态模板可放本模块resources。CWD与安装路径无关，中文空格路径可运行。
2. `SunshineProcess`管理进程、stdin/stdout/stderr和Windows Job Object，设置KILL_ON_JOB_CLOSE。以当前交互用户身份运行；不擅自装系统服务。启动失败返回exit code和脱敏日志；父进程关闭/crash后无孤儿子进程。stdout持续读取避免管道满阻塞。
3. 以`sunshine.exe <config> -0`启用stdin PIN，先在固定源码参数解析核对用法。config `bind_address=127.0.0.1`、base B来自02协商、upnp禁用、明确state/cert/key/apps路径。B+1管理UI只本机，随机本地凭据写受ACL配置；不开放给peer、不要求用户点WebUI。不使用release安装器自动注册外部Sunshine服务。
4. apps文件只配置Desktop项；用实际applist验证可启动，不假定appId。编码先software/H.264/720p30；硬件根据上游实际probe选择。记录adapter/output/encoder名称与失败码，采集失败不能变为黑帧成功。
5. 只有用户接受的当前SessionLease可提交PIN。按00的pair.prepare/armed关联attempt，client发起getservercert后从stdout字节流识别无换行的`Please insert pin: `提示，才向私有stdin写一次PIN；不能只用按行读取。等待stdin阶段取消/超时必须关闭对应route并重启host，保留持久state，清除阻塞getline和残留PIN后才接受下一attempt。错PIN、配对取消、半途断线可恢复；持久配对证书不随每次prepare丢失。上游使用固定语义，不自行添加握手密码算法。
6. Windows用户数据隔离：host config/state客户端证书列表与其他安装的Sunshine不共用。凭据按DPAPI/ACL存储策略，日志不输出PIN/rikey/私钥。退出先停stream/route，关闭host进程并确认退出，清除本次临时文件；保留授权的持久身份。
7. 输入沿上游`input::passthrough`和libvirtualhid MIT库Win32回退。普通窗口验证鼠标相对/绝对、点击、滚动、按键up/down、Unicode文本；没有额外驱动也必须可用。拒绝把需要许可的driver/broker静默打进包。参考固定libvirtualhid `LICENSES/license-map.md`与`src/platform/windows/windows_backend.cpp:3128/3150`。
8. 向UI明确普通交互桌面能力；UAC安全桌面/管理员窗口不应假报输入完成。被控授权/停止入口可见；用户停止即结束媒体和输入，不依赖远端配合。
9. 输出`HostReady`以本地GameStream serverinfo/端口实际可用为条件；HostActive和client FirstFramePresented不同。不能通过进程存在就置media_host已可用。
10. 选择显示器使用上游output/display配置；09以后提供独立display_id，本任务仅留消费接口。未找到显示器时返回capture_unavailable，不返回虚构1920×1080桌面。

## 云端构建交接

07以Sunshine上游UCRT64工作流构建，附带assets/必要DLL，`LIBVIRTUALHID_BUILD_WINDOWS_DRIVER/BROKER/TOOLS=OFF`，审计依赖。向07提供相同配置模板、所需编译选项、产物期望相对路径；不把MSYS2构建库直接链入Rust MSVC。

## 验收

`tests/media/windows-host/`包含启动/清理harness、实际测试窗口程序（OS窗口绘制随机nonce/帧号/按钮/文本框）、查询OS输入回显的本地证据接口。harness只能通过窗口收到的系统事件记录点击/文本，不能从client请求直接填入expected结果。

在有交互显示的Windows runner执行：随包host启动→01配对→04显示→LiSend输入改变测试窗口→改变后的画面回传→关闭→无遗留进程/端口→第二次连接。强制软件编码确保不依赖NVENC，但采集仍必须来自真实桌面；无显示runner列出资源阻塞，由主代理配置物理屏或09签名虚拟屏。

另外测错PIN、端口占用、host异常退出、启动中取消和中文空格路径。最终交付源码、实际日志/截图、配置说明、打包所需文件清单；不得把标准Sunshine进程能启动等同Windows远控完成。
