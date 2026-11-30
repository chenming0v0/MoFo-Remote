# 任务183：Windows/Android 官方后端入口接入

## 结果

Android 与 Windows 正式客户端构建在没有设置仓库变量 `OREACH_OFFICIAL_ORIGIN` 时，默认注入官方控制面 `https://p2p.chenl.ing`。已有仓库变量仍优先，可继续配置有效的自建官方入口。Android Gradle 属性 `oreachOfficialOrigin` 也有同一默认值，显式 Gradle 属性仍可覆盖。

两端保持原有平台可信配置注入和 HTTPS origin 校验。官方服务 profile 的出现只提供地址，不创建登录身份或填入凭据；未实际登录仍显示未登录。自建服务器和 Tailscale 身份逻辑没有更改；身份自动顺序仍为官方、自建、Tailscale，有效的用户手动置顶仍优先。

## 修改文件

- `Chenova-Oreach/androidApp/build.gradle.kts`：将 `oreachOfficialOrigin` 的 Gradle 缺省值设为官方 HTTPS 地址，保留显式属性覆盖和已有 origin 格式校验。
- `Chenova-Oreach/.github/workflows/android-control2.yml`：release APK 与 debug/instrumentation 构建都在仓库变量缺省时回落至官方地址；仍通过既有 Gradle 属性传递。
- `Chenova-Oreach/.github/workflows/windows-control2.yml`：Windows 发行资源暂存步骤在仓库变量缺省时回落至官方地址；仍通过原有正式配置文件生成与 origin 校验路径传递。
- `control2/tasks/183-official-client-origin.md`：在编辑产品代码前记录实施方案和准确文件范围。
- `control2/reports/183-official-client-origin.md`：本交付报告。

## 静态验证

- 12 项 Python 静态断言通过：Android Gradle 默认值与 HTTPS 校验、Android release/debug 两处回落和属性注入、Windows 回落和正式封装入口、默认与自定义 HTTPS origin 格式、身份来源顺序及置顶字段、既有账号流程，以及三个修改文件的 LF 和结尾换行。
- `git diff --check -- androidApp/build.gradle.kts .github/workflows/android-control2.yml .github/workflows/windows-control2.yml` 通过。
- 限定产品 diff 为三个文件、4处替换；没有更改共享身份/账号、安全存储、engine、媒体主 workflow 或预览代码。

## Hosted 验收

本任务未在本机调用 Gradle、Kotlin、Android、Windows 或应用运行。上述默认和自定义 origin 的正式 Windows/Android 编译与包内配置读取，需在包含这些改动的 Oreach `dev2` SHA 上由 GitHub-hosted workflow 验收。没有提交或推送。
