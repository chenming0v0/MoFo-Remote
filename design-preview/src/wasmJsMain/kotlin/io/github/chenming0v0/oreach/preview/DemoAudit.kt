// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/** 只输出请求结果副本；验收只读此轨迹，凭据与探测正文一律脱敏。 */
internal fun publishCall(operation: String, input: JsonObject, result: JsonObject?, code: String? = null) {
    publishDto(buildJsonObject {
        put("evidence_kind", "prototype_demo"); put("demo", true); put("real_media_evidence", false)
        put("operation", operation); put("request", sanitize(input))
        result?.let { put("response", sanitize(it)) }
        code?.let { put("error", it) }
    }.toString())
}
private fun sanitize(value: JsonElement): JsonElement = when (value) {
    is JsonObject -> JsonObject(value.mapValues { (key, item) ->
        if (key in setOf("token", "access_token", "device_token", "password", "auth_key", "invite", "message", "admission_secret", "verification_code", "target_device_code", "custom_code")) JsonPrimitive("[redacted]") else sanitize(item)
    })
    is JsonArray -> JsonArray(value.map(::sanitize))
    else -> value
}
