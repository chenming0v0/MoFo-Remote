// SPDX-License-Identifier: AGPL-3.0-only
@file:OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.*
import io.github.chenming0v0.oreach.ui.integration.UiSnapshot
import io.github.chenming0v0.oreach.ui.session.preconnectCapability
import kotlinx.coroutines.async
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.*
import kotlin.test.*

class DemoPreconnectConfigurationTest {
    private val auth = MediaAuthorization("demo-route", "demo-profile", "demo-session", "demo-peer", "demo-key",
        MediaRole.Client, 1u, 2000)
    private fun fixture(scenario: String = "success") = DemoPreconnectConfiguration(scenario) { _, _ -> }

    @Test fun actualOwnerSavesBudgetEndpointsAndOriginalQualityAndRejectsInvalidBudgets() = runTest {
        val port = fixture()
        for (bitrate in listOf(2000, 14000, 500000)) {
            val value = port.streamConfiguration.value.nextPreference.copy(bitrateKbps = bitrate, qualityPreset = null)
            assertIs<StreamChangeResult.SavedForNextStart>(port.saveNextStart(value))
            assertEquals(bitrate, port.streamConfiguration.value.nextPreference.bitrateKbps)
        }
        val original = port.streamConfiguration.value.nextPreference.copy(bitrateKbps = 30000, qualityPreset = "原画")
        assertIs<StreamChangeResult.SavedForNextStart>(port.saveNextStart(original))
        val before = port.streamConfiguration.value
        assertEquals("原画", before.nextPreference.qualityPreset)
        for (value in listOf(
            before.nextPreference.copy(bitrateKbps = 1999, qualityPreset = null),
            before.nextPreference.copy(bitrateKbps = 500001, qualityPreset = null),
            before.nextPreference.copy(bitrateKbps = 14000, qualityPreset = "原画"),
        )) assertIs<StreamChangeResult.Unsupported>(port.saveNextStart(value))
        assertEquals(before, port.streamConfiguration.value)
    }

    @Test fun competingWriterProducesRealRevisionConflictAndOnlyExplicitResaveWins() = runTest {
        val port = fixture("preconnect-conflict")
        val result = port.saveNextStart(StreamPreference(fps = 120))
        assertEquals("配置已更新，请重新选择", assertIs<StreamChangeResult.Failed>(result).reason)
        assertEquals(StreamPreference(revision = 1, fps = 60), port.streamConfiguration.value.nextPreference)
        runCurrent()
        assertEquals(1L, port.streamConfiguration.value.nextPreference.revision)
        assertIs<StreamChangeResult.SavedForNextStart>(port.saveNextStart(StreamPreference(revision = 1, fps = 120)))
        assertEquals(StreamPreference(revision = 2, fps = 120), port.streamConfiguration.value.nextPreference)
    }

    @Test fun delayedPortKeepsOldSnapshotUntilActualOwnerCompletes() = runTest {
        val port = fixture("preconnect-saving")
        val save = async { port.saveNextStart(StreamPreference(fps = 120)) }
        runCurrent(); assertFalse(save.isCompleted)
        assertEquals(StreamPreference(), port.streamConfiguration.value.nextPreference)
        advanceTimeBy(19_999); runCurrent(); assertFalse(save.isCompleted)
        advanceTimeBy(1); runCurrent()
        assertIs<StreamChangeResult.SavedForNextStart>(save.await())
        assertEquals(StreamPreference(revision = 1, fps = 120), port.streamConfiguration.value.nextPreference)
    }

    @Test fun rejected120RestoreKeepsFrozenAttemptUntilCloseAndExplicitNewBegin() = runTest {
        val port = fixture()
        port.saveNextStart(StreamPreference(fps = 120))
        assertEquals("unsupported", assertFailsWith<InputFailure> { port.begin(auth) }.code)
        val rejected = port.streamConfiguration.value
        assertEquals(StreamConfigurationPhase.Failed, rejected.phase)
        assertEquals(120, rejected.submittedPreference?.fps)
        assertNull(rejected.confirmed)
        assertIs<StreamChangeResult.SavedForNextStart>(port.saveNextStart(StreamPreference(revision = 1)))
        val restored = port.streamConfiguration.value
        assertEquals(StreamPreference(revision = 2), restored.nextPreference)
        assertEquals(rejected.submittedPreference, restored.submittedPreference)
        assertEquals(rejected.attempt, restored.attempt)
        assertEquals(StreamConfigurationPhase.Failed, restored.phase)
        assertFailsWith<IllegalStateException> { port.begin(auth) }
        port.closed()
        port.begin(auth.copy(sessionId = "next-session", generation = 2u))
        port.submitted(MediaTarget(2u, 2u))
        val next = port.streamConfiguration.value
        assertEquals(restored.nextPreference, next.submittedPreference)
        assertEquals(2L, next.attempt?.attemptRevision)
        assertEquals(StreamConfigurationPhase.Submitted, next.phase)
        assertNull(next.confirmed)
    }

    @Test fun nextPreferenceDoesNotRewriteSubmittedOrCreateConfirmed() = runTest {
        val port = fixture()
        port.begin(auth); port.submitted(MediaTarget(1u, 1u))
        val submitted = port.streamConfiguration.value
        port.saveNextStart(StreamPreference(fps = 120, bitrateKbps = 14000, qualityPreset = "超清"))
        val next = port.streamConfiguration.value
        assertEquals(submitted.submittedPreference, next.submittedPreference)
        assertEquals(submitted.attempt, next.attempt)
        assertEquals(StreamConfigurationPhase.Submitted, next.phase)
        assertNull(next.confirmed)
        assertIs<StreamChangeResult.Unsupported>(port.changeCurrent(MediaTarget(1u, 1u), StreamPreference()))
        val evidence = preconnectConfiguration(next)
        assertEquals("prototype_demo", evidence.getValue("evidence_kind").jsonPrimitive.content)
        assertFalse(evidence.getValue("real_media_evidence").jsonPrimitive.boolean)
        assertEquals(JsonNull, evidence["confirmed"])
        assertTrue(next.capability.modes.all { it.owner.startsWith("prototype_demo:") && it.mode.fps == 30 })
    }

    @Test fun failedCapabilityIsIgnoredForOtherDeviceSourceAndFreshConfirmation() = runTest {
        val port = fixture()
        port.saveNextStart(StreamPreference(fps = 120))
        assertFailsWith<InputFailure> { port.begin(auth) }
        val snapshot = UiSnapshot(media = MediaUiState(authorization = auth, streamConfiguration = port.streamConfiguration.value))
        val target = SavedDevice(auth.peerDeviceId, "演示主机", auth.profileId)
        assertNotNull(preconnectCapability(snapshot, target, true))
        assertNull(preconnectCapability(snapshot, target.copy(id = "another-peer"), true))
        assertNull(preconnectCapability(snapshot, target.copy(profileId = "another-profile"), true))
        assertNull(preconnectCapability(snapshot, target, false))
        port.closed()
        assertNull(preconnectCapability(snapshot.copy(media = snapshot.media.copy(streamConfiguration = port.streamConfiguration.value)), target, true))
    }

    @Test fun actualDemoPlatformRejectsUnapprovedRequestAndReleasesRejectedStart() = runTest {
        val tunnel = DemoTailscale("success")
        tunnel.request(buildJsonObject { put("op", "initialize") })
        tunnel.request(buildJsonObject { put("op", "login_auth_key"); put("auth_key", "demo-only-test") })
        val tailnet = DemoTailnetMedia(tunnel, "success")
        val config = fixture()
        val platform = DemoMediaPlatform(tailnet, config)
        suspend fun approved(routeId: String): MediaAuthorization {
            val connected = tailnet.connect(DemoRoute(buildJsonObject { put("route_id", routeId) }, tunnelGeneration = tunnel.generation))
            val id = connected.text("session_id")
            val pending = tailnet.request(buildJsonObject { put("op", "get"); put("session_id", id) })
            assertEquals("pending", pending.text("state"))
            assertFailsWith<InputFailure> { platform.start(auth.copy(sessionId = id, source = MediaAuthorizationSource.Tailscale,
                profileId = "", peerPublicKey = "")) }
            tailnet.decideAsDemoPeer(id, true)
            return readTailnetMediaSession(tailnet.request(buildJsonObject { put("op", "get"); put("session_id", id) })).authorization()
        }
        val first = approved("first-route")
        config.saveNextStart(StreamPreference(fps = 120))
        assertFailsWith<InputFailure> { platform.start(first) }
        assertEquals(StreamConfigurationPhase.Failed, config.streamConfiguration.value.phase)
        platform.interrupt(first)
        tailnet.request(buildJsonObject { put("op", "cancel"); put("session_id", first.sessionId) })
        platform.release(first)
        assertEquals(StreamConfigurationPhase.Closed, config.streamConfiguration.value.phase)
        config.saveNextStart(StreamPreference(revision = 1))
        val second = approved("second-route")
        val accepted = Json.parseToJsonElement(platform.start(second)).jsonObject
        assertEquals(StreamConfigurationPhase.Submitted, config.streamConfiguration.value.phase)
        val target = buildJsonObject {
            put("schema_version", 1); put("media_id", accepted.getValue("media_id")); put("generation", accepted.getValue("generation"))
        }
        val media = platform.request("media.snapshot", target)
        assertEquals("waiting_for_frame", media.text("phase"))
        assertEquals(0, media.getValue("statistics").jsonObject.getValue("frames_presented").jsonPrimitive.int)
        assertNull(config.streamConfiguration.value.confirmed)
        platform.interrupt(second); platform.request("media.stop", target); platform.release(second)
        assertEquals(StreamConfigurationPhase.Closed, config.streamConfiguration.value.phase)
    }
}
