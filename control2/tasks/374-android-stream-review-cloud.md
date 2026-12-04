# 374：Android协商配置独立复审与云端接线

辰林已授权继续完成Moonlight/Sunshine、高保真功能、temp工作树与子代理。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。352已经最终交付，主代理全文读报告并关闭该代理；提交2926b3e1d4546b879f30fc557daf2f9df427f0a6，父14ef45d。请先完整读352任务（含S0追加）、350/352/359/358最终报告、CLOUD-ONLY、27文件全部源码与当前13轮host-pair入口。在父仓control2/reports/374-android-stream-review-cloud.md先落方案/基线/独占范围/LF，再改。

从当前已推Oreach b0ebf9d3051b31efcaab4696a283404e31cb0b67建立父仓.temp/agent-worktrees/oreach-374-stream-review，分支codex/android-stream-cloud-review，在本工作树cherry-pick2926b3e（不得混进原352树或主checkout）。你的最终交付需列这个拣选SHA及后续修复SHA，父代理整合时自行选择，避免遗漏352实现。

独占可写352的27路径及与它直接对应的Android媒体instrumentation/host-pair编排/结果检查脚本、必要ProjectionService系统调用计数（只用于真实trace，不能改consent语义）。.github/workflows/media-control2.yml只可改Android配置测试的直接接线，优先已有Python/shell入口，不改Windows块/scan块/最终汇总。扫码/MainActivity不改；368独占Windows client；主代理整合360 host/Sunshine与365输入；371独占Windows隐藏恢复；370将接phone/desktop连接前配置，公共domain/UI由父集成独占。不得联系/派生其它代理。

请完成代码复审与实际云端入口，不只建议：
1. 从真实调用时序审查start第一次await前冻结、single takeover、accepted先保存、旧attempt/sessionSerial、失败/取消/释放和PiP同Surface。核Java/Kotlin/C++签名类型；readVideo私有metadata长度从2到3的所有调用者/夹具/R8 keep必须一致，不能漏掉现有ABI loader路径。
2. 首次launch两次幂等prepare_display与RTSP归一后配置，input释放→同VD detach→旧drain join→新codec→同VD resize/attach→同revision发布；系统onStop及late main callbacks不能复活资源，不要让锁中主线程调用造成死锁。默认同mode码率和高档变mode分别复核。保持唯一getMediaProjection/createVD与原音频/输入/尺寸/PTS/IDR/no-B语义。
3. EncoderSelection/Moonlight选中codec按真实精确tuple/设备声明，不能把API范围当吞吐；对实际mode检查和失败返回/无静默clamp复核。公开FPS控制键、码率bps单次换算、BT709/Surface/no-B、旧AU丢弃、CSD恢复、几何黑边/rotation/旧input队列都要按真实设备路径复查。
4. 接新增AndroidStreamConfigurationTest7、StreamConfigurationHostTest2、DisplayInputGeometryTest现4项进入实际云端client instrumentation（固定同SHA类/准确方法、0skip/0假成功），不减少原46项。动态源码清单原有测试扩展应准确算数，不硬编码“46+13”而遗漏既有重复类。
5. 在原双端13轮之后增加至少完整8000基线→新批准14000的真实正式Phone配置路径（muted/stereo按352入口），保留同Capture/VD唯一创建、bootstrap/currentencoder及revision、真实归一码率、首IDR/呈现、画面中真实点击。当前修改Unsupported必须保持当前流。新测试/报告/计数必须CI实际调用并严格验收，现有13轮/PiP/音量/授权不得删除。系统停止阶段选择普通AVD真实能达到的路径，非默认高mode若设备不支持明确作为待硬件而不skip算passed或伪造；针对可到达同mode input_paused阶段跑真实MediaProjection.stop。
6. 失败always保留精确源码/run/attempt、APK和JNI/hash、原始日志/JSON/XML；真实getMediaProjection/createVD次数应来自trace而不是源码计数。缺少能力不能用假声明覆盖，类型/编译/设备失败不标成通过。

按用户要求写临时Python文件/内存/mock复现脚本，复现你发现的具体bug和修复前后差异；复用原352静态脚本不当Android运行。保留默认功能/PiP/输入/音频/stop重连回归。仅报现实会触发的问题，避免泛防御。

本机禁止Cargo/rustfmt/Java/Gradle/Node/FFmpeg/ADB/模拟器/应用/媒体/浏览器与任何编译，只编辑/Git/GitHub只读/Python文件/归档/hash/静态/mock。不推送/dispatch/取消运行、不clean/reset--hard/rm-rf。所有代码直接在指定树改，精确路径commit --only，中文专业正文/英文前缀。最终报告列352拣选SHA、你修复SHA、完整文件/真实问题、临时证据与云端接线/准确用例及仍缺硬件项；不要等待后续run，交主代理复审整合推送。
