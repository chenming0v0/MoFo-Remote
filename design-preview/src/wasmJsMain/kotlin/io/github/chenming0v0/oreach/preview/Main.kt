// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import io.github.chenming0v0.oreach.ui.theme.LocalPrototypeMotion
import io.github.chenming0v0.oreach.ui.theme.PrototypeMotionSettings
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.ExperimentalComposeUiApi
import androidx.compose.ui.platform.LocalFontFamilyResolver
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.platform.Font
import androidx.compose.ui.window.ComposeViewport
import io.github.chenming0v0.oreach.ui.phone.PhoneApp
import io.github.chenming0v0.oreach.ui.desktop.DesktopRoot
import io.github.chenming0v0.oreach.ui.integration.UiResult
import io.github.chenming0v0.oreach.ui.integration.UiWindowActions
import io.github.chenming0v0.oreach.domain.LocalDevice
import kotlinx.coroutines.CancellationException
import org.jetbrains.skiko.loadBytesFromPath

@OptIn(ExperimentalComposeUiApi::class)
fun main() {
    val scenario = parameter("scenario").ifEmpty { "signed-out" }
    val theme = parameter("theme").takeIf { it in listOf("Light", "Dark", "System") }
    val platform = parameter("platform").takeIf { it in listOf("windows", "android") } ?: "windows"
    val localDevice = LocalDevice(if (platform == "android") "演示 Android 手机" else "演示 Windows 电脑", platform)
    val engine = DemoEnginePort(scenario, platform)
    val secrets = DemoSecretStore(theme, scenario, parameter("guide") == "fresh")
    val entry = parameter("entry").takeIf { it in listOf("glyphs", "images") } ?: "app"
    val root = if (platform == "android") "PhoneApp" else "DesktopRoot"
    publishContext(platform, scenario, entry, if (entry == "app") root else "PrototypeAssets")
    val windowActions = UiWindowActions { action ->
        publishWindow(action.name)
        UiResult.Unavailable("浏览器演示不支持原生窗口操作：${action.name}")
    }
    publishTheme(theme ?: "Dark")
    ComposeViewport("app", configure = { isA11YEnabled = true }) {
        if (entry == "app") DisposableEffect(engine) {
            val observation = observePreviewSnapshots(platform, scenario, root)
            onDispose { observation.dispose() }
        }
        val resolver = LocalFontFamilyResolver.current
        var fontsReady by remember { mutableStateOf(false) }
        LaunchedEffect(resolver) {
            try {
                // 预载字体加入 Skia 回退集合，不覆盖正式 UI 的字体样式与主题。
                val family = FontFamily(Font("Noto Sans CJK SC", loadBytesFromPath("fonts/NotoSansCJKsc-Regular.otf")))
                resolver.resolve(family).value
                fontsReady = true
            } catch (cancelled: CancellationException) { throw cancelled
            } catch (_: Exception) { publishFontFailure() }
        }
        if (fontsReady) {
            CompositionLocalProvider(LocalPrototypeMotion provides PrototypeMotionSettings(reduced = parameter("motion") == "still")) {
                when {
                    entry != "app" -> PreviewAssets(entry, theme == "Light")
                    scenario == "preconnect-approval" -> DemoPreconnectPeerPanel(engine, dark = theme != "Light") {
                        if (platform == "android") PhoneApp(engine, secrets,
                            officialServer = DemoFixtures.official, localDevice = localDevice,
                            mediaPlatform = engine.mediaPlatform)
                        else DesktopRoot(engine, secrets,
                            officialServer = DemoFixtures.official, localDevice = localDevice,
                            mediaPlatform = engine.mediaPlatform, windowActions = windowActions)
                    }
                    platform == "android" -> PhoneApp(engine, secrets,
                        officialServer = DemoFixtures.official, localDevice = localDevice,
                        mediaPlatform = engine.mediaPlatform)
                    else -> DesktopRoot(engine, secrets,
                        officialServer = DemoFixtures.official, localDevice = localDevice,
                        mediaPlatform = engine.mediaPlatform, windowActions = windowActions)
                }
            }
            LaunchedEffect(Unit) { publishReady() }
        }
    }
}
