# 对照组发布验收

## 分支与来源
- 四仓 snapshot-control2-20261129 已推送。
- dev 开发，main 为默认且受保护，只经同仓 dev PR 合并；改名已由用户授权并完成。poor-dev / poor-main、对照组标签与 Release 保留。
- 子项目只锁定当前实验已审核的 Ornova commit，不从对照组 poor-main/poor-dev 拉取实现。
- Release 为 v0.1.0-control2.1 prerelease，目标提交必须是 main 的合并结果。

## 云端验证
- Ornova：Linux 单元/集成测试；Windows Rust 库；Android arm64 库；spec 和对应源码归档。
- Onexus：Rust 服务和部署 CLI 编译/测试；CF TypeScript 类型检查与接口测试；OpenAPI lint；Linux/Windows 服务包和 CF 可部署包。
- Oreach：原生 FFI 与共享 Kotlin/Compose 编译；Android arm64 APK；Windows 应用 EXE 和运行时包；APK 和 DLL 真实包含在各包中。
- 每个工作流含 branch-policy 检查（PR 必须同仓 dev → main）。
- 每份构建应产出 SHA256SUMS、构建提交与工具链记录；Release 上传前确认所有任务成功。

## 本地产物
`artifacts/Chenova-Oreach-app/<版本>/`：APK、SHA256SUMS。
`artifacts/Chenova-Oreach-exe/<版本>/`：EXE/便携运行时包、SHA256SUMS。
`artifacts/Chenova-Onexus/<版本>/`：服务端平台包、CF 包、OpenAPI、SHA256SUMS。
`artifacts/Chenova-Ornova/<版本>/`：协议库平台包、spec/源码包、SHA256SUMS。

每个版本目录均含 `杂项/<本次构建记录目录>/` 和 `杂项/交付报告.md`。构建记录必须保存 GitHub run URL、run API JSON、完整日志、Release asset JSON、源提交；交付报告说明真实实现能力、使用入口和未完成里程碑。

根 `artifacts/` 顶层只放上述四个固定组件目录，不放原始证据目录。collector 将完整 run/Release/tag/checksum API、日志及 Actions ZIP 保存到根外 `.local/control2-delivery/<版本>/`；同时把每组件对应的根仓门禁、组件仓及所需 Ornova 依赖仓 run JSON/完整日志，以及该组件仓 Release asset JSON、tag JSON 和原始 `release-SHA256SUMS` 逐字节副本放入 `杂项/构建记录/<版本>/`。其中 `provenance.json` 记录独立审核计划 SHA、来源仓库 SHA、run 身份和该组件计划资产。

每个 GitHub Release 的资产集合必须精确等于该仓冻结计划中分配给角色的文件名、`checksum_asset` 文件名和 `scripts/delivery_policy.py` 明确列出的额外白名单；未计划资产、重复名和大小写冲突均阻断收集。当前额外资产白名单为空。

## 二次校验
- `scripts/verify_delivery.py` 使用外部审核计划及其独立保存的 SHA256，验证20个冻结角色、Release API 精确资产集合、来源 run、根外原始证据及组件构建记录副本；递归拒绝未计划文件/目录及符号链接、junction/reparse point。
- `scripts/verify_artifacts.py` 根据四个固定目录递归核对本地结构、完整资产清单和 SHA256 哈希，并检查构建记录证据树。它只确认本地清单与目录自洽，不替代上述带计划 SHA 的正式交付验收。
- 校验从云端取得的 SHA256SUMS，必要时对照 GitHub API asset digest；不得先给错误产物重新生成校验和再宣称通过。
- APK 必须是包含 AndroidManifest.xml、classes.dex、arm64 原生库的 ZIP；EXE 必须有有效 PE 文件头；压缩包可完整读取。
- 版本、GitHub release tag、build headSha、文件清单相互对应。
- 原始失败构建保留在记录中，最终验收只认发布提交的成功构建；不隐瞒未实现能力。

## 完整功能工作流门禁更新
冻结发布计划现要求13个workflow：根workspace/prototype；Oreach engine/android/windows/shared-ui/tunnel/media-source/media/media-transport；Onexus cf/rust；Ornova protocol。media-control2须在四方向真实媒体验收实现后交付；未存在或未成功时发布计划不得放行。独立虚拟显示或后续新增必需workflow落地时继续更新固定集合。原型和媒体资产角色在各自产物合同稳定后补入，最终不能仅保留运行日志。

六通道传输证据现为两项必需Release角色（QUIC/Tailnet），保留原始测试日志、固定源码、run/attempt、双仓SHA与内部全量哈希；总固定资产20项。54项纯Python回归和两份真实云端证据包核验通过。原型和原生媒体资产仍待纳入。
