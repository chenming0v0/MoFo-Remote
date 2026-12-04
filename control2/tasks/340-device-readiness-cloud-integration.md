# 340：整合双AVD设备就绪检查

主代理执行。335/328均已交付并关闭，已完整读取335三个源码模块、42项mock结果、旧8场景取证和接线说明。Oreach当前dev已本地整合PiP13轮和335helper，工作树干净，目标workflow与cloud_pair.py为LF，改前diff检查通过。

实施范围：.github/workflows/media-control2.yml中仅source-check的helper纯Python回归与android-host-pair启动；tests/media/app/android/cloud_pair.py前置设备检查接线及对应小型mock回归。先启动host并完整检查，再启动client并检查；保持KVM/API34/ABI/image/模拟器参数，去掉重复boot超时预算，保留动画配置和API校验。每轮在安装/identity/批准前检查双端，失败进入原收集/失败终态，不自动重跑业务、不放宽审批/媒体/UI门槛。保留13轮和media并发cancel-in-progress:false。

本机只编辑/Git/Python AST/内存mock；不执行ADB/应用/模拟器/编译。验证source绑定、顺序及失败传播，并跑既有PiP/音量/结果回归，限定路径提交。后续统一推dev，等待同SHA真实双端结果。原WIP保留，不clean/reset--hard/rm-rf。
