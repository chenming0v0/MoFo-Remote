// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.EnginePort
import io.github.chenming0v0.oreach.domain.InputFailure
import kotlinx.coroutines.CancellationException
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/** 正式共源UI的演示端口；各模块严格使用当前控制面字段。 */
class DemoEnginePort(private val scenario: String, private val platform: String) : EnginePort {
    private val backend = DemoBackend(scenario)
    private val control = DemoControlPlane(backend, platform, scenario)
    private val tunnel = DemoTailscale(scenario)
    private val routes = DemoRoutes(control, tunnel)
    private val tailnet = DemoTailnetMedia(tunnel, scenario)
    internal val mediaPlatform = DemoMediaPlatform(tailnet, DemoPreconnectConfiguration(scenario))
    internal val demoPeerRequest get() = tailnet.pendingPeerRequest
    internal fun decideAsDemoPeer(id: String, accept: Boolean) = tailnet.decideAsDemoPeer(id, accept)
    private val connection = DemoConnection(scenario, control, routes, tailnet)

    override suspend fun request(operation: String, payload: String): String {
        val input = Json.parseToJsonElement(payload) as? JsonObject ?: throw InputFailure("invalid_input")
        publishEngine(operation, connection.status)
        try {
            val result = when (operation) {
                "info" -> { input.fields(emptySet()); info() }
                "backend" -> backend.request(input)
                "control_plane" -> control.request(input).also { connection.controlResult(input, it) }
                "routes" -> routes.discover(input)
                "tailnet_media" -> tailnet.request(input)
                "tailscale" -> tunnel.request(input).also {
                    if (input.text("op") in setOf("logout", "login_auth_key")) tailnet.identityChanged()
                    if (input.text("op") == "logout" && connection.state().text("source") == "tailscale") connection.clear()
                }
                "media.snapshot", "media.events", "media.stop" -> mediaPlatform.request(operation, input)
                else -> connection.request(operation, input)
            }
            publishCall(operation, input, result)
            return result.toString()
        } catch (cancelled: CancellationException) {
            publishCall(operation, input, null, "cancelled"); throw cancelled
        } catch (error: InputFailure) {
            publishCall(operation, input, null, error.code); throw error
        } finally { publishEngine(operation, connection.status) }
    }
    private fun info() = buildJsonObject {
        put("version", "0.1.0-control2.1 · 演示数据"); put("protocol", "ornova/0.2"); put("transport", "quic-v1")
        val id = DemoFixtures.localId(platform)
        put("device_id", id); put("public_key", DemoFixtures.publicKey(id)); put("status", connection.status)
        put("capabilities", buildJsonObject {
            for (key in listOf("backend_api", "route_selection", "control_plane", "device_connect", "tailscale", "tailscale_identity")) put(key, true)
            // 正式 canStart 仍以 direct_udp 作为通用连接门槛；仅为显式批准场景开放演示连接。
            put("direct_udp", scenario == "preconnect-approval")
            put("stun", false); put("media_host", false); put("media_client", false)
        })
    }
    override fun shutdown() { tailnet.identityChanged(); connection.clear(); control.clear(); backend.clear() }
}
