# 预览许可与依赖

本预览的自有代码、直接编入的 Oreach 共享 UI 与演示适配层遵循 AGPL-3.0-only，全文见 `AGPL-3.0.txt`。每个分发内附 `sources.zip`，包含该次构建的完整共享 UI 源码、独立预览工程、版本目录和 workflow。主仓及 Oreach 提交号、逐文件 SHA-256 见 `BUILD-INFO.json`。

| 组件 | 版本来源 | 许可 / 上游 |
| --- | --- | --- |
| miuix UI / core / squircle | Oreach 版本目录，当前 0.9.4 | Apache-2.0；https://github.com/compose-miuix-ui/miuix |
| Compose Multiplatform、Skiko | Compose 版本目录及其发布依赖 | Apache-2.0；https://github.com/JetBrains/compose-multiplatform ，https://github.com/JetBrains/skiko |
| Kotlin、kotlinx.coroutines、kotlinx.serialization | Oreach 版本目录 | Apache-2.0；https://github.com/JetBrains/kotlin ，https://github.com/Kotlin/kotlinx.coroutines ，https://github.com/Kotlin/kotlinx.serialization |
| Skia（Skiko 渲染运行时） | Compose/Skiko 的固定发布依赖 | BSD 风格；`Skia-BSD.txt`；https://skia.googlesource.com/skia/+/main/LICENSE |
| Noto Sans CJK SC Regular | Noto CJK Sans2.004 | SIL Open Font License 1.1；`Noto-OFL.txt`；https://github.com/notofonts/noto-cjk/tree/Sans2.004 |
| Gradle Wrapper | 9.7.0 | Apache-2.0；https://github.com/gradle/gradle |

Apache-2.0 全文见 `Apache-2.0.txt`。字体原文件未经修改，由 CI 从上游固定标签下载并核验 SHA-256，随预览一起分发。字体名称与版权声明保留在字体文件及 `Noto-OFL.txt` 中。

构建工具、Playwright、Chromium 仅用于生成和验收，不作为应用运行依赖。分发保留 webpack 输出的第三方许可文件。运行时依赖及源码定位另见分发中的 `dependency-evidence/`；该目录由构建时的 Gradle 解析结果生成。
