// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.LocalDevice
import io.github.chenming0v0.oreach.ui.desktop.DesktopModel
import io.github.chenming0v0.oreach.ui.phone.PhoneUiState
import io.github.chenming0v0.oreach.ui.integration.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeout
import kotlin.test.*

class PreviewFinalStateTest {
    @Test fun successfulAdapterRefreshReachesBothModels() = runTest {
        checkScenario("success", setOf("demo-official", "1"), 4)
    }

    @Test fun unsignedAdapterCannotAdvertiseManualOrDialableRoutes() = runTest {
        checkScenario("signed-out", emptySet(), 0)
    }

    @Test fun emptyDevicesKeepRegisteredIdentities() = runTest {
        checkScenario("devices-empty", setOf("demo-official", "1"), 0)
    }

    @Test fun invalidOfficialIdentityFallsBackToHome() = runTest {
        checkScenario("stale-identity", setOf("1"), 2)
    }

    @Test fun sameDeviceInDifferentProfilesRemainsDistinct() = runTest {
        checkScenario("multi-identity", setOf("demo-official", "1", "2"), 6)
    }

    private suspend fun checkScenario(scenario: String, profiles: Set<String>, expectedDevices: Int) = withContext(Dispatchers.Default) {
        // 真实适配器和正式 store 使用实际时钟；不让测试虚拟时间越过租约或异步存储。
        for (platform in listOf("android", "windows")) {
            val engine = DemoEnginePort(scenario, platform)
            val runtime = UiRuntime(engine, DemoSecretStore("Dark", scenario), this,
                officialServer = DemoFixtures.official, localDevice = LocalDevice("演示测试本机", platform),
                mediaPlatform = engine.mediaPlatform)
            try {
                runtime.start()
                val value = withTimeout(10_000) {
                    runtime.state.first { snapshot -> snapshot.account.loaded && !snapshot.account.busy &&
                        snapshot.connection.info != null && snapshot.tailscale.initialized &&
                        profiles.all { snapshot.account.servers[it] != null } }
                }
                assertFalse(value.preview)
                assertEquals(profiles, value.account.identities.filter { it.validAt(value.account.now) }.map { it.id }.toSet())
                assertEquals(profiles, value.orderedIdentities().map { it.id }.toSet())
                for (id in profiles) {
                    val server = assertNotNull(value.account.servers[id])
                    assertNotNull(server.loadedAt); assertNull(server.notice)
                    val control = assertNotNull(value.account.controls[id])
                    assertTrue(control.registered); assertTrue(control.usableAt(value.nowMillis / 1000))
                    assertEquals(if (scenario == "devices-empty") 0 else 2, server.devices.size)
                }
                assertEquals(expectedDevices, value.account.devices.size)
                assertEquals(expectedDevices, value.projectDevices().map { it.key }.distinct().size)
                assertEquals(expectedDevices / 2, value.projectDevices().count { it.online })
                val phone = PhoneUiState(this, runtime)
                val desktop = DesktopModel(this, runtime)
                phone.applySnapshot(value); desktop.applySnapshot(value)
                assertEquals(expectedDevices, phone.visibleDevices().size)
                assertEquals(expectedDevices, desktop.visibleDevices().size)
                assertNull(phone.currentLine()); assertNull(desktop.currentLine())
                assertFalse(value.connection.info!!.capabilities.getValue("direct_udp"))
                assertTrue(value.projectLines().none { it.usable })
                assertNull(value.connection.routeTarget)
                if (scenario == "stale-identity") assertEquals("1", value.account.displayIdentity?.id)
            } finally { runtime.dispose(); engine.shutdown() }
        }
    }
}
