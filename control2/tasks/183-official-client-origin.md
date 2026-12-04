# 任务183：Windows/Android 官方后端入口接入 p2p.chenl.ing

辰林已授权部署 CF 官方控制面至 https://p2p.chenl.ing，需让正式客户端有真实官方入口。根只 C:/Users/HEI/Desktop/MoFo-Remote(2)，Oreach dev2；main/dev/main2不动，禁止读写另一组。

先写方案到本文件并核对既有实现/CRLF/diff，读 PLAN、control2/DECISIONS.md、CLOUD-ONLY.md、reports/170-preview-ui-handoff-audit.md 与 Oreach app/commonMain、androidApp/desktopApp 构建配置。官方 origin 已有 OREACH_OFFICIAL_ORIGIN 可配置，请找实际链路，正式官方构建默认 origin=https://p2p.chenl.ing，同时保留自定义配置、未登录显示、官方>用户服务器>TS默认身份优先级、用户手动覆盖与已有安全 origin 校验。不要加入演示账号/密码，不自动注册登录，不把未实际登录显示为登录。

## 实施方案（先核对后编辑）

1. 保留现有平台注入路径：Android 继续由 `oreachOfficialOrigin` 构造 `OFFICIAL_ORIGIN`，Windows 继续由正式资源 `oreach-platform.json` 的 `official_origin` 创建官方 profile。
2. Android Gradle 属性默认值设为 `https://p2p.chenl.ing`，显式 `-PoreachOfficialOrigin=...` 仍优先；Android hosted workflow 的 release/debug 两个 origin 配置都用已有仓库变量 `OREACH_OFFICIAL_ORIGIN`，缺省时回落至该官方域名。
3. Windows hosted 正式打包 workflow 在现有 `OREACH_OFFICIAL_ORIGIN` 变量缺省时回落至相同官方域名；有效自定义值原样传至已有 HTTPS 校验和资源生成流程。
4. 只改 `androidApp/build.gradle.kts` 与 Android/Windows 正式构建 workflow 中对应 origin 行；不改 shared identity、profile、安全存储、engine、媒体 workflow 或预览。未登录仍由现有账号状态决定，不新增凭据或自动登录。
5. 编辑前确认上述目标文件是 LF；完成后只运行本机静态/Python fixture，核对默认值、显式覆盖链、两平台 workflow 注入、HTTPS 校验和限定 diff/行尾，不调用 Gradle/Kotlin/Android/Windows 构建或运行。

准确实现范围：`Chenova-Oreach/androidApp/build.gradle.kts`、`Chenova-Oreach/.github/workflows/android-control2.yml`、`Chenova-Oreach/.github/workflows/windows-control2.yml`。交付报告：`control2/reports/183-official-client-origin.md`。

独占允许改 androidApp/build.gradle.kts、desktopApp/build.gradle.kts、相关正式构建 workflow 中仅origin配置行、共同配置源（如需要先在本任务声明准确文件）。不得改 android security/**、AccountStore/logout、engine/Cargo*、transport pin、media-control2.yml、release_media/**、design-preview/**；这些有别的工作。如果必须碰冲突文件，只报告必要接点给主代理。使用已有配置机制并保持测试注入可用。

只允许本机静态/纯Python文件fixture，所有 Kotlin/Gradle/Android/Windows/app编译及运行都由 GitHub-hosted。不得本机安装/运行Sunshine/Moonlight，不得 rm -rf，不得读密钥值。根据现有测试规模做必要验证，不写无意义镜像测试。最后写报告 control2/reports/183-official-client-origin.md，列修改路径及具体校验结果/hosted待验。不得提交/推送/派下级代理/打扰别的代理。重要决策建议报告给主代理由主代理发 Issue。
