# 258：引导持久化、场景生命周期与真实流程文案

主代理执行，用户已授权继续实施。工作树为 C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui；参考原型 C:/Users/HEI/Desktop/MoFo-Remote(3) 只读。CLOUD-ONLY，禁止本机编译或运行应用/媒体。

方案：确认 DesktopRoot/DesktopModel、DesktopGuideScenes、PhoneGuideScenes 与 GuideHost 实际调用后，将桌面已读状态接入既有 SecretGuideSeenStore，保持无运行时构造可用于测试。引导打开弹窗只展示，不调用会自动 Discover 的业务 openModal。关闭时走既有清密/取消生命周期，仅清理自己拥有的对象；业务弹窗/菜单打开时暂停自动引导。桌面重看在当前页无步骤时回设备页。按实际账号、候选线路、明确批准和首帧状态纠正旧验证码/自动中继文案，保持原型步骤、目标和视觉布局。

仅修改 desktop/DesktopApp.kt、DesktopModel.kt、DesktopGuide.kt、DesktopShell.kt，phone/PhoneGuide.kt、guide/GuideRegistry.kt 及专用 commonTest；不修改252代理持有的 integration、session、Android/Windows 平台文件，不改247预览范围。先检查行尾及 diff，再编辑。验证以 Python 源码/结构和 Git diff 检查为本机边界；持久化重建与场景所有权 Kotlin 测试留云端 shared-ui 执行。定向暂存并提交，报告准确区分本机静态检查与待云端测试。
