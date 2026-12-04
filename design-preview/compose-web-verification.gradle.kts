// SPDX-License-Identifier: AGPL-3.0-only
import java.security.MessageDigest
import java.util.Properties
import java.util.zip.ZipFile
import org.gradle.api.artifacts.VersionCatalogsExtension
import org.gradle.api.artifacts.component.ModuleComponentIdentifier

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

// 主构建从 Kotlin 编译对象提供配置名，此脚本只依赖 Gradle API。
@Suppress("UNCHECKED_CAST")
val composeWebCompileConfigurations = extra["composeWebCompileConfigurations"] as Map<String, String>

// 只取实际编译类路径中的外部 UI 制品，保留 Gradle 对文件生产任务的依赖。
val uiClasspaths = composeWebCompileConfigurations.mapValues { (_, configurationName) ->
    configurations.getByName(configurationName).incoming.artifactView {
        componentFilter { id ->
            id is ModuleComponentIdentifier && id.group == "org.jetbrains.compose.ui" &&
                id.module in setOf("ui", "ui-wasm-js")
        }
    }.files
}

fun sha256(bytes: ByteArray): String = MessageDigest.getInstance("SHA-256")
    .digest(bytes).joinToString("") { "%02x".format(it.toInt() and 0xff) }

// 测试类路径依赖主编译输出，必须按编译阶段校验，避免主编译等待自身产物。
val verificationTasks = uiClasspaths.mapValues { (compilation, files) ->
    tasks.register("verifyComposeWeb${compilation.replaceFirstChar { it.uppercase() }}Semantics") {
        group = "verification"
        description = "校验 $compilation 实际使用的 Compose Web UI 及 Disabled 映射来源。"
        inputs.file(provenanceFile)
        inputs.files(composeWebSources)
        inputs.files(files).withPropertyName(compilation)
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
            val artifact = files.files.single()
            check(artifact.name == provenance.getProperty("binary.filename") &&
                sha256(artifact.readBytes()) == provenance.getProperty("binary.sha256")) {
                "$compilation 解析到的 UI KLIB 与已审 Compose Web 制品不一致：${artifact.name}"
            }
            logger.lifecycle("Compose Web $webVersion：$compilation KLIB 和 listener 来源校验通过；上游 ${provenance.getProperty("upstream.commit")}")
        }
    }
}

val verifyComposeWebSemantics = tasks.register("verifyComposeWebSemantics") {
    group = "verification"
    description = "校验主程序与测试实际使用的 Compose Web UI 及 Disabled 映射来源。"
    dependsOn(verificationTasks.values)
}

tasks.matching { it.name == "compileKotlinWasmJs" }.configureEach {
    dependsOn(verificationTasks.getValue("main"))
}
tasks.matching { it.name == "compileTestKotlinWasmJs" }.configureEach {
    dependsOn(verifyComposeWebSemantics)
}
