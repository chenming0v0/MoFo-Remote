# 354：处理云端模拟器下载归档失败

主代理执行。当前完整媒体run46734165393/sourcefdd9536的android-abi job142963309534在模拟器安装阶段失败：SDK manager报告“Android Emulator: Error on ZipFile unknown archive”，实际ABI测试尚未启动。Android两ABI原生依赖已构建成功，既有同配置曾运行通过。

读取精确job日志并保存；对此下载/安装失败只定向重跑一次该job，保留Windows和其他长构建。若GitHub不允许运行中重跑已结束job，记录限制待整轮结束后再定向重跑，不取消正在运行的任务。不能忽略ABI门槛或把环境失败记成通过。本机不运行SDK/ADB/模拟器/编译。
