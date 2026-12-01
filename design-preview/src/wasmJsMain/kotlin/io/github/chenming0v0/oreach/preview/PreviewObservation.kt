// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import androidx.compose.runtime.State
import androidx.compose.runtime.snapshots.Snapshot
import io.github.chenming0v0.oreach.ui.integration.UiSnapshot
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import kotlin.time.Clock

/** 旁听正式根的流收集和模型快照；槽位按对象身份区分，不推测回调先后顺序。 */
internal fun observePreviewSnapshots(platform: String, scenario: String, root: String,
    publish: (String) -> Unit = ::publishPreviewState,
) = run {
    val slots = mutableListOf<State<*>>()
    val states = mutableListOf<JsonObject>()
    var sequence = 0
    Snapshot.registerApplyObserver { changed, _ ->
        var updated = false
        Snapshot.withoutReadObservation {
            changed.forEach { value ->
                val state = value as? State<*> ?: return@forEach
                val snapshot = state.value as? UiSnapshot ?: return@forEach
                var slot = slots.indexOfFirst { it === state }
                if (slot < 0) { slot = slots.size; slots.add(state); states.add(previewState(snapshot, slot)) }
                else states[slot] = previewState(snapshot, slot)
                updated = true
            }
        }
        if (updated) publish(buildJsonObject {
            put("schema_version", 1); put("source", "compose-snapshot-apply")
            put("evidence_kind", "prototype_demo"); put("demo", true); put("real_media_evidence", false)
            put("platform", platform); put("scenario", scenario); put("root", root)
            put("sequence", ++sequence); put("observed_at_millis", Clock.System.now().toEpochMilliseconds())
            put("states", JsonArray(states.toList()))
        }.toString())
    }
}
