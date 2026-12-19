// SPDX-License-Identifier: AGPL-3.0-only
@file:OptIn(org.jetbrains.kotlin.gradle.ExperimentalWasmDsl::class)

import java.util.Properties
import org.jetbrains.kotlin.gradle.ExperimentalWasmDsl
import org.jetbrains.kotlin.gradle.targets.wasm.binaryen.BinaryenEnvSpec
import org.jetbrains.kotlin.gradle.targets.wasm.binaryen.BinaryenPlugin
import org.jetbrains.kotlin.gradle.targets.wasm.nodejs.WasmNodeJsEnvSpec
import org.jetbrains.kotlin.gradle.targets.wasm.nodejs.WasmNodeJsPlugin

plugins {
    alias(libs.plugins.kotlin.multiplatform)
    alias(libs.plugins.compose.web)
    alias(libs.plugins.compose.compiler)
}

// 使用 setup-node 提供的 Node/npm，避免下载任务添加项目级 Ivy 仓库。
plugins.withType<WasmNodeJsPlugin> {
    extensions.configure<WasmNodeJsEnvSpec> {
        download.set(false)
        version.set("22.14.0")
    }
}

// 生产构建默认使用 Binaryen；仅由 settings 中的限定仓库解析工具包。
plugins.withType<BinaryenPlugin> {
    extensions.configure<BinaryenEnvSpec> {
        downloadBaseUrl.unset()
    }
}

apply(from = "collect-dependencies.gradle.kts")

// 预览独立编译共享源码，使用同一份客户端版本配置。
val generatePreviewVersion = tasks.register("generatePreviewVersion") {
    val appProperties = layout.projectDirectory.file("../Chenova-Oreach/gradle.properties")
    val outputDir = layout.buildDirectory.dir("generated/oreachVersion/commonMain/kotlin")
    inputs.file(appProperties)
    outputs.dir(outputDir)
    doLast {
        val properties = Properties()
        appProperties.asFile.reader().use { properties.load(it) }
        val versionName = properties.getProperty("oreach.versionName")
        val source = outputDir.get().file("io/github/chenming0v0/oreach/domain/AppVersion.kt").asFile
        source.parentFile.mkdirs()
        source.writeText(
            "package io.github.chenming0v0.oreach.domain\n\n" +
                "const val APP_VERSION = \"$versionName\"\n"
        )
    }
}

kotlin {
    @OptIn(ExperimentalWasmDsl::class)
    wasmJs {
        browser {
            commonWebpackConfig { outputFileName = "oreach-preview.js" }
            // 共享 Compose/Skiko 测试使用 CI 已安装的 Chromium。
            testTask { useKarma { useChromeHeadlessNoSandbox() } }
        }
        binaries.executable()
    }
    sourceSets {
        commonMain {
            // 直接编译正式应用全部共享源码，不复制 UI、不使用源码排除或重写。
            kotlin.srcDir("../Chenova-Oreach/app/src/commonMain/kotlin")
            kotlin.srcDir(generatePreviewVersion)
            resources.srcDir("../Chenova-Oreach/app/src/commonMain/resources")
            dependencies {
                implementation(compose.runtime)
                implementation(compose.foundation)
                implementation(compose.ui)
                implementation(compose.components.resources)
                implementation(libs.miuix.ui)
                implementation(libs.kotlinx.coroutines.core)
                implementation(libs.kotlinx.serialization.json)
            }
        }
        commonTest {
            kotlin.srcDir("../Chenova-Oreach/app/src/commonTest/kotlin")
            dependencies {
                implementation(kotlin("test"))
                implementation(libs.kotlinx.coroutines.test)
            }
        }
        wasmJsMain {
            resources.srcDir(layout.buildDirectory.dir("generated/preview-resources"))
        }
        wasmJsTest {
            dependencies {
                implementation("org.jetbrains.compose.ui:ui-test:${libs.versions.composeWeb.get()}")
            }
        }
    }
}

// 独立脚本没有 Kotlin 插件的编译类路径；按编译名称传递实际配置名。
extra["composeWebCompileConfigurations"] = listOf("main", "test").associateWith { name ->
    kotlin.targets.getByName("wasmJs").compilations.getByName(name).compileDependencyConfigurationName
}

// 编译前核对实际 Web UI 制品及其正式语义源码，测试使用同一版本。
apply(from = "compose-web-verification.gradle.kts")

// 与正式应用共享资源包和原始素材，不生成第二套资源名称。
compose.resources {
    packageOfResClass = "io.github.chenming0v0.oreach.resources"
    customDirectory(
        sourceSetName = "commonMain",
        directoryProvider = provider { layout.projectDirectory.dir("../Chenova-Oreach/app/src/commonMain/composeResources") },
    )
}
