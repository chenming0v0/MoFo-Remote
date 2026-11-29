# 37-media-09：Windows虚拟扩展显示器与手机副屏

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，实现根 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。先读报告36§3/§7/§9和00显示接口。参考 `.temp/media-plan36/idd-source/video/IndirectDisplay/IddSampleDriver/{Driver.cpp,Driver.h,IddSampleDriver.inf}`、`IddSampleApp/main.cpp`、`.temp/media-plan36/idd-source/LICENSE`；固定微软仓commit d49bb7d72f3651952b2b6e4ad28d14fe2247eb69。只用官方微软源补齐文件与文档，不从未知驱动下载站取包。禁止其他组、联络/再派代理、Git写和本地编译；WDK/驱动运行仅GitHub Actions。

## 唯一可写范围

`virtual-display/{README.md,LICENSE,source-manifest.json,CMakeLists.txt}`；`virtual-display/driver/{Driver.cpp,Driver.h,Monitor.cpp,Monitor.h,Queue.cpp,Public.h,OreachIdd.inf,OreachIdd.vcxproj}`及必要资源；`virtual-display/controller/{main.cpp,controller.vcxproj}`；`virtual-display/ci/{build.ps1,install-test.ps1,e2e.ps1}`；`engine/host/windows/src/virtual_display.rs`（03已排除）；`tests/media/virtual-display/`。

不改03其他host源、00 FFI/UI/入口、07根打包/工作流。09提供驱动产物manifest与IOCTL接口供07/00装配。微软示例MS-PL源码保留MS-PL，在独立驱动/控制程序中使用，不粘进AGPL Rust引擎。

## 确切目标和接口

用户选择“手机作副屏”后，Windows新增**扩展桌面显示器**，手机显示该屏内容；能把窗口从主屏拖到手机屏，手机触控命中该屏，不是主屏镜像。

驱动实现IddCxAdapter初始化、MonitorCreate/Arrival/Departure、模式查询/提交、swapchain处理。改样例固定显示器枚举为按会话动态增删；设项目专属硬件ID、GUID、DeviceGroupId、EDID/模式，不能借用样例标识与已安装驱动冲突。

控制器通过受限ACL设备对象IOCTL：

- CREATE_MONITOR `{version,monitor_id,width,height,refresh_millihz}`→`{status,adapter_luid,target_id}`。
- SET_MODES同monitor_id更新支持/选定模式；不受支持尺寸返回具体错误。
- REMOVE_MONITOR仅删除指定本应用会话monitor。
- GET_STATUS返回实际连接/模式/目标标识，不以对象已分配就说OS拓扑已生效。

Rust `create/resize/remove/list`包装控制器或设备接口，00提供`media.display.create/remove/list` FFI。OS显示枚举使用QueryDisplayConfig/EnumDisplayDevices确认目标可见；将实际display_id交03 Sunshine显示选择。DPI/旋转/桌面坐标保存进MediaOffer，手机输入映射到新增屏矩形。

## 实施顺序

1. 固定微软源码输入及hash/SPDX，保留许可。提供可由GitHub windows runner的VS2022+固定SDK/WDK构建的project；先InfVerif/编译/签名检查。WDK/SDK版本从runner实际安装与官方发布对应选定后写锁，不凭空写一个不存在版本。
2. 建独立设备接口和控制器；Create→OS枚举→SetDisplayConfig扩展模式→返回显示ID。保存原拓扑和本次monitor_id以便恢复；用户原有显示器不归本任务删除。
3. swapchain循环真实处理IddCx提供的D3D surface与帧完成，不以空循环假装驱动工作。最短路径让Sunshine从系统新显示器采集；如果该IDD输出DXGI捕获实测不成立，明确报具体错误并增加受控shared D3D texture/frame bridge接入03采集hook，不能改成主屏镜像通过。
4. 先03/04本机Windows播放验证，再用05手机client显示独立画面。手机旋转可协商resize/set mode，生效后发新video几何与IDR；触摸转换考虑缩放/letterbox/DPI，必须命中副屏测试窗口而不误点主屏。
5. 正常停止、client断线、Oreach崩溃/重启按恢复记录移除本会话虚拟屏并恢复拓扑；除非用户明确选择保留，不留幽灵显示器。
6. 驱动安装由本应用安装/设置入口显式提权，包内提供签名检查与可卸载途径；普通启动不反复安装驱动。测试签名只用于专用测试机，发行不要求用户关Secure Boot或开启testsigning。

## 实际资源阻碍与验收

需要可重启的Windows Actions自托管runner，允许安装测试签名驱动并有正确D3D/IddCx环境；普通hosted runner的编译通过不等于驱动可安装运行。生产包需要目标Windows接受的驱动签名和管理员安装流程；缺签名即具体阻塞“生产驱动安装”，由主代理准备，不能编一个空证书通过。

`ci/e2e.ps1`运行：安装→控制器创建→QueryDisplayConfig确认新active path且extend不是clone→两个屏显示不同随机nonce→Sunshine捕获新增屏→手机截图匹配副屏nonce→手机点击/输入改变副屏窗口→确认主屏窗口未收到输入→断开移除→原拓扑恢复。保留OS拓扑JSON、driver/签名信息、事件日志、两屏截图及手机呈现证据。

再测二次创建、分辨率变化、应用异常退出恢复、driver卸载。通过全部实际OS/媒体/输入结果才认领PLAN手机副屏；compile-only、黑色窗口、镜像都不满足。

交付独立驱动源码/许可证、可构建工程、控制器/IOCTL合同、Rust适配、云端脚本和具体结果。只解决实际影响扩展屏的缺陷，不扩展到其他系统或内核功能。
