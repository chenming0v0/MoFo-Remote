// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.InputFailure
import io.github.chenming0v0.oreach.domain.MediaAuthorization
import io.github.chenming0v0.oreach.domain.MediaAuthorizationSource
import io.github.chenming0v0.oreach.domain.TAILNET_MEDIA_PORT
import io.github.chenming0v0.oreach.domain.readTailnetMediaSession
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/** 同账号自动监听不会产生来访，伙伴按钮只影响本机主动发出的申请。 */
internal class DemoTailnetMedia(private val tunnel: DemoTailscale, private val scenario: String) {
    private val entries = linkedMapOf<String, DemoTailnetSession>()
    private val node = "demo-node-${demoId()}"
    private var sequence = 0L
    private var listeningPort: Int? = null
    private val mutablePending = MutableStateFlow<String?>(null)
    val pendingPeerRequest = mutablePending.asStateFlow()

    fun request(input: JsonObject): JsonObject {
        val op = input.text("op")
        if (op == "listen") input.fields(setOf("op"), setOf("port", "same_account_only"))
        else input.fields(setOf("op") + when (op) {
            "sessions", "stop" -> emptySet()
            "get", "cancel" -> setOf("session_id")
            "reject" -> setOf("session_id", "expected_revision", "expected_peer_id")
            "accept" -> setOf("session_id", "expected_revision", "expected_peer_id", "expected_grant", "user_confirmed")
            else -> throw InputFailure("unsupported")
        })
        // 退出之后仍可读取终态、取消及回收同一会话。
        if (op !in setOf("get", "cancel", "stop")) requireDemo(tunnel.loggedIn, "unauthorized")
        refresh()
        return when (op) {
            "sessions" -> buildJsonObject {
                put("source", "tailscale")
                put("sessions", JsonArray(entries.values.filter { it.localGeneration == tunnel.generation }.map { it.view() }))
            }
            "listen" -> {
                val port = if ("port" !in input) TAILNET_MEDIA_PORT else
                    input.number("port")?.takeIf { it in 1..65535 }?.toInt() ?: throw InputFailure("invalid_input")
                requireDemo(listeningPort == null || listeningPort == port, "busy")
                if (listeningPort == null) {
                    listeningPort = port
                    // 演示伙伴只在本机明确开启监听后发送一份待审申请。
                    if (!input.flag("same_account_only")) create("demo-host-route-${demoId()}", "host", "pending")
                }
                buildJsonObject {
                    put("source", "tailscale"); put("protocol", "oreach-tailnet-media/1")
                    put("listening", true); put("address", "100.64.0.1:$port")
                }
            }
            "stop" -> {
                listeningPort = null
                entries.values.forEach { it.transition("closed") }; updatePending()
                buildJsonObject { put("source", "tailscale"); put("stopped", true) }
            }
            else -> {
                val entry = get(input.text("session_id"))
                when (op) {
                    "accept", "reject" -> {
                        requireDemo(listeningPort != null && entry.role == "host" && entry.localGeneration == tunnel.generation, "permission_denied")
                        requireDemo(entry.state == "pending" && input.number("expected_revision") == entry.revision, "stale_generation")
                        requireDemo(input.text("expected_peer_id") == DemoFixtures.tsPeer, "source_mismatch")
                        if (op == "accept") requireDemo(input.flag("user_confirmed") && input.text("expected_grant") == "media_session", "permission_denied")
                        entry.transition(if (op == "accept") "accepted" else "rejected")
                    }
                    "cancel" -> entry.transition("cancelled")
                }
                updatePending(); entry.view()
            }
        }
    }
    fun connect(route: DemoRoute): JsonObject {
        requireDemo(tunnel.loggedIn && route.tunnelGeneration == tunnel.generation, "unauthorized")
        requireDemo(entries.values.none { !it.terminal }, "busy")
        return create(route.id, "client", "connecting").view()
    }
    private fun create(route: String, role: String, state: String): DemoTailnetSession {
        val lifetime = if (scenario == "tailnet-media-expired") 12L else 120L
        return DemoTailnetSession(route, role, tunnel.generation, ++sequence, node, lifetime, state).also { entries[it.id] = it }
    }
    private fun get(id: String) = entries[id] ?: throw InputFailure("not_found")
    private fun refresh() { entries.values.forEach { it.refresh() }; updatePending() }
    private fun updatePending() {
        mutablePending.value = entries.values.lastOrNull { it.role == "client" && it.state == "pending" && it.localGeneration == tunnel.generation }?.id
    }
    fun decideAsDemoPeer(id: String, accept: Boolean) {
        refresh()
        val entry = get(id)
        requireDemo(tunnel.loggedIn && entry.localGeneration == tunnel.generation && entry.role == "client" && entry.state == "pending", "stale_generation")
        entry.transition(if (accept) "accepted" else "rejected"); updatePending()
        publishCall("preview.tailnet_peer", buildJsonObject {
            put("session_id", id); put("decision", if (accept) "accept" else "reject"); put("user_confirmed", true)
        }, entry.view())
    }
    fun requireAuthorized(auth: MediaAuthorization) {
        refresh()
        requireDemo(auth.source == MediaAuthorizationSource.Tailscale && auth.profileId.isEmpty() && auth.peerPublicKey.isEmpty(), "source_mismatch")
        val current = readTailnetMediaSession(get(auth.sessionId).view()).authorization()
        requireDemo(auth.copy(expiresAt = current.expiresAt) == current, "source_mismatch")
    }
    fun cancelPendingClient() {
        entries.values.filter { it.role == "client" && !it.terminal }.forEach { it.transition("cancelled") }; updatePending()
    }
    fun identityChanged() {
        listeningPort = null
        entries.values.forEach { it.transition("closed") }; updatePending()
    }
}
