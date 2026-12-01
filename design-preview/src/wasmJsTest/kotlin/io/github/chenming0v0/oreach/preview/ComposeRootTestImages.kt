// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import org.jetbrains.compose.resources.ExperimentalResourceApi
import org.jetbrains.compose.resources.ResourceReader
import kotlin.io.encoding.Base64

/** Karma 未提供正式图片的相对路径；仅在状态回归中以透明像素满足图片读取。 */
@OptIn(ExperimentalResourceApi::class)
internal object RootTestImages : ResourceReader {
    private val names = setOf("prototype_portrait.png", "prototype_landscape.png",
        "prototype_avatar.png", "prototype_android_mask.png")
    private val pixel = Base64.decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgAAIAAAUAAXpeqz8AAAAASUVORK5CYII=")

    override suspend fun read(path: String): ByteArray {
        check(path.substringAfterLast('/') in names) { "根状态回归未配置此资源：$path" }
        return pixel
    }

    override suspend fun readPart(path: String, offset: Long, size: Long): ByteArray =
        read(path).copyOfRange(offset.toInt(), (offset + size).toInt())

    override fun getUri(path: String): String = error("根状态回归只读取图片字节：$path")
}
