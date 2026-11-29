// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

internal fun demoSession(initiator: String, target: String) = buildJsonObject {
    put("session_id", demoId()); put("state", "pending"); put("revision", 1)
    put("created_at", demoSeconds()); put("expires_at", demoSeconds() + 120)
    put("wire_version", "ornova/0.2"); put("requested_grant", "diagnostic_echo")
    put("initiator", sessionPeer(initiator)); put("target", sessionPeer(target))
}
private fun sessionPeer(id: String) = buildJsonObject { put("device_id", id); put("identity_key", identity(id)) }
internal fun JsonObject.transition(state: String, reason: String? = null) = buildJsonObject {
    this@transition.forEach { (key, value) -> put(key, value) }
    put("state", state); put("revision", (this@transition.number("revision") ?: 0) + 1)
    reason?.let { put("close_reason", it) }
}

/** 会话只属于所属注册；批准必须与用户看到的版本、公钥及授权窗口一致。 */
internal class DemoSessions(private val localId: String) {
    val items = linkedMapOf<String, JsonObject>()
    private val decisions = mutableMapOf<String, Pair<JsonObject, JsonObject>>()

    fun incoming(peer: String) {
        if (snapshot().none { it.text("state") in setOf("pending", "accepted") }) demoSession(peer, localId).let { items[it.text("session_id")] = it }
    }
    fun outgoing(peer: String): JsonObject = demoSession(localId, peer).also { items[it.text("session_id")] = it }
    fun update(session: JsonObject) { items[session.text("session_id")] = session }
    fun decide(input: JsonObject, listeningUntil: Long): JsonObject {
        val id = input.text("session_id")
        val old = items[id] ?: throw io.github.chenming0v0.oreach.domain.InputFailure("state_conflict")
        val key = input.text("idempotency_key")
        requireDemo(Regex("[0-9a-f]{32}").matches(key))
        decisions[key]?.let { (request, response) -> requireDemo(request == input, "state_conflict"); return response }
        requireDemo(old.text("state") == "pending" && old.number("revision") == input.number("expected_revision"), "state_conflict")
        requireDemo(old.number("expires_at")!! > demoSeconds(), "session_expired")
        requireDemo(old.obj("target").text("device_id") == localId, "permission_denied")
        val accept = input.text("op") == "accept"
        if (accept) {
            requireDemo(input.flag("user_confirmed") && listeningUntil > demoSeconds(), "permission_denied")
            requireDemo(input.text("expected_peer_public_key") == old.obj("initiator").obj("identity_key").text("public_key"), "identity_changed")
            requireDemo(old.text("requested_grant") == "diagnostic_echo", "unsupported")
            requireDemo(input.text("expected_grant").ifEmpty { "diagnostic_echo" } == old.text("requested_grant"), "permission_denied")
        }
        return old.transition(if (accept) "accepted" else "rejected").also {
            update(it); decisions[key] = input to it
        }
    }
    fun close(id: String, reason: String): JsonObject {
        requireDemo(reason in setOf("user_cancelled", "connect_failed", "coordination_complete"))
        val old = items[id] ?: throw io.github.chenming0v0.oreach.domain.InputFailure("state_conflict")
        return old.transition("closed", reason).also(::update)
    }
    fun snapshot(): List<JsonObject> = items.values.map { session ->
        if (session.text("state") in setOf("pending", "accepted") && session.number("expires_at")!! <= demoSeconds())
            session.transition("expired").also(::update) else session
    }
}
