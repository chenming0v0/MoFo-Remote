// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.snapshots.Snapshot
import io.github.chenming0v0.oreach.domain.*
import io.github.chenming0v0.oreach.ui.desktop.DesktopModel
import io.github.chenming0v0.oreach.ui.integration.UiSnapshot
import kotlinx.serialization.json.*
import kotlin.test.*

class PreviewObservationTest {
    @Test fun recordsCollectedAndAppliedSnapshotsWithoutHidingLag() {
        val records = mutableListOf<JsonObject>()
        val collected = mutableStateOf(UiSnapshot())
        val model = DesktopModel()
        val observer = observePreviewSnapshots("windows", "success", "DesktopRoot") {
            records += Json.parseToJsonElement(it).jsonObject
        }
        try {
            val value = sample()
            Snapshot.withMutableSnapshot { collected.value = value; model.applySnapshot(value) }
            fun counts() = records.last().getValue("states").jsonArray.map { it.jsonObject.getValue("projected_device_count").jsonPrimitive.int }.sorted()
            assertEquals(listOf(1, 1), counts())
            val empty = value.copy(account = value.account.copy(servers = emptyMap()), nowMillis = 1_001_000)
            Snapshot.withMutableSnapshot { collected.value = empty }
            assertEquals(listOf(0, 1), counts())
            Snapshot.withMutableSnapshot { model.applySnapshot(empty) }
            assertEquals(listOf(0, 0), counts())
            assertEquals(listOf(0, 1), records.last().getValue("states").jsonArray.map { it.jsonObject.getValue("slot").jsonPrimitive.int }.sorted())
        } finally { observer.dispose() }
        val count = records.size
        Snapshot.withMutableSnapshot { collected.value = sample().copy(nowMillis = 1_002_000) }
        assertEquals(count, records.size)
    }

    @Test fun whiteListOmitsAccountTextTokensAndMessages() {
        val json = previewState(sample(), 0)
        assertFalse(json.toString().contains("private-account-text"))
        assertFalse(json.toString().contains("private-error-text"))
        fun inspect(element: JsonElement) {
            when (element) {
                is JsonObject -> element.forEach { (key, value) ->
                    assertFalse(key in setOf("username", "account_id", "password", "token", "access_token", "device_token", "message", "invite", "auth_key"))
                    inspect(value)
                }
                is JsonArray -> element.forEach(::inspect)
                else -> Unit
            }
        }
        inspect(json)
        assertEquals("unavailable", json.getValue("account_error_code").jsonPrimitive.content)
        assertEquals(1, json.getValue("account_device_count").jsonPrimitive.int)
    }

    private fun sample(): UiSnapshot {
        val profile = DemoFixtures.selfHosted
        val identity = LoginIdentity(profile.id, profile.source, profile.name, "private-account-text", "private-account-text", 1, 2000)
        val account = AccountState(profiles = listOf(profile), identities = listOf(identity), now = 1000, loaded = true,
            servers = mapOf(profile.id to ServerSnapshot(listOf(RemoteDevice(profile.id, DemoFixtures.homeId,
                "演示家庭主机", "windows", true, true, 2000)), loadedAt = 999_000)),
            notice = Notice("unavailable", "private-error-text"))
        return UiSnapshot(account = account, nowMillis = 1_000_000)
    }
}
