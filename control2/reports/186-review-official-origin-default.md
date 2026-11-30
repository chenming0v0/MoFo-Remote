# 任务186：正式客户端官方 origin 默认值独立复审

## 结论

复审通过。task183 的 Android 与 Windows origin 接线符合计划；默认值为 `https://p2p.chenl.ing`，非空自定义 HTTPS origin 沿既有配置链传递。未发现需要阻塞合并的现实缺陷，无产品修复建议。

复审范围严格限定 task183 的三个产品文件。Oreach 当前在 `dev2`，HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`；这三个文件有 task183 未提交修改。工作树还包含其他任务的未提交变更，本复审没有编辑、暂存或清理它们。

## 配置链核对

| 平台/路径 | 静态依据 | 复审结果 |
|---|---|---|
| Android Gradle 默认及校验 | `Chenova-Oreach/androidApp/build.gradle.kts:13-15,32` | 未提供 `oreachOfficialOrigin` 时取 `https://p2p.chenl.ing`；显式 Gradle 属性仍优先。已有 HTTPS origin 正则校验保留，受限字符集也避免生成 `BuildConfig` 字符串字面量时被引号或反斜杠打断。 |
| Android 正式 release | `.github/workflows/android-control2.yml:143-151` | release matrix 分支设置 `OFFICIAL_ORIGIN` 回落值，并通过原有 `-PoreachOfficialOrigin` 送入 `:androidApp:assembleRelease`。 |
| Android debug/instrumentation | `.github/workflows/android-control2.yml:152-156` | debug 分支使用相同回落表达式和 Gradle 属性，送入 `:androidApp:assembleDebug` 及 instrumentation 构建。 |
| Android 运行时消费 | `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/AndroidPlatformConfiguration.kt:19-27` | `BuildConfig.OFFICIAL_ORIGIN` 非空时仅构造官方服务器 profile 并交给引擎；地址本身不构成登录身份。 |
| Windows 正式配置生成 | `.github/workflows/windows-control2.yml:158-171`；`scripts/release_media/windows.py:41-56` | Windows 构建步骤把同一个回落值传给 `windows-stage.py`；stager 校验 HTTPS origin，并将值写入正式 `oreach-platform.json` 的 `official_origin`。空值仍会写为 JSON `null`。 |
| Windows 安装资源消费 | `desktopApp/build.gradle.kts:65-71,95`；`desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopPlatformConfiguration.kt:34-45` | 正式资源校验要求 `common/oreach-platform.json` 存在，Compose 资源根收集 `common`；运行时读取安装根 `resources/oreach-platform.json`，非空 origin 才创建官方 profile。引擎现有 `configure_official` 还会通过 `backend::target(origin, "/v0")` 校验并规范化目标（`engine/core/src/control_plane/mod.rs:63-70`）。 |
| 正式发行调用关系 | `.github/workflows/release-media-control2.yml:71-85` | 正式候选构建 workflow 调用上述 Windows 与 Android reusable workflows；没有发现绕过它们的第二条 APK/EXE 正式打包入口。 |

## 登录、身份与命令注入检查

Android 和 Windows 修改只提供官方服务地址，没有加入账号、密码、token 或自动注册逻辑。`AccountStore.load()` 只恢复 profile 与已保存 token 的索引（`app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt:41-53`）；首次登录要显式调用 `login(username, password)` 并校验 `/v0/auth/login` 响应后才接纳身份（`:178-201`）。启动刷新只验证已有 token（`:212-223`），因此新加入的官方地址保持“未登录”。

身份自动顺序仍由 `Identities.kt:4-5,21-31` 的枚举顺序和有效身份排序给出：官方、自建、Tailscale；有效手动置顶仍优先。task183 没有改动 profile、TS 或身份选择代码。

三个 workflow 值先经 GitHub `vars` 表达式放入 `OFFICIAL_ORIGIN` 环境变量；Bash 和 PowerShell 命令都以引号传递变量，值没有被拼进 workflow 源码或再次作为 shell 程序执行。构建/stager 的 HTTPS 校验会拒绝非 HTTPS 或带路径的值。检查未发现现实的 workflow 注入或参数拆分问题。

## 临时合同复现与静态验证

用纯 Python 临时值替换、PyYAML `BaseLoader` 解析三份 workflow，并在系统临时目录写入/回读 Windows 资源 JSON；临时目录自动清理，没有改产品文件。

- YAML 合同：确认 Android release、debug、Windows stager 三个精确步骤的 `if`、`env`、Gradle/Windows 参数与发行 workflow 调用关系。
- 变量替换：未设置、空字符串、显式官方域名、自定义 `https://self-host.example:8443` 共 4 种仓库变量输入；前两种回落至官方域名，后两种保留原值。Gradle 显式覆盖链与 Windows JSON 消费链均复现通过。
- 校验合同：默认及自定义 HTTPS origin 通过既有格式；`http://` 与含路径 origin 被拒绝。显式传入空 Gradle 属性仍可按既有机制关闭本地构建中的官方 profile；正式 workflow 在仓库变量为空时已先完成官方值回落，不受此项影响。
- 身份合同：用例复现官方优先、自建次之、TS 最后、有效手动置顶优先及无身份时返回空；源码锚点与上述结果一致。
- 三个产品文件均为 LF 且以换行结束；限定产品 diff `git diff --check` 通过，当前 diff 为 4 行新增、4 行替换。
- 没有运行 Gradle、Kotlin、Android、Windows、应用或媒体构建/测试。

## Hosted 待验

task183 改动仍未提交，当前 `dev2` HEAD `7e098535ca24a7b35610494f42b936c0c611a193` 不包含这些文件差异，因此没有可归属到 task183 修改的 GitHub-hosted 构建证据。需在合入这三个文件后的新 `dev2` SHA 上运行 `release-media-control2.yml` 的 build 模式，确认 Android arm64 release、Android debug/instrumentation 与 Windows 正式安装包工作流成功；并核对候选产物里的 Android 官方配置和 `resources/oreach-platform.json` 默认值。此项是构建/封包验收待办，不影响本次静态复审结论。
