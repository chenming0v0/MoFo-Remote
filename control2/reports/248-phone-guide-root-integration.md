# 248：手机引导根挂载

PhoneApp正式装配SecretGuideSeenStore、GuideRegistry、GuideTargets，以LocalPhoneGuideTargets供页面注册；PhoneGuide.kt提供同包Modifier.guide。四导航在PhoneShell注册NAV_ASSIST/SERVERS/ME。页面及弹窗具体目标由245补齐。

PhoneGuideScenes只创建/移除自己的展示弹窗；登录、线路、账号场景沿当前真实state，不发连接/登录/授权动作。GuideHost按实际页面及身份选择步骤，已读随SecretStore保留，重看清除记录并马上启动；无当前目标时返回设备首页。引导层移到PhoneModalHost之后，弹窗spotlight能显示在最上层。

会话内引导暂由243完整会话挂载后接其目标/control center；当前普通页面引导在媒体会话期间禁用。桌面持久化需246完成后主代理接DesktopModel根，避免并行改动。

验证：主代理scratch/248-guide-static.py通过4文件tree-sitter Kotlin AST/LF、层顺序、持久化、三场景所有权状态重放与重看导航。git diff --check通过。实际Compose引导、重启已读及深浅色截图仅由云端验收。
