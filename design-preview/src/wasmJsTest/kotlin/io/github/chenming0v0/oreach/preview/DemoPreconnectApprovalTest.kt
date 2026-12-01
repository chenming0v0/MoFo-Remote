// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.EnginePort
import io.github.chenming0v0.oreach.domain.*
import io.github.chenming0v0.oreach.ui.desktop.ConnectModal
import io.github.chenming0v0.oreach.ui.desktop.ConnectTarget
import io.github.chenming0v0.oreach.ui.desktop.DesktopModel
import io.github.chenming0v0.oreach.ui.desktop.preconnectStreamConfiguration
import io.github.chenming0v0.oreach.ui.integration.*
import io.github.chenming0v0.oreach.ui.phone.DeviceMode
import io.github.chenming0v0.oreach.ui.phone.PhoneModal
import io.github.chenming0v0.oreach.ui.phone.PhoneUiState
import io.github.chenming0v0.oreach.ui.phone.preconnectStreamConfiguration
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.collect
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.*
import kotlin.test.*

class DemoPreconnectApprovalTest {
    @Test fun androidExplicitApprovalRejects120AndRequiresSecondApprovalAfterRestore() = runTest {
        checkLifecycle("android")
    }

    @Test fun windowsExplicitApprovalRejects120AndRequiresSecondApprovalAfterRestore() = runTest {
        checkLifecycle("windows")
    }

    private suspend fun checkLifecycle(platform: String) = withContext(Dispatchers.Default) {
        // 演示会话和线路使用真实时钟；等待真实 store 查询，不推进虚拟租约时间。
        val binding = Binding(this, platform)
        try {
            binding.ready()
            binding.editor.saveFps(120)
            binding.await("保存120偏好") { binding.config.nextPreference.fps == 120 && !binding.editor.busy }
            assertEquals(0, binding.connectCount()); assertTrue(binding.starts.isEmpty())
            binding.discover()
            binding.connect()
            binding.await("首次待批准会话") { binding.demo.demoPeerRequest.value != null }
            val firstId = assertNotNull(binding.demo.demoPeerRequest.value)
            assertTrue(binding.starts.isEmpty()); assertNull(binding.config.submittedPreference)
            binding.demo.decideAsDemoPeer(firstId, true)
            binding.await("首次能力拒绝并释放") { binding.config.phase == StreamConfigurationPhase.Closed && !binding.runtime.state.value.media.retainsResources }
            binding.await("首次失败投影到模型") { binding.failed() }
            val first = binding.starts.single()
            assertEquals(firstId, first.sessionId)
            assertEquals("unsupported", binding.runtime.state.value.media.notice?.code)
            assertEquals(StreamPreference(revision = 1, fps = 120), binding.config.submittedPreference)
            assertEquals("双方尚未确认 1280×720@120 可用", binding.config.error)
            assertEquals(listOf(first), binding.interrupts); assertEquals(listOf(first), binding.releases)
            assertNull(binding.runtime.state.value.media.target)
            val frozen = binding.config
            binding.editor.restoreDefaults()
            binding.await("恢复30/8000偏好") { binding.config.nextPreference == StreamPreference(revision = 2) && !binding.editor.busy }
            assertEquals("unsupported", binding.runtime.state.value.media.notice?.code)
            assertEquals(frozen.error, binding.config.error)
            assertEquals(listOf(first), binding.starts)
            assertEquals(frozen.submittedPreference, binding.config.submittedPreference)
            assertEquals(frozen.attempt, binding.config.attempt)
            assertEquals(1, binding.connectCount())
            assertEquals("stale_generation", assertFailsWith<InputFailure> { binding.demo.decideAsDemoPeer(firstId, true) }.code)
            binding.reconnect()
            binding.await("重新选线完成") { binding.reconnectResult != null && binding.runtime.state.value.connection.canStart && !binding.runtime.state.value.connection.routesBusy }
            assertIs<UiResult.Accepted>(binding.reconnectResult)
            binding.discover()
            assertEquals("unsupported", binding.runtime.state.value.media.notice?.code)
            assertEquals(1, binding.connectCount())
            binding.connect()
            binding.await("第二次待批准会话") { binding.demo.demoPeerRequest.value != null }
            val secondId = assertNotNull(binding.demo.demoPeerRequest.value)
            assertNotEquals(firstId, secondId)
            binding.await("第二次会话至少两次真实查询") { binding.getCount(secondId) >= 2 }
            binding.await("第二次显式连接清理旧错误") { binding.runtime.state.value.media.notice == null && !binding.failed() }
            assertEquals(frozen.error, binding.config.error)
            assertEquals(1, binding.starts.size)
            assertEquals(frozen.attempt, binding.config.attempt)
            assertEquals(frozen.submittedPreference, binding.config.submittedPreference)
            assertEquals("stale_generation", assertFailsWith<InputFailure> { binding.demo.decideAsDemoPeer(firstId, true) }.code)
            assertEquals(secondId, binding.demo.demoPeerRequest.value)
            binding.demo.decideAsDemoPeer(secondId, true)
            binding.await("第二次批准后等待首帧") { binding.runtime.state.value.media.phase == MediaPhase.WaitingForFrame }
            val second = binding.starts.last()
            assertEquals(2, binding.starts.size)
            assertEquals(secondId, second.sessionId); assertTrue(second.generation > first.generation)
            assertEquals(StreamConfigurationPhase.Submitted, binding.config.phase)
            assertEquals(StreamPreference(revision = 2), binding.config.submittedPreference)
            assertEquals(secondId, binding.config.attempt?.sessionId)
            assertEquals(second.generation, binding.config.attempt?.authorizationGeneration)
            assertEquals(2L, binding.config.attempt?.attemptRevision)
            assertEquals(binding.runtime.state.value.media.target, binding.config.attempt?.target)
            assertNull(binding.config.confirmed)
            val media = binding.runtime.state.value.media
            assertEquals(0uL, media.framesPresented); assertEquals(0uL, media.audioFramesPlayed)
            assertFalse(media.firstFrame); assertFalse(media.canPresent); assertFalse(binding.runtime.state.value.streaming)
            assertEquals("stale_generation", assertFailsWith<InputFailure> { binding.demo.decideAsDemoPeer(secondId, true) }.code)
            binding.applySnapshot()
            val secondFailed = binding.failed()
            binding.runtime.dispatch(UiAction.Stop)
            binding.await("停止第二次会话并释放") { !binding.runtime.state.value.media.retainsResources && binding.config.phase == StreamConfigurationPhase.Closed }
            assertEquals(listOf(first, second), binding.releases)
            assertTrue(binding.actions.filterIsInstance<UiAction.Connect>().all { it.userConfirmed })
            assertEquals(2, binding.actions.filterIsInstance<UiAction.Connect>().size)
            // 等待首帧的模型必须属于第二次会话；旧失败提示不能锁死新弹窗。
            assertFalse(secondFailed, "第二次批准已到等待首帧，模型仍锁定第一次能力拒绝；需修复正式重连错误生命周期")
        } finally { binding.close() }
    }

    @Test fun staleDuplicateUnknownAndUnapprovedSessionsCannotStartOrReviveMedia() = runTest {
        val tunnel = DemoTailscale("preconnect-approval")
        tunnel.request(buildJsonObject { put("op", "initialize") })
        tunnel.request(buildJsonObject { put("op", "login_auth_key"); put("auth_key", "demo-only-test") })
        val tailnet = DemoTailnetMedia(tunnel, "preconnect-approval")
        val config = DemoPreconnectConfiguration("preconnect-approval") { _, _ -> }
        val platform = DemoMediaPlatform(tailnet, config)
        fun request(op: String, id: String) = tailnet.request(buildJsonObject { put("op", op); put("session_id", id) })
        fun connect(route: String): String {
            val id = tailnet.connect(DemoRoute(buildJsonObject { put("route_id", route) }, tunnelGeneration = tunnel.generation)).text("session_id")
            assertEquals("pending", request("get", id).text("state"))
            return id
        }
        val firstId = connect("first-route")
        assertEquals("not_found", assertFailsWith<InputFailure> { tailnet.decideAsDemoPeer("missing-session", true) }.code)
        tailnet.decideAsDemoPeer(firstId, true)
        val first = readTailnetMediaSession(request("get", firstId)).authorization()
        assertEquals("stale_generation", assertFailsWith<InputFailure> { tailnet.decideAsDemoPeer(firstId, true) }.code)
        config.saveNextStart(StreamPreference(fps = 120))
        assertEquals("unsupported", assertFailsWith<InputFailure> { platform.start(first) }.code)
        val failed = config.streamConfiguration.value
        config.saveNextStart(StreamPreference(revision = 1))
        assertEquals(failed.submittedPreference, config.streamConfiguration.value.submittedPreference)
        assertEquals("busy", assertFailsWith<InputFailure> { platform.release(first) }.code)
        assertEquals("busy", assertFailsWith<InputFailure> { platform.start(first) }.code)
        platform.interrupt(first); request("cancel", firstId); platform.release(first)
        val closed = config.streamConfiguration.value
        assertEquals(StreamConfigurationPhase.Closed, closed.phase)
        val secondId = connect("second-route")
        assertFailsWith<InputFailure> { platform.start(first) }
        val pending = readTailnetMediaSession(request("get", secondId))
        assertFailsWith<InputFailure> { pending.authorization() }
        assertFailsWith<InputFailure> { platform.start(first.copy(sessionId = secondId, routeId = "second-route", generation = first.generation + 1u)) }
        assertEquals("stale_generation", assertFailsWith<InputFailure> { tailnet.decideAsDemoPeer(firstId, true) }.code)
        assertEquals(closed, config.streamConfiguration.value)
        assertEquals(secondId, tailnet.pendingPeerRequest.value)
        tailnet.decideAsDemoPeer(secondId, true)
        val second = readTailnetMediaSession(request("get", secondId)).authorization()
        assertNotEquals(first.sessionId, second.sessionId); assertTrue(second.generation > first.generation)
        val accepted = Json.parseToJsonElement(platform.start(second)).jsonObject
        val target = buildJsonObject { put("schema_version", 1); put("media_id", accepted.getValue("media_id")); put("generation", accepted.getValue("generation")) }
        val submitted = config.streamConfiguration.value
        assertEquals(StreamPreference(revision = 2), submitted.submittedPreference)
        assertEquals(StreamConfigurationPhase.Submitted, submitted.phase); assertNull(submitted.confirmed)
        for (id in listOf(firstId, secondId)) assertFailsWith<InputFailure> { tailnet.decideAsDemoPeer(id, true) }
        val media = platform.request("media.snapshot", target)
        assertEquals("waiting_for_frame", media.text("phase"))
        assertEquals(0, media.getValue("statistics").jsonObject.getValue("frames_presented").jsonPrimitive.int)
        assertEquals(0, media.getValue("statistics").jsonObject.getValue("audio_frames_played").jsonPrimitive.int)
        platform.interrupt(second); request("cancel", secondId); platform.request("media.stop", target); platform.release(second)
        assertFailsWith<InputFailure> { platform.start(second) }
        assertEquals(StreamConfigurationPhase.Closed, config.streamConfiguration.value.phase)
        assertEquals(submitted.submittedPreference, config.streamConfiguration.value.submittedPreference)
    }

    /** 只记录委托调用；连接、批准、能力拒绝和回收均使用真实模型、运行时和演示端口。 */
    private class Binding(scope: CoroutineScope, private val platform: String) {
        val demo = DemoEnginePort("preconnect-approval", platform)
        val starts = mutableListOf<MediaAuthorization>()
        val interrupts = mutableListOf<MediaAuthorization>()
        val releases = mutableListOf<MediaAuthorization>()
        private val calls = mutableListOf<Pair<String, JsonObject>>()
        private val engine = object : EnginePort {
            override suspend fun request(operation: String, payload: String): String {
                val result = demo.request(operation, payload)
                calls += operation to Json.parseToJsonElement(payload).jsonObject
                return result
            }
            override fun shutdown() = demo.shutdown()
        }
        private val port = object : MediaPlatformPort by demo.mediaPlatform {
            override suspend fun start(authorization: MediaAuthorization): String {
                starts += authorization
                return demo.mediaPlatform.start(authorization)
            }
            override suspend fun interrupt(authorization: MediaAuthorization) {
                demo.mediaPlatform.interrupt(authorization); interrupts += authorization
            }
            override suspend fun release(authorization: MediaAuthorization) {
                demo.mediaPlatform.release(authorization); releases += authorization
            }
        }
        val runtime = UiRuntime(engine, DemoSecretStore("Dark", "preconnect-approval"), scope,
            officialServer = DemoFixtures.official, localDevice = LocalDevice("演示测试本机", platform), mediaPlatform = port)
        val actions = mutableListOf<UiAction>()
        var reconnectResult: UiResult? = null
            private set
        private val recorder = object : UiActions {
            override val state = runtime.state
            override suspend fun dispatch(action: UiAction): UiResult {
                actions += action
                return runtime.dispatch(action).also { if (action is UiAction.PrepareReconnect) reconnectResult = it }
            }
        }
        private val phone = if (platform == "android") PhoneUiState(scope, recorder) else null
        private val desktop = if (platform == "windows") DesktopModel(scope, recorder) else null
        private val target = SavedDevice(DemoFixtures.tsPeer, DemoFixtures.tsName, TAILSCALE_IDENTITY)
        val editor = phone?.preconnectStreamConfiguration(target, inspectCurrentAttempt = true)
            ?: requireNotNull(desktop).preconnectStreamConfiguration(target, inspectCurrentAttempt = true)
        val config get() = demo.mediaPlatform.streamConfigurationPort.streamConfiguration.value
        private val observer = scope.launch { runtime.state.collect { phone?.applySnapshot(it); desktop?.applySnapshot(it) } }
        suspend fun await(stage: String, predicate: () -> Boolean) {
            try {
                withTimeout(15_000) { while (!predicate()) delay(20) }
            } catch (error: TimeoutCancellationException) {
                val value = runtime.state.value
                throw AssertionError("$platform 等待[$stage]超时：connection=${value.connection.phase}, " +
                    "canStart=${value.connection.canStart}, connectionNotice=${value.connection.notice?.code}, " +
                    "media=${value.media.phase}, mediaNotice=${value.media.notice?.code}, config=${config.phase}, " +
                    "pending=${demo.demoPeerRequest.value}, connects=${connectCount()}, starts=${starts.size}, releases=${releases.size}", error)
            }
        }
        suspend fun ready() {
            runtime.start()
            await("运行时初始化") { runtime.state.value.account.loaded && runtime.state.value.tailscale.initialized && runtime.state.value.connection.info != null }
            assertIs<UiResult.Completed>(runtime.dispatch(UiAction.LoginTailscaleKey("demo-only-test")))
            await("登录后投影目标设备") { runtime.state.value.projectDevices().any { it.key == target.trustKey } }
        }
        suspend fun discover() {
            assertIs<UiResult.Accepted>(runtime.dispatch(UiAction.Discover(target)))
            await("查询可用Tailnet线路") { !runtime.state.value.connection.routesBusy && runtime.state.value.connection.routes.routes.any { it.source == RouteSource.Tailscale && it.available } }
            assertEquals(false, runtime.state.value.connection.info?.capabilities?.get("direct_udp"))
            assertEquals(true, runtime.state.value.connection.info?.capabilities?.get("tailscale"))
            assertTrue(runtime.state.value.connection.canStart, "显式批准场景须仅凭实际Tailnet能力通过连接门槛")
            applySnapshot()
        }
        fun applySnapshot() {
            phone?.applySnapshot(runtime.state.value); desktop?.applySnapshot(runtime.state.value)
        }
        fun connect() {
            if (phone != null) phone.startConnect(target.name, target.trustKey, mode = DeviceMode.Control,
                line = phone.lines().first { it.targetDeviceId == target.id && it.ok })
            else requireNotNull(desktop).startConnect(ConnectTarget(target.name, target.trustKey),
                desktop.lines().first { it.targetDeviceId == target.id && it.ok }, "control")
        }
        fun reconnect() {
            if (phone != null) phone.failSwitch(target.trustKey, DeviceMode.Control)
            else requireNotNull(desktop).reconnect(desktop.modals.filterIsInstance<ConnectModal>().last())
        }
        fun failed(): Boolean = phone?.modals?.filterIsInstance<PhoneModal.Connect>()?.lastOrNull()?.fail
            ?: desktop?.modals?.filterIsInstance<ConnectModal>()?.lastOrNull()?.fail ?: false
        fun connectCount() = calls.count { it.first == "connect" }
        fun getCount(id: String) = calls.count { it.first == "tailnet_media" && it.second.text("op") == "get" && it.second.text("session_id") == id }
        fun close() { observer.cancel(); runtime.dispose(); demo.shutdown() }
    }
}
