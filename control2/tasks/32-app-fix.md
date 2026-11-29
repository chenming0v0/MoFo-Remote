# 首轮应用集成CI与审查修复（审查23完成后才派发）

根目录C:/Users/HEI/Desktop/MoFo-Remote(2)，仅修改Chenova-Oreach，报告control2/reports/32-app-fix.md。先读12/13/14/15-implementation.md、23-app-review.md、CI-STATUS.md和.local/control2-ci日志。必须在23审查完成之后才改。禁止git写操作/本地编译/子代理；shell全部fastctx on hei1491，functions.exec首行 // @exec: {"max_output_tokens": 60000}。

修复真实失败：setup-android@v3默认packages含已移除tools，所有三处显式packages: platform-tools；Windows生成绑定旧--library参数改为UniFFI0.33库文件位置参数；确认JVM17与miuix Java21是否实际冲突，需调整统一合同/三个模块而不是单边（主代理处理合同）；独立审查23报告所有现实阻塞问题。Ornova serde冲突由协议代理31统一，Oreach不要降低精确依赖。需保留真实失败而非关闭lint/tests。

引擎用户消息上限495、协议DATA512需统一说明。现在Ornova listener pending跨accept保留且支持close，取消监听可使用短timeout减小关停延迟。若审查提到状态/客户端信任或权限真实bug一并修复且有针对性测试。

初次引擎锁文件由CI生成，Android release无lock失败是有意门禁；主代理会取lock固定Ornova rev并提交，不可绕过正式发布lock要求。Windows失败证据上传应在早期工具安装失败时也有有效run摘要，不让缺日志另造伪错误。不能修改根workspace其他代码。完成报告具体改动和云端需跑的检查。
