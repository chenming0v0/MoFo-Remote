# 339：接通正式根回归的云端正负对照

辰林授权继续工作、temp工作树和子代理。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，先读CLOUD-ONLY、310/333/334报告与任务。334已完成并关闭，其4文件已整合根dev615ef9a：实际PhoneApp/DesktopRoot首次组合后两轮来源更新测试。主代理继续整合Android/PiP和设备就绪，你独立接云端旧/新对照，避免再次出现“模型测试通过而正式根停滞”未被测试捕获。

从父仓当前dev建 .temp/agent-worktrees/root-339-regression-contrast，分支codex/root-regression-cloud-contrast。原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先在父仓control2/reports/339-root-regression-cloud-contrast.md写方案、HEAD、写集与换行检查。当前根shared-ui-contract未提交还有RemotePipPresentationTest/ComposeRootStateRegressionTest新增，由主代理负责，禁止覆盖。

独占写集：新增 .github/workflows/root-state-regression-control2.yml，design-preview/scripts下新增小型root-state-regression编排/验证及必要纯Python回归。主prototype-control2.yml、build.gradle、334测试与生产shared、合同、gitlink、已有148/111/64门槛只读。脚本要真实调用现有wasmJsBrowserTest；查证当前Gradle/Kotlin任务如何精确筛选ComposeRootStateRegressionTest，不假定CLI存在。无须重复所有浏览器视觉验收。

云端任务执行方案：精确checkout root/gitlink并校验来源、固定版本依赖/Chromium；先运行当前两个正式根回归并要求2成功0失败跳过。再在该独立job的临时副本中只把两处快照声明恢复成旧`val snapshot by runtime.state.collectAsState()`，运行相同测试，必须两项在“继续传播到正式页面模型槽”的语义断言失败，运行态槽确已前进。编译错误、缺依赖、0测试、超时在其他阶段、测试未实际执行不能算负对照成功。最后恢复原源字节并核验Git diff；报告记录source/run/attempt/gitlink、原始与变异文件hash、两轮XML/日志及退出码与断言。独立job不发布产品或视觉包，不让变异源码/测试产物进入主预览来源证据。

优先workflow_dispatch加相关源码paths的push触发，使用dev/main分支策略，云端超时明确、失败保留证据。任务不运行测试、不推送/dispatch，交主代理整合后云端执行。无须新增服务Secrets或本机环境。可复用已锁Wrapper与现有CI设置，禁止取消其他正在运行的prototype工作流。

必须编写临时Python文件/内存/mock验证脚本并有意义回归，覆盖两正向成功、两个指定负向断言、其他失败/0测试/缺文件拒绝、异常必恢复原源码与来源hash。务实只处理此严重历史缺陷的验证，不做泛化大框架。本机禁止Gradle/Kotlin/Node/浏览器/应用/媒体/任何编译，只允许Git/Python文件/静态/hash/mock。

不要派生/联系代理，不修改主checkout，不推送/dispatch，不clean/reset--hard/rm-rf。限定路径commit --only，英文前缀中文专业正文。最终给SHA/路径/CI入口/静态验证/实际云端待验，工作树干净。
