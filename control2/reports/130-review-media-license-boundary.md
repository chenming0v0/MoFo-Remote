# 任务 130：媒体许可边界独立审查

## 审查结论

审查基线为根仓 `533298ced50a94267721b7778c356dddde1c0189`、Oreach `dev2` 工作树 `7e098535ca24a7b35610494f42b936c0c611a193`。工作树有其他未提交改动；本审查只读这些改动，没有触碰它们。审查期间没有运行 Cargo、CMake、MSYS2、Gradle、Node、应用、媒体、Sunshine、Moonlight 或驱动，也没有访问签名秘密。

D002 的主要许可边界目前有明确依据：Oreach 自有 engine crate 使用 AGPL-3.0-only；识别到的 24 个 Sunshine/Moonlight 衍生 C/C++/Java 文件均标为对应 GPL 版本；Sunshine、Moonlight common-c、Moonlight Embedded 和其他固定依赖保留各自锁定许可。媒体源码包生成器会把修改后的 Oreach engine 源码、固定上游源码、补丁、NOTICE、许可正文、SBOM 和构建身份放入对应源码归档。现有静态证据没有证明当前程序丢失了 GPL 对应修改源码或 GPL 正文。

发现 3 项 P2 级可追溯性与门禁缺口。它们影响补丁的机器可读许可归类、Moonlight 客户端来源复核，以及未来许可标记错误能否被 CI 拦截；不应据此宣称当前发布已经发生 GPL 违规。完整机器可读证据位于 `.local/control2-ci/review130/`。

## 正向核验

- `control2/DECISIONS.md:14-15` 的 D002 明确规定自有部分 AGPL-3.0-only、GPL 上游及修改部分继续 GPLv3，并按组合许可履行源码提供义务。`Chenova-Oreach/NOTICE.media.md:3-15` 对 Sunshine、Moonlight common-c、FFmpeg、x264/x265、libvirtualhid 和其他依赖作了对应说明。
- 静态解析了 12 个 engine Cargo manifest；许可字段为 AGPL-3.0-only 或继承该 workspace 值。engine 目录内 257 个相关源码文件均在前 8 行含 SPDX，其中 24 个 GPL 文件标有 GPL-3.0-only 或 GPL-3.0-or-later，其余自有源码标 AGPL-3.0-only。
- `third_party/media/upstreams.lock.json` 有 35 个固定组件；`licenses/media/catalog.json` 与 `licenses/media/upstream/index.json` 覆盖相同 35 个组件。catalog 的 `lock_sha256` 与当前锁文件 SHA-256 一致；逐项比较许可、revision、许可文件路径及 35 组件所列许可正文的 SHA-256 均匹配。
- 所有 package `patch_series` 和 `integration_files` 中的补丁当前 SHA-256 均匹配锁定值。Sunshine Android 基线在 Windows host 补丁前保存，平台补丁与 prepared 源树均进入来源账本；Moonlight common-c/Embedded 补丁也作为来源集成文件进入来源账本。
- `.github/workflows/media-source-control2.yml:80-95` 在 hosted runner 上执行归档/补丁和许可 fixture、取回锁定来源并生成/上传源码许可归档。`scripts/media/package_sources.py:23-59,71-86` 会复制固定来源、`engine/`、`third_party/media/patches/`、许可和 NOTICE，并生成来源文件清单、SBOM 与 SHA256SUMS。
- Windows 实际 MSYS2、npm 和 FFmpeg 来源在依赖 bundle 中记录。`scripts/media/provenance.py:84-112` 将实际依赖纳入 SPDX；`scripts/release_media/materials.py:48-64` 对已锁定 Windows MSYS2 包的源码、二进制、签名和许可摘要复核。`materials.py:12-47,68-84` 再校验同次 run 身份、源码 ZIP 完整 manifest、固定依赖许可正文，并把源码 ZIP、SBOM、NOTICE 和许可复制到最终媒体资源。
- 当前记录中 35 个 catalog 组件、补丁与文件头静态审查均通过；这些是本地只读核验。当前 HEAD 尚无包含这批工作树状态的新 hosted 许可归档验收结果，旧 SHA 的 Actions 结果不计为本次通过。

## 发现

### P2：随源码分发的补丁没有完整、直接的 SPDX/来源许可绑定

`third_party/media/patches/moonlight/0002-common-c-lifetime-route.patch:1` 与 `third_party/media/patches/sunshine-android/0001-android-platform-lifecycle.patch:1`、`0002-stream-rtsp-dependency.patch:1` 以 unified diff 开始，补丁文件本身没有 SPDX 头。Moonlight `0001-embedded-identity-pinning.patch` 只在补丁新增的源代码片段中出现 GPL 标记，没有在补丁文件头声明。Windows Sunshine 补丁和 `scripts/media/patches/sunshine-internal-portable.patch` 同样没有补丁文件级标记。作为对照，libvirtualhid MIT 补丁也没有文件级标记。

另外，来源锁 `third_party/media/upstreams.lock.json:2528-2565` 的 `integration_files` 对 Moonlight 和 Sunshine Android 补丁只记录路径与 SHA-256，没有记录 `license` 或它派生的固定组件。Sunshine Windows 的 `patch_series` 可通过所属 package 的 GPL-3.0-only 推导许可，但补丁文件本身仍未标记。

这些补丁会进入完整源码 ZIP；哈希锁和 NOTICE 保留了组件级许可上下文，但解包后单独查看补丁或运行文件级 SPDX 工具时，补丁许可无法可靠自动识别。最小修复是在每份补丁增加与目标上游一致的 SPDX 标记，并为 `integration_files` 补充受影响组件 ID/许可；同步更新补丁摘要、锁摘要、静态 fixture 和 SBOM/归档校验，使 hosted 检查验证补丁许可映射。

### P2：Moonlight Qt/Android 引用基线不在固定来源锁，也没有被 hosted 校验

Windows `engine/client/windows/SOURCES.md:5-14` 和 `engine/client/windows/sources.json:2-15` 记录 Moonlight Qt revision `a85f933ed0bcdefd47e70719a3b8d2f98b840897` 及所参考上游文件 SHA。Android `engine/client/android/SOURCES.md:5-16` 记录 Moonlight Android revision `b48494cb96bff23d8886c4775cc4f39a1075495d` 和来源归档 SHA-256 `92820032…a6d34e3d`。

这两个仓库都没有作为组件出现在 35 项 `third_party/media/upstreams.lock.json`。Windows `tests/media/windows-client/check_static.py:23-28` 读取 `sources.json`，但只验证冻结 API header、合同 hash 和导出符号；没有核对 `source_sha256`。Android 的来源归档摘要没有对应 lock 输入或 hosted 复核。`package_sources.py:23-59` 会收录实际修改后的 `engine/` 源码及其他已锁来源，却不会取回或封存 Moonlight Qt/Android 上游来源；`scripts/release_media/materials.py:41-47` 也只要求 lock 中的组件和许可正文。

这不表示当前缺少 GPL 对应源码：改编后的 Moonlight 文件本身和 GPL 文本都进入 Oreach engine 源码包。实际影响是发布归档无法独立复核文档所述原始 revision/归档摘要及逐文件上游哈希，降低来源审计与改动复现能力。最小修复是把引用的上游归档或精确源文件/许可实体纳入来源锁，增加 hosted 校验以验证 `sources.json` 与 Android 声明的摘要，并让 release source verifier 要求这些记录随源码包交付。

### P2：hosted SPDX 检查仅约束 Rust/Python，原生媒体源与补丁没有许可证头门禁

`engine/ci/check_static.py:12-24` 遍历 engine 文件，但只对 `.rs` 和 `.py` 执行 SPDX 断言，而且统一要求 AGPL-3.0-only；C/C++、Java/Kotlin、Go 及 patch 文件没有头部许可证检查。工作流在 `.github/workflows/engine-control2.yml:77-80` 执行该检查。媒体源码工作流的测试核验来源/补丁 hash 与目录 catalog，但不解析 GPL/AGPL 文件级标记。生成模型/ABI 有独立 `--check`，覆盖其固定生成产物；这没有替代客户端、host 和 patch 的通用许可核验。

本次扫描的 257 个 engine 源码文件目前均有 SPDX，24 个已识别 GPL 衍生文件的标记也与来源说明一致；问题在于 hosted gate 无法阻止后续 C/C++、Java/Kotlin 或补丁被错误标为 AGPL、漏标或新增无许可来源的代码进入媒体归档。最小修复是在 hosted 静态检查中覆盖实际源码扩展名及补丁，将允许许可按源文件/锁定上游声明作白名单映射，而非对所有文件套用 AGPL；对生成源码继续运行现有生成一致性检查，并额外核对其 SPDX。

## 范围与验证记录

只读取任务要求的决议、NOTICE、来源锁、catalog/index、来源/补丁生成器、engine manifests/源码头、媒体 workflow、release_media 和任务 82/83/86/92/108 报告。只执行 Python 标准库 JSON/TOML/路径/哈希静态审计。没有修改源码、许可证、NOTICE、workflow、Issue 或其他任务文件；没有提交或推送，没有联系或派生代理。

临时证据：

- `.local/control2-ci/review130/static-license-audit.json`：锁/catalog、补丁摘要、Cargo manifest 与源码 SPDX 清单。
- `.local/control2-ci/review130/provenance-coverage.json`：35 组件许可正文逐项摘要、补丁许可元数据、客户端来源锁覆盖及 hosted 检查范围。

没有更新 Issue；本任务的独占写入范围明确禁止 Issue 修改。后续修复需要同步 `NOTICE.media.md`、来源锁与本任务报告，并在新 SHA 的 GitHub-hosted 来源/媒体工作流中验证；目前没有对外 Release 的动态许可归档可供本轮复核。
