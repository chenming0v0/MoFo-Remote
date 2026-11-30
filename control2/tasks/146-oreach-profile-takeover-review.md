# 任务 146：Oreach 服务器身份与 profile SecretStore 接手复核

## 背景与目标

接手旧任务 119/123/128/134/138/140/141 的共享服务器线路身份优先级、profile 自建账户密码安全存储/显示，以及移除 profile 的失败清理语义。之前独立审查指出 Engine 撤销失败时本地清理、复合失败诊断和非空状态断言等问题已有修复；复审还记录取消路径没有专门的 `removeSelected()` 回归用例。需要针对真实实现和现有 commonTest 判断该缺口是否影响实际行为，补齐值得覆盖的测试或修复，并准备新 SHA 的 hosted 验收。

## 必读与路径

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；只操作 `Chenova-Oreach` 的 `dev2` 工作树。读取根 `control2/tasks` 与 `control2/reports` 中 119、123、128、134、138、139、140、141；读取 Oreach `composeApp/src/commonMain`、`composeApp/src/commonTest` 中服务器页/身份选择/profile 清理/SecretStore 相关源和测试，并核实 Android Keystore 与 Windows DPAPI 实际绑定。参考源码路径为当前 MoFo-Remote(2)/Chenova-Oreach，不访问另一组。

## 独占写入范围

允许修改 Oreach `composeApp/src/commonMain/**`、`composeApp/src/commonTest/**` 内与 profile 管理、身份优先级、安全 SecretStore 相关的文件，以及任务146与报告146。不得修改 Windows/Android media-native、Rust/CF/Ornova、根仓设计预览/交付/workflow、其他 task/report、`main`/`dev`/`main2`；不提交推送，不联系或派生代理。

## 核对与实施方案

先检查分支、目标路径实际 diff/行尾，并在报告里写实施方案。再复核：

1. “我的”身份默认优先级是官方账号 > 用户自建服务器账号 > Tailscale 名称；未设置登录时明确显示未登录，用户可手动覆盖显示来源。
2. 用户服务器密码只写入 profile 独立加密 SecretStore（Android Keystore AES-GCM、Windows DPAPI）；UI 默认隐藏、主动操作才显示；日志、状态对象、导航参数和测试报告不泄露密码。
3. 删除当前 profile 时，Engine revoke 即使失败仍完成本地 token/password/config/state 清理；同时保留其他 profile；timeout 与复合失败 notice 能同时说明远端/本地结果。
4. 查看当前取消语义和清理顺序。若 `removeSelected()` 在取消竞态下确实可能遗留本地凭据或把 ProfileConfig 留在 UI 状态，则增加最小 commonTest/修复；若只有理论风险且 `NonCancellable` 顺序已保证真实清理，报告说明现有保证，不为测试数量增加脆弱 fixture。
5. 核对共享 UI 测试是否与当前 preview 合同兼容；本任务不修改 root preview。

允许用 Python/静态扫描与格式/行尾检查。根指令要求所有应用构建和项目测试只在 GitHub-hosted runner；本机禁止 Gradle、Kotlin/Compose 构建、Android/iOS/Windows 应用、Rust、媒体及 Sunshine/Moonlight。不得宣称未运行的 commonTest 通过。若发现必须依靠 Gradle 才能确认的行为，应以源码状态/受控静态证据呈现，随后注明待新 SHA 的 hosted job。

## 务实原则

修复会在真实撤销失败、profile 删除或取消时泄漏/误删身份和凭据的问题。只列实际影响；不扩写理论竞态，不重构整个身份体系或密码学实现。

## 最终交付

报告写清行为链、测试覆盖、静态检查及准确输出、未跑的 hosted/commonTest 验收。不得提交/推送，保留所有既有差异。
