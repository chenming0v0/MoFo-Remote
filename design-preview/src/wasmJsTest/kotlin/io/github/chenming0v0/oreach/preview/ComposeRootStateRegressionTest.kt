// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.ComposeUiTest
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.hasAnyDescendant
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.v2.runComposeUiTest
import io.github.chenming0v0.oreach.domain.LocalDevice
import io.github.chenming0v0.oreach.ui.desktop.DesktopRoot
import io.github.chenming0v0.oreach.ui.phone.PhoneApp
import io.github.chenming0v0.oreach.ui.theme.LocalOreachType
import io.github.chenming0v0.oreach.ui.theme.OreachType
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
        // 状态回归的资源读取器只提供图片，固定使用平台字体以隔离异步字体加载。
        val testType = OreachType()
        try {
            setContent {
                CompositionLocalProvider(
                    LocalResourceReader provides RootTestImages,
                    LocalOreachType provides testType,
                ) {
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
            awaitStage(platform, "家庭账号", observation) { first }
            val slots = observation.slots()
            assertEquals(listOf(0, 1), slots, "正式根必须有独立的收集槽和页面模型槽")
            assertTrue(engine.officialAccount.requested)
            val home = hasText("演示家庭主机")
            val station = hasText("演示工作站")
            val homeRow = if (platform == "windows") {
                home and hasClickAction() and hasAnyDescendant(hasContentDescription("设备详情"))
            } else home
            awaitNodes("$platform：家庭主机列表行", observation, homeRow)
            onNodeWithText("演示工作站").assertDoesNotExist()
            onNodeWithText("还没有可控设备").assertDoesNotExist()

            // 只释放引擎响应；不点击、重新 setContent 或直接修改页面模型。
            engine.officialAccount.release()
            engine.tailscale.release()
            // 列表到达底部时才请求官方第二页，按引擎收到的请求独立核对两个状态槽。
            awaitStage(platform, "官方账号与初始化", observation) {
                RootStateStage(listOf(DemoFixtures.official.id, DemoFixtures.selfHosted.id),
                    deviceCount = if (engine.officialNextPageRequested) 5 else 4, initialized = true, busy = false)
            }
            assertEquals(slots, observation.slots(), "第二轮必须更新同一对槽位，不能重建根掩盖停滞")
            if (platform == "windows") {
                // 桌面初始化后自动打开首台在线设备，原列表中的两台主机仍可从侧栏选择。
                awaitNodes("桌面：工作站详情与侧栏设备", observation,
                    home and hasClickAction(), station and hasClickAction(),
                    station and SemanticsMatcher.keyIsDefined(SemanticsProperties.Heading),
                    hasContentDescription("进入桌面") and hasClickAction())
            } else {
                awaitNodes("手机：两台设备的列表行", observation, home, station)
            }
            onNodeWithText("还没有可控设备").assertDoesNotExist()
        } finally {
            observation.dispose()
            engine.shutdown()
        }
    }

    private suspend fun ComposeUiTest.awaitNodes(description: String, observation: RootStateObservation,
        vararg nodes: SemanticsMatcher,
    ) = awaitRootCondition(description, observation) {
        nodes.all { onAllNodes(it).fetchSemanticsNodes().size == 1 }
    }

    private suspend fun ComposeUiTest.awaitStage(platform: String, label: String,
        observation: RootStateObservation, stage: () -> RootStateStage,
    ) {
        awaitRootCondition("$platform：$label 已进入运行态收集槽", observation) {
            observation.states.any(stage()::matches)
        }
        awaitRootCondition("$platform：$label 继续传播到正式页面模型槽", observation) {
            observation.states.size == 2 && observation.states.all(stage()::matches)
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
