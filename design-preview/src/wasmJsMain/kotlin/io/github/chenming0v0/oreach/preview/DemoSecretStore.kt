// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.SecretStore
import io.github.chenming0v0.oreach.ui.guide.GuideScreen
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import kotlin.time.Clock

/** 每个视口独立的内存存储；刷新时恢复所选场景；合成密码仅存在此内存实例。 */
class DemoSecretStore(theme: String?, scenario: String, freshGuide: Boolean = false) : SecretStore {
    private val values = mutableMapOf<String, String>()

    init {
        theme?.let { values["theme"] = it }
        // 通过正式存储合同设置已读，fresh 用例仍走真实引导首次流程。
        if (!freshGuide) values["ui-guide-seen-v1"] = GuideScreen.entries.joinToString(",") { it.key }
        if (scenario != "empty") {
            val profiles = if (scenario == "multi-identity") listOf(DemoFixtures.selfHosted, DemoFixtures.secondHome) else listOf(DemoFixtures.selfHosted)
            values["server-profiles"] = buildJsonObject {
                put("profiles", JsonArray(profiles.map { profile -> buildJsonObject {
                    put("id", profile.id); put("name", profile.name); put("url", profile.url)
                    put("fingerprint", ""); put("certificate_pem", "")
                } }))
            }.toString()
            values["profile-sequence"] = profiles.size.toString()
        }
        values["selected-profile"] = DemoFixtures.official.id
        val now = Clock.System.now()
        DemoFixtures.signedIn(scenario).forEach { profile ->
            values[profile.tokenKey] = DemoFixtures.token(profile)
            values["expiry-${profile.id}"] = (now.epochSeconds + 3_600).toString()
            // 自建登录更近，用于验证官方优先级高于最近登录时间。
            values["login-time-${profile.id}"] = (now.toEpochMilliseconds() - if (profile == DemoFixtures.official) 60_000 else 1_000).toString()
        }
        if (scenario == "password-visibility") {
            values[DemoFixtures.official.passwordKey] = DemoFixtures.syntheticOfficialPassword
            values[DemoFixtures.selfHosted.passwordKey] = DemoFixtures.syntheticSelfHostedPassword
        }
        if (scenario == "stale-identity") values["display-identity"] = DemoFixtures.official.id
    }

    override fun read(key: String): String? = values[key]
    override fun write(key: String, value: String) {
        values[key] = value
        if (key == "theme") publishTheme(value)
    }
    override fun delete(key: String) { values.remove(key) }
}
