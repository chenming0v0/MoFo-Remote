// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.EnginePort
import io.github.chenming0v0.oreach.domain.InputFailure
import kotlinx.coroutines.delay
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import kotlin.time.Clock

/** 只模拟固定接口；不建立网络连接，也不接入原生引擎。 */
class DemoEnginePort(private val scenario: String, private val platform: String) : EnginePort {
    private var status = if (scenario == "connected") "connected" else "idle"
    private var failure: String? = null
    private var accountName: String? = null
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
                    put("invite", DEMO_INVITE)
                    put("address", "192.0.2.24:48210")
                    put("expires_at", invitationDeadline.toString())
                }
            }
            "connect" -> {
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
                require(input.text("invite").startsWith("ornova://")) { "invalid_input" }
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
            "backend" -> backend(input)
            else -> error("unsupported")
        }
        publishEngine(operation, status)
        return result.toString()
    }

    private fun info() = buildJsonObject {
        put("version", "0.1.0-control2.1 · 演示数据")
        put("protocol", "Ornova M1 · 模拟")
        put("device_id", "demo-$platform-7f29a4c8")
        put("public_key", "demo-public-key-0123456789abcdef")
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
            put("peer_device_id", "demo-${if (platform == "android") "windows" else "android"}-b410")
            put("transport", "ornova-udp")
        }
        failure?.let { put("error", buildJsonObject { put("code", it) }) }
    }

    private suspend fun backend(input: JsonObject): JsonObject {
        delay(700)
        if (scenario == "account-error") return buildJsonObject {
            put("error", buildJsonObject { put("code", "invalid_credentials") })
        }
        return when (input.text("path")) {
            "/v0/auth/login" -> {
                val body = input["body"] as? JsonObject ?: error("invalid_input")
                accountName = body.text("username").ifBlank { "演示访客" }
                buildJsonObject {
                    put("access_token", "demo-token-in-memory-only")
                    put("token_type", "Bearer")
                    put("expires_at", Clock.System.now().epochSeconds + 3_600)
                    put("account", account())
                }
            }
            "/v0/capabilities" -> buildJsonObject {
                put("features", buildJsonObject { put("devices", true); put("relay", false) })
            }
            "/v0/devices" -> buildJsonObject {
                put("items", JsonArray(listOf(buildJsonObject {
                    put("device_id", "demo-device-b410")
                    put("display_name", "演示工作站")
                    put("platform", "windows")
                    put("online", true)
                    put("accepting_sessions", true)
                    put("lease_expires_at", Clock.System.now().epochSeconds + 300)
                })))
            }
            "/v0/account" -> { check(accountName != null) { "unauthorized" }; account() }
            "/v0/auth/logout" -> { accountName = null; buildJsonObject {} }
            else -> error("unsupported")
        }
    }

    private fun account() = buildJsonObject {
        put("username", accountName.orEmpty()); put("account_id", "demo-account-001")
    }

    override fun shutdown() { status = "idle"; accountName = null }
    private fun JsonObject.text(key: String) = (get(key) as? JsonPrimitive)?.content.orEmpty()

    companion object {
        const val DEMO_INVITE = "ornova://demo-only/not-a-real-invitation"
    }
}
