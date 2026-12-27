// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.InputFailure
import io.github.chenming0v0.oreach.domain.LocalDevice
import io.github.chenming0v0.oreach.domain.ServerProfile
import kotlinx.coroutines.delay
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

internal class DemoRegistration(val profile: ServerProfile, val local: LocalDevice, val deviceId: String, val account: JsonObject) {
    val epoch = demoId()
    val expiresAt = demoSeconds() + 3_600
    var listeningUntil = 0L
    var pollingUntil = 0L
    val sessions = DemoSessions(deviceId)
    fun lease() = buildJsonObject {
        put("lease_expires_at", demoSeconds() + 90); put("heartbeat_after_seconds", 30)
        if (listeningUntil > demoSeconds()) put("listening_until", listeningUntil)
    }
    fun snapshot() = buildJsonObject {
        put("profile_id", profile.id); put("source", DemoFixtures.source(profile)); put("origin", profile.url)
        put("server_instance_id", DemoFixtures.instanceId(profile)); put("account", account)
        put("device", device(deviceId, local.name, local.platform, true, listeningUntil > demoSeconds(), demoSeconds() + 90))
        put("registered", true); put("expires_at", expiresAt); put("lease", lease())
        put("listening_until", listeningUntil); put("polling_until", pollingUntil); put("sessions", JsonArray(sessions.snapshot())); put("error", JsonNull)
    }
}

/** 只保存演示注册与邮箱；每个 profile 有独立设备、会话和注册代次。 */
internal class DemoControlPlane(private val backend: DemoBackend, private val platform: String, scenario: String) {
    private val registrations = mutableMapOf<String, DemoRegistration>()
    val devices = DemoDevices(scenario)
    fun get(id: String): DemoRegistration = registrations[id]?.takeIf { it.expiresAt > demoSeconds() } ?: throw InputFailure("unauthorized")
    fun source(value: JsonObject): ServerProfile {
        value.fields(setOf("profile_id", "url"), setOf("fingerprint", "certificate_pem"))
        val profile = DemoFixtures.profiles.firstOrNull { it.id == value.text("profile_id") && it.url == value.text("url") }
            ?: throw InputFailure("source_mismatch")
        requireDemo(value.text("fingerprint") == profile.fingerprint && value.text("certificate_pem") == profile.certificatePem, "fingerprint")
        return profile
    }
    suspend fun request(input: JsonObject): JsonObject {
        delay(80)
        val op = input.text("op")
        if (op == "register") {
            input.fields(setOf("op", "source", "token", "display_name", "platform"), setOf("same_account_host"))
            val profile = source(input.obj("source"))
            backend.authorize(profile, input.text("token"))
            val local = LocalDevice(input.text("display_name"), input.text("platform")).checked()
            return DemoRegistration(profile, local, DemoFixtures.localId(platform), backend.account(profile)).also {
                registrations[profile.id] = it
            }.snapshot()
        }
        val extra = when (op) {
            "listen" -> setOf("listen_window_seconds")
            "accept" -> setOf("session_id", "expected_revision", "expected_peer_public_key", "user_confirmed", "idempotency_key", "bind_addr")
            "reject" -> setOf("session_id", "expected_revision", "idempotency_key")
            "close" -> setOf("session_id", "reason")
            "revoke" -> setOf("device_id")
            "issue_assist_code" -> emptySet()
            "verify_assist_code" -> setOf("expected_identity", "target_assist_id", "target_device_code")
            "status", "sessions", "list", "stop_listening", "logout" -> emptySet()
            else -> throw InputFailure("unsupported")
        }
        input.fields(setOf("op", "profile_id") + extra, when (op) {
            "issue_assist_code" -> setOf("disable", "custom_code", "custom_only")
            "list" -> setOf("cursor")
            "accept" -> setOf("expected_grant")
            else -> emptySet()
        })
        val id = input.text("profile_id")
        if (op == "logout") {
            val removed = registrations.remove(id)
            if (removed != null) backend.logout(id)
            return buildJsonObject { put("logged_out", true); if (removed != null) put("remote_revocation", "pending") }
        }
        val registered = get(id)
        return when (op) {
            "issue_assist_code" -> if (input.flag("disable")) buildJsonObject {
                put("disabled", true)
            } else buildJsonObject {
                val custom = input.text("custom_code").takeIf { it.isNotEmpty() }
                val customOnly = input.flag("custom_only")
                requireDemo(!customOnly || custom != null)
                put("verification_code", "D3M0HELP42")
                put("assist_id", DemoFixtures.assistId); put("expires_at", demoSeconds() + 120)
            }
            "verify_assist_code" -> {
                requireDemo(input.text("target_assist_id") == DemoFixtures.assistId &&
                    input.text("target_device_code") == "D3M0HELP42", "invalid_credentials")
                buildJsonObject { put("verified", true) }
            }
            "status" -> registered.snapshot()
            "sessions" -> buildJsonObject { put("items", JsonArray(registered.sessions.snapshot())) }
            "list" -> devices.page(registered.profile, input.text("cursor"))
            "listen" -> {
                val seconds = input.number("listen_window_seconds") ?: throw InputFailure("invalid_input")
                requireDemo(seconds in 1..120)
                registered.listeningUntil = demoSeconds() + seconds
                registered.pollingUntil = registered.listeningUntil
                // 演示伙伴在授权窗口开启后发送诊断请求，UI仍须逐次确认或拒绝。
                registered.sessions.incoming(if (id == DemoFixtures.official.id) DemoFixtures.peerId else DemoFixtures.homeId)
                registered.lease()
            }
            "stop_listening" -> { registered.listeningUntil = 0; registered.lease() }
            "accept", "reject" -> registered.sessions.decide(input, registered.listeningUntil)
            "close" -> registered.sessions.close(input.text("session_id"), input.text("reason"))
            "revoke" -> {
                val self = input.text("device_id") == registered.deviceId
                if (self) registrations.remove(id) else devices.revoke(registered.profile, input.text("device_id"))
                buildJsonObject { put("revoked", true); if (self) put("remote_revocation", "pending") }
            }
            else -> throw InputFailure("unsupported")
        }
    }
    fun clear() = registrations.clear()
}
