// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.ui.integration.*
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/** 只导出定位状态丢失所需的白名单字段；不序列化账号文本、凭据或整个快照。 */
internal fun previewState(snapshot: UiSnapshot, slot: Int) = buildJsonObject {
    val account = snapshot.account
    val projected = snapshot.projectDevices()
    val connection = snapshot.connection
    val nowSeconds = snapshot.nowMillis / 1000
    put("slot", slot)
    put("now_millis", snapshot.nowMillis)
    put("account_now_seconds", account.now)
    put("account_loaded", account.loaded)
    put("account_busy", account.busy)
    put("account_error_code", account.notice?.code)
    put("display_identity_id", account.displayIdentity?.id)
    put("ordered_identity_ids", JsonArray(snapshot.orderedIdentities().map { JsonPrimitive(it.id) }))
    put("identities", JsonArray(account.identities.map { identity -> buildJsonObject {
        put("id", identity.id); put("source", identity.source.name); put("status", identity.status.name)
        put("expires_at_seconds", identity.expiresAt)
        put("valid_at_account_time", identity.validAt(account.now))
        put("valid_at_ui_time", identity.validAt(nowSeconds))
    } }))
    put("profiles", JsonArray(account.profiles.map { profile -> buildJsonObject {
        val server = account.servers[profile.id]
        val control = account.controls[profile.id]
        put("id", profile.id); put("source", profile.source.name)
        put("server_present", server != null); put("server_device_count", server?.devices?.size ?: 0)
        put("server_loaded_at_millis", server?.loadedAt); put("server_error_code", server?.notice?.code)
        put("control_registered", control?.registered == true)
        put("control_expires_at_seconds", control?.expiresAt)
        put("control_usable", control?.usableAt(nowSeconds) == true)
        put("control_error_code", control?.notice?.code)
        put("session_count", control?.sessions?.size ?: 0)
        put("account_device_count", account.devices.count { it.profileId == profile.id })
        put("projected_device_count", projected.count { it.device.profileId == profile.id })
        put("devices", JsonArray(server?.devices.orEmpty().map { device -> buildJsonObject {
            put("id", device.id); put("profile_id", device.profileId)
            put("online_flag", device.online); put("lease_expires_at_seconds", device.leaseExpiresAt)
            put("online_at_ui_time", device.onlineAt(nowSeconds))
        } }))
    } }))
    put("account_device_count", account.devices.size)
    put("projected_device_count", projected.size)
    put("phone_device_count", snapshot.phoneDevices().size)
    put("desktop_device_count", snapshot.desktopDevices().size)
    put("online_device_count", projected.count { it.online })
    put("devices", JsonArray(projected.map { device -> buildJsonObject {
        put("key", device.key); put("id", device.device.id); put("profile_id", device.device.profileId)
        put("online", device.online); put("source_key", device.sourceKey)
    } }))
    put("engine_ready", connection.info != null)
    put("direct_udp", connection.info?.capabilities?.get("direct_udp") == true)
    put("connection_busy", connection.busy)
    put("connection_error_code", connection.notice?.code)
    put("media_error_code", snapshot.media.notice?.code)
    put("routes_busy", connection.routesBusy)
    put("route_error_code", connection.routeNotice?.code)
    put("route_target", connection.routeTarget)
    put("effective_route_id", connection.routes.effective(connection.routeTarget, snapshot.nowMillis)?.id)
    put("available_route_count", connection.routes.routes.count { it.usableAt(snapshot.nowMillis) })
    put("dialable_line_count", snapshot.projectLines().count { it.usable })
    put("tailscale_initialized", snapshot.tailscale.initialized)
    put("tailscale_logged_in", snapshot.tailscale.loggedIn)
    put("tailscale_error_code", snapshot.tailscale.notice?.code)
}
