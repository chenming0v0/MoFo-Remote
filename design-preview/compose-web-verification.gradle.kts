// SPDX-License-Identifier: AGPL-3.0-only
import java.security.MessageDigest
import java.util.Properties
import java.util.zip.ZipFile
import org.gradle.api.artifacts.VersionCatalogsExtension
import org.gradle.api.artifacts.component.ModuleComponentIdentifier
import org.jetbrains.kotlin.gradle.dsl.KotlinMultiplatformExtension

val provenanceFile = file("../Chenova-Oreach/gradle/compose-web-source.properties")
val provenance = Properties().apply { provenanceFile.inputStream().use { load(it) } }
val webVersion = extensions.getByType<VersionCatalogsExtension>()
    .named("libs").findVersion("composeWeb").get().requiredVersion
check(webVersion == provenance.getProperty("compose.version")) {
    "Compose Web 版本与已审来源不一致，请一并更新来源锁和回归。"
}

val composeWebSources = configurations.create("composeWebSemanticsSources") {
    isCanBeConsumed = false
    isTransitive = false
}
dependencies.add(composeWebSources.name, provenance.getProperty("sources.coordinate"))

// 只取外部 UI 制品，避免测试编译对主编译输出的依赖形成任务环。
val wasmCompilations = extensions.getByType<KotlinMultiplatformExtension>()
    .targets.getByName("wasmJs").compilations
val uiClasspaths = listOf("main", "test").associate { name ->
    val configurationName = wasmCompilations.getByName(name).compileDependencyConfigurationName
    configurationName to configurations.getByName(configurationName).incoming.artifactView {
        componentFilter { id ->
            id is ModuleComponentIdentifier && id.group == "org.jetbrains.compose.ui" &&
                id.module in setOf("ui", "ui-wasm-js")
        }
    }.files
}

fun sha256(bytes: ByteArray): String = MessageDigest.getInstance("SHA-256")
    .digest(bytes).joinToString("") { "%02x".format(it.toInt() and 0xff) }

val verifyComposeWebSemantics = tasks.register("verifyComposeWebSemantics") {
    group = "verification"
    description = "校验主程序与测试实际使用的 Compose Web UI 及 Disabled 映射来源。"
    inputs.file(provenanceFile)
    inputs.files(composeWebSources)
    uiClasspaths.forEach { (name, files) -> inputs.files(files).withPropertyName(name) }
    doLast {
        val sources = composeWebSources.singleFile
        check(sha256(sources.readBytes()) == provenance.getProperty("sources.sha256")) {
            "Compose Web sources JAR 摘要与已审发布制品不一致。"
        }
        ZipFile(sources).use { archive ->
            val entry = checkNotNull(archive.getEntry(provenance.getProperty("listener.entry")))
            val digest = archive.getInputStream(entry).use { sha256(it.readBytes()) }
            check(digest == provenance.getProperty("listener.sha256")) {
                "正式 Compose Web listener 与已审固定提交不一致。"
            }
        }
        uiClasspaths.forEach { (name, files) ->
            val artifact = files.files.single()
            check(artifact.name == provenance.getProperty("binary.filename") &&
                sha256(artifact.readBytes()) == provenance.getProperty("binary.sha256")) {
                "$name 解析到的 UI KLIB 与已审 Compose Web 制品不一致：${artifact.name}"
            }
        }
        logger.lifecycle("Compose Web $webVersion：主程序/测试 KLIB 和 listener 来源校验通过；上游 ${provenance.getProperty("upstream.commit")}")
    }
}

tasks.matching { it.name in setOf("compileKotlinWasmJs", "compileTestKotlinWasmJs") }.configureEach {
    dependsOn(verifyComposeWebSemantics)
}
