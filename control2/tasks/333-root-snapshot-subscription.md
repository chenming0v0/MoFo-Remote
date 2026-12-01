# 333：修复正式手机与桌面根组件快照停滞

主代理执行。310已完成并退出，正式共享源码此前只读，当前由主代理修复。先读310完整报告/两份证据、CLOUD-ONLY、DesktopApp.kt与PhoneShell.kt。基线Oreach4e87e8d8d58503378e53e4d22c9e65d9f629e328，初始dev工作树干净、两目标LF无CRLF。独占写集仅app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopApp.kt及ui/phone/PhoneShell.kt；328的PiP和329/330写集不相交。

证据：root fa46381两次云端259共享测试通过，但148交互31过117失败，全部卡双快照boot门禁；实际UiRuntime已经获得4台设备，页面model停旧快照16–21秒。当前`val snapshot by runtime.state.collectAsState()`只在SideEffect和内层内容lambda被读取，根组合未对State.value订阅，外层applySnapshot不持续触发。

方案：两处声明改为`val snapshot = runtime.state.collectAsState().value`，保持既有SideEffect/主题/输入/系统设置与挂载。不扩大timeout，不减观测槽，不改真实业务数据。先记录报告/源码和diff，精确2路径commit --only，然后统一推Oreach dev，更新根gitlink和310证据并preflight后推root触发原148/111/64门槛。另开持久任务补真实Compose根状态传播测试；现有手工applySnapshot模型测试不覆盖重组接缝。

本机只做文本/Git/Python静态/归档；所有Compose/应用/浏览器编译运行云端。保存原WIP，不clean/reset--hard/rm-rf，四个PR继续草稿。实际新SHA运行成功前只记录代码修复完成。
