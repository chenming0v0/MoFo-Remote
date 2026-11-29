// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.IdentitySource
import io.github.chenming0v0.oreach.domain.ServerProfile

/** 全部数据仅存在于原型；官方身份通过可信入口注入，不从普通档案恢复。 */
object DemoFixtures {
    val official = ServerProfile("demo-official", "官方演示服务", "https://official.preview.example.invalid", source = IdentitySource.Official)
    val selfHosted = ServerProfile("1", "演示家庭服务器", "https://home.preview.example.invalid")
    val profiles = listOf(official, selfHosted)
    const val peerPublicKey = "BwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwc"
    const val peerId = "demo-workstation-b410"
    const val invite = "ornova://demo-only/not-a-real-invitation"
    const val nextCursor = "demo page/2+"

    fun username(profile: ServerProfile) = if (profile.id == official.id) "官方演示账号" else "家庭演示账号"
    fun token(profile: ServerProfile) = "demo-memory-token-${profile.id}"
    fun signedIn(scenario: String): List<ServerProfile> = when (scenario) {
        "signed-out", "empty", "account-error" -> emptyList()
        "self-only" -> listOf(selfHosted)
        else -> profiles
    }
}
