# 89：修复标准TURN真实互通验收

根C:/Users/HEI/Desktop/MoFo-Remote(2)，后端Chenova-Onexus/dev2当前1239141。先读CLOUD-ONLY、报告76、本任务，写方案核对源码/diff/LF。只此对照组；禁止main/dev/另一目录；不Git写入、不发Issue、不联系/派生代理。本机禁止编译和运行后端/测试程序，Python只文件静态；云端运行由主代理提交调度。

独占Onexus的selfhosted/**、tests/relay*、tests/tui*、ci/relay*及本报告。不要改依赖/lock/OpenAPI/Worker/workflow。87正在其他仓实现标准TURN客户端，不与其并行改公共接口；发现合同问题报告建议。

真实云端46270211194，sha12391418c845d1e2681e35f77d466199683a8a38，Windows构建通过、Linux编译/普通测试通过但独立aioice标准TURN网络测试失败。完整日志在父仓.local/control2-ci/onexus-46270211194.log。tests/relay_runtime.py:34 datagram_received的message.attributes['DATA'] KeyError，随后queue超时。先获取同run实际artifact或读取现有日志追溯是测试对空DATA错误还是服务端协议问题。不能删掉空数据/边界测试、不能虚构解析或换成自制TURN。基于固定webrtc-rs TURN0.17.3、aioice标准客户端修复真实问题并检查数据面撤销/60s准入/权限/刷新/到期。缺失DATA的合法性查RFC或上游实现，记录依据。

保持源码模块化，回归必须覆盖根因、真实UDP、会话批准及撤销。仅新增必要测试源码，不本机执行。完成报告control2/reports/89-onexus-turn-cloud-fault.md，精确文件、根因、实际静态结果和云端待验。测试通过只能来自真实云端，不改成功门槛。
