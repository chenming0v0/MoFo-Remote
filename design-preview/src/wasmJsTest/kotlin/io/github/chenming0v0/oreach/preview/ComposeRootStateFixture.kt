// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.EnginePort
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.boolean
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/** 只控制真实引擎响应时序；门闩和观测记录均不参与 Compose 状态订阅。 */
internal class RootResponseGate {
    private val released = CompletableDeferred<Unit>()
    var requested = false
        private set

    suspend fun awaitRelease() {
        requested = true
        released.await()
    }

    fun release() { check(released.complete(Unit)) }
    fun cancel() { released.cancel() }
}

internal class GatedRootEngine(platform: String) : EnginePort {
    private val delegate = DemoEnginePort("success", platform)
    val mediaPlatform get() = delegate.mediaPlatform
    val info = RootResponseGate()
    val homeAccount = RootResponseGate()
    val officialAccount = RootResponseGate()
    val tailscale = RootResponseGate()
    var officialNextPageRequested = false
        private set

    override suspend fun request(operation: String, payload: String): String {
        val input = Json.parseToJsonElement(payload).jsonObject
        when {
            operation == "info" -> info.awaitRelease()
            operation == "backend" && input.text("path") == "/v0/account" -> when (input.text("url")) {
                DemoFixtures.selfHosted.url -> homeAccount.awaitRelease()
                DemoFixtures.official.url -> officialAccount.awaitRelease()
            }
            operation == "tailscale" && input.text("op") == "initialize" -> tailscale.awaitRelease()
            operation == "control_plane" && input.text("op") == "list" &&
                input.text("profile_id") == DemoFixtures.official.id && input.text("cursor") == DemoFixtures.nextCursor ->
                officialNextPageRequested = true
        }
        // 保留演示端口的实际异步响应，不让测试时钟跳过存储或设备租约。
        return withContext(Dispatchers.Default) { delegate.request(operation, payload) }
    }

    override fun shutdown() {
        listOf(info, homeAccount, officialAccount, tailscale).forEach { it.cancel() }
        delegate.shutdown()
    }
}

/** 复用正式预览的观察器，必须同时收到流收集槽与页面模型槽的更新。 */
internal class RootStateObservation(platform: String) {
    var states: List<JsonObject> = emptyList()
        private set
    private val observer = observePreviewSnapshots(platform, "success",
        if (platform == "android") "PhoneApp" else "DesktopRoot") { value ->
        states = Json.parseToJsonElement(value).jsonObject.getValue("states").jsonArray.map { it.jsonObject }
    }

    fun slots(): List<Int> = states.map { it.getValue("slot").jsonPrimitive.int }.sorted()
    fun dispose() { observer.dispose() }
}

internal data class RootStateStage(
    val identityIds: List<String>,
    val deviceCount: Int,
    val initialized: Boolean,
    val busy: Boolean,
) {
    fun matches(state: JsonObject): Boolean =
        state.getValue("account_loaded").jsonPrimitive.boolean &&
            state.getValue("account_busy").jsonPrimitive.boolean == busy &&
            state.getValue("engine_ready").jsonPrimitive.boolean &&
            state.getValue("ordered_identity_ids").jsonArray.map { it.jsonPrimitive.content } == identityIds &&
            state.getValue("display_identity_id").jsonPrimitive.content == identityIds.first() &&
            state.getValue("account_device_count").jsonPrimitive.int == deviceCount &&
            state.getValue("projected_device_count").jsonPrimitive.int == deviceCount &&
            state.getValue("phone_device_count").jsonPrimitive.int == deviceCount &&
            state.getValue("desktop_device_count").jsonPrimitive.int == deviceCount &&
            state.getValue("tailscale_initialized").jsonPrimitive.boolean == initialized
}
