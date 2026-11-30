// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.InputFailure
import kotlinx.coroutines.delay
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/** 只模拟诊断/隧道状态；所有状态由正式UI发出的EnginePort请求推动。 */
internal class DemoConnection(private val scenario: String, private val control: DemoControlPlane, private val routes: DemoRoutes, private val tailnet: DemoTailnetMedia) {
    var status = if (scenario == "connected") "connected" else "idle"
        private set
    private var failure: String? = null
    private var deadline = 0L
    private var route: DemoRoute? = null
    private var sessionId = demoId()
    private var peer = DemoFixtures.peerId
    private var profileId = ""
    private var approvedAt = 0L
    private var generation = 0

    suspend fun request(operation: String, input: JsonObject): JsonObject = when (operation) {
        "status" -> {
            input.fields(emptySet())
            if (status == "listening" && demoSeconds() >= deadline) { status = "error"; failure = "invitation_expired" }
            if (approvedAt != 0L && demoMillis() >= approvedAt && status == "connecting") { status = "connected"; approvedAt = 0 }
            state()
        }
        "listen" -> {
            input.fields(setOf("bind_addr"), setOf("advertise_addr", "expected_peer_public_key"))
            delay(650); clear(); status = "listening"; deadline = demoSeconds() + 300
            buildJsonObject { put("status", status); put("invite", DemoFixtures.invite); put("address", "192.0.2.24:48210"); put("expires_at", deadline) }
        }
        "connect" -> connect(input)
        "probe" -> {
            input.fields(setOf("message")); requireDemo(status == "connected", "invalid_state")
            delay(550)
            buildJsonObject {
                put("message", input.text("message")); put("rtt_ms", 18.42)
                put("session_id", sessionId); put("peer_device_id", peer); put("target", "device"); put("measured_at", demoMillis())
                route?.let { put("route_id", it.id) }
            }
        }
        "disconnect" -> {
            input.fields(emptySet()); generation++; tailnet.cancelPendingClient()
            if (profileId.isNotEmpty()) runCatching { control.get(profileId).sessions.close(sessionId, "user_cancelled") }
            clear(); state()
        }
        else -> throw InputFailure("unsupported")
    }
    private suspend fun connect(input: JsonObject): JsonObject {
        clear()
        val ticket = ++generation
        val selected = if ("route_id" in input) routes.resolve(input) else {
            input.fields(setOf("invite"), setOf("expected_peer_public_key"))
            requireDemo(input.text("invite") == DemoFixtures.invite)
            // 缺省公钥不钉扎；保留任务64的缺省/空串区分。
            if ("expected_peer_public_key" in input) requireDemo(input.text("expected_peer_public_key") == DemoFixtures.peerPublicKey, "identity_changed")
            null
        }
        route = selected
        peer = selected?.target ?: DemoFixtures.peerId
        profileId = selected?.profileId.orEmpty()
        sessionId = demoId()
        publishConnect(selected?.id ?: "direct", input.keys.sorted().joinToString(","))
        if (selected?.source == "tailscale" && selected.value.text("grant") == "media_session") return tailnet.connect(selected)
        var pending: JsonObject? = null
        if (profileId.isNotEmpty()) {
            val registered = control.get(profileId)
            pending = registered.sessions.outgoing(peer); sessionId = pending.text("session_id")
            registered.pollingUntil = demoSeconds() + 120
        }
        status = if (pending != null) "awaiting_approval" else "connecting"
        publishEngine("connect", status)
        delay(if (scenario == "slow") 12_000 else if (pending != null) 4_500 else 2_400)
        requireDemo(ticket == generation, "cancelled")
        failure = when (scenario) { "timeout" -> "timeout"; "expired" -> "invitation_expired"; "identity" -> "identity_changed"; else -> null }
        failure?.let { status = "error"; throw InputFailure(it) }
        if (selected != null) {
            // 等待审批期间退出来源会使本次连接失败，不能使用旧注册完成连接。
            if (profileId.isNotEmpty()) requireDemo(control.get(profileId).epoch == selected.epoch, "route_unavailable")
            if (pending != null) control.get(profileId).sessions.update(pending.transition("accepted"))
        }
        status = if (selected?.source == "tailscale") "transport_ready" else "connected"
        return state()
    }
    fun controlResult(input: JsonObject, result: JsonObject) {
        val id = input.text("profile_id")
        when (input.text("op")) {
            "accept" -> {
                clear(); profileId = id; sessionId = result.text("session_id"); peer = result.obj("initiator").text("device_id")
                val registered = control.get(id)
                route = DemoRoute(buildJsonObject {
                    put("route_id", demoId()); put("target_device_id", peer); put("profile_id", id)
                    put("source", DemoFixtures.source(registered.profile)); put("path", "direct-quic")
                }, registered.epoch)
                status = "connecting"; approvedAt = demoMillis() + 1_500
            }
            "close" -> if (id == profileId && input.text("session_id") == sessionId) { generation++; clear() }
            "logout" -> if (id == profileId) { generation++; clear() }
            "revoke" -> if (id == profileId && (input.text("device_id") == peer || runCatching { control.get(id) }.isFailure)) { generation++; clear() }
        }
    }
    fun state() = buildJsonObject {
        put("status", status)
        if (status in setOf("connected", "transport_ready", "awaiting_approval", "connecting")) {
            route?.let { selected ->
                put("route_id", selected.id); put("source", selected.source); put("path", selected.value.text("path"))
                if (profileId.isNotEmpty()) put("profile_id", profileId)
            }
            if (profileId.isNotEmpty()) put("control_session_id", sessionId)
        }
        if (status == "connected") {
            put("session_id", sessionId); put("peer_device_id", peer); put("peer_public_key", DemoFixtures.publicKey(peer))
            put("protocol", "ornova/0.2"); put("transport", "quic-v1")
        }
        if (status == "transport_ready") { put("peer_id", peer); put("transport", "tailscale"); put("media_ready", false) }
        failure?.let { put("error", buildJsonObject { put("code", it) }) }
    }
    fun clear() { generation++; status = "idle"; failure = null; route = null; profileId = ""; approvedAt = 0 }
}
