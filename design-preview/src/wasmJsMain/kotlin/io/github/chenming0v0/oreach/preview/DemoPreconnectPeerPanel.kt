// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import io.github.chenming0v0.oreach.domain.InputFailure
import io.github.chenming0v0.oreach.domain.noticeFor
import io.github.chenming0v0.oreach.ui.theme.OreachTheme

/** 仅供 preconnect-approval 验收；伙伴批准栏与正式根弹窗各占独立布局空间。 */
@Composable
internal fun DemoPreconnectPeerPanel(engine: DemoEnginePort, dark: Boolean, content: @Composable () -> Unit) {
    val session by engine.demoPeerRequest.collectAsState()
    var error by remember(session) { mutableStateOf<String?>(null) }
    Column(Modifier.fillMaxSize()) {
        OreachTheme(dark = dark, popupHost = false) {
            val colors = OreachTheme.colors
            val type = OreachTheme.type
            Column(Modifier.fillMaxWidth().background(colors.surface2).padding(12.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)) {
                BasicText("演示验收 · 连接前伙伴批准", style = type.label.copy(color = colors.onSurface))
                BasicText("合成 720p30 能力 · 无真实画面或声音", style = type.caption.copy(color = colors.onSurface2))
                BasicText(error ?: session?.let { "待批准：$it" } ?: "等待本机显式连接；每次申请须单独批准。",
                    style = type.caption.copy(color = if (error == null) colors.onSurface2 else colors.poor),
                    maxLines = 1, overflow = TextOverflow.Ellipsis)
                Box(Modifier.fillMaxWidth().heightIn(min = 44.dp).clip(RoundedCornerShape(12.dp))
                    .background(colors.surface3).clickable(enabled = session != null, role = Role.Button) {
                        session?.let { id ->
                            try { engine.decideAsDemoPeer(id, true) }
                            catch (failure: InputFailure) { error = noticeFor(failure).message }
                        }
                    }.padding(10.dp), contentAlignment = Alignment.Center) {
                    BasicText("演示伙伴：批准本次申请", style = type.label.copy(
                        color = if (session != null) colors.primary else colors.onSurface3))
                }
            }
        }
        Box(Modifier.weight(1f).fillMaxWidth()) { content() }
    }
}
