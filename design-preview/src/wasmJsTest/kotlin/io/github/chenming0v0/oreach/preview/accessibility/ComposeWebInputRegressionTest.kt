// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview.accessibility

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.disabled
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.setProgress
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.semantics.testTag
import androidx.compose.ui.unit.dp
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertSame
import kotlin.test.assertTrue
import kotlinx.coroutines.test.runTest

class ComposeWebInputRegressionTest {
    @Test
    fun canvasPointerRespectsDisabledAndCurrentAction() = runTest {
        val state = ClickableState()
        withSemanticsViewport(content = { CanvasButton(state) }) {
            val button = node("canvas-button")
            assertEquals("true", button.getAttribute("aria-disabled"))
            pointerClick(button)
            assertTrue(state.calls.isEmpty())

            state.enabled = true
            awaitDom("Canvas 按钮未重新启用") { button.getAttribute("aria-disabled") == null }
            pointerClick(button)
            assertEquals(listOf(1), state.calls)
            state.version = 2
            awaitDom("Canvas 动作未更新") { button.getAttribute("aria-label") == "canvas-2" }
            pointerClick(button)
            assertEquals(listOf(1, 2), state.calls)

            state.enabled = false
            awaitDom("Canvas 按钮未再次禁用") { button.getAttribute("aria-disabled") == "true" }
            pointerClick(button)
            assertEquals(listOf(1, 2), state.calls)
        }
    }

    @Test
    fun canvasKeyboardAndFocusFollowEnabledState() = runTest {
        val state = ClickableState()
        withSemanticsViewport(content = { CanvasButton(state) }) {
            val button = node("canvas-button")
            canvas.focus()
            canvas.pressKey("Tab", keyCode = 9)
            canvas.pressKey("Enter", keyCode = 13)
            canvas.pressKey(" ", "Space", 32)
            awaitFrame()
            assertFalse(state.focused)
            assertTrue(state.calls.isEmpty())

            state.enabled = true
            awaitDom("按键目标未启用") { button.getAttribute("aria-disabled") == null }
            canvas.focus()
            state.focusRequester.requestFocus()
            awaitDom("启用的按钮未取得 Compose 焦点") { state.focused }
            canvas.pressKey("Enter", keyCode = 13)
            canvas.pressKey(" ", "Space", 32)
            awaitFrame()
            assertEquals(listOf(1, 1), state.calls)

            state.version = 2
            awaitDom("按键动作未更新") { button.getAttribute("aria-label") == "canvas-2" }
            canvas.pressKey("Enter", keyCode = 13)
            awaitFrame()
            assertEquals(listOf(1, 1, 2), state.calls)

            state.enabled = false
            awaitDom("禁用按钮仍保留可执行焦点") {
                button.getAttribute("aria-disabled") == "true" && !state.focused
            }
            canvas.pressKey("Enter", keyCode = 13)
            canvas.pressKey(" ", "Space", 32)
            awaitFrame()
            assertEquals(listOf(1, 1, 2), state.calls)

            state.enabled = true
            awaitDom("按键目标再次启用失败") { button.getAttribute("aria-disabled") == null }
            state.focusRequester.requestFocus()
            awaitDom("重新启用后焦点未恢复") { state.focused }
            canvas.pressKey(" ", "Space", 32)
            awaitFrame()
            assertEquals(listOf(1, 1, 2, 2), state.calls)
        }
    }

    @Test
    fun sliderKeyboardTabStopAndDomFocusSurviveUpdates() = runTest {
        var enabled by mutableStateOf(false)
        var value by mutableStateOf(50f)
        var version by mutableStateOf(1)
        val calls = mutableListOf<Int>()
        withSemanticsViewport(content = {
            val currentVersion = version
            Box(Modifier.size(120.dp).semantics {
                testTag = "semantic-slider"
                contentDescription = "slider-$currentVersion"
                stateDescription = "value-$value"
                progressBarRangeInfo = ProgressBarRangeInfo(value, 0f..100f)
                if (!enabled) disabled()
                setProgress { next -> calls += currentVersion; value = next; true }
            })
        }) {
            val slider = node("semantic-slider")
            assertEquals("slider", slider.getAttribute("role"))
            assertEquals("true", slider.getAttribute("aria-disabled"))
            assertNull(slider.getAttribute("tabindex"))
            slider.pressKey("End", keyCode = 35)
            assertEquals(50f, value)
            assertTrue(calls.isEmpty())

            enabled = true
            awaitDom("可调节语义未进入 Tab 顺序") { slider.getAttribute("tabindex") == "0" }
            slider.focus()
            slider.pressKey("End", keyCode = 35)
            awaitDom("键盘未更新正式进度语义") { slider.getAttribute("aria-valuenow")?.toFloat() == 100f }
            assertEquals(listOf(1), calls)
            assertSame(slider, node("semantic-slider"))
            assertSame(slider, focusedElement)
            assertEquals(0f, slider.getAttribute("aria-valuemin")?.toFloat())
            assertEquals(100f, slider.getAttribute("aria-valuemax")?.toFloat())
            assertEquals("value-$value", slider.getAttribute("aria-valuetext"))

            enabled = false
            awaitDom("禁用后仍在 Tab 顺序") { slider.getAttribute("aria-disabled") == "true" }
            assertNull(slider.getAttribute("tabindex"))
            slider.pressKey("Home", keyCode = 36)
            assertEquals(100f, value)
            assertEquals(listOf(1), calls)

            version = 2
            enabled = true
            awaitDom("重新启用的按键回调未同步") {
                slider.getAttribute("aria-label") == "slider-2" && slider.getAttribute("tabindex") == "0"
            }
            slider.pressKey("Home", keyCode = 36)
            awaitDom("最新按键动作未更新数值") { slider.getAttribute("aria-valuenow")?.toFloat() == 0f }
            assertEquals(listOf(1, 2), calls)
        }
    }
}

private class ClickableState {
    var enabled by mutableStateOf(false)
    var version by mutableStateOf(1)
    var focused = false
    val focusRequester = FocusRequester()
    val calls = mutableListOf<Int>()
}

@Composable
private fun CanvasButton(state: ClickableState) {
    val enabled = state.enabled
    val version = state.version
    Box(Modifier.size(80.dp)
        .focusRequester(state.focusRequester)
        .onFocusChanged { state.focused = it.isFocused }
        .semantics(mergeDescendants = true) {
            testTag = "canvas-button"
            contentDescription = "canvas-$version"
        }
        .clickable(enabled = enabled, role = Role.Button) { state.calls += version })
}
