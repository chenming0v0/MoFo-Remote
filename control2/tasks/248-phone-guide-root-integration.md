# 248：手机引导正式挂载与已读持久化

主代理执行；遵守CLOUD-ONLY。原型只读C:/Users/HEI/Desktop/MoFo-Remote(3)。源码工作树.local/wt/ui；独占PhoneShell.kt和新增PhoneGuide.kt；不修改245持有的PhoneModel及业务页面、不修改246桌面范围、243会话范围。已检查240根参数和GuideHost/242存储，源码LF。

方案：PhoneApp用现有SecretStore装配SecretGuideSeenStore、GuideRegistry、GuideTargets、GuideController，并通过phone.LocalPhoneGuideTargets给B页面的Modifier.guide提供注册。PhoneGuideScenes只打开自己拥有的展示弹窗，不发登录/连接/授权动作，关闭时不删用户弹窗。按真实导航/身份映射GuideScreen，调用已有GuideHost；重看立刻清已读并启动，必要时返回设备主页。引导层必须在弹窗之后绘制，确保spotlight能够覆盖场景弹层。原型四导航目标在PhoneShell注册。完整会话的目标与control center由243完成后单独集成。

验证：Python AST/源码结构与状态夹具复核场景打开/切换/关闭不影响用户弹窗、导航映射、重看与存储、层顺序；Kotlin实际编译/渲染只云端。显式只提交本任务两个源码，报告control2/reports/248-phone-guide-root-integration.md。
