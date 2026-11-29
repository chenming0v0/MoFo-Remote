// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.InputFailure
import io.github.chenming0v0.oreach.domain.ServerProfile
import kotlinx.coroutines.delay
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import kotlin.time.Clock

/** 按服务地址和令牌隔离的模拟后端；不会访问任何网络地址。 */
class DemoBackend(private val scenario: String) {
    private val accounts = DemoFixtures.signedIn(scenario).associate { it.id to DemoFixtures.username(it) }.toMutableMap()

    suspend fun request(input: JsonObject): JsonObject {
        delay(180)
        val profile = DemoFixtures.profiles.firstOrNull { it.url == input.text("url") } ?: throw InputFailure("unavailable")
        val path = input.text("path")
        try {
            val response = when (path) {
                "/v0/auth/login" -> {
                    requireMethod(input, "POST")
                    if (scenario == "account-error") throw InputFailure("invalid_credentials")
                    val body = input["body"] as? JsonObject ?: throw InputFailure("invalid_input")
                    if (body.text("username").isBlank() || body.text("password").isEmpty()) throw InputFailure("invalid_credentials")
                    accounts[profile.id] = body.text("username")
                    buildJsonObject {
                        put("access_token", DemoFixtures.token(profile)); put("token_type", "Bearer")
                        put("expires_at", Clock.System.now().epochSeconds + 3_600); put("account", account(profile))
                    }
                }
                "/v0/capabilities" -> {
                    requireMethod(input, "GET")
                    buildJsonObject { put("features", buildJsonObject {
                        put("devices", true)
                        // 服务端宣告中继不等于引擎已经提供线路拨号；共享UI仍显示不可选。
                        put("relay", profile == DemoFixtures.selfHosted)
                    }) }
                }
                else -> {
                    authorize(profile, input)
                    when {
                        path == "/v0/account" -> { requireMethod(input, "GET"); account(profile) }
                        path == "/v0/auth/logout" -> {
                            requireMethod(input, "POST"); accounts.remove(profile.id); buildJsonObject {}
                        }
                        path == "/v0/devices" || path == "/v0/devices?cursor=demo%20page%2F2%2B" -> {
                            requireMethod(input, "GET"); devices(profile, path.contains('?'))
                        }
                        else -> throw InputFailure("unsupported")
                    }
                }
            }
            publishBackend(profile.id, path, "ok")
            return response
        } catch (error: InputFailure) {
            publishBackend(profile.id, path, "rejected")
            throw error
        }
    }

    private fun authorize(profile: ServerProfile, input: JsonObject) {
        if (input.text("token") != DemoFixtures.token(profile) || profile.id !in accounts ||
            (scenario == "stale-identity" && profile == DemoFixtures.official)) throw InputFailure("unauthorized")
    }

    private fun account(profile: ServerProfile) = buildJsonObject {
        put("username", accounts.getValue(profile.id)); put("account_id", "demo-account-${profile.id}")
    }

    private fun devices(profile: ServerProfile, nextPage: Boolean): JsonObject = buildJsonObject {
        val now = Clock.System.now().epochSeconds
        val items = when {
            scenario == "devices-empty" -> emptyList()
            nextPage -> listOf(device("demo-tablet", "演示平板", "android", false, false, now - 60))
            profile == DemoFixtures.official -> listOf(
                device(DemoFixtures.peerId, "演示工作站", "windows", true, true, now + 3_600),
                device("demo-phone", "演示手机", "android", false, false, now - 60),
            )
            else -> listOf(
                device("demo-home", "演示家庭主机", "linux", true, false, now + 3_600),
                device("demo-expired", "演示租约过期设备", "windows", true, true, now - 60),
            )
        }
        put("items", JsonArray(items))
        if (profile == DemoFixtures.official && !nextPage && scenario != "devices-empty") put("next_cursor", DemoFixtures.nextCursor)
    }

    private fun device(id: String, name: String, platform: String, online: Boolean, accepting: Boolean, expiry: Long) = buildJsonObject {
        put("device_id", id); put("display_name", name); put("platform", platform)
        put("online", online); put("accepting_sessions", accepting); put("lease_expires_at", expiry)
    }

    private fun requireMethod(input: JsonObject, method: String) {
        if (input.text("method") != method) throw InputFailure("invalid_input")
    }
    fun clear() = accounts.clear()
}

internal fun JsonObject.text(key: String) = (get(key) as? JsonPrimitive)?.content.orEmpty()
