# 340：双AVD就绪接线整合

已全文审阅335三模块、42项mock、旧8场景原始ANR证据与328接线。335整合为Oreach e4c01fd；340改动限定media-control2.yml、cloud_pair.py与新增test_readiness_wiring.py，提交75fd95e。

- host与client依次冷启动，每次启动后执行单一360秒总预算的真实系统交互检查；保留原API34 Google APIs x86_64/KVM/模拟器参数，移除重复wait-for-device/boot flag的第二套预算。
- 每轮安装、身份instrumentation、无障碍批准之前依次检查两端，单端90秒总预算；异常沿原收集/traceback/run-status失败路径传播。原8基础+3音量+2PiP共13轮不变，不在业务中途恢复或重跑。
- 新增4项mock核验两端来源/目录、首端与次端失败传播以及前置调用确实在收集try内且早于安装。335的42项mock、原13项PiP、14项音量和4项结果优先级测试通过，总77项。
- YAML解析、全部显式bash脚本语法、顺序与未涉及job结构比对通过；media cancel-in-progress:false不变。首次Python text管道转换CRLF影响bash -n，仅改为bytes输入复核，仓库实际文件均LF，diff检查通过。

本机未执行ADB、模拟器、应用、媒体或任何编译。新候选真实系统健康、完整双端13轮与PiP尚待云端执行。
