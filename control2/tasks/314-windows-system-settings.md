# 314：接通 Windows 自启动和防休眠两个真实设置

辰林授权按高保真原型补齐实现、继续工作、temp工作树和子代理。先读CLOUD-ONLY、本任务、288全量审计、原型 C:/Users/HEI/Desktop/MoFo-Remote(3)/js/desktop-pages.js 相关常规设置以及当前DesktopRoot/Model/Window源码，先写方案/HEAD/owner/LF/diff到父仓control2/reports/314-windows-system-settings.md。原型只读。父仓 C:/Users/HEI/Desktop/MoFo-Remote(2)。从Chenova-Oreach当前dev创建.temp/agent-worktrees/oreach-314-desktop-settings，分支codex/oreach-desktop-system-settings。

现状：DesktopSettingsPage.kt:51-52明确未接入；DesktopModel.prefs固定值且所有setter都unsupported。desktopApp已有JNA/JNA-platform5.19.1。任务只补Windows两个实际设置，避免继续给用户摆假开关。默认状态必须读取真实平台/已保存用户意图，在用户切换成功后才回填；不可用/失败要准确显示，不能影响登录、远控和其他设置。

独占app/src/commonMain/.../ui/desktop内DesktopSettingsPage.kt、DesktopModel.kt、DesktopApp.kt及必要新独立desktop settings合同/状态类；desktopApp/.../desktop/DesktopWindow.kt、必要新system settings模块与对应commonTest/desktopApp test。UiRuntime/UiContract/UiSnapshot/UiActions、原型preview/workflow、Android、媒体sink/ABI/vendor/锁只读。优先用默认Unavailable的独立平台port传入DesktopRoot，别为这两个Windows选项改全部共享业务合同。若超过写集必须报告具体依赖，不踩其他代理。主代理/312在音量与媒体，310在根仓preview，311在Onexus。

自启动：仅当前用户，不要求管理员。识别已打包应用的真实launcher并正确引用含空格/中文路径，若开发/JVM运行无可靠启动命令则明确Unavailable。用既有官方平台API如HKCU Run保存明确产品条目，读取并核验自己的值，关闭只删除属于本应用的那条；不要覆盖其它应用值/用户启动参数，不写测试runner的持久自启动。状态重启后应反映系统当前值，而非仅UI偏好。

防休眠：应用运行期间用户启用才持有Windows系统执行请求，可用PowerCreateRequest/PowerSetRequest或同线程SetThreadExecutionState，解释/实现选择写入报告；必须有确定owner和关闭释放，不在协程线程之间留下线程绑定请求。只影响系统休眠，不擅自锁屏/改电源计划/阻止用户主动休眠。系统API失败不显示成功；关闭窗口/异常cleanup释放，后续启动按持久用户选择重新请求并准确回填。测试/preview默认Unavailable，不对本机系统作实际修改。

编写有意义common/fake-port回归验证真实请求前后的busy/结果/错误与回填、不可用状态、退出释放和失败恢复；新增Windows云端测试验证临时HKCU fixture项、路径引用与实际power request acquire/release，使用独立随机测试键并finally恢复。不在本机执行这些平台操作、Java/Gradle/编译/应用。仅Python文件/mock静态与真实来源审查允许；云端执行类/入口交主代理接线，不能冒称测试通过。务实处理现实边界，模块化避免大文件，不引入理论安全框架。

禁止派生或联系子代理、不推送/dispatch、不git clean/reset --hard/rm-rf。只在隔离工作树写代码，精确路径commit --only，专业英文前缀中文正文；最终报告完整路径/提交SHA/实际验证与云端执行步骤。主代理统一整合。
