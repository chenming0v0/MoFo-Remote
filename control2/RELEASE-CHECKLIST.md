# 对照组发布验收

## 分支与来源
- 四仓 snapshot-control2-20261129 已推送。
- dev2 开发，main2 只经同仓 dev2 PR 合并；禁止删除分支或改默认分支。
- 子项目只锁定当前实验已审核的 Ornova commit，不从另一组 main/dev 拉取实现。
- Release 为 v0.1.0-control2.1 prerelease，目标提交必须是 main2 的合并结果。

## 云端验证
- Ornova：Linux 单元/集成测试；Windows Rust 库；Android arm64 库；spec 和对应源码归档。
- Onexus：Rust 服务和部署 CLI 编译/测试；CF TypeScript 类型检查与接口测试；OpenAPI lint；Linux/Windows 服务包和 CF 可部署包。
- Oreach：原生 FFI 与共享 Kotlin/Compose 编译；Android arm64 APK；Windows 应用 EXE 和运行时包；APK 和 DLL 真实包含在各包中。
- 每个工作流含 branch-policy 检查（PR 必须同仓 dev2 → main2）。
- 每份构建应产出 SHA256SUMS、构建提交与工具链记录；Release 上传前确认所有任务成功。

## 本地产物
`artifacts/Chenova-Oreach-app/<版本>/`：APK、SHA256SUMS。
`artifacts/Chenova-Oreach-exe/<版本>/`：EXE/便携运行时包、SHA256SUMS。
`artifacts/Chenova-Onexus/<版本>/`：服务端平台包、CF 包、OpenAPI、SHA256SUMS。
`artifacts/Chenova-Ornova/<版本>/`：协议库平台包、spec/源码包、SHA256SUMS。

每个版本目录均含 `杂项/<本次构建记录目录>/` 和 `杂项/交付报告.md`。构建记录必须保存 GitHub run URL、run API JSON、完整日志、Release asset JSON、源提交；交付报告说明真实实现能力、使用入口和未完成里程碑。

## 二次校验
- Python 根据预期目录集合拒绝缺仓、空目录、缺资产。
- 校验从云端取得的 SHA256SUMS，必要时对照 GitHub API asset digest；不得先给错误产物重新生成校验和再宣称通过。
- APK 必须是包含 AndroidManifest.xml、classes.dex、arm64 原生库的 ZIP；EXE 必须有有效 PE 文件头；压缩包可完整读取。
- 版本、GitHub release tag、build headSha、文件清单相互对应。
- 原始失败构建保留在记录中，最终验收只认发布提交的成功构建；不隐瞒未实现能力。

## 完整功能工作流门禁更新
冻结发布计划现要求13个workflow：根workspace/prototype；Oreach engine/android/windows/shared-ui/tunnel/media-source/media/media-transport；Onexus cf/rust；Ornova protocol。media-control2须在四方向真实媒体验收实现后交付；未存在或未成功时发布计划不得放行。独立虚拟显示或后续新增必需workflow落地时继续更新固定集合。原型和媒体资产角色在各自产物合同稳定后补入，最终不能仅保留运行日志。

六通道传输证据现为两项必需Release角色（QUIC/Tailnet），保留原始测试日志、固定源码、run/attempt、双仓SHA与内部全量哈希；总固定资产20项。54项纯Python回归和两份真实云端证据包核验通过。原型和原生媒体资产仍待纳入。
