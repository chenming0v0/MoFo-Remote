// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.*
import kotlinx.coroutines.delay
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/** 真实 S0 owner 的演示适配；固定故障由端口产生，浏览器只能经正式 UI 保存。 */
internal class DemoPreconnectConfiguration(
    private val scenario: String,
    private val publish: (JsonObject, JsonObject) -> Unit = { request, response ->
        publishCall("preview.stream_configuration", request, response)
    },
) : StreamConfigurationPort {
    private val owner = StreamConfigurationOwner()
    override val streamConfiguration = owner.streamConfiguration
    private var firstSave = true

    init { record("snapshot") }

    override suspend fun saveNextStart(value: StreamPreference) = save(null, value)

    override suspend fun saveDevicePreference(key: String, value: StreamPreference) = save(key, value)

    private suspend fun save(key: String?, value: StreamPreference): StreamChangeResult {
        suspend fun persist(preference: StreamPreference) = if (key == null) {
            owner.saveNextStart(preference)
        } else {
            owner.saveDevicePreference(key, preference)
        }
        val first = firstSave
        firstSave = false
        record("save_started", value, key = key)
        if (first && scenario == "preconnect-saving") delay(20_000)
        if (first && scenario == "preconnect-conflict") {
            // 模拟另一个合法写入者抢先保存；旧 revision 由正式 owner 拒绝。
            val current = streamConfiguration.value
            val competing = current.preferenceFor(key ?: current.activeDeviceKey).copy(fps = 60)
            record("competing_save", competing, persist(competing), key)
        }
        return persist(value).also { record("save_result", value, it, key) }
    }

    override suspend fun changeCurrent(target: MediaTarget, value: StreamPreference): StreamChangeResult =
        owner.changeCurrent(target, value).also { record("change_current", value, it) }

    fun begin(authorization: MediaAuthorization) {
        if (authorization.role != MediaRole.Client) return
        val attempt = owner.begin(authorization)
        // 双角色 720p30 是合成声明，用于拒绝路径；不表示硬件或吞吐验收。
        val capability = StreamConfigurationCapability(
            modes = listOf(MediaRole.Host, MediaRole.Client).map { role ->
                StreamModeEvidence(StreamMode(1280, 720, 30), "prototype_demo", role,
                    StreamModeEvidenceLevel.DeviceDeclared, "prototype_demo:preconnect-720p30", demoMillis())
            },
            canConfigureNextStart = true, bitrateSource = "prototype_demo:2–500 Mbps",
            reason = "演示声明仅含 720p30；没有真实媒体证据",
        )
        check(owner.capabilities(attempt.key, capability))
        record("begin", attempt.preference)
        StreamConfigurationPolicy.validateForStart(attempt.preference, capability)?.let { reason ->
            check(owner.failed(attempt.key, reason))
            record("rejected", attempt.preference, StreamChangeResult.Unsupported(reason))
            throw InputFailure("unsupported")
        }
    }

    fun submitted(target: MediaTarget) {
        val key = streamConfiguration.value.attempt ?: return
        check(owner.submitted(key, target))
        record("submitted")
    }

    fun closed() {
        streamConfiguration.value.attempt?.let { owner.closed(it) }
        record("closed")
    }

    private fun record(op: String, value: StreamPreference? = null, result: StreamChangeResult? = null, key: String? = null) {
        publish(buildJsonObject {
            put("op", op); put("fixture", scenario)
            value?.let { put("value", preconnectPreference(it)) }
        }, buildJsonObject {
            put("state", preconnectConfiguration(streamConfiguration.value, key))
            result?.let { put("result", when (it) {
                is StreamChangeResult.SavedForNextStart -> "saved"
                is StreamChangeResult.Failed -> "failed"
                is StreamChangeResult.Unsupported -> "unsupported"
                StreamChangeResult.AppliedInPlace, is StreamChangeResult.Current ->
                    error("保存下次配置不能返回当前流切换结果")
            }) }
            when (result) {
                is StreamChangeResult.Failed -> put("reason", result.reason)
                is StreamChangeResult.Unsupported -> put("reason", result.reason)
                else -> Unit
            }
        })
    }
}
