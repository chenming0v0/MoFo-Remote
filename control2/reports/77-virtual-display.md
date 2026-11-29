# 77：成熟虚拟显示组件与云端验收交付

日期：2026-11-29。根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 结论和当前状态

已完成限定范围内源码：固定成熟 VirtualDrivers 驱动来源/完整原始源码/hash/许可资产，独立 Windows C++17 helper，真实系统显示枚举、软件设备创建、模式选择/扩展、撤销与恢复实现，以及专用云端重建、签名/INF/CAT/架构核验和设备像素/恢复测试入口。

本轮实际通过的是文件与静态核验。没有本机编译、安装、运行或调试驱动/helper/媒体/应用/runner；没有 Git 写入、联系/派遣代理或对外发送 Issue。没有云端 run：GitHub 当前 workflow 列表不存在新 `virtual-display-control2.yml`，它需要主代理先提交；本任务的“不得 Git 写入”约束下没有发布该入口。不能把源码交付写成编译通过、驱动已安装或手机副屏端到端验收。

正式可安装/再分发门槛仍关闭：Microsoft 样例代码的许可来源、签名二进制对应构建证明、Windows 信任/内核策略与真实云端设备结果尚未全部建立。源码重建物明确无签名，不复制官方 CAT、不导入信任根、不更改测试签名/Secure Boot。

## 已读依据和范围

完整读取任务77、根 PLAN.md、control2/CLOUD-ONLY.md、UI-REQUIREMENTS.md、FEATURE-ACCEPTANCE.md、contracts/media-v1.md、报告36全文、DECISIONS、旧任务37-09/37-00；核对 Windows host README、display.rs、config.rs、worker 显示调用、FFI assembly/windows.rs 及媒体数据类型接缝。

最新任务77覆盖旧37-09的自建微软样例驱动/本机运行路线。所有项目写入只有 `Chenova-Oreach/virtual-display/**`、`Chenova-Oreach/.github/workflows/virtual-display-control2.yml`、本报告。工具临时下载/审计放 fastctx 本会话 scratch。原有并行修改未接管。

实施前只读 `git diff --check` 通过；原目录只有 `.gitkeep`。新自有源码/文档用 LF；静态检查发现 Python 写出的 JSON 使用 CRLF 后已修复。上游源码 ZIP、许可与 NuGet 元数据逐字节保留，局部 `.gitattributes` 阻止转换。

## 选型与官方核验

选择 [VirtualDrivers/Virtual-Display-Driver 24.12.24](https://github.com/VirtualDrivers/Virtual-Display-Driver/releases/tag/24.12.24)，固定 commit `b07c8cc80c95042a8b5a1a97e67c8e4a51ab8c10`。

| 输入 | 实际 SHA-256 / 结果 |
|---|---|
| [完整源码 ZIP](https://codeload.github.com/VirtualDrivers/Virtual-Display-Driver/zip/b07c8cc80c95042a8b5a1a97e67c8e4a51ab8c10) | `79014dbead15e385a99d69a0d4982a65561e753f453c64e323a89549744b6781` |
| [官方 x64 driver-only ZIP](https://github.com/VirtualDrivers/Virtual-Display-Driver/releases/download/24.12.24/Signed-Driver-v24.12.24-x64.zip) | `f93e7ce3d640c83c419b1b72d2c83b2d8e34d83e8b7ba11f3328a40d2da82fa4` |
| MttVDD.dll | `c9ca837f57a98fbd43bc416a7f535a95843626e7759eaf85cf0cd7ce334dbb05` |
| MttVDD.inf | `550d211fe481e74dfe3f9d724ed78be48b3a9113405965d683d9373e8d672f5d` |
| mttvdd.cat | `08a0093fc9b2e32b287a6f8a77ca4de0a31830d29fc33d2b13a918dc859468f6` |
| 架构/版本 | PE Machine `0x8664`、INF `NTamd64`、DriverVer `12/24/2024,11.30.4.434`；UMDF 导出实际为 `FxDriverEntryUm` |
| 原始证书 | CN=SignPath Foundation，O=SignPath Foundation，L=Lewes，ST=Delaware，C=US |
| 证书 SHA-256 | `69dfd3e1cbd49f039463edfe4c0d876c1dc7fdcd3aef08700a41355dc6c15fdb` |
| 证书有效期/颁发者 | 2024-12-17 11:24:26 UTC 至 2027-09-07 17:23:55 UTC；GlobalSign GCC R45 CodeSigning CA 2020 |

该 DLL/INF/CAT 与官方25.7.23的 `VirtualDisplayDriver-x86.Driver.Only.zip` 字节一致，后者名字包含x86但实际仍为amd64。固定较早版本是为了让发行标签与驱动日期对应，不把最新标签当对应源码证明。完整源归档无 gitlink；逐文件 hash 在 `upstream/files.sha256.json`。

官方仓库根 LICENSE 为 MIT，已保存全文。Driver.cpp 保留 Microsoft Corporation 样例版权；[Microsoft 固定样例仓 LICENSE](https://github.com/microsoft/Windows-driver-samples/blob/d49bb7d72f3651952b2b6e4ad28d14fe2247eb69/LICENSE) 为 MS-PL，许可文件 SHA-256 `07639618c7b94ab9953cc61715f6325877e1854dca611ed9b1bd54497cf5e93a`。自有 helper/CI 为 AGPL-3.0-only；上游驱动 SPDX declared=MIT、concluded=NOASSERTION。正式再分发需确认保留的样例实现许可与完整二进制来源，不能擅自重标为纯MIT或AGPL。

`audit/official-package.json` 只证明从真实包提取了证书，未完成 Windows 信任链/时间戳/吊销/策略验证。云端 `verify-package.ps1` 要求 Authenticode Valid、精确证书指纹、CAT覆盖INF/DLL、InfVerif及`signtool /kp`全部成功；`/kp`是本组件保守安装门槛，不能推定SignPath签名已满足Microsoft生产驱动要求。

[微软 SwDeviceCreate 文档](https://learn.microsoft.com/en-us/windows/win32/api/swdevice/nf-swdevice-swdevicecreate)说明管理员要求、异步回调和句柄生命周期；[SwDeviceClose](https://learn.microsoft.com/en-us/windows/win32/api/swdevice/nf-swdevice-swdeviceclose)说明关闭句柄触发设备拔除；[SetDisplayConfig](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-setdisplayconfig)用于实际拓扑应用；[官方 WDK NuGet](https://learn.microsoft.com/en-us/windows-hardware/drivers/install-the-wdk-using-nuget)用于固定构建工具输入。

## 实现内容和精确文件

以下文件均以 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/` 为前缀。

| 文件 | 内容 |
|---|---|
| `virtual-display/docs/PLAN.md` | 实施前方案、源码/行尾结论 |
| `virtual-display/source-manifest.json` | 固定源、发行包、成员hash、证书、硬件ID、发布门槛 |
| `virtual-display/upstream/virtual-display-driver-b07c8cc.zip` | 完整原始源码实体 |
| `virtual-display/upstream/files.sha256.json` | 完整源码逐文件hash |
| `virtual-display/helper/main.cpp` | JSONL CLI、常驻lease、stdin命令/EOF回收、结构化失败 |
| `virtual-display/helper/common.{h,cpp}` | Win32基础类型/UTF-8/JSON/交互桌面检查 |
| `virtual-display/helper/display.cpp` | CCD枚举、实际GDI/目标/LUID/几何、模式枚举、独立扩展、原有屏幕保护 |
| `virtual-display/helper/device.{h,cpp}` | SetupAPI已有实例排斥、SwDevice生命周期、PnP父链确认自有目标、异步回调寿命 |
| `virtual-display/helper/binding.cpp` | 运行时系统实际绑定INF/DLL固定hash校验 |
| `virtual-display/helper/journal.{h,cpp}` | 当前用户/SYSTEM/管理员ACL、原拓扑与目标集合持久记录、恢复及冲突保护 |
| `virtual-display/helper/session.{h,cpp}` | 全局单会话锁、创建/resize事务、停止恢复、崩溃后recover |
| `virtual-display/CMakeLists.txt` | 完全独立的MSVC x64 helper/像素fixture构建 |
| `virtual-display/ci/driver-build/CMakeLists.txt` | 未改驱动源码的独立重建，明确WDF/IddCx头与stub，不依赖上游开发者Downloads路径 |
| `virtual-display/ci/toolchain.lock.json`、`toolchain.py` | 固定Microsoft SDK/WDK三个NuGet包的实际hash、云端下载/安全展开 |
| `virtual-display/ci/inputs.py`、`audit-pe.py` | 源码/发行归档及INF/PE/hash核验，源码与许可完整打包 |
| `virtual-display/ci/cloud.ps1`、`build.ps1` | 云端限制、helper/驱动构建、StampInf/InfVerif/Inf2Cat、未签名标识、构建工具证据 |
| `virtual-display/ci/verify-package.ps1` | Windows签名、证书、CAT成员与内核策略核验，失败落JSON/日志 |
| `virtual-display/ci/install-test.ps1` | 专用云端设备身份/管理员/Secure Boot检查，安装测试与只清理本次OEM INF |
| `virtual-display/tests/device_e2e.py`、`pixels.cpp` | 创建/模式/扩展、双屏不同nonce、真实DXGI捕获、正常/崩溃恢复 |
| `virtual-display/ci/check-static.py`、`seal.py` | 静态审计、损坏输入拒绝检查、云端证据hash |
| `virtual-display/audit/{official-package.json,source-sbom.spdx.json,static-validation.json}` | 原包证书审计、SPDX、实际静态检查结果 |
| `virtual-display/{LICENSE,.gitattributes,README.md}`、`licenses/**` | AGPL、原样许可/工具元数据、使用和适用条件 |
| `virtual-display/docs/UPSTREAM-ISSUES.md`、`INTEGRATION.md` | 未发送的上游Issue全文和主代理接线补丁建议 |
| `.github/workflows/virtual-display-control2.yml` | 专用helper、驱动、设备preflight、实际设备和acceptance jobs，固定Actions SHA |

helper 没有实现新显示驱动，也不使用上游全局 SETDISPLAYCOUNT/RELOAD_DRIVER 管道。上游稳定版存在共享配置/pipe及adapter-wide处理线程，因此只允许一个本组件会话、一个驱动monitor，并拒绝已有同款设备；退出只关闭自己 `SwDeviceCreate` 返回的句柄。可用显示器通过 PnP祖先与实际CCD目标匹配，再把真实GDI名交host。

扩展时将新屏放到既有屏幕最右边，不改变原主屏，不设置 `SDC_SAVE_TO_DATABASE` / `SDC_ALLOW_CHANGES`；保存并验证原有屏宽高、位置、旋转、缩放和刷新率。resize失败恢复变更前活动拓扑。正常停止、EOF移除自己的设备并恢复原配置；崩溃由系统回收软件设备，下次recover清理恢复记录。热插拔、外部改布局、系统重启LUID失效明确冲突并保留记录。

## 实际执行的核验

- 原始完整源码归档SHA、每个文件SHA与声明匹配；官方发行ZIP及DLL/INF/CAT/XML成员hash通过；PE架构amd64和UMDF导出通过。
- 原始CMS证书静态提取通过；解析器对CAT使用BER兼容读取，证书结果已落盘，不据此宣称Windows信任有效。
- 6个Python文件AST、全部JSON、workflow YAML触发器/jobs/40位Actions版本通过。
- 4个PowerShell文件只用 `System.Management.Automation.Language.Parser.ParseFile` 解析通过，未执行脚本主体。
- CMake声明源文件/内部include存在、运行时hash与锁一致、NuGet原始归档内WDK/SDK头文件/库/工具路径检查通过。
- 实际构造损坏归档hash与`../outside`成员，两个输入都被拒绝。
- 自有源码LF、固定作用范围与`git diff --check`核验；原始许可证和归档保留原始字节。

上述静态检查不包括C++编译或真实Win32调用。`helper`、原始驱动重建、Windows签名链/策略、真实设备安装/扩展/DXGI像素/恢复都待首次云端运行。

## 云端命令和验收资产

主代理提交本目录、新workflow后执行（本轮未执行）：

```text
gh workflow run virtual-display-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 -f device_test=false
```

这次仅构建/签名阶段可独立查看结果；最终acceptance因缺设备证据明确失败/待验。真实云端设备就绪并配置仓库变量`OREACH_VDD_CLOUD_READY=true`、环境`virtual-display-cloud`、标签`oreach-cloud-vdd`、环境变量`OREACH_CLOUD_DEVICE=true`及管理员云设备证明文件后，再传`device_test=true`。未配置设备时 hosted preflight立即失败，不把本机注册为runner。

云端等价命令和接口说明在README。工具版本为Microsoft NuGet `10.0.26100.2454`/内部kit`10.0.26100.0`、UMDF2.25、IddCx1.10；VS/CMake实际版本由构建缓存/编译器配置留证。工具包hash分别：WDK `9c4a31b01583599560e38d206e4401a64423b84d7ae2661dc7222a6b8e419d2b`；SDK `e1ada25d24444ac62fd7cb33894d7a7827ec4fa55a22956d0c1e51c2a66f7462`；SDK x64 `8a5390763fbe8bbcbbeb8e9d1c46b196d36dd8d5c13a6eadc8113ff043bce0a8`。

预期资产按run/attempt命名：`vdd77-helper-*`、`vdd77-driver-*`、`vdd77-device-*`、`vdd77-acceptance-*`。包括完整原始驱动源码ZIP、自有helper/CI/workflow源码ZIP、所有许可、SPDX、原始官方包、unsigned DLL/INF/CAT、hash索引、构建/签名/安装完整日志、实际拓扑/nonce/两屏BMP、setupapi及系统事件。始终上传失败资产；测试或签名失败不continue-on-error。SDK/WDK工具链本体不再分发到产品源码包。

## 适用限制与主代理后续接线

当前只Windows x64、管理员、正常交互桌面、单会话单新增屏、有既有活动屏。使用驱动实际模式，支持整数Hz；未声明HDR、ARM64、无头启动或多MttVDD实例兼容。固定包原设置/回退模式包括800×600@30；helper更大模式不代表现有host突破1280×720/30fps软件编码上限。

`engine/host/windows/src/display.rs`已有GDI display_id选择，`config.rs`使用output_name且关闭Sunshine拓扑配置；主代理应按helper返回的真实身份标记虚拟屏，替换当前按名称含oreach的判断。`engine/ffi/src/assembly/windows.rs`需持有helper lease，将实际GDI名传`HostOptions.display_id`；停止顺序为先停并join媒体/route、再stop helper、核验restored后Closed。恢复记录不能由远端指定。新副屏DTO/FFI/共享入口、显式管理员流程由相应owner接线，详见INTEGRATION。

待补端到端证据：手机Moonlight/MediaCodec实际呈现新增屏nonce；手机输入只改变新增屏窗口；主屏不收到输入；断线/授权到期/重连释放与恢复。当前不勾选PLAN手机副屏完成，也不声明正式可安装能力。
