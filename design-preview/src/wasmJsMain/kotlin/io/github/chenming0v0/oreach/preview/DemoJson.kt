// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.InputFailure
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.longOrNull
import kotlin.random.Random
import kotlin.time.Clock

internal fun JsonObject.text(key: String) = (get(key) as? JsonPrimitive)?.content.orEmpty()
internal fun JsonObject.number(key: String) = (get(key) as? JsonPrimitive)?.longOrNull
internal fun JsonObject.flag(key: String) = (get(key) as? JsonPrimitive)?.booleanOrNull == true
internal fun JsonObject.obj(key: String) = get(key) as? JsonObject ?: throw InputFailure("invalid_input")
internal fun JsonObject.fields(required: Set<String>, optional: Set<String> = emptySet()) {
    if (!keys.containsAll(required) || (keys - required - optional).isNotEmpty()) throw InputFailure("invalid_input")
}
internal fun requireDemo(valid: Boolean, code: String = "invalid_input") { if (!valid) throw InputFailure(code) }
internal fun demoMillis() = Clock.System.now().toEpochMilliseconds()
internal fun demoSeconds() = Clock.System.now().epochSeconds
internal fun demoId() = Random.nextBytes(16).joinToString("") { (it.toInt() and 255).toString(16).padStart(2, '0') }
