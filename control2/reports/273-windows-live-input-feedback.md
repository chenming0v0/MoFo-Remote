# 273：Windows 真实输入回环修复报告

Oreach提交 `dfd1359`，仅修改 tests/media/windows-client/run_live_cloud.py 与 input_roundtrip.cpp；完整文件清单已核对，未推送，等待272合并后统一启动云端媒体。

## 失败事实与修复

run46660930296/attempt1、source71ee673701fd72922f9717b675285216ffd7ff57、interactive job142713897779。artifact15499516662中准备与独立protocol-os通过；真实Moonlight解码、呈现约29.91FPS，live-evidence在第一次按钮/文字等待失败，OS观察clicks=0、text为空。

1. 真实桌面1024×768，视频1280×720；原脚本直接发送桌面归一化坐标。固定Sunshine video.cpp:2821 make_port居中留黑，input.cpp:834 client_to_touchport逆变换，而Moonlight InputStream.c:872把参考尺寸减1。原桌面x=180实际还原约69.57，存在确定映射错误。新增纯函数把真实控件中心转到视频空间，视频和媒体配置保持不变。
2. 原脚本连续点击按钮/文本框后立即发键盘，Sunshine绝对鼠标左键释放延迟10ms可跨越移动。现在每次等待真实OS观察的按钮点击及已释放，再等待编辑框真实焦点及释放，随后输入随机文本；没有直接设置焦点/控件文本。
3. C++仅新增GetFocus和GetCursorPos观察，失败保存阶段、输入点及最后OS状态。双轮30秒、60呈现、10秒等待、随机nonce OCR、音频和断开释放门槛均保留。

## 验证

所有修改文件LF，git diff --check通过。Python AST提取实际映射函数，重放native取整→Moonlight参考尺寸减1→Sunshine留黑逆变换；四组桌面/视频尺寸与五个中心/边缘点共20组通过。校验旧映射偏移、按钮反馈/释放和编辑框焦点/释放的时序及负例，原媒体门槛未变。临时证据 C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/273-input-fixture.json。

这些是源码及内存夹具验证；C++编译和真实OS输入结果等待新SHA云端。本机未编译或运行应用、媒体。
