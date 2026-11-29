# 46：媒体源码获取与云端构建基础交接

2026-11-29。实现根：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。任务书 46、37-media-07、报告36与 D011 已完整读取。已在独占范围实现来源/许可与 Windows Sunshine 云端构建基础，主代理可直接提交并 dispatch 独立工作流。

## 交付状态

- `source-license` 独立 job：固定来源下载、SHA 校验、安全解包、gitlink 补齐、补丁严格应用、许可与 SPDX、完整源码归档。
- `windows-sunshine` 独立 job：`windows-2022` + MSYS2 `UCRT64`，沿固定 Sunshine 官方 CI 的包和 CMake/Ninja 入口，构建 Sunshine/Web UI、安装资源、收集 PE 运行依赖、审计 SAL、生成对应源码和外层完整包。
- 本机 15 项纯 Python 回归全部通过；33 个固定来源、35 个 gitlink 记录、57,052 个展开文件已实际下载/解包/校验；最终源码 ZIP 共 57,290 个条目，57,289 项实体 hash 验证通过。
- 292 个 npm tarball 已实际 SHA512 SRI 验证，291 个包具备许可正文；`eastasianwidth@0.2.0` 为纯开发工具，该版本上游无正文，发行资产排除该 tarball 并保留来源/hash/未分发状态。
- Windows 编译、PE 运行依赖检查及真实媒体会话等待首次云端执行。脚本未将这些状态记成成功。其他媒体模块目标返回状态 2“待接线”，不输出空资产。

全程 Shell 只用 `fastctx on hei1491`；未本机编译、未 Git 写入、未派发或联系子代理、未访问另一组。根 Cargo、Gradle、原生 CMake、core/ffi/tsnet/后端及既有工作流均未由本任务修改。

## 固定来源与实际核查

锁文件 SHA-256：`8613aacbf5f182c8602755e79655191f5f4bcbe91c6335bec8ec87ad06e4767a`。

- Sunshine：`738edb646494753fed1a4e4155389ae8e6e11fba`，归档实际 hash 与报告36一致；核对 `.github/workflows/ci-windows.yml`、`package-lock.cmake`、dependencies、targets、packaging。
- 客户端 common-c：`b618ef257573b49d779ed8bf47ff1f46deca7154`；Sunshine 自用 common-c：`b4ee1cea3d19e13c0b37c26585e6b1ee174effcb`，独立目录及固定 gitlinks。
- build-deps：`d0ac5ef4b7673a8d8d2b03981ab5226cbf25810c`，AMF/FFmpeg/SVT-AV1/Vulkan/x264/x265 gitlinks 通过 GitHub 固定 tree API 核对。
- AMF 固定树包含约 1.96GB 历史第三方文件；按其实际 `cmake/ffmpeg/amf.cmake` 消费范围锁 57 个 SDK 头及 LICENSE/README，59 个实体逐一验证 Git blob SHA-1 和下载 SHA-256，清单另有规范 JSON SHA-256。避免分发未使用的历史二进制。
- OpenSSL 归档会按上游 `.gitattributes` 排除 `.gitmodules`；记录这一事实，保留固定 tree 的全部 gitlink 与明确不消费理由，不伪装补齐了测试外部仓库。
- NV codec headers 的 MIT 正文在头文件内，实际头文件被保留；Vulkan 额外保存 LICENSES 正文；SVT-AV1 实际为 BSD-3-Clause-Clear 与 BSD-2-Clause，已按正文纠正。
- FFmpeg Windows asset URL 和官方 release SHA-256 已核对：`5e644e2446ceb6c243eefb88788eadcad454a73f30410f1107c036bf2ad86916`，大小 136,968,750 字节。本机下载速度较低而停止，未声明完整本机 hash/解包成功；云端必须下载验 hash、检查真实库及许可目录后才可构建。

## libvirtualhid 实际 SAL 问题与处理

上游固定源码即使关闭 driver/broker/tools，`src/platform/windows/windows_backend.cpp` 仍引用 SAL 的 `shared/keyboard_protocol.hpp` 和 `shared/mouse_protocol.hpp`，`windows_license.cpp` 还引用 SAL `lvh_windows_broker_config.hpp`。仅配置 OFF 会产生误判。

本任务补丁 `scripts/media/patches/libvirtualhid-mit-input.patch`：

1. 从默认后端移除 broker 连接，能力名为 `windows-sendinput`，`requires_installed_driver=false`。
2. 保留原 `WindowsKeyboard`/`WindowsMouse` 的 SendInput 路径；驱动描述符路径不再使用 SAL 字节。
3. 许可管理改编入上游 `platform/license_unavailable.cpp`，明确返回 backend_unavailable。
4. 分发排除 driver/broker、实际 SPDX 标 SAL 的共享头和测试源，共 11 个路径/目录规则；源码扫描结果为零个 SAL 标记源文件。
5. 云端核对 CMakeCache 的 OFF 值、compile_commands 源文件、Ninja `-t deps` 实际头依赖和分发包的 sys/msi/inf/broker 文件。

补丁位于任务46独占 scripts/media 下；不改其他 owner 的 third_party patch 目录。Sunshine 的另一补丁跳过内部便携子进程不需要的 WiX 配置下载。CPM 声明在隔离工作副本中确定性重写为已校验 SOURCE_DIR，保留 DOWNLOAD_ONLY，写入变更前后 hash 和实际配置文本；不执行浮动 clone。

## 具体 CI 调用

由主代理统一 Git 与 dispatch。本任务没有执行以下远端写操作。

**提交时注意：现有 `.gitignore` 的 `build/` 规则会忽略 `tests/media/build/test_foundation.py`，需显式 `git add -f tests/media/build/test_foundation.py`。本任务无权改 `.gitignore`。**

```bash
cd 'C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach'
gh workflow run media-source-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 -f windows=true
gh run list --repo chenming0v0/Chenova-Oreach --workflow media-source-control2.yml --limit 5
gh run watch RUN_ID --repo chenming0v0/Chenova-Oreach --exit-status
gh run download RUN_ID --repo chenming0v0/Chenova-Oreach --dir artifacts/media-RUN_ID
```

只验证来源：`-f windows=false`。

首次 Windows 会安装官方 UCRT64 依赖、采集完整 installed package set、签名验证二进制与对应 `.src.tar.zst`、收集许可并生成 `windows-expanded-lock.json`，状态 `bootstrap-review-required`。审核后提交到任务目录，例如 `scripts/media/windows-expanded-lock.json`，再运行：

```bash
gh workflow run media-source-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 -f windows=true -f expanded_lock=scripts/media/windows-expanded-lock.json
```

锁重放必须匹配整个 UCRT64 包集合和 upstream lock hash；任何未归档来源、缺许可、包集合漂移、编译错误、资源缺失或 PE 依赖缺失都会非零退出。首轮请优先检查 `media-windows-failure-RUN_ID-RUN_ATTEMPT` 的具体日志，MSYS2 实际包许可证位置、完整源码包可用性和当前 runner 工具版本以该次云端结果为准。

## 资产与状态

- `media-source-license-RUN_ID-RUN_ATTEMPT`：`media-sources.tar.zst`、SPDX、BUILD-INFO、SHA256SUMS。
- `media-windows-sunshine-RUN_ID-RUN_ATTEMPT`：外层 `media-release-windows-complete.zip`，含 Sunshine 便携包、对应源码、完整 MSYS2/npm/FFmpeg 依赖实体、许可、expanded lock、构建/安装日志、CMakeCache、compile_commands、build.ninja 和头文件/PE 审计。
- 内外层均保留隐藏文件；所有成功资产有完整 Oreach SHA、上游 revision 集、run_id/run_attempt、锁 hash、脚本 hash 与实际工具版本。CI 分支只允许 dev2/main2；无发布 release 步骤。
- 当前媒体应用装配和四方向 E2E 均写 `pending/not-run`。本任务没有接入 Rust/UniFFI/KMP 或宣告 Android 可构建。
- 并行 owner 在本轮后段新增 `third_party/media/patches/moonlight/*`；本任务未修改或自动登记它们。owner 完成后由主代理核对 base/context，将正式 series 的 hash 写入 lock，再运行来源 job。Android 补丁同理。

## 本机验证证据

- `python -B tests/media/build/test_foundation.py`：15/15，通过真实风险的归档越界、路径冲突、文件/目录链接与循环、hash 不符不发布、严格补丁原子性/重复应用、源码漂移、隐藏文件、空归档、CPM download-only 和本机构建拒绝。
- 全部固定源码实际 fetch + verify：33 来源，57,052 文件，通过。
- YAML 解析、Python AST、补丁与许可证 hash、LF 检查均通过；只读 `git diff --check` 无报错。
- CLI 拒绝验证：Android 未接线返回 2，Windows 本机构建保护返回 1，均未生成构建资产。
- 临时完整验证脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-81c4a4ac/scratch/verify-task46.py`。最终源码归档完整性、manifest 逐文件 hash、隐藏文件、补丁后 SendInput 和零 SAL 标记源码全部通过。
- 实际验证源码包：`C:/Users/HEI/.fastctx/world/conversations/codex-81c4a4ac/scratch/final-archive-check/media-sources.zip`，SHA-256 `ebea31c6afddff93d4c68413abae42a0613ae80a7e62f1b6c8a2fe0cdfa7f8bb`。这是本机静态验证产物，正式资产以 CI 的 SHA/run 信息为准。

## 本任务文件清单

- `third_party/media/upstreams.lock.json`
- `third_party/media/README.md`
- `NOTICE.media.md`
- `.github/workflows/media-source-control2.yml`
- `scripts/media/archive_io.py`
- `scripts/media/build.py`
- `scripts/media/cmake_sources.py`
- `scripts/media/fetch_sources.py`
- `scripts/media/npm_sources.py`
- `scripts/media/package_sources.py`
- `scripts/media/patches.py`
- `scripts/media/provenance.py`
- `scripts/media/source_lock.py`
- `scripts/media/windows_dependencies.py`
- `scripts/media/windows_sunshine.py`
- `scripts/media/patches/libvirtualhid-mit-input.patch`
- `scripts/media/patches/sunshine-internal-portable.patch`
- `licenses/media/catalog.json`
- `licenses/media/README.md`
- `licenses/media/npm-supplement/index.json`
- `licenses/media/npm-supplement/saxes/LICENSE`
- `licenses/media/npm-supplement/type-fest/license-cc0`
- `licenses/media/npm-supplement/type-fest/license-mit`
- `tests/media/build/test_foundation.py`

另有 `licenses/media/upstream/` 下 73 个上游许可/授权头/索引文件，完整逐文件清单及 hash 位于 `licenses/media/catalog.json`。本任务共写入 97 个仓库文件，未包含并行 owner 的 third_party/media/patches/moonlight 文件。
