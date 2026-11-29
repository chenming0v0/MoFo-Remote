// SPDX-License-Identifier: AGPL-3.0-only
@file:OptIn(org.jetbrains.kotlin.gradle.ExperimentalWasmDsl::class)

import org.jetbrains.kotlin.gradle.ExperimentalWasmDsl
import org.jetbrains.kotlin.gradle.targets.wasm.binaryen.BinaryenEnvSpec
import org.jetbrains.kotlin.gradle.targets.wasm.binaryen.BinaryenPlugin
import org.jetbrains.kotlin.gradle.targets.wasm.nodejs.WasmNodeJsEnvSpec
import org.jetbrains.kotlin.gradle.targets.wasm.nodejs.WasmNodeJsPlugin

plugins {
    alias(libs.plugins.kotlin.multiplatform)
    alias(libs.plugins.compose.multiplatform)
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

kotlin {
    @OptIn(ExperimentalWasmDsl::class)
    wasmJs {
        browser { commonWebpackConfig { outputFileName = "oreach-preview.js" } }
        binaries.executable()
    }
    sourceSets {
        commonMain {
            // 直接编译正式应用全部共享源码，不复制 UI、不使用源码排除或重写。
            kotlin.srcDir("../Chenova-Oreach/app/src/commonMain/kotlin")
            resources.srcDir("../Chenova-Oreach/app/src/commonMain/resources")
            dependencies {
                implementation(compose.runtime)
                implementation(compose.foundation)
                implementation(compose.ui)
                implementation(libs.miuix.ui)
                implementation(libs.kotlinx.coroutines.core)
                implementation(libs.kotlinx.serialization.json)
            }
        }
        wasmJsMain {
            resources.srcDir(layout.buildDirectory.dir("generated/preview-resources"))
        }
    }
}
