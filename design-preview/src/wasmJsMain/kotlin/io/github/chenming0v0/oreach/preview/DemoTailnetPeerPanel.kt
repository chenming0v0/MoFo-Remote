// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import io.github.chenming0v0.oreach.ui.Action
import io.github.chenming0v0.oreach.ui.Hint
import io.github.chenming0v0.oreach.ui.Section

/** 独立标注远端演示角色；本机申请与host审批仍使用完整正式页面。 */
@Composable
internal fun DemoTailnetPreview(engine: DemoEnginePort, content: @Composable () -> Unit) {
    val session by engine.demoPeerRequest.collectAsState()
    Column(Modifier.fillMaxSize()) {
        session?.let { id ->
            Section("演示伙伴 · 远端批准", Modifier.padding(horizontal = 12.dp)) {
                Hint("演示数据 · ${DemoFixtures.tsName} · ${DemoFixtures.tsPeer}。本机申请已发送，请模拟伙伴明确选择。")
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Action("演示伙伴：批准本次申请", primary = true) { engine.decideAsDemoPeer(id, true) }
                    Action("演示伙伴：拒绝本次申请") { engine.decideAsDemoPeer(id, false) }
                }
            }
        }
        Column(Modifier.weight(1f)) { content() }
    }
}
