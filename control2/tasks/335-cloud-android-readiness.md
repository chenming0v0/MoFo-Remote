# 335：修复真实双AVD验收的系统启动阻断

辰林授权继续实现/temp工作树/子代理。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，先读CLOUD-ONLY、331任务和本文件。原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。Oreach从当前dev建立 .temp/agent-worktrees/oreach-335-android-readiness，分支codex/android-cloud-readiness。先在父仓control2/reports/335-cloud-android-readiness.md写HEAD/方案/当前逻辑/独占owner/LF与diff检查。

最新实际根因已确认：run46718540953/attempt1/source16424e0的android-host-pair8场景失败。6项host instrumentation查不到远程协助，2项系统无障碍设置查不到服务；对应XML/PNG全部显示`Pixel Launcher isn't responding`，并非这8次证明了产品按钮丢失。host logcat有ANR in com.google.android.apps.nexuslauncher、Reason Input dispatching timed out (Application does not have a focused window)，还有com.google.android.gms.persistent ANR。完整精确ZIP已下载，复用C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/331-android-host-pair-164.zip（artifact15532660596，33834103bytes，SHA2566cefb801fd41001eeffdf96433fcaa125931951f0011c36492d35b358a190a3f），不重复下载。各场景host-files.tar内media-evidence/app/ui-action-failure.xml/png；两份accessibility-settings.xml在外层。主代理已查看截图与8项XML。

现有media workflow约1054–1085行同时启动两个Pixel2 Google APIs API34/x86_64 AVD，仅等sys.boot_completed即开始测试，未验证系统桌面/设置可交互。你需要根据真实日志和现有启动配置实现云端设备就绪/阻断识别与有界恢复 helper、相应纯Python回归，交付可由主代理接入现有workflow和每轮测试前的准确调用点。

独占写集仅scripts/media/android_device_readiness.py（可拆同前缀模块）、tests/media/android-host/test_device_readiness.py和必要该目录说明。其他文件只读；尤其328当前独占media-control2.yml和tests/media/app/android编排，禁止编辑或联系代理。允许在报告提供精确待整合的workflow/调用建议，但不写假应用补丁来绕过系统问题。不要修改正式UI搜索预算或任一媒体通过门槛。

要求：明确只允许真正GitHub-hosted云端调用ADB（本机helper除纯函数/注入mock测试外不能运行）；留存source/run/attempt/serial、boot/系统阻断诊断与恢复前后证据。对确证的外部系统launcher ANR可有界恢复，必须精确核验进程/弹窗身份，不能任意关闭应用ANR、授权框或错误框，不能吞掉Oreach崩溃/ANR。等待必须有单一总预算，失败准确阻断；不要无限重启、增大业务超时或把设备不健康计通过。如果系统服务也ANR需要新的健康启动，报告是否应先后启动AVD及具体依据，不能把未观察到的资源问题当已证明根因。

先用Python归档/XML解析复现8项相同系统弹窗，编写临时验证脚本并添加有意义的mock回归（健康就绪、已证实launcher阻断、未知/产品ANR不得绕过、重试耗尽、工具失败、证据绑定与不执行本机命令）。核对原有Android功能/审批/测试断言不受影响，务实只处理实际证据支持的问题。所有ADB/模拟器/应用/编译/媒体执行只能云端，本机只文件/Git/Python静态/hash/归档/mock。

不派生或联系代理、不推送或dispatch、禁clean/reset--hard/rm-rf。限定路径commit --only，英文前缀中文专业正文，最终报告SHA/文件/验证结果/接线接口/待云端状态，提交后工作树干净。
