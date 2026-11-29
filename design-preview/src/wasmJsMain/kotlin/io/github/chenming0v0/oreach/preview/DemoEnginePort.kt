// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.EnginePort
import io.github.chenming0v0.oreach.domain.InputFailure
import kotlinx.coroutines.delay
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import kotlin.time.Clock

/** 只模拟固定接口；不建立网络连接，也不接入原生引擎。 */
class DemoEnginePort(private val scenario: String, private val platform: String) : EnginePort {
    private var status = if (scenario == "connected") "connected" else "idle"
    private var failure: String? = null
    private val backend = DemoBackend(scenario)
    private var invitationDeadline = 0L

    override suspend fun request(operation: String, payload: String): String {
        val input = Json.parseToJsonElement(payload) as JsonObject
        publishEngine(operation, status)
        val result = when (operation) {
            "info" -> info()
            "status" -> {
                if (status == "listening" && Clock.System.now().epochSeconds >= invitationDeadline) {
                    status = "error"
                    failure = "invitation_expired"
                }
                state()
            }
            "listen" -> {
                delay(650)
                status = "listening"
                failure = null
                invitationDeadline = Clock.System.now().epochSeconds + 300
                buildJsonObject {
                    put("status", status)
                    put("invite", DemoFixtures.invite)
                    put("address", "192.0.2.24:48210")
                    put("expires_at", invitationDeadline.toString())
                }
            }
            "connect" -> {
                if ("invite" !in input || input.keys.any { it !in setOf("invite", "expected_peer_public_key") } || input.text("invite") != DemoFixtures.invite) throw InputFailure("invalid_input")
                input.text("expected_peer_public_key")?.let { if (it != DemoFixtures.peerPublicKey) throw InputFailure("identity_changed") }
                publishConnect("direct", input.keys.sorted().joinToString(","))
                status = "connecting"
                publishEngine(operation, status)
                delay(if (scenario == "slow") 12_000 else 2_400)
                failure = when (scenario) {
                    "timeout" -> "timeout"
                    "expired" -> "invitation_expired"
                    "identity" -> "identity_changed"
                    else -> null
                }
                if (failure != null) {
                    status = "error"
                    publishEngine(operation, status)
                    throw InputFailure(failure!!)
                }
                status = "connected"
                state()
            }
            "probe" -> {
                check(status == "connected") { "unavailable" }
                delay(550)
                buildJsonObject { put("message", input.text("message")); put("rtt_ms", 18.42) }
            }
            "disconnect" -> {
                delay(250)
                status = "idle"
                failure = null
                state()
            }
            "backend" -> backend.request(input)
            else -> error("unsupported")
        }
        publishEngine(operation, status)
        return result.toString()
    }

    private fun info() = buildJsonObject {
        put("version", "0.1.0-control2.1 · 演示数据")
        put("protocol", "ornova/0.2")
        put("transport", "quic-v1")
        put("device_id", "demo-$platform-7f29a4c8")
        put("public_key", DemoFixtures.peerPublicKey)
        put("status", status)
        put("capabilities", buildJsonObject {
            put("direct_udp", true); put("backend_api", true)
            put("stun", false); put("tailscale", false)
            put("media_host", false); put("media_client", false)
        })
    }

    private fun state() = buildJsonObject {
        put("status", status)
        if (status == "connected") {
            put("session_id", "demo-session-7f29")
            put("peer_device_id", DemoFixtures.peerId)
            put("peer_public_key", DemoFixtures.peerPublicKey)
            put("protocol", "ornova/0.2")
            put("transport", "quic-v1")
        }
        failure?.let { put("error", buildJsonObject { put("code", it) }) }
    }

    override fun shutdown() { status = "idle"; backend.clear() }
}
