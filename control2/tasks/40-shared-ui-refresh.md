# 新增用户要求：共享四导航、深色卡片与多身份线路界面

先读根 control2/UI-REQUIREMENTS.md 全文，以最新用户要求为准。根 C:/Users/HEI/Desktop/MoFo-Remote(2)。本任务需等32应用修复完成并被主代理确认后才派发，避免AccountStore重叠。你修改Chenova-Oreach/app/src/commonMain、commonTest及必要app/build.gradle.kts；不得改engine、Android/Desktop壳、root design-preview或任何workflow。报告control2/reports/40-shared-ui-refresh.md。用户已授权动手；不得git写/本地编译/调用子代理/联系运行中代理；所有shell fastctx on hei1491，exec首行 // @exec: {"max_output_tokens": 60000}。

先阅读现有App、domain、ui、32修复报告，再写简短本轮方案到报告，检查diff行尾。按UI-REQUIREMENTS实现四导航（我的设备/远程协助/服务器/我的）、默认深色、miuix卡片下沉、渐变磨砂；参考图位于.local/ui-references可view但不能上传。使用design-system skill C:/Users/HEI/.codex/skills/design-system/SKILL.md，按其共享tokens方式应用到Kotlin，不引入无关Web组件。实际miuix源码在.temp/miuix，API按0.9.4核对；不要照main分支猜新API。

实现可测试的多身份状态模型、官方>自建>TS默认优先级+手动展示选择、独立连接线路选择模型与UI，延迟区分对象/时间戳/不可达，选择只对实际可用线路生效。真实backend登录/设备列表读取保留并接通现有EnginePort，不用预览数据填充真实App。TS和标准传输功能正在另行集成，若当前缺engine operation定义需在报告给准确请求响应contract和待接线点，UI显示当前真实能力不可用；不能硬编码假成功。不要为了用户名展示明文保存密码；沿用SecretStore令牌隔离。已修复的logout取消安全和Android生命周期不要回退。

页面模块化，不要集中几千行一个文件。补对应真实domain状态测试，不需要测试每个样式常量。主代理云端编译验证。原型直接包含commonMain，保持Wasm可编译（Clock用kotlin.time、无JVM类）。完成提供改动清单、接口新增、尚待引擎接线和云端测试命令。若使用组件的磨砂API跨平台受限，按规范安全降级且记录。
