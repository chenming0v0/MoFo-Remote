# 任务135：Sunshine/Moonlight 补丁许可标记与来源锁

## 结果

Oreach `dev2` 工作树已为四份 GPL 来源集成补丁加入文件级 `GPL-3.0-only` SPDX 标记，并把补丁目标树、固定来源组件、source revision、补丁许可、原始组件许可和 patch SHA 写入 `third_party/media/upstreams.lock.json`。锁校验现在逐项核对这些字段、真实补丁头、diff 目标路径、固定组件 revision 与 patch SHA。

源码归档生成前会确认根目录和 Oreach 子目录中的两份 source lock 与当前锁摘要一致；四份补丁副本与锁定 SHA/SPDX 一致；许可证 index 中的组件、revision、许可正文路径和文件 hash 与交付目录一致，并确认主许可证文件含 GPLv3 正文。缺少或篡改任一项都会使归档生成失败。

四个补丁使用的上游组件事实如下：

| 补丁 | 固定组件/revision | 上游组件许可 | 补丁文件 SPDX |
| --- | --- | --- | --- |
| Moonlight Embedded identity pinning | `moonlight-embedded` / `33142e58ebd576085a076f4ce24881d20b3c4ef5` | `GPL-3.0-or-later` | `GPL-3.0-only` |
| Moonlight common-c lifetime route | `moonlight-common-c` / `b618ef257573b49d779ed8bf47ff1f46deca7154` | `GPL-3.0-only` | `GPL-3.0-only` |
| Sunshine Android platform lifecycle | `sunshine` / `738edb646494753fed1a4e4155389ae8e6e11fba` | `GPL-3.0-only` | `GPL-3.0-only` |
| Sunshine Android RTSP dependency | `sunshine` / `738edb646494753fed1a4e4155389ae8e6e11fba` | `GPL-3.0-only` | `GPL-3.0-only` |

Moonlight Embedded 的上游许可由固定 source lock 和随源码锁定的许可证实体明确为 `GPL-3.0-or-later`。补丁中既有的源文件 SPDX 行保持不变；`GPL-3.0-only` 标记描述 task135 指定的 Oreach 补丁文件许可。未修改上游许可证文本或自有 AGPL 代码许可。review130 提及的其他目录补丁不在 task135 授权文件范围内。

## 修改文件

- `third_party/media/patches/moonlight/0001-embedded-identity-pinning.patch`
- `third_party/media/patches/moonlight/0002-common-c-lifetime-route.patch`
- `third_party/media/patches/sunshine-android/0001-android-platform-lifecycle.patch`
- `third_party/media/patches/sunshine-android/0002-stream-rtsp-dependency.patch`
- `third_party/media/upstreams.lock.json`
- `scripts/media/source_lock.py`
- `scripts/media/package_sources.py`
- `licenses/media/catalog.json`：只更新由 source lock SHA 派生的 `lock_sha256`，未改组件许可或许可证正文摘要。
- `tests/media/build/test_integration.py`
- `tests/media/protocol/prepare_sources.py`、`engine/host/android/stage_upstream.py`：仅让严格 unified-diff 解析器跳过规范 SPDX 前置行；实际应用后的源码内容不变。
- `control2/tasks/135-media-patch-license-tags.md`

未修改 `task136` 的 SPDX/语言覆盖 scanner 或 workflow，也未修改上游源码、引擎产品逻辑和 Windows/Android 构建配置。两个 Python 来源准备器是补丁格式消费端；其最小兼容调整避免新头部破坏现有云端补丁应用。

## 验证

- `GITHUB_ACTIONS=true python -B tests/media/build/test_integration.py`：10 项通过，覆盖补丁许可/来源字段缺失与错误、组件/revision/目标不符、patch hash 与内容变化、有效来源锁、Moonlight 和 Android 实际 Python patch preparer、交付包锁/补丁/GPL 正文正反例。
- `python -B tests/media/build/test_foundation.py`：17 项通过。
- `GITHUB_ACTIONS=true python -B tests/media/build/test_cloud_fixes.py`：7 项通过。
- `py_compile` 对 5 个修改的 Python 文件通过；来源锁 16 条 integration file SHA 全部吻合；catalog `lock_sha256` 与当前 source lock 一致；11 个目标文件均为 UTF-8/LF；限定路径 `git diff --check` 通过。
- 新 source lock SHA-256：`c352f31ab68f39c89cef9eeab5c35aa44267cd50a05a1cb2d1809984ccfefaf2`。

本任务没有提交或推送，也没有运行本机 MSYS、CMake、Cargo、Gradle、Node、媒体、应用、Sunshine、Moonlight 或驱动。工作树仍基于 Oreach `dev2` 的 `7e098535ca24a7b35610494f42b936c0c611a193`；因此当前状态是本地静态实现与回归通过，GitHub-hosted `media-source-control2` 尚未在包含这些改动的新 SHA 上验收。
