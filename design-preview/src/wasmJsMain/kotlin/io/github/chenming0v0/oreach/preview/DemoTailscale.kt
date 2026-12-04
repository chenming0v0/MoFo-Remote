// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.InputFailure
import kotlinx.coroutines.delay
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/** 原生 tsnet Snapshot/Peer/Measurement 的演示实现；授权URL本身不表示登录。 */
internal class DemoTailscale(private val scenario: String) {
    private var initialized = false
    var loggedIn = false
        private set
    var generation = 0
        private set
    private var loginUrl = ""
    private var measuredAt: Long? = null
    private var measurementState = "unmeasured"
    suspend fun request(input: JsonObject): JsonObject {
        val op = input.text("op")
        input.fields(setOf("op") + when (op) {
            "login_auth_key" -> setOf("auth_key")
            "ping" -> setOf("peer_id", "timeout_ms")
            "initialize", "snapshot", "login_interactive", "logout" -> emptySet()
            else -> throw InputFailure("unsupported")
        })
        delay(180)
        if (op == "initialize") {
            requireDemo(!initialized, "invalid_state"); initialized = true
        } else requireDemo(initialized, "unsupported")
        when (op) {
            "login_interactive" -> loginUrl = "https://login.preview.example.invalid/demo-only"
            "login_auth_key" -> {
                requireDemo(input.text("auth_key").isNotBlank())
                loggedIn = true; loginUrl = ""; generation++
                if (scenario == "tailscale-stale") { measurementState = "stale"; measuredAt = demoMillis() - 60_000 }
            }
            "logout" -> { loggedIn = false; loginUrl = ""; measuredAt = null; measurementState = "unmeasured"; generation++ }
            "ping" -> {
                requireDemo(loggedIn && input.text("peer_id") == DemoFixtures.tsPeer, "route_unavailable")
                requireDemo(input.number("timeout_ms") == 10_000L)
                measuredAt = demoMillis()
                if (scenario == "tailscale-unreachable") {
                    measurementState = "unreachable"
                    throw InputFailure("timeout")
                }
                measurementState = "ok"
                return measurement()
            }
        }
        return snapshot()
    }
    fun measurement() = buildJsonObject {
        put("path", if (measurementState == "unmeasured") "unknown" else "derp")
        put("rtt_ms", if (measurementState in setOf("ok", "stale")) JsonPrimitive(24.75) else JsonNull)
        put("measured_at", measuredAt?.let(::JsonPrimitive) ?: JsonNull); put("measurement_state", measurementState)
        put("derp_region", if (measuredAt != null) JsonPrimitive("demo-region") else JsonNull)
        put("target_ip", "100.64.0.2")
    }
    private fun snapshot() = buildJsonObject {
        put("logged_in", loggedIn); put("display_name", if (loggedIn) DemoFixtures.tsIdentity else "")
        put("login_url", loginUrl); put("backend_state", if (loggedIn) "Running" else "NeedsLogin")
        put("local_addresses", JsonArray(if (loggedIn) listOf(JsonPrimitive("100.64.0.1")) else emptyList()))
        put("peers", JsonArray(if (loggedIn) listOf(buildJsonObject {
            put("id", DemoFixtures.tsPeer); put("name", DemoFixtures.tsName); put("online", true)
            put("addresses", JsonArray(listOf(JsonPrimitive("100.64.0.2"))))
            measurement().forEach { (key, value) -> put(key, value) }
        }) else emptyList()))
    }
}
