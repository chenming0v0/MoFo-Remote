// SPDX-License-Identifier: AGPL-3.0-only
pluginManagement {
    repositories { google(); mavenCentral(); gradlePluginPortal() }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories { google(); mavenCentral() }
    // 与实际应用使用同一版本目录，依赖升级随子模块 gitlink 一起进入预览。
    versionCatalogs { create("libs") { from(files("../Chenova-Oreach/gradle/libs.versions.toml")) } }
}
rootProject.name = "oreach-prototype"
