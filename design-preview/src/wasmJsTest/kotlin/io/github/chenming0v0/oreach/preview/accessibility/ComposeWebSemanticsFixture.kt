// SPDX-License-Identifier: AGPL-3.0-only
@file:OptIn(kotlin.js.ExperimentalWasmJsInterop::class)

package io.github.chenming0v0.oreach.preview.accessibility

import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.ui.window.ComposeViewport
import kotlin.coroutines.resume
import kotlin.js.js
import kotlinx.browser.document
import kotlinx.browser.window
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.delay
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeout
import org.w3c.dom.Element
import org.w3c.dom.HTMLCanvasElement
import org.w3c.dom.HTMLElement
import org.w3c.dom.ShadowRoot
import org.w3c.dom.events.Event
import org.w3c.dom.events.EventTarget

// 使用公开视口入口，DOM 全部由正式 Compose listener 生成。
internal class ComposeWebSemanticsFixture(content: @Composable () -> Unit) {
    private val host = (document.createElement("div") as HTMLElement).apply {
        style.width = "320px"
        style.height = "240px"
    }
    private var composed = false
    private var disposed = false

    init {
        checkNotNull(document.body).appendChild(host)
        ComposeViewport(host, configure = { isA11YEnabled = true; fontFallbackUrl = null }) {
            DisposableEffect(Unit) {
                composed = true
                onDispose { disposed = true }
            }
            content()
        }
    }

    private fun shadowOrNull(): ShadowRoot? = host.firstElementChild?.firstElementChild?.shadowRoot
    val shadow: ShadowRoot get() = checkNotNull(shadowOrNull())
    val canvas: HTMLCanvasElement get() = shadow.querySelector("canvas") as HTMLCanvasElement
    val focusedElement: Element? get() = activeElement(shadow)

    suspend fun ready() {
        val started = window.performance.now()
        try {
            awaitDom("正式 ComposeViewport 尚未完成装配") {
                composed && shadowOrNull()?.querySelector("canvas") != null
            }
        } catch (error: AssertionError) {
            throw AssertionError("视口装配失败：composed=$composed, disposed=$disposed, " +
                "elapsedMs=${window.performance.now() - started}, size=${host.clientWidth}x${host.clientHeight}, " +
                "attached=${document.body?.contains(host)}, host=${host.innerHTML}", error)
        }
    }

    suspend fun node(tag: String): HTMLElement {
        awaitDom("未导出语义节点 $tag") { shadow.getElementById(tag) != null }
        return shadow.getElementById(tag) as HTMLElement
    }

    suspend fun close() {
        host.parentNode?.removeChild(host)
        if (composed) awaitDom("移除视口后组合未销毁") { disposed }
    }

    suspend fun pointerClick(target: HTMLElement) {
        val rect = target.getBoundingClientRect()
        val x = rect.left + rect.width / 2
        val y = rect.top + rect.height / 2
        canvas.focus()
        canvas.dispatchEvent(pointerEvent("pointermove", x, y, 0))
        canvas.dispatchEvent(pointerEvent("pointerdown", x, y, 1))
        awaitFrame()
        canvas.dispatchEvent(pointerEvent("pointerup", x, y, 0))
        awaitFrame()
        awaitFrame()
    }
}

internal suspend fun withSemanticsViewport(
    content: @Composable () -> Unit,
    block: suspend ComposeWebSemanticsFixture.() -> Unit,
) = withContext(Dispatchers.Default) {
    val fixture = ComposeWebSemanticsFixture(content)
    try {
        fixture.ready()
        fixture.block()
    } finally {
        fixture.close()
    }
}

internal suspend fun awaitDom(message: String, condition: () -> Boolean) {
    try {
        withTimeout(10_000) {
            Snapshot.sendApplyNotifications()
            while (!condition()) delay(16)
        }
    } catch (timeout: TimeoutCancellationException) {
        throw AssertionError(message, timeout)
    }
}

internal suspend fun awaitFrame() = withTimeout(10_000) {
    suspendCancellableCoroutine<Unit> { continuation ->
        val id = window.requestAnimationFrame { if (continuation.isActive) continuation.resume(Unit) }
        continuation.invokeOnCancellation { window.cancelAnimationFrame(id) }
    }
}

internal fun EventTarget.pressKey(key: String, code: String = key, keyCode: Int = 0) {
    dispatchEvent(keyboardEvent("keydown", key, code, keyCode))
    dispatchEvent(keyboardEvent("keyup", key, code, keyCode))
}

private fun activeElement(root: ShadowRoot): Element? = js("root.activeElement")

private fun keyboardEvent(type: String, key: String, code: String, keyCode: Int): Event =
    js("new KeyboardEvent(type, {key, code, keyCode, bubbles: true, cancelable: true})")

private fun pointerEvent(type: String, x: Double, y: Double, buttons: Int): Event =
    js("new PointerEvent(type, {clientX: x, clientY: y, button: 0, buttons, pointerId: 1, pointerType: 'mouse', isPrimary: true, bubbles: true, cancelable: true})")
