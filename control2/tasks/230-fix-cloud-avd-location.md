# 230：固定 Android 双端云端验收的 AVD 目录

主代理执行，独占 Chenova-Oreach/.github/workflows/media-control2.yml 的 android-host-pair AVD准备段；与解码代理范围不重叠。

证据：media run46567086711，host-pair artifact 两份 avd-create日志成功，但 emulator-host/client均报告 Unknown AVD name、找不到 $HOME/.android/avd 下 ini，最终退出124，尚未进入系统媒体用例。

官方说明 https://developer.android.com/tools/variables?hl=zh-cn 明确 ANDROID_AVD_HOME 决定 AVD 文件目录且 emulator优先查找此目录。源码当前只使用工具默认值。

方案：在同一shell设置 RUNNER_TEMP 下唯一的 ANDROID_AVD_HOME，创建目录，两次 avdmanager 与 emulator均继承。启动前检查两个ini并用 emulator -list-avds 核对注册名；失败直接保留诊断，不等待启动超时。保持双端系统媒体测试与最终门槛。编辑前确认源码和LF/diff，本机仅Python YAML/文本控制流校验，不执行Android工具或编译；真实回归交GitHub-hosted。
