# 273：Windows 真实呈现后的输入回环修复

主代理执行；根目录 C:/Users/HEI/Desktop/MoFo-Remote(2)，独占 Chenova-Oreach/tests/media/windows-client/run_live_cloud.py 与 input_roundtrip.cpp。保持 CLOUD-ONLY，不改 vendor、冻结 ABI、生产映射器或其他代理目录。先确认源码及换行，再精确修改；提交必须 commit --only 两个完整路径。

## 已确认事实

媒体 run46660930296 attempt1 / Oreach71ee673701fd72922f9717b675285216ffd7ff57，interactive job142713897779，artifact15499516662。桌面准备、Tesseract和独立OS协议输入通过；媒体已实际呈现约29.91FPS，live在按钮/文本反馈等待失败。真实桌面1024×768；harness配置固定1280×720。原测试把桌面归一化坐标直接发送，并连续点击按钮、编辑框，再立刻发文字；观察值 clicks=0/text为空。

固定 Sunshine738edb646494753fed1a4e4155389ae8e6e11fba video.cpp make_port（2821起）按 min(stream/desktop)缩放并居中留黑；input.cpp client_to_touchport（834起）去掉留黑还原屏幕。Moonlight b618ef257573b49d779ed8bf47ff1f46deca7154 InputStream.c:872把参考尺寸减1。Sunshine input.cpp:987在绝对鼠标后延迟左键释放10ms；立即移动到第二控件可导致第一次按钮释放发生在控件外。前者是确定的坐标错误，后者是源码支持的时序风险；没有现场光标/焦点数据，不将其称为唯一已证实根因。

## 方案与验收

1. 保留1280×720媒体配置，把真实控件中心经过Sunshine的缩放/留黑转换到视频坐标，使用视频参考尺寸；纯Python复现旧偏差并校验宽屏/竖屏/同纵横比及中心/边缘的上游往返误差。
2. 每轮先通过真实媒体通道点击按钮，等待OS观察的click计数增加且鼠标已释放；再点击编辑框，等待OS真实焦点且释放，再发送原Ctrl+A/随机文字。保留原10秒超时、两轮30秒、60呈现、OCR nonce/文字、音频与断开释放全部断言，不直接设置控件焦点或伪造观察。
3. C++观察补充真实GetFocus/GetCursorPos；失败证据记录阶段、发送坐标与最后OS观察，便于一次云端定位。不增加重试或降低门槛。
4. 先LF/diff检查，再Python AST/内存夹具与独立源码审阅；本机禁止编译/运行媒体。最终真实结果以新SHA云端为准。记录报告及哈希后限定路径提交，待272整合后一并推送。
