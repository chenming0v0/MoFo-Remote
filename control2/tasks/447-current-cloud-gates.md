# 447：父集成当前云端三个实际失败

用户已授权持续实现、提交和推送dev。只按control2/CLOUD-ONLY.md在本机做源码/Git/Python文件或内存验证，所有编译和媒体在GitHub-hosted运行。不得删除WIP。

基线Oreach=ac94767cf3ff850fbe13a6885c845d7493f07a4a。原始证据在父scratch：447-native-08fc.log、447-mtu-08fc.log、447-engine-c2.log；对应media46779059867/08fc7ff和engine46778309869/c2e50e4。

修改前方案：
1. mode_probe/test_delivery.py保留原80方法、26配置方法及5新增配置方法门槛，将实际源码新增6当前流+8队列+2Mapper纳入精确96总数，保持95普通通过与1原云端条件跳过。检查新增16方法的缺失/失败/跳过被拒绝，不能删数量断言。
2. 逐字审阅windows_sunshine.py相对来源基线0fbcc7c的diff；已确认仅controlled_host_integration由2变3，原下载/Opus/ENet/包化逻辑不变。仅重绑upstream-evidence.json该文件真实SHA256，保持其余来源、受控补丁实际输出、1320/900/1040门槛与漂移拒绝。
3. stream_ack_writer.rs普通--lib单测缺专用OREACH_ACK_TEST_DIRECTORY。显式环境变量仍保留证据；没有环境时使用随机独占临时目录，结束只删除自己创建的两文件与空目录。原overflow/dropped2/count1/failed封存/no pending断言不变。集成专用测试需要的云端身份环境仍由其workflow提供。
4. 444已全文审阅、六源hash逐Git blob核验并关闭。拣选50fcbfd9：SDL失败EVENTS资源回收与独立严格Rust日志解析，原1+1+12和probe全部门槛保留。
5. 精确diff/LF/静态/相关Python回归后提交，只在同一整合候选推送后做真实云端复验；本地文件测试不可当媒体成功。

父写集：上述三个文件、444已交付六文件、必要自身报告。443接线与生产endpoint/workflow交448独立工作树；442 UI、446 Kotlin模块仍独占，不改、不发运行消息。
