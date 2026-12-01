# 269：正式登录页真实能力文案

主代理执行。已核对手机与桌面登录源码和Onexus OpenAPI：官方部署是HTTPS账号/设备/信令控制面，不承担UDP打洞或媒体中继；账号API只接受username，不接受邮箱登录。桌面正式登录页仍残留“只做打洞”，双端输入提示仍为“用户名或邮箱”。方案：仅改DesktopAuthDialogs.kt和PhoneAuthModals.kt内相关文字，沿用已审阅手机说明，不变动布局和业务行为；先核对LF/当前diff，精确替换，git diff --check后限定路径提交。不增加测试，不本机运行编译或应用。

原型modal-auth.js的注册按钮本身为stub，227报告第199行也明确记录；保持原有项目验收范围，不把该原型占位误列为此次移植遗漏。真实平台tablet/pinch/capture仍须继续列为能力缺口，不称已完成。
