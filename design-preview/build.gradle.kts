// SPDX-License-Identifier: AGPL-3.0-only
import org.jetbrains.kotlin.gradle.ExperimentalWasmDsl

plugins {
    alias(libs.plugins.kotlin.multiplatform)
    alias(libs.plugins.compose.multiplatform)
    alias(libs.plugins.compose.compiler)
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
