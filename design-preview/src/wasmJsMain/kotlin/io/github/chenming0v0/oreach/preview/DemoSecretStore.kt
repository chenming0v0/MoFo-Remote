// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.SecretStore
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/** 演示专用内存存储；刷新销毁全部配置和虚拟令牌。 */
class DemoSecretStore(theme: String, empty: Boolean) : SecretStore {
    private val values = mutableMapOf("theme" to theme)

    init {
        if (!empty) {
            values["server-profiles"] = buildJsonObject {
                put("profiles", JsonArray(listOf(buildJsonObject {
                    put("id", "1")
                    put("name", "演示服务器 · 虚拟数据")
                    put("url", "https://preview.example.invalid")
                    put("fingerprint", "")
                    put("certificate_pem", "")
                })))
            }.toString()
            values["selected-profile"] = "1"
            values["profile-sequence"] = "1"
        }
    }

    override fun read(key: String): String? = values[key]
    override fun write(key: String, value: String) {
        values[key] = value
        if (key == "theme") publishTheme(value)
    }
    override fun delete(key: String) { values.remove(key) }
}
