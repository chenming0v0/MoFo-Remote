// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.ServerProfile
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/** 与后端设备快照一致；租约过期夹具保留，用于验证共享层的离线归类。 */
internal class DemoDevices(private val scenario: String) {
    private val revoked = mutableSetOf<Pair<String, String>>()
    fun all(profile: ServerProfile): List<JsonObject> {
        if (scenario == "devices-empty") return emptyList()
        val now = demoSeconds()
        val items = if (profile == DemoFixtures.official) listOf(
            device(DemoFixtures.peerId, "演示工作站", "windows", true, true, now + 90),
            device(DemoFixtures.phoneId, "演示手机", "android", false, false, now - 60),
            device(DemoFixtures.tabletId, "演示平板", "android", false, false, now - 60),
        ) else listOf(
            device(DemoFixtures.homeId, "演示家庭主机", "windows", true, true, now + 90),
            device(DemoFixtures.expiredId, "演示租约过期设备", "windows", true, true, now - 60),
        )
        return items.filterNot { profile.id to it.text("device_id") in revoked }
    }
    fun page(profile: ServerProfile, cursor: String): JsonObject {
        requireDemo(cursor.isEmpty() || (profile == DemoFixtures.official && cursor == DemoFixtures.nextCursor))
        return buildJsonObject {
            val items = all(profile)
            put("items", JsonArray(if (profile == DemoFixtures.official) {
                if (cursor.isEmpty()) items.take(2) else items.drop(2)
            } else items))
            if (profile == DemoFixtures.official && cursor.isEmpty() && items.size > 2) put("next_cursor", DemoFixtures.nextCursor)
        }
    }
    fun revoke(profile: ServerProfile, id: String) {
        requireDemo(all(profile).any { it.text("device_id") == id }, "invalid_input")
        revoked += profile.id to id
    }
}

internal fun identity(id: String) = buildJsonObject {
    put("algorithm", "Ed25519"); put("public_key", DemoFixtures.publicKey(id)); put("fingerprint_sha256", DemoFixtures.fingerprint(id))
}
internal fun device(id: String, name: String, platform: String, online: Boolean, accepting: Boolean, expiry: Long) = buildJsonObject {
    put("verification_code", id.take(10).uppercase()); put("device_id", id); put("display_name", name); put("platform", platform); put("identity_key", identity(id))
    put("online", online); put("accepting_sessions", accepting); put("lease_expires_at", expiry); put("created_at", demoSeconds() - 86_400)
}
