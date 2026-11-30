# 84：真实副屏云端构建修复与适用签名策略

日期：2026-11-29。工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，Oreach 分支 `dev2`。实施方案为 `Chenova-Oreach/virtual-display/docs/PLAN84.md`。

## 交付结论

已在独占范围修复构建输入、纠正 UMDF/IddCx 签名策略，并把专用设备验收改为真正 GitHub-hosted `windows-2022`。主代理两处未提交修复完整保留：`helper/common.cpp` 的 `<objbase.h>` 与 driver CMake 四个输入的 `file(TO_CMAKE_PATH)`；前者与接手时逐字节一致。固定源码、包、版本、许可证均未更换。

本轮实际完成的是源码/文档修改、官方文档核实、历史真实 Actions 日志和产物下载、文件/归档/hash/语法检查。修复后尚无新云端 run：禁止 Git 写入，未提交修复无法供 Actions checkout，因此未 dispatch。不能报告新构建通过、驱动已安装或真实副屏已验收；`production_installable=false` 保持关闭。

## 读取与边界

完整读取 task84、CLOUD-ONLY、报告77、既有 virtual-display/docs 全部文件、README、独立 helper/fixture/CI 源码及固定上游工程与 INF。先写 PLAN84，再改代码；先核对 diff 和 LF，原始 diff --check 通过。只写 `Chenova-Oreach/virtual-display/**`、其专用 workflow 与本报告；工具临时文件使用本会话 fastctx scratch。

没有 Git 写入、联系/派遣代理、对外 Issue、本机编译、应用/helper/驱动运行、设备调试或 runner 启动；没有伪造云端环境变量。PowerShell 仅调用 Language.Parser.ParseFile 读取语法，没有执行待验脚本主体。FFI/UI/host 接线保留给后续任务。

## 真实失败与修复

真实 [PR run46266005059](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46266005059) 与 [push run46265999771](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46265999771) 均为 `043db6621cfe5d38fea6041546b9a8c761852c50`，结论 failure；helper/driver 失败，device skipped。通过 GitHub CLI 只读查询重新取得元数据和完整日志。

| 位置 | 证据与处理 |
|---|---|
| `helper/common.cpp` | 真实 MSVC C3861：CoCreateGuid、StringFromGUID2 未声明。保留主代理 `<objbase.h>`。微软 [CoCreateGuid](https://learn.microsoft.com/en-us/windows/win32/api/combaseapi/nf-combaseapi-cocreateguid) 要求包含 Objbase.h、链接 Ole32.lib；两个 helper target 原已链接 ole32。 |
| `ci/driver-build/CMakeLists.txt` | 真实 CMake 因 `D:\a\...` 中 `\a` 无效转义失败。保留主代理对 UPSTREAM/WDK/SDK/SDK_X64 四个输入的路径归一。 |
| 同一 CMake | 新核实固定 SDK x64 NuGet 库实际为 `c/um/x64` 与 `c/ucrt/x64`，原 `c/Lib/10.0.26100.0/...` 不存在。已纠正，避免链接退回 runner 其他 SDK。 |
| `ci/verify-package.ps1` | 原 `/kp` 因证书不链到 Microsoft Root 失败。更换适用门槛为显式 CAT `/pa`，保留 INF/DLL `/pa /c`、Authenticode Valid、证书指纹、所有成员 hash、InfVerif，增加 UMDF PE 导出核验。`/kp` 仍执行并留原始日志/返回码，标注非适用诊断。 |

对独立 helper 的进一步核实：SwDeviceCreate/Close/SetLifetime 在现有 Swdevice.lib 中，GUID 两函数在 Ole32.lib 中；API 文档对应正确。固定 WDF stub 内已有 `/EXPORT:FxDriverEntryUm`，IddCx stub 有 `/include:_IddCx_BIND_INFO`，没有凭猜测追加导出/入口补丁。核对了异步创建设备回调、句柄生命周期、PnP 身份匹配、绑定 INF/DLL hash、CCD 扩展和恢复源码；这些 Win32 实际行为仍待云端执行。

下载的 WDK 与 SDK x64 NuGet 全包 SHA-256 均匹配既有 lock，以上库和指令通过 Python 读取归档/库字节确认，未执行编译器、链接器或库工具。完整上游 ZIP/成员 hash、原包 ZIP/四成员 hash、许可证逐字节均一致。

## 签名政策结论与官方依据

本包实际只带 `MttVDD.dll`、INF、CAT、XML，无第三方 SYS。INF 声明 UMDF2.25/IddCx，使用 Windows 自带 WUDFRd 与 IndirectKmd；DLL 为 amd64 并导出 FxDriverEntryUm。根据以下官方文档，对此固定用户模式驱动强制 `/kp` 是策略误用，应使用 PnP Authenticode 验证并继续真实安装/加载测试：

- [IDD model overview](https://learn.microsoft.com/en-us/windows-hardware/drivers/display/indirect-display-driver-model-overview)：IDD 是 UMDF 用户模式驱动。
- [PnP signing requirements](https://learn.microsoft.com/en-us/windows-hardware/drivers/install/pnp-device-installation-signing-requirements--windows-vista-and-later-)：CAT 可由 WHQL 或合格第三方发行证书签名；内核加载另有策略。S mode、其他架构等存在更严格要求；有适用 HLK 类别时应取得 WHQL。
- [SignTool](https://learn.microsoft.com/en-us/windows-hardware/drivers/devtest/signtool)：`/pa` 用于 PnP 安装签名；`/kp` 额外要求内核代码签名策略。
- [Driver signing policy](https://learn.microsoft.com/en-us/windows-hardware/drivers/install/kernel-mode-code-signing-policy--windows-vista-and-later-)：1607 起新内核驱动需 Dev Portal 签名。生产认证路线为 HLK/HCK 与 Hardware Dashboard；客户端测试 attestation 不替代生产认证。

原 run46266005059 的下载产物中，DLL/CAT Windows Authenticode 均为 Valid，签名证书 hash 与锁相符，INF/DLL CAT 成员检查通过；失败在 `/kp`。这支持继续尝试真实系统安装，不能证明 pnputil 或 WUDFHost 已加载成功。详见 `virtual-display/docs/SIGNING-POLICY.md`。

若目标系统仍拒绝，保留 pnputil/setupapi/Code Integrity/UMDF 日志并按实际原因处理。目标 edition/策略明确要求微软签名时，由组件维护者完成对应源码和许可包的 HLK/WHCP、Hardware Dashboard 签名，再固定正式包重新验收；若是 hosted Server/图形能力限制，在真正云端的目标 Windows x64 桌面补验。当前不更换组件，不导入根/发行者证书，不自签，不关闭安全策略。

## 真正 hosted 设备验收入口

`.github/workflows/virtual-display-control2.yml` 的 device job 已改为 `runs-on: windows-2022`，依赖 helper/driver。删除空缺 self-hosted 的 preflight、runner 标签、environment 和人工云端变量依赖。沿用 `device_test=true` 显式触发；默认 build-only 的 acceptance 仍失败待验。

[GitHub 官方说明](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)确认托管 Windows VM 以管理员运行；报告81已有 run46258739678 的 session2、interactive=true、DISPLAY1 1024×768 证据。本轮以该历史事实选路径，每次运行仍重新探测实际环境。

新增/调整的行为：

1. `cloud.ps1`、`inputs.py`、`device_e2e.py` 检查 GitHub 内置 `RUNNER_ENVIRONMENT=github-hosted`，设备还要求 Windows/X64，继续拒绝 hei1491。
2. `device-evidence.ps1` 记录 runner、run URL/SHA/attempt、Windows edition/build、image、管理员、session、交互状态与 Secure Boot 原始值；安装脚本调用真实 helper list 确认活动桌面。
3. Secure Boot 由旧的“必须 true”改为记录宿主原始状态，避免把非 UEFI 镜像直接当无桌面。没有修改 Secure Boot；仍拒绝 testsigning/nointegritychecks。验收附具体系统和 Secure Boot 状态，不能据此覆盖生产 Secure Boot 环境。
4. 核对 helper/driver 产物属于同 run/attempt/SHA；安装机重新做原包和签名核验。`pnputil /add-driver ... /install` 后必须 SwDevice 实际绑定、独立扩展、DXGI 双屏不同 nonce、支持模式切换、无效模式拒绝、EOF/崩溃恢复及本次 OEM INF 清理。
5. 测试增加正常结束 `restored` 响应检查、缩放字段保全、resize 后既有屏保持、拒绝 resize 后拓扑不变检查。
6. 失败阶段写 `install-status.json.stage`；收集 setupapi.dev/app、PnP 状态、System、CodeIntegrity/Operational、DriverFrameworks-UserMode/Operational、DeviceGuard。查询失败单独留诊断；主结果优先落盘。安装机签名日志也复制进 device 产物。
7. 新 `ci/acceptance.py` 读取实际安装/清理、签名、云环境和设备用例结果，核对 run/attempt/SHA、两屏 nonce、BMP/hash 以及 pnputil/启动/setupapi 原始日志。仅 job success 不足以成功；缺证据或真实失败仍失败。

## 本轮验证与原始资产

已通过：7 个 Python AST、全部 JSON、workflow YAML/依赖/固定 Actions SHA/always 上传；5 个 PowerShell 文件静态语法；自有文本/CMake/workflow LF；`git diff --check`；完整源码与发行包 hash/amd64 INF；损坏 hash 与路径穿越归档拒绝；固定来源/许可不变；主代理两处补丁保留检查。仅文件验证还确认“缺设备证据”和“只有历史签名产物”均被 acceptance 拒绝，没有制造云端成功数据。

`父仓.local/control2-ci/vdd-audit-task84/` 留存：

- `run46266005059.log`、`run46265999771.log`：完整真实 job 日志。
- 同名 `.json`：GitHub run/step 元数据。
- `run46266005059-driver-raw.zip`：下载 driver artifact 各成员原始字节，包括原官方包、Authenticode/CAT/内核策略与构建日志；没有在本机启动其中任何程序。
- `microsoft-docs-20261129.zip`：MicrosoftDocs 官方 Markdown 原文快照。
- `sdk-library-audit.json`、`static-review.json`、`evidence-rejection.json`：归档/文件静态核验结果。
- `SHA256SUMS.json`：上述证据文件 hash。原 `.local/control2-ci/vdd-46266005059.log` 完整保留。

主集成将原始日志和 ZIP 原字节移至父仓忽略的 `.local/control2-ci/vdd-audit-task84/`；Git仅保留 `audit/task84-evidence.json` 的来源、大小和hash，避免提交构建产物。工具缓存不进入产品工具链包。

## 后续云端命令与待验

主代理提交这次修复到 dev2 后执行（本任务未执行 dispatch）：

```bash
gh workflow run virtual-display-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 -f device_test=true
gh run list --repo chenming0v0/Chenova-Oreach --workflow virtual-display-control2.yml --limit 5
gh run view RUN_ID --repo chenming0v0/Chenova-Oreach --json headSha,status,conclusion,jobs,url
gh run view RUN_ID --repo chenming0v0/Chenova-Oreach --log
gh run download RUN_ID --repo chenming0v0/Chenova-Oreach --dir CLOUD_EVIDENCE_DIRECTORY
```

仍待实际云端确认：helper 与 unsigned driver 完整编译/链接、InfVerif/Inf2Cat、新 `/pa` 流程、hosted 系统策略与设备创建/绑定、CCD 扩展、DXGI 双屏像素、模式切换、正常/崩溃恢复和 OEM 清理。若失败继续保留原始证据，不改用本机。正式再分发仍需解决既有源码对应性/许可与目标生产 Windows 策略；FFI/UI/host 接线、手机端媒体与输入闭环由后续任务完成。
