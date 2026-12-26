// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.StreamConfigurationState
import io.github.chenming0v0.oreach.domain.StreamPreference
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/** 只读导出 owner 的值；不把 submitted 或合成声明写成 confirmed。 */
internal fun preconnectPreference(value: StreamPreference) = buildJsonObject {
    put("revision", value.revision); put("width", value.width); put("height", value.height)
    put("fps", value.fps); put("bitrate_kbps", value.bitrateKbps); put("quality_preset", value.qualityPreset)
}

internal fun preconnectConfiguration(value: StreamConfigurationState, key: String? = null) = buildJsonObject {
    put("evidence_kind", "prototype_demo"); put("real_media_evidence", false)
    put("next", preconnectPreference(value.preferenceFor(key)))
    put("default", preconnectPreference(value.defaultPreference))
    put("submitted", value.submittedPreference?.let(::preconnectPreference) ?: JsonNull)
    // 当前 owner 没有真实回执输入；将来若扩展，先扩展本白名单再接受证据。
    check(value.confirmed == null)
    put("confirmed", JsonNull); put("phase", value.phase.name); put("error", value.error)
    put("attempt", value.attempt?.let { attempt -> buildJsonObject {
        put("session_id", attempt.sessionId); put("authorization_generation", attempt.authorizationGeneration.toLong())
        put("revision", attempt.attemptRevision)
        put("target", attempt.target?.let { target -> buildJsonObject {
            put("media_id", target.mediaId.toLong()); put("generation", target.generation.toLong())
        } } ?: JsonNull)
    } } ?: JsonNull)
    put("capability", buildJsonObject {
        put("can_configure_next_start", value.capability.canConfigureNextStart)
        put("can_change_current", value.capability.canChangeCurrent)
        put("min_bitrate_kbps", value.capability.minBitrateKbps); put("max_bitrate_kbps", value.capability.maxBitrateKbps)
        put("modes", JsonArray(value.capability.modes.map { evidence -> buildJsonObject {
            put("width", evidence.mode.width); put("height", evidence.mode.height); put("fps", evidence.mode.fps)
            put("role", evidence.role.name); put("level", evidence.level.name); put("owner", evidence.owner)
        } }))
    })
}
