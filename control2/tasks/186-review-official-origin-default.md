# 任务186：复审正式客户端官方控制面默认 origin

根 C:/Users/HEI/Desktop/MoFo-Remote(2)，只读复审 Oreach dev2 的 task183。先读本任务、tasks/183、reports/183，以及 PLAN、DECISIONS、CLOUD-ONLY、报告170，再精读下列准确文件和当前 diff：
- `Chenova-Oreach/androidApp/build.gradle.kts`
- `Chenova-Oreach/.github/workflows/android-control2.yml`
- `Chenova-Oreach/.github/workflows/windows-control2.yml`
- 正式配置消费端（Windows oreach-platform.json生成/Android OFFICIAL_ORIGIN）及现有 origin 校验的必要代码。

检查官方默认 URL 是否安全规范、所有 release/debug 与生产Windows正式包路径都得到正确值、仓库变量为空/自定义时表达式语义符合计划、Gradle 属性覆盖没有被丢失、配置未自动注册/设置登录状态/显示假身份，身份来源顺序与自定义服务器/TS完全保留。使用临时纯Python脚本做值覆盖与 YAML注入合同回归；不运行 Gradle/Kotlin/Android/Windows/应用/媒体。关注现实的工作流注入/类型或配置接缝，理论极端URL端口不必扩写。

只读不得修改产品代码、不提交推送，不派下级代理、不联系其他代理。结果写 `control2/reports/186-review-official-origin-default.md`，含路径/行号、复现结果、必要实质修复建议、hosted待验结论。任务183产品 diff 是三个文件、四个替换，尚未提交，Oreach工作树包含其他差异，禁止覆盖/清理。
