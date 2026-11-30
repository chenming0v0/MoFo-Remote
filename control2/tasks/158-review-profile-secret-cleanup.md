# 任务158：Oreach profile 身份优先级与本地密钥清理独立复审

## 目标

独立复审任务119/123/128/134/138/140/141/146的 commonMain/shared UI 和 commonTest：默认“我的”身份优先级、显示覆盖、官方/自建/TS密码语义、加密SecretStore profile隔离、服务端地址/证书修改导致凭据撤销、移除profile时远端失败/timeout/cancellation和本地清理。任务146增加 `CoroutineStart.UNDISPATCHED` 及立即取消回归；复核其真实协程语义、错误路径和未测试的cleanup失败条件。

## 路径与权限

只读工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach` `dev2`。读取上述任务/报告、`app/src/commonMain`、`app/src/commonTest`、Android Keystore AES-GCM/Windows DPAPI SecretStore实现、UI与Oreach源报告。只写根任务158、报告158与 `.local/control2-ci/review158/**`；不要写commonMain/commonTest、平台UI、预览合同或任何其他路径；不提交推送、不派生/联系代理。

## 审查步骤

1. 记录当前工作树源文件SHA/dirty paths与根preview合同对应hash；逐项核对“官方>自建>TS”的自动显示选择、pin覆盖、未登录、TS无服务端密码。
2. 用源码控制流确认密码是否仅在用户明确查看时读取当前显示profile的 `profile-<id>-password`，不会落进AccountState/DTO/UI日志或旧profile；检查token/profile隔离和修改端点/证书后的状态转移。
3. 检查remove/log out/cancel/revoke timeout路径的执行顺序：远端失败仍清理本地；取消作用域与Dispatcher行为是否能使 `NonCancellable` 任务真正启动；Repository/pin/config/store和UI maps是否一致保留其他profile。
4. 运行针对这些行为的现有 commonTest 仅限当前工具允许运行范围：本机禁止 Gradle/Kotlin构建/test；可运行Python文本/AST静态脚本、hash对照与专门Python模型/fixture。不要声称commonTest通过；新增测试建议仅限报告，不修改源。
5. 审查包括原有功能是否受影响；务实报告可复现、有严重实际结果的缺口，理论上不可能的竞态仅作为建议或不报。

## 最终报告

列exact 文件/函数、身份状态矩阵、密钥生命周期、执行的临时验证及结果，发现等级/影响与新SHA后 `shared-ui-control2.yml` hosted/commonTest条件。只读，不修改实现。
