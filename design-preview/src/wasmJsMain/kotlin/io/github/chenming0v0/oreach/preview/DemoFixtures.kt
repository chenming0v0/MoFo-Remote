// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.IdentitySource
import io.github.chenming0v0.oreach.domain.ServerProfile

/** 固定虚拟公钥及对应设备摘要；不含私钥，不能用于真实握手。 */
object DemoFixtures {
    val official = ServerProfile("demo-official", "官方演示服务", "https://official.preview.example.invalid", source = IdentitySource.Official)
    val selfHosted = ServerProfile("1", "演示家庭服务器", "https://home.preview.example.invalid")
    val secondHome = ServerProfile("2", "演示工作室服务器", "https://studio.preview.example.invalid")
    val profiles = listOf(official, selfHosted, secondHome)
    const val peerId = "01065ac0f622c3a31da586dbf53494b86ba0164be87db947b0eb35e8710cebdd"
    const val homeId = "476c61dc468c3f6b16c8cfec500dc06c2edd42aaa2aca0353e7abab129a478c7"
    const val phoneId = "5ac72a73c8d2ce81ffc27bfdc724225d443bb3476c41b6fb1cc24fcce25b91a7"
    const val tabletId = "9f2ebcc30477b36d352d28f02e41d6a70005e99375b211a4616c13c08fa74e33"
    const val expiredId = "235df67be1a03b6ab2e1a6c199258fa809f2fc0e8cf936f55d0d5982471cdc3c"
    const val windowsId = "4e89ce7e5a848ed1fbe448ffa92ec7d6fc95aa9b2afdc0da30a046a59ed056d7"
    const val androidId = "0034e62c3ace9ab46c33111d81535cadb8d9321c0cddc395827a04da5088defb"
    const val peerPublicKey = "BwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwc"
    const val tsPeer = "demo-tailnet-peer"
    const val tsName = "演示 Tailnet 工作站-mofo"
    const val tsIdentity = "Tailnet 演示账号"
    const val assistId = "123456789"
    // 与浏览器夹具使用相同的分段格式，演示数据在运行时生成。
    val syntheticOfficialPassword = listOf("SYNTHETIC", "127", "OFFICIAL").joinToString("_")
    val syntheticSelfHostedPassword = listOf("SYNTHETIC", "127", "SELF_HOSTED").joinToString("_")
    const val invite = "ornova://demo-only/not-a-real-invitation"
    const val nextCursor = "demo page/2+"

    private val identities = mapOf(
        peerId to ("BwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwc" to "4bb06f8e4e3a7715d201d573d0aa423762e55dabd61a2c02278fa56cc6d294e0"),
        homeId to ("CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAg" to "2578ccf8645b2d1dc10c465eff843585970f3a7e22296a92cad55d489a272072"),
        phoneId to ("CQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQk" to "8c0cc17a04942cc4f8e0fe0b302606d3108860c126428ba2ceeb5f9ed41c2b05"),
        tabletId to ("CgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgo" to "b9b07dd4e7718454476f04edeb935022ae4f4d90934ab7ce913ff20c8baeb399"),
        expiredId to ("CwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCws" to "f0e38b830ebd8a506615ecd154330ec07ff6bf5030447b44e297db1d4b7514ac"),
        windowsId to ("DAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAw" to "308c1cf897a05c3584d7186e30bb80ba686ce171f54cb380b20fab93799f7341"),
        androidId to ("DQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0" to "967ebe35961d9404b393547bc6758397ddf39c46a8bf479cab1a644f9c9b2560"),
    )
    fun publicKey(id: String) = identities.getValue(id).first
    fun fingerprint(id: String) = identities.getValue(id).second
    fun localId(platform: String) = if (platform == "android") androidId else windowsId
    fun source(profile: ServerProfile) = if (profile == official) "official" else "self_hosted"
    fun accountId(profile: ServerProfile) = (if (profile == official) "31" else if (profile == selfHosted) "32" else "33").repeat(16)
    fun instanceId(profile: ServerProfile) = (if (profile == official) "41" else if (profile == selfHosted) "42" else "43").repeat(16)
    fun username(profile: ServerProfile) = if (profile == official) "官方演示账号" else if (profile == selfHosted) "家庭演示账号" else "工作室演示账号"
    fun token(profile: ServerProfile) = "a1_" + (if (profile == official) "A" else if (profile == selfHosted) "B" else "C").repeat(42) + "A"
    fun signedIn(scenario: String): List<ServerProfile> = when (scenario) {
        "signed-out", "empty", "account-error", "account-recovery", "tailscale-only", "tailnet-media", "tailnet-media-expired" -> emptyList()
        "self-only" -> listOf(selfHosted)
        "multi-identity" -> profiles
        else -> listOf(official, selfHosted)
    }
}
