// SPDX-License-Identifier: AGPL-3.0-only
pluginManagement {
    repositories { google(); mavenCentral(); gradlePluginPortal() }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        // 与 Kotlin 2.4.21 BinaryenSetupTask 的坐标及布局一致，仅接收该工具。
        ivy {
            name = "KotlinWasmBinaryen"
            url = uri("https://github.com/WebAssembly/binaryen/releases/download")
            patternLayout { artifact("version_[revision]/binaryen-version_[revision]-[classifier].[ext]") }
            metadataSources { artifact() }
            content { includeModule("com.github.webassembly", "binaryen") }
        }
    }
    // 与实际应用使用同一版本目录，依赖升级随子模块 gitlink 一起进入预览。
    versionCatalogs { create("libs") { from(files("../Chenova-Oreach/gradle/libs.versions.toml")) } }
}
rootProject.name = "oreach-prototype"
