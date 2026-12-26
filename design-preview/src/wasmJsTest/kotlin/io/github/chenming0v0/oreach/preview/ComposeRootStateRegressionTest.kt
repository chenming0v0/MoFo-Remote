// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.ComposeUiTest
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.hasAnyDescendant
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.v2.runComposeUiTest
import io.github.chenming0v0.oreach.domain.LocalDevice
import io.github.chenming0v0.oreach.ui.desktop.DesktopRoot
import io.github.chenming0v0.oreach.ui.phone.PhoneApp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.test.TestResult
import kotlinx.coroutines.withContext
import org.jetbrains.compose.resources.ExperimentalResourceApi
import org.jetbrains.compose.resources.LocalResourceReader
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue
import kotlin.time.Duration.Companion.seconds
import kotlin.time.TimeSource

@OptIn(ExperimentalTestApi::class, ExperimentalResourceApi::class)
class ComposeRootStateRegressionTest {
    @Test
    fun phoneRootPropagatesTwoAsyncUpdatesAfterFirstComposition(): TestResult = runComposeUiTest(testTimeout = 20.seconds) {
        checkRoot("android") { engine, secrets, local ->
            PhoneApp(engine, secrets, officialServer = DemoFixtures.official, localDevice = local,
                mediaPlatform = engine.mediaPlatform)
        }
    }

    @Test
    fun desktopRootPropagatesTwoAsyncUpdatesAfterFirstComposition(): TestResult = runComposeUiTest(testTimeout = 20.seconds) {
        checkRoot("windows") { engine, secrets, local ->
            DesktopRoot(engine, secrets, officialServer = DemoFixtures.official, localDevice = local,
                mediaPlatform = engine.mediaPlatform)
        }
    }

    private suspend fun ComposeUiTest.checkRoot(platform: String,
        root: @Composable (GatedRootEngine, DemoSecretStore, LocalDevice) -> Unit,
    ) {
        val engine = GatedRootEngine(platform)
        val secrets = DemoSecretStore("Dark", "success")
        val local = LocalDevice("根状态回归本机", platform)
        val observation = RootStateObservation(platform)
        try {
            setContent {
                CompositionLocalProvider(LocalResourceReader provides RootTestImages) {
                    root(engine, secrets, local)
                }
            }
            awaitRootCondition("$platform：首次组合后等待 info 请求", observation) { engine.info.requested }
            onNodeWithText("还没有可控设备").assertExists()
            assertFalse(engine.homeAccount.requested)
            assertFalse(engine.officialAccount.requested)
            assertFalse(engine.tailscale.requested)

            engine.info.release()
            awaitRootCondition("$platform：账号与初始化响应已挂起", observation) {
                engine.homeAccount.requested && engine.tailscale.requested
            }
            // 第一轮完成后仍扣住官方账号和初始化，确保两轮状态不会合并。
            engine.homeAccount.release()
            awaitRootCondition("$platform：第一轮完成后官方账号响应保持挂起", observation) {
                engine.officialAccount.requested
            }
            val first = RootStateStage(listOf(DemoFixtures.selfHosted.id), 2, initialized = false, busy = true)
            awaitStage(platform, "家庭账号", first, observation)
            val slots = observation.slots()
            assertEquals(listOf(0, 1), slots, "正式根必须有独立的收集槽和页面模型槽")
            assertTrue(engine.officialAccount.requested)
            assertDeviceRow(platform, "演示家庭主机")
            onNodeWithText("演示工作站").assertDoesNotExist()
            onNodeWithText("还没有可控设备").assertDoesNotExist()

            // 只释放引擎响应；不点击、重新 setContent 或直接修改页面模型。
            engine.officialAccount.release()
            engine.tailscale.release()
            // 根状态回归只核对首屏账号刷新结果，分页由页面验收单独核对。
            val second = RootStateStage(listOf(DemoFixtures.official.id, DemoFixtures.selfHosted.id), 4,
                initialized = true, busy = false)
            awaitStage(platform, "官方账号与初始化", second, observation)
            assertEquals(slots, observation.slots(), "第二轮必须更新同一对槽位，不能重建根掩盖停滞")
            assertDeviceRow(platform, "演示家庭主机")
            assertDeviceRow(platform, "演示工作站")
            onNodeWithText("还没有可控设备").assertDoesNotExist()
        } finally {
            observation.dispose()
            engine.shutdown()
        }
    }

    private fun ComposeUiTest.assertDeviceRow(platform: String, name: String) {
        if (platform == "windows") {
            // 桌面侧栏也有设备名，按同一可点击行内的名称和在线文字定位。
            onNode(hasClickAction() and hasAnyDescendant(hasText(name)) and hasAnyDescendant(hasText("在线")),
                useUnmergedTree = true).assertExists()
        } else onNodeWithText(name).assertExists()
    }

    private suspend fun ComposeUiTest.awaitStage(platform: String, label: String,
        stage: RootStateStage, observation: RootStateObservation,
    ) {
        awaitRootCondition("$platform：$label 已进入运行态收集槽", observation) {
            observation.states.any(stage::matches)
        }
        awaitRootCondition("$platform：$label 继续传播到正式页面模型槽", observation) {
            observation.states.size == 2 && observation.states.all(stage::matches)
        }
    }

    private suspend fun ComposeUiTest.awaitRootCondition(description: String, observation: RootStateObservation,
        condition: () -> Boolean,
    ) = withContext(Dispatchers.Default) {
        val started = TimeSource.Monotonic.markNow()
        while (true) {
            // 推进正常测试帧并让出浏览器事件循环，不使未订阅的根失效。
            mainClock.advanceTimeByFrame()
            awaitIdle()
            if (condition()) break
            assertTrue(started.elapsedNow() < 10.seconds, "$description；观测=${observation.states}")
            delay(10)
        }
    }
}
