// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import io.github.chenming0v0.oreach.ui.theme.*

/** 独立资产验收入口，不替代正式应用页面或远程画面。 */
@Composable
internal fun PreviewAssets(entry: String, light: Boolean) {
    OreachTheme(dark = !light) {
        if (entry == "glyphs") {
            val names = prototypeGlyphNames + "android"
            val page = parameter("glyphPage").toIntOrNull()?.coerceIn(0, (names.size - 1) / 6) ?: 0
            PrototypeGlyphGallery(Modifier.fillMaxSize(), names.drop(page * 6).take(6))
        } else {
            Column(Modifier.fillMaxSize().background(OreachTheme.colors.bg).padding(12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)) {
                BasicText("原型素材 · 演示", style = OreachTheme.type.caption.copy(color = OreachTheme.colors.onSurface))
                PrototypeAvatar(74.dp)
                PrototypeArtwork(true, Modifier.fillMaxWidth().weight(1f), PrototypeCrop.phoneDetail)
                PrototypeArtwork(false, Modifier.fillMaxWidth().weight(1f), PrototypeCrop.desktopDetail)
            }
        }
    }
}
