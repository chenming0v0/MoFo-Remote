# 405：原型前置测试夹具同步准备

真实根81983ef/run46753908563、PR46753919859在Python preflight失败；test_verify_domain的成功XML漏381新增的两类，当前本地391另增加第三类。实际verify_matrix必需门槛正确，应补成功夹具及逐类缺失负例。

父任务先写同名任务并确认现源码/LF。为尊重375仍运行中的scripts写集，未修改该文件：候选补丁与复现位于C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/405-domain-fixture.patch。

原六项回归在内存中复现一项失败；补齐三类、计数4→7、缺失子测试覆盖所有五个preview类后六项全过。进一步使用同一候选内存模块运行完整scripts/test_*.py集合：65项，0failure/error/skip；审计钩子禁止真实子进程和网络，临时目录全部在scratch。源文件SHA057a7d364cb7cade122e56f46c92ddbd8bdb62748c083f968528e17dd619e993保持不变。

等待375最终交付/全文复审/关闭后核其实际diff，再应用本任务单文件增量，运行实际源65项并随根新gitlink统一推送。当前尚未应用/提交补丁；不计为真实浏览器通过。


375已最终交付并关闭后，主集成实际应用候选单文件补丁；全部65项源文件Python门禁0失败/错误/跳过。375新QA已整合46cd394/72df4aa，168交互/157图计划保持，新增真实JS/可达性待下一云端。根gitlink需随本批提交后再跑require-clean-source预检。
