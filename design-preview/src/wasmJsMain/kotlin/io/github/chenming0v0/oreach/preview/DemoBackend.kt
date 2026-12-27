// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.InputFailure
import io.github.chenming0v0.oreach.domain.ServerProfile
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/** 只模拟账号 HTTP 合同；设备和会话统一走 control_plane。 */
class DemoBackend(private val scenario: String) {
    private var loginAttempts = 0
    private val accounts = DemoFixtures.signedIn(scenario).associate { it.id to DemoFixtures.username(it) }.toMutableMap()

    suspend fun request(input: JsonObject): JsonObject {
        val path = input.text("path")
        val required = if (path == "/v0/auth/login") setOf("persistent_session") else emptySet()
        input.fields(setOf("url", "method", "path") + required, setOf("fingerprint", "certificate_pem", "token", "body"))
        val profile = DemoFixtures.profiles.firstOrNull { it.url == input.text("url") } ?: throw InputFailure("unavailable")
        requireDemo(input.text("fingerprint") == profile.fingerprint && input.text("certificate_pem") == profile.certificatePem, "fingerprint")
        try {
            val response = when (path) {
                "/v0/auth/login" -> {
                    requireDemo(input.text("method") == "POST" && input.flag("persistent_session"))
                    if (scenario == "account-error" || (scenario == "account-recovery" && loginAttempts++ == 0)) throw InputFailure("invalid_credentials")
                    val body = input.obj("body")
                    body.fields(setOf("username", "password"))
                    requireDemo(body.text("username").isNotBlank() && body.text("password").isNotEmpty(), "invalid_credentials")
                    accounts[profile.id] = body.text("username")
                    buildJsonObject {
                        put("access_token", DemoFixtures.token(profile)); put("token_type", "Bearer")
                        put("expires_at", demoSeconds() + 3_600); put("account", account(profile))
                    }
                }
                "/v0/account" -> {
                    requireDemo(input.text("method") == "GET")
                    authorize(profile, input.text("token")); account(profile)
                }
                "/v0/auth/logout" -> {
                    requireDemo(input.text("method") == "POST")
                    authorize(profile, input.text("token")); logout(profile.id); buildJsonObject {}
                }
                else -> throw InputFailure("unsupported")
            }
            publishBackend(profile.id, path, "ok")
            return response
        } catch (error: InputFailure) {
            publishBackend(profile.id, path, "rejected")
            throw error
        }
    }

    internal fun authorize(profile: ServerProfile, token: String) {
        requireDemo(token == DemoFixtures.token(profile) && profile.id in accounts &&
            !(scenario == "stale-identity" && profile == DemoFixtures.official), "unauthorized")
    }
    internal fun account(profile: ServerProfile) = buildJsonObject {
        put("username", accounts.getValue(profile.id)); put("account_id", DemoFixtures.accountId(profile)); put("created_at", demoSeconds() - 86_400)
    }
    internal fun logout(id: String) { accounts.remove(id) }
    fun clear() = accounts.clear()
}
