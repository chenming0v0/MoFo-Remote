// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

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
import io.github.chenming0v0.oreach.OreachApp
import io.github.chenming0v0.oreach.domain.LocalDevice
import kotlinx.coroutines.CancellationException
import org.jetbrains.skiko.loadBytesFromPath

@OptIn(ExperimentalComposeUiApi::class)
fun main() {
    val scenario = parameter("scenario").ifEmpty { "success" }
    val theme = parameter("theme").takeIf { it in listOf("Light", "Dark", "System") }
    val platform = parameter("platform").takeIf { it in listOf("windows", "android") } ?: "windows"
    val localDevice = LocalDevice(if (platform == "android") "演示 Android 手机" else "演示 Windows 电脑", platform)
    val engine = DemoEnginePort(scenario, platform)
    val secrets = DemoSecretStore(theme, scenario)
    publishTheme(theme ?: "Dark")
    ComposeViewport("app", configure = { isA11YEnabled = true }) {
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
            DemoTailnetPreview(engine) {
                OreachApp(engine, secrets, officialServer = DemoFixtures.official, localDevice = localDevice,
                    mediaPlatform = engine.mediaPlatform)
            }
            LaunchedEffect(Unit) { publishReady() }
        }
    }
}
