// SPDX-License-Identifier: AGPL-3.0-only
import org.gradle.api.artifacts.component.ModuleComponentIdentifier


// 从实际解析结果收集元信息和可用源码，避免维护另一份手写传递依赖表。
tasks.register("collectPreviewDependencies") {
    val output = layout.buildDirectory.dir("dependency-evidence")
    outputs.dir(output)
    doLast {
        val folder = output.get().asFile.apply { mkdirs() }
        val configuration = configurations.getByName("wasmJsRuntimeClasspath")
        val modules = configuration.incoming.resolutionResult.allComponents.mapNotNull {
            it.id as? ModuleComponentIdentifier
        }.sortedBy { "${it.group}:${it.module}:${it.version}" }
        folder.resolve("runtime-modules.tsv").writeText(
            "group\tmodule\tversion\n" + modules.joinToString("\n", postfix = "\n") { "${it.group}\t${it.module}\t${it.version}" }
        )
        val missing = mutableListOf<String>()
        modules.forEach { module ->
            val coordinate = "${module.group}:${module.module}:${module.version}"
            val name = "${module.group}.${module.module}-${module.version}"
            listOf("pom", "module").forEach { extension ->
                val metadata = configurations.detachedConfiguration(dependencies.create("$coordinate@$extension"))
                metadata.isTransitive = false
                val files = metadata.incoming.artifactView { isLenient = true }.files.files
                files.forEach { it.copyTo(folder.resolve("$name.$extension"), overwrite = true) }
            }
            val sources = configurations.detachedConfiguration(dependencies.create("$coordinate:sources@jar"))
            sources.isTransitive = false
            val files = sources.incoming.artifactView { isLenient = true }.files.files
            if (files.isEmpty()) missing.add(coordinate)
            files.forEach { it.copyTo(folder.resolve("$name-sources.jar"), overwrite = true) }
        }
        folder.resolve("sources-not-published.txt").writeText(missing.joinToString("\n", postfix = "\n"))
    }
}
