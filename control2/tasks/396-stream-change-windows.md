# 396：Windows 同批准流切换与真实回执实施草案（未派发）

状态：DRAFT。父集成复审并固定公共合同SHA后才可执行。不得派发、联系或派生其他代理。

## 前置与边界

`R=C:/Users/HEI/Desktop/MoFo-Remote(2)`，`O=R/Chenova-Oreach`，只读`P=C:/Users/HEI/Desktop/MoFo-Remote(3)`；394取证基线`56cbaae80a43895fd6259bc86fea5be226d44dd7`。`CONTRACT_SHA=待父集成填完整SHA`，实际媒体验收还需395 `RUNTIME_SHA`和`ORNOVA_PROFILE_SHA`。不能从浮动dev猜合同。

全文读`R/control2/design/stream-change-v2.md`及394报告、CLOUD-ONLY、350第5–8节、351/360/379报告和任务384。压缩后重读。先在执行报告写方案/基线/写集，确认实际源码及CRLF/diff，再在独立固定树实施。

本机仅源码/Git/Python文件静态mock；所有编译、Cargo/rustfmt、应用/服务/媒体/设备运行均真正云端。本草案不授权push/dispatch/cancel或联系代理，不clean/reset --hard/rm -rf。平台不得改公共core/media-api/共享app/FFI/公共media-client，不能自行放宽公共Applied门槛。

固定基线未合入379：`native/mode_probe.cpp:41`仍decoder(true)，不能把报告中的高模式配置接受当作当前能力。由父集成决定先合入379与否并固定基线；本任务不重复实现其探测算法。

## 精确写集

全部相对O，精确对应设计§8 W1/W2/W3：

- `engine/host/windows/src/{worker,observation,stream_modes,process,config,lib}.rs`及新`stream_change.rs`。
- `engine/host/windows/upstream/{0001-oreach-controlled-host.patch,patch-hashes.json,apply_patch.py,stage.py,NOTICE.md,STREAM-MODES.md}`。新增上游胶水通过受控patch承载，不直接修改只读vendor/参考归档。
- `engine/client/windows/src/{lib,native,sink}.rs`及新`stream_observation.rs`；`engine/client/windows/native/{moonlight_bridge.h,moonlight_bridge.cpp,moonlight_video.h,moonlight_video.cpp,media_windows.cpp,windows_control.h}`及新`stream_observation.h`。
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/{WindowsMediaPlatformPort,WindowsStreamConfiguration,SharedMediaBackend}.kt`及新`WindowsCurrentStreamConfiguration.kt`；test同包新`WindowsCurrentStreamConfigurationTest.kt`。
- 新`tests/media/windows-host/{stream_change.rs,run_stream_change.py,stream_change_evidence.py,test_stream_change_evidence.py}`、既有`host_harness.rs`、新`tests/media/windows-client/stream_observation.cpp`。

公共upstreams.lock/workflow/FFI/发布导出名单及CMake测试注册由父集成收明确delta；不抢395/397写集。若实际构建必须另改文件，交父集成先固定路径owner，不把“必要”当成整目录写权。

## 具体实施合同

1. WindowsHost同一worker/进程实现HostStreamControl；prepare先校验真实tuple、有效lease/route、旧stream serial和receipt能力，登记有界ExpectedDisconnect后才ready。原配对restart不能当流restart。
2. 新受控Sunshine集成3加入私有本地pipe命令及有身份的allocated/disconnected/joined/configured观察。pipe与PIN stdin分开，绑定当前child PID/Job/用户权限；只做生命周期/观察胶水，复用原session stop/join、input reset和encoder创建。
3. 必须核真实上游位置：固定Sunshine `src/stream.cpp`的CLIENT DISCONNECTED在stop前；join在2294附近，RTSP clear在621附近。只有join返回且slot移除可发old_host_joined。新session关联launch.id、paired client_cert/unique_id、appid与一次性permit，不把“下一条日志”无条件认作新流。
4. 同时修改`Observation/StreamModes`：当前CLIENT DISCONNECTED永久retire，单吞PeerClosed不能工作。只有匹配旧serial的预期断开清当前流观察并保留进程collector；EOF/退出/真实错误仍永久退役。新launch重新probe失败或超时仍全停。
5. 360成功encoder session数据经新session identity转发：实际AVCodec width/height/framerate/bit_rate或NVENC成功保存参数；原始RTSP网络预算与归一encoder目标分别保存。缺字段Pending，不用launch/配置请求构造actual。
6. 客户端从真实AVFrame+生产FrameTag缓存尺寸/crop/frame/decoder serial，以独立私有getter给Rust factory的精确owner ticket查询。冻结C sink/Event/Statistics不扩展；不得用setup、能力probe或窗口截图尺寸。旧sink必须stop/cleanup/destroy后才新建。
7. Kotlin消费父集成公共owner/v2 API，不建立第二套状态机。当前target与HWND/Surface持续，输入暂停/ReleaseAll、当前音量保持、全屏保持；Unsupported在配置store显示，不能进入通用媒体Stop。实际停止仍原interrupt/stop/release链。

## 验证与交付

先用scratch临时脚本复现基线disconnect永久retire、重复pair提示拒绝、配置日志错绑与旧callback认领问题，再验证新逻辑；只报现实中影响本任务的缺陷，不派生子代理。

云端新runner必须实际同批准720p30，8000→14000→8000，两次不同stream revision/native owner、同session/generation/target/route/Surface。保存原始pipe/session/stdout、实际host配置、decoder输出、首新帧和最终ACK证据。覆盖窗口外断开、窗口超时、drain后encoder失败、旧configured/旧serial、Stop与commit/receipt交错。保留默认30/8000、AUTO软件fallback、声音恢复、输入ReleaseAll、原两轮新批准及普通Stop端口/PID/句柄回收门槛。

现入口`run_lifecycle.py/run_exact_modes.py/run_protocol_os.py`及正式Windows live继续；新run_stream_change和Rust私有单测需父集成实际注册，0skip且同候选产物。非默认FPS需实际能力，持续120/144另验；Python/static不算媒体通过。

按W1/W2/W3小提交，交完整SHA/精确路径、patch before/after/integration3 hash delta、可选导出/CMake/FFI装配delta、模型与云端结果分层、未关闭阻断。不得修改公共合同、派发397或推送/触发运行来结束任务。
