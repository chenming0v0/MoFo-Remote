// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.InputFailure
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

internal data class DemoRoute(val value: JsonObject, val epoch: String? = null, val tunnelGeneration: Int? = null) {
    val id get() = value.text("route_id")
    val target get() = value.text("target_device_id")
    val profileId get() = value.text("profile_id")
    val source get() = value.text("source")
}

/** ID每次查询重新签发；控制面注册和TS登录变化后旧ID均不能再拨号。 */
internal class DemoRoutes(private val control: DemoControlPlane, private val tunnel: DemoTailscale) {
    private val issued = mutableMapOf<String, DemoRoute>()
    fun discover(input: JsonObject): JsonObject {
        input.fields(setOf("target_device_id", "sources", "include_tailscale"), setOf("tailscale_port", "tailscale_network", "invite", "requested_grant"))
        val target = input.text("target_device_id")
        val grant = input.text("requested_grant").ifEmpty { "diagnostic_echo" }
        requireDemo(grant in setOf("diagnostic_echo", "media_session"))
        requireDemo(target.isNotBlank() && target.length <= 128)
        val generated = demoMillis()
        issued.entries.removeAll { it.value.value.number("expires_at")!! <= generated }
        val sources = input["sources"] as? JsonArray ?: throw InputFailure("invalid_input")
        val result = sources.map { raw ->
            val source = raw as? JsonObject ?: throw InputFailure("invalid_input")
            try {
                val profile = control.source(source)
                val registered = control.get(profile.id)
                val device = control.devices.all(profile).firstOrNull { it.text("device_id") == target }
                requireDemo(device != null && device.flag("online") && device.flag("accepting_sessions") && device.number("lease_expires_at")!! > demoSeconds(), "device_offline")
                if (grant == "media_session") {
                    // 演示只实现Tailnet媒体批准，不把服务器媒体路线伪装成可拨号。
                    buildJsonObject {
                        put("profile_id", profile.id); put("source", DemoFixtures.source(profile)); put("name", profile.url)
                        put("path", "direct-quic"); put("available", false); put("reason_code", "unsupported")
                    }
                } else issue(target, generated, registered.epoch) {
                    put("profile_id", profile.id); put("source", DemoFixtures.source(profile)); put("name", profile.url)
                    put("path", "direct-quic"); put("grant", grant)
                    put("latency", buildJsonObject {
                        put("target", "server"); put("target_id", profile.url); put("measurement_state", "success")
                        put("rtt_ms", 6.25); put("measured_at", generated)
                    })
                }
            } catch (error: InputFailure) {
                // 当前core的HTTPS失败分支统一返回self_hosted；预览遵循实际DTO。
                buildJsonObject {
                    put("profile_id", source.text("profile_id")); put("source", "self_hosted"); put("path", "direct-quic")
                    put("available", false); put("reason_code", error.code)
                }
            }
        }.toMutableList()
        if ("invite" in input) {
            requireDemo(grant == "diagnostic_echo", "unsupported")
            requireDemo(input.text("invite") == DemoFixtures.invite && target == DemoFixtures.peerId, "identity_changed")
            result += issue(target, generated) { put("source", "direct"); put("name", "局域网 / 邀请直连"); put("path", "direct-quic"); put("grant", "diagnostic_echo") }
        }
        if (input.flag("include_tailscale")) {
            val reason = when {
                !tunnel.loggedIn -> "unauthorized"
                target != DemoFixtures.tsPeer -> "route_unavailable"
                (input.number("tailscale_port") ?: 0L) !in 1L..65535L || input.text("tailscale_network") !in setOf("udp", "tcp") -> "invalid_input"
                grant == "media_session" && input.text("tailscale_network") != "tcp" -> "invalid_input"
                else -> null
            }
            result += if (reason != null) buildJsonObject { put("source", "tailscale"); put("available", false); put("reason_code", reason) }
            else issue(target, generated, tunnelGeneration = tunnel.generation) {
                val measurement = tunnel.measurement()
                put("source", "tailscale"); put("name", DemoFixtures.tsName); put("path", measurement.text("path")); put("grant", if (grant == "media_session") "media_session" else "transport_socket")
                put("latency", buildJsonObject {
                    put("target", "device"); put("target_id", target)
                    for (key in listOf("measurement_state", "rtt_ms", "measured_at")) put(key, measurement.getValue(key))
                })
            }
        }
        return buildJsonObject { put("target_device_id", target); put("generated_at", generated); put("routes", JsonArray(result)) }
    }
    private fun issue(target: String, generated: Long, epoch: String? = null, tunnelGeneration: Int? = null,
        fields: kotlinx.serialization.json.JsonObjectBuilder.() -> Unit): JsonObject {
        val value = buildJsonObject {
            fields(); put("route_id", demoId()); put("target_device_id", target); put("expires_at", generated + 30_000); put("available", true)
        }
        issued[value.text("route_id")] = DemoRoute(value, epoch, tunnelGeneration)
        return value
    }
    fun resolve(input: JsonObject): DemoRoute {
        input.fields(setOf("route_id", "target_device_id", "bind_addr"), setOf("expected_peer_public_key", "requested_grant", "user_confirmed"))
        val route = issued[input.text("route_id")] ?: throw InputFailure("route_unavailable")
        requireDemo(route.target == input.text("target_device_id"), "route_unavailable")
        val media = route.value.text("grant") == "media_session"
        if (media) {
            requireDemo(route.source == "tailscale", "unsupported")
            requireDemo(input.text("requested_grant") == "media_session" && input.flag("user_confirmed"), "permission_denied")
            requireDemo("expected_peer_public_key" !in input, "source_mismatch")
        } else requireDemo("requested_grant" !in input && "user_confirmed" !in input, "invalid_input")
        requireDemo(route.value.number("expires_at")!! > demoMillis(), "route_expired")
        if (route.epoch != null) requireDemo(control.get(route.profileId).epoch == route.epoch, "route_unavailable")
        if (route.tunnelGeneration != null) requireDemo(tunnel.loggedIn && tunnel.generation == route.tunnelGeneration, "route_unavailable")
        if ("expected_peer_public_key" in input) requireDemo(input.text("expected_peer_public_key") == DemoFixtures.publicKey(route.target), "identity_changed")
        if (media) issued.remove(route.id)
        return route
    }
}
