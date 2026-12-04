// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview.accessibility

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.disabled
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.testTag
import androidx.compose.ui.semantics.text
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.unit.dp
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertSame
import kotlin.test.assertTrue
import kotlinx.coroutines.test.runTest

class ComposeWebDisabledRegressionTest {
    @Test
    fun disabledEnabledDisabledUpdatesTheSameDomNode() = runTest {
        var state by mutableStateOf(ButtonState(enabled = false))
        val calls = mutableListOf<Int>()
        withSemanticsViewport(content = { SemanticButton(state, calls::add) }) {
            val button = node("semantic-button")
            assertEquals("true", button.getAttribute("aria-disabled"))
            button.click()
            assertTrue(calls.isEmpty())

            state = state.copy(enabled = true)
            awaitDom("重新启用未移除 aria-disabled") { button.getAttribute("aria-disabled") == null }
            assertSame(button, node("semantic-button"))
            button.click()
            assertEquals(listOf(1), calls)

            state = state.copy(enabled = false)
            awaitDom("再次禁用未导出 aria-disabled") { button.getAttribute("aria-disabled") == "true" }
            assertSame(button, node("semantic-button"))
            button.click()
            assertEquals(listOf(1), calls)
        }
    }

    @Test
    fun currentActionReplacesCachedActionAndCanBeRemoved() = runTest {
        var state by mutableStateOf(ButtonState(actionPresent = false))
        val calls = mutableListOf<Int>()
        withSemanticsViewport(content = { SemanticButton(state, calls::add) }) {
            val button = node("semantic-button")
            button.click()
            assertTrue(calls.isEmpty())
            state = state.copy(actionPresent = true)
            awaitDom("首次创建后的新增动作未同步") { button.getAttribute("aria-label") == "action-1-true" }
            button.click()
            state = state.copy(version = 2)
            awaitDom("回调对应语义未更新") { button.getAttribute("aria-label") == "action-2-true" }
            assertSame(button, node("semantic-button"))
            button.click()
            assertEquals(listOf(1, 2), calls)

            state = state.copy(actionPresent = false)
            awaitDom("移除动作未同步") { button.getAttribute("aria-label") == "action-2-false" }
            button.click()
            assertEquals(listOf(1, 2), calls)

            state = ButtonState(enabled = false, version = 3)
            awaitDom("禁用回调更新未同步") { button.getAttribute("aria-disabled") == "true" }
            button.click()
            assertEquals(listOf(1, 2), calls)
            state = state.copy(enabled = true)
            awaitDom("恢复动作仍被禁用") { button.getAttribute("aria-disabled") == null }
            button.click()
            assertEquals(listOf(1, 2, 3), calls)
        }
    }

    @Test
    fun textLabelRoleGeometryAndDisposalRemainFunctional() = runTest {
        var state by mutableStateOf(ButtonState())
        val calls = mutableListOf<Int>()
        withSemanticsViewport(content = { SemanticButton(state, calls::add) }) {
            val button = node("semantic-button")
            assertEquals("button", button.getAttribute("role"))
            assertEquals("action-1-true", button.getAttribute("aria-label"))
            assertEquals("version-1", button.textContent)
            assertTrue(button.getBoundingClientRect().width > 0)
            assertTrue(button.getBoundingClientRect().height > 0)
            state = state.copy(version = 4)
            awaitDom("已有文本映射未更新") { button.textContent == "version-4" }
            assertEquals("button", button.getAttribute("role"))
            assertNull(button.getAttribute("aria-disabled"))
            close()
            button.click()
            assertTrue(calls.isEmpty(), "视口销毁后旧节点不能继续执行动作")
        }
    }
}

private data class ButtonState(
    val enabled: Boolean = true,
    val version: Int = 1,
    val actionPresent: Boolean = true,
)

@Composable
private fun SemanticButton(state: ButtonState, invoke: (Int) -> Unit) {
    Box(Modifier.size(80.dp).semantics {
        testTag = "semantic-button"
        role = Role.Button
        text = AnnotatedString("version-${state.version}")
        contentDescription = "action-${state.version}-${state.actionPresent}"
        if (!state.enabled) disabled()
        // 故意不在回调里判断 enabled，验证正式平台自身执行 Disabled 门控。
        if (state.actionPresent) onClick { invoke(state.version); true }
    })
}
