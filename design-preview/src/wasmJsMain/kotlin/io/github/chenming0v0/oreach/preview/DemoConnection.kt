// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.InputFailure
import kotlinx.coroutines.awaitCancellation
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
    private var generation = 0

    suspend fun request(operation: String, input: JsonObject): JsonObject = when (operation) {
        "status" -> {
            input.fields(emptySet())
            if (status == "listening" && demoSeconds() >= deadline) { status = "error"; failure = "invitation_expired" }
            state()
        }
        "listen" -> {
            input.fields(setOf("bind_addr"), setOf("advertise_addr", "expected_peer_public_key"))
            clear(); status = "listening"; deadline = demoSeconds() + 300
            buildJsonObject { put("status", status); put("invite", DemoFixtures.invite); put("address", "192.0.2.24:48210"); put("expires_at", deadline) }
        }
        "connect" -> connect(input)
        "probe" -> {
            input.fields(setOf("message")); requireDemo(status == "connected", "invalid_state")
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
        if (scenario == "slow") awaitCancellation()
        requireDemo(ticket == generation, "cancelled")
        failure = when (scenario) { "timeout" -> "timeout"; "expired" -> "invitation_expired"; "identity" -> "identity_changed"; else -> null }
        failure?.let { status = "error"; throw InputFailure(it) }
        if (selected != null) {
            // 等待审批期间退出来源会使本次连接失败，不能使用旧注册完成连接。
            if (profileId.isNotEmpty()) requireDemo(control.get(profileId).epoch == selected.epoch, "route_unavailable")

        }
        status = if (selected?.source == "tailscale") "transport_ready" else if (pending != null) "awaiting_approval" else "connecting"
        return state()
    }
    fun assist(input: JsonObject): JsonObject {
        input.fields(setOf("op", "profile_id", "expected_identity", "target_assist_id", "target_device_code", "idempotency_key"),
            setOf("route_profile_id"))
        val profile = control.get(input.text("profile_id"))
        requireDemo(input.text("target_assist_id") == DemoFixtures.assistId &&
            input.text("target_device_code") == "D3M0HELP42", "assistance_credentials")
        clear(); profileId = profile.profile.id; peer = DemoFixtures.homeId; sessionId = demoId()
        route = DemoRoute(buildJsonObject {
            put("route_id", demoId()); put("target_device_id", peer); put("profile_id", profileId)
            put("source", DemoFixtures.source(profile.profile)); put("path", "direct-quic")
        }, profile.epoch)
        deadline = demoSeconds() + 120; status = "media_authorized"
        return state()
    }
    fun assistanceAuthorized(auth: io.github.chenming0v0.oreach.domain.MediaAuthorization) =
        status == "media_authorized" && auth.sessionId == sessionId && auth.profileId == profileId &&
        auth.routeId == route?.id && auth.peerDeviceId == peer && deadline > demoSeconds()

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
                status = "connecting"
            }
            "close" -> if (id == profileId && input.text("session_id") == sessionId) { generation++; clear() }
            "logout" -> if (id == profileId) { generation++; clear() }
            "revoke" -> if (id == profileId && (input.text("device_id") == peer || runCatching { control.get(id) }.isFailure)) { generation++; clear() }
        }
    }
    fun state() = buildJsonObject {
        put("status", status)
        if (status in setOf("connected", "transport_ready", "awaiting_approval", "connecting", "media_authorized")) {
            route?.let { selected ->
                put("route_id", selected.id); put("source", selected.source); put("path", selected.value.text("path"))
                if (profileId.isNotEmpty()) put("profile_id", profileId)
            }
            if (profileId.isNotEmpty()) put("control_session_id", sessionId)
        }
        if (status == "media_authorized") {
            put("grant", "media_session"); put("role", "client"); put("generation", generation.toLong())
            put("expires_at", deadline); put("media_ready", false)
        }
        if (status == "connected" || status == "media_authorized") {
            put("session_id", sessionId); put("peer_device_id", peer); put("peer_public_key", DemoFixtures.publicKey(peer))
            put("protocol", "ornova/0.2"); put("transport", "quic-v1")
        }
        if (status == "transport_ready") { put("peer_id", peer); put("transport", "tailscale"); put("media_ready", false) }
        failure?.let { put("error", buildJsonObject { put("code", it) }) }
    }
    fun clear() { generation++; status = "idle"; failure = null; route = null; profileId = "" }
}
