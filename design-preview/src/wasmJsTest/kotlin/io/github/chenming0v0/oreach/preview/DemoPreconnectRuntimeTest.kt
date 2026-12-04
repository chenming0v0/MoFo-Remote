// SPDX-License-Identifier: AGPL-3.0-only
@file:OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.SecretStore
import io.github.chenming0v0.oreach.domain.*
import io.github.chenming0v0.oreach.ui.desktop.DesktopModel
import io.github.chenming0v0.oreach.ui.desktop.preconnectStreamConfiguration
import io.github.chenming0v0.oreach.ui.integration.*
import io.github.chenming0v0.oreach.ui.phone.PhoneUiState
import io.github.chenming0v0.oreach.ui.phone.preconnectStreamConfiguration
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.collect
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import kotlin.test.*

class DemoPreconnectRuntimeTest {
    @Test fun bothModelsDispatchThroughRuntimeAndRealConflictRequiresExplicitResave() = runTest {
        for (desktop in listOf(false, true)) {
            val fixture = Binding(backgroundScope, desktop, "preconnect-conflict")
            try {
                runCurrent()
                fixture.editor.saveFps(120); runCurrent()
                assertEquals("配置已更新，请重新选择", fixture.editor.error)
                assertEquals(StreamPreference(revision = 1, fps = 60), fixture.editor.preference)
                assertEquals(1, fixture.calls.size)
                fixture.editor.reload(); runCurrent()
                assertNull(fixture.editor.error); assertEquals(1, fixture.calls.size)
                fixture.editor.saveBitrate(14); runCurrent()
                assertEquals(StreamPreference(revision = 2, fps = 60, bitrateKbps = 14000, qualityPreset = null), fixture.editor.preference)
                fixture.editor.restoreDefaults(); runCurrent()
                assertEquals(StreamPreference(revision = 3), fixture.editor.preference)
                assertEquals(fixture.config.streamConfiguration.value, fixture.runtime.state.value.media.streamConfiguration)
                assertTrue(fixture.calls.all { it is UiAction.SaveNextStreamConfiguration })
                fixture.assertNoMediaSideEffects()
            } finally { fixture.runtime.dispose() }
        }
    }

    @Test fun bothModelsStayBusyWithoutOptimisticUpdateOrDuplicateDispatch() = runTest {
        for (desktop in listOf(false, true)) {
            val fixture = Binding(backgroundScope, desktop, "preconnect-saving")
            try {
                runCurrent(); fixture.editor.saveFps(120); runCurrent()
                assertTrue(fixture.editor.busy); assertFalse(fixture.editor.canEdit)
                assertEquals(StreamPreference(), fixture.editor.preference)
                fixture.editor.saveFps(60); fixture.editor.restoreDefaults(); runCurrent()
                assertEquals(1, fixture.calls.size)
                advanceTimeBy(20_000); runCurrent()
                assertFalse(fixture.editor.busy)
                assertEquals(StreamPreference(revision = 1, fps = 120), fixture.editor.preference)
                assertEquals(1, fixture.calls.size)
                fixture.assertNoMediaSideEffects()
            } finally { fixture.runtime.dispose() }
        }
    }

    /** 只旁听真实运行时；两端模型、动作回调、store 和 owner 均使用正式实现。 */
    private class Binding(scope: CoroutineScope, desktop: Boolean, scenario: String) {
        val config = DemoPreconnectConfiguration(scenario) { _, _ -> }
        private val delegate = MediaTestPort()
        private val engine = MediaTestEngine()
        private val port = object : MediaPlatformPort by delegate {
            override val streamConfigurationPort: StreamConfigurationPort = config
        }
        val runtime = UiRuntime(engine, Secrets(), scope, mediaPlatform = port)
        val calls = mutableListOf<UiAction>()
        private val actions = object : UiActions {
            override val state = runtime.state
            override suspend fun dispatch(action: UiAction): UiResult {
                calls += action
                return runtime.dispatch(action)
            }
        }
        private val phone = if (desktop) null else PhoneUiState(scope, actions)
        private val model = if (desktop) DesktopModel(scope, actions) else null
        val editor = phone?.preconnectStreamConfiguration(SavedDevice("demo-peer", "演示主机", "demo-profile"))
            ?: requireNotNull(model).preconnectStreamConfiguration(SavedDevice("demo-peer", "演示主机", "demo-profile"))
        init {
            scope.launch { runtime.media.observe() }
            scope.launch { runtime.media.state.collect { runtime.publish() } }
            scope.launch { runtime.state.collect { value -> phone?.applySnapshot(value); model?.applySnapshot(value) } }
        }
        fun assertNoMediaSideEffects() {
            assertTrue(engine.calls.isEmpty()); assertTrue(delegate.starts.isEmpty())
            assertEquals(0, delegate.interrupts); assertEquals(0, delegate.releases)
            assertNull(runtime.state.value.media.authorization); assertFalse(runtime.state.value.media.canPresent)
        }
    }
    private class Secrets : SecretStore {
        private val values = mutableMapOf<String, String>()
        override fun read(key: String) = values[key]
        override fun write(key: String, value: String) { values[key] = value }
        override fun delete(key: String) { values.remove(key) }
    }
}
