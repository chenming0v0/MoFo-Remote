// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/** 仅存在于预览内存的79形状夹具；不持有真实owner或lease。 */
internal class DemoTailnetSession(
    val routeId: String, val role: String, val localGeneration: Int, val generation: Long,
    val currentNode: String, val lifetime: Long, initialState: String,
) {
    val id = "demo-tailnet-${demoId()}"
    var state = initialState
        private set
    var revision = 1L
        private set
    var expiresAt = demoSeconds() + lifetime
        private set
    private var changedAt = demoMillis()
    val terminal get() = state in setOf("rejected", "cancelled", "expired", "closed")

    fun transition(next: String) {
        if (terminal) return
        state = next; revision++; changedAt = demoMillis()
        if (next == "active") expiresAt = demoSeconds() + 60
    }
    fun refresh() {
        if (terminal) return
        when {
            state == "active" -> expiresAt = demoSeconds() + 60
            expiresAt <= demoSeconds() -> transition("expired")
            state == "connecting" -> transition("pending")
            state == "accepted" && demoMillis() - changedAt >= 1_000 -> transition("active")
        }
    }
    fun view() = buildJsonObject {
        put("source", "tailscale"); put("grant", "media_session"); put("media_ready", false)
        put("session_id", id); put("route_id", routeId); put("peer_id", DemoFixtures.tsPeer); put("role", role)
        put("state", state)
        put("status", if (terminal) "media_terminated" else if (state == "active") "media_authorized" else "media_pending")
        // 初次connecting保持79简略Entry；get/sessions补齐完整身份。
        if (state != "connecting") {
            put("protocol", "oreach-tailnet-media/1"); put("transport", "tailscale")
            put("peer_device_id", DemoFixtures.tsPeer); put("peer_name", DemoFixtures.tsName)
            put("current_node", currentNode); put("local_generation", localGeneration)
            put("local_ip", "100.64.0.1"); put("peer_ip", "100.64.0.2")
            put("revision", revision); put("generation", generation); put("expires_at", expiresAt)
        }
        if (terminal) put("error", when (state) {
            "rejected" -> "authorization_denied"; "expired" -> "authorization_expired"
            "cancelled" -> "cancelled"; else -> "transport_closed"
        })
    }
}
