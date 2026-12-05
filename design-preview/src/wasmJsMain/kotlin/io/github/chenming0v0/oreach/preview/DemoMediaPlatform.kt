// SPDX-License-Identifier: AGPL-3.0-only
package io.github.chenming0v0.oreach.preview

import io.github.chenming0v0.oreach.domain.InputFailure
import io.github.chenming0v0.oreach.domain.MediaAuthorization
import io.github.chenming0v0.oreach.domain.MediaPlatformPort
import io.github.chenming0v0.oreach.domain.MediaPlatformState
import io.github.chenming0v0.oreach.domain.MediaRole
import io.github.chenming0v0.oreach.domain.MediaTarget
import io.github.chenming0v0.oreach.domain.StreamConfigurationPhase
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/** 共用媒体接口的内存演示实现；永不报告首帧、播放、音频或远程输入成功。 */
internal class DemoMediaPlatform(
    private val tailnet: DemoTailnetMedia,
    override val streamConfigurationPort: DemoPreconnectConfiguration,
    private val assistanceAuthorized: (MediaAuthorization) -> Boolean = { false },
) : MediaPlatformPort {
    private val mutable = MutableStateFlow(MediaPlatformState(
        clientAvailable = true, hostAvailable = true,
        permissionHint = "演示媒体流程 · 网络批准已完成；未采集或呈现画面，声音与远程输入不可用。",
    ))
    override val state = mutable.asStateFlow()
    private var authorization: MediaAuthorization? = null
    private var nextId = 0L
    private var mediaId = 0L
    private var phase = "idle"
    private var interrupted = false

    override suspend fun start(authorization: MediaAuthorization): String {
        if (authorization.source == io.github.chenming0v0.oreach.domain.MediaAuthorizationSource.Tailscale) tailnet.requireAuthorized(authorization)
        else requireDemo(assistanceAuthorized(authorization), "source_mismatch")
        requireDemo(this.authorization == null, "busy")
        this.authorization = authorization; mediaId = ++nextId; interrupted = false
        streamConfigurationPort.begin(authorization)
        phase = if (authorization.role == MediaRole.Client) "waiting_for_frame" else "awaiting_permission"
        if (authorization.role == MediaRole.Client) streamConfigurationPort.submitted(MediaTarget(mediaId.toULong(), authorization.generation))
        val result = accepted()
        audit("start", authorization, result)
        return result.toString()
    }
    override suspend fun interrupt(authorization: MediaAuthorization) {
        requireSame(authorization); interrupted = true
        // 配置拒绝发生在 OperationAccepted 前，没有 target 需要发送 media.stop。
        phase = if (streamConfigurationPort.streamConfiguration.value.phase == StreamConfigurationPhase.Failed) "closed" else "stopping"
        audit("interrupt", authorization)
    }
    override suspend fun release(authorization: MediaAuthorization) {
        requireSame(authorization); requireDemo(interrupted && phase == "closed", "busy")
        audit("release", authorization)
        this.authorization = null
        streamConfigurationPort.closed()
    }
    override fun onUiDetached(authorization: MediaAuthorization?) {
        tailnet.identityChanged()
        interrupted = true; phase = "closed"; this.authorization = null
        streamConfigurationPort.closed()
        authorization?.let { audit("detach", it) }
    }
    override suspend fun setVolume(target: MediaTarget, percent: Int): Unit = throw InputFailure("unsupported")
    override suspend fun setInputEnabled(target: MediaTarget, enabled: Boolean): Unit = throw InputFailure("unsupported")
    override suspend fun setFullscreen(target: MediaTarget, enabled: Boolean): Unit = throw InputFailure("unsupported")

    fun request(operation: String, input: JsonObject): JsonObject {
        requireDemo(input.number("schema_version") == 1L)
        if (operation == "media.events") {
            input.fields(setOf("schema_version", "after_seq", "max"))
            requireDemo(input.number("after_seq") == 0L && input.number("max") == 128L)
            return buildJsonObject {
                put("schema_version", 1); put("next_after_seq", 0); put("latest_seq", 0)
                put("gap", false); put("events", JsonArray(emptyList()))
            }
        }
        input.fields(setOf("schema_version", "media_id", "generation"))
        val auth = authorization ?: throw InputFailure("not_found")
        requireDemo(input.number("media_id") == mediaId && input.number("generation")?.toULong() == auth.generation, "stale_generation")
        return when (operation) {
            "media.stop" -> { interrupted = true; phase = "closed"; accepted() }
            "media.snapshot" -> buildJsonObject {
                put("schema_version", 1); put("phase", phase)
                put("role", if (auth.role == MediaRole.Client) "client" else "host")
                put("context", buildJsonObject {
                    put("media_id", mediaId); put("generation", auth.generation.toLong())
                    put("wire_media_id", mediaId); put("session_id", auth.sessionId)
                })
                put("statistics", buildJsonObject {
                    put("frames_presented", 0); put("audio_frames_played", 0); put("last_presented_monotonic_us", JsonNull)
                })
            }
            else -> throw InputFailure("unsupported")
        }
    }
    private fun accepted() = buildJsonObject {
        put("schema_version", 1); put("media_id", mediaId)
        put("generation", (authorization ?: throw InputFailure("not_found")).generation.toLong()); put("operation_id", mediaId)
    }
    private fun requireSame(auth: MediaAuthorization) { requireDemo(authorization == auth, "source_mismatch") }
    private fun audit(op: String, auth: MediaAuthorization, result: JsonObject? = null) {
        publishCall("preview.media_platform", buildJsonObject {
            put("op", op); put("session_id", auth.sessionId); put("route_id", auth.routeId)
            put("source", if (auth.tailnet != null) "tailscale" else "control_plane"); put("profile_id", auth.profileId); put("peer_public_key", auth.peerPublicKey)
            put("role", if (auth.role == MediaRole.Client) "client" else "host")
        }, result)
    }
}
