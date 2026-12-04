**294：真实 120 FPS、硬件解码与合规 VDD 云端环境可行性报告**

审计日期：2026-12-02（Asia/Shanghai）。主仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；源码仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。审计启动时本地 `dev` 为 `c9a966a562b96baf2f4cf9802bc492d61c7203df`，包含 Windows B-frame 帧身份修复；本任务没有该 SHA 的云端 Windows 编译、B-frame、120 FPS 或硬件解码通过证据。

**现有已授权 runner 无法完成“真实持续至少 120 FPS 解码/呈现、D3D11VA/DXVA2 实际选中、合规 VDD 设备”联合验收。** 当前可复核的 Windows 媒体证据是旧 SHA 的 720p、30 FPS 软件解码；标准 Windows 2022/2025 的 VDD 安装都被 `testsigning Yes` 在安装前拦截。GitHub Windows GPU larger runner 是有官方产品依据的候选，但当前个人仓库未具备组织资格、已授权 runner/group、计费配置和该机器上的图形/显示/启动策略实测证据。不能只换一个 runner label 就宣布条件齐备。

已完整读取任务 294、CLOUD-ONLY、任务 266/155、报告 283/155 和 `271-native-decoder-success-evidence.json`，并读取 STATE 的当前整合记录。任务 271 的 run `46660930296` / SHA `71ee673…` 仅作历史背景。以下媒体结论绑定 run `46690853822` / attempt `1` / 完整 SHA `d3fcf573ca8416e44eca09e63795bf5c091f6446`；VDD 两次运行各自列出 SHA，不互相借用通过结论。

静态审计以启动时的 `c9a966a` 为基线。交付前复核时，主工作区已由并行整合推进到 `438770eaec249bf17c832ca1a68ce930d582e7b3`；其中 `5661d09f21b51676a17235d3dc5e55920a7785ab` 在 `run_live_cloud.py` 启用 legacy BMP 并保留 OCR 诊断，同时给交互 artifact 加入 `include-hidden-files: true`。这两处修复已合入源码，云端结果仍需对应新 SHA 复验。该增量未改变本报告的 runner、30 FPS 输入、软件解码、呈现门槛或 VDD 策略结论。

workflow 与验收脚本的事实如下。表内路径均位于上述 Oreach 源码仓；链接指向完整本地路径。

| 入口与来源 | 实际 runner、输入与通过条件 | 对本次目标的影响 |
|---|---|---|
| [media-control2.yml:365](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/media-control2.yml:365)，`windows-native` | `windows-2022`；调用 `scripts/media/cloud_checks.py`；真实 ABI、renderer 双轮、Rust DLL 加载、host harness、WASAPI/SDL 音频 | 能证明编译和对应平台运行，未设置 120 FPS 或硬件 decoder 必过条件 |
| [cloud_checks.py:43](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/media/cloud_checks.py:43)、[renderer_smoke.cpp:63](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/windows-client/renderer_smoke.cpp:63) | FFmpeg 生成 `1280×720:rate=30`、30 秒、`-bf 0` 素材；显式传 `software`；sink 格式、900 AU、提交节拍及 PTS 都写死为 30 FPS；第 300/600 帧 resize | 不覆盖 B-frame，不能通过调整 dispatch 输入变成硬件 120 FPS 测试 |
| [verify_evidence.py:14](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/windows-client/verify_evidence.py:14) | 两轮各 `presented_frames>=60`、首帧不超过 10 秒、三张变化的真实读回、HWND/cleanup 与对应音频条件 | 不要求 900 帧完整呈现、不检查持续 FPS 或无丢帧 |
| [media-control2.yml:1303](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/media-control2.yml:1303)，`interactive` | `windows-2022`；同 run/attempt 的 client、Sunshine、host-tools；真实桌面/签名音频/OCR 准备；真实配对、视频音频、输入反馈、重连和清理 | `windows-media-gate` 要求全部依赖 success；显式关闭 interactive 也不会使最终完整门禁通过 |
| [native_client.py:49](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/protocol/native_client.py:49)、[live_sinks.py:108](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/windows-client/live_sinks.py:108)、[sunshine_harness.py:26](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/protocol/sunshine_harness.py:26) | live 配置请求 `1280×720@30`，host offer 的 `max_fps=60`；client options 的 hardware 参数为 0；Sunshine 固定 `encoder = software` | 当前 live 入口同样没有硬件 120 FPS 路径；仅把测试文件编码为 120 FPS 不会改变 live 协商 |
| [windows-control2.yml:61](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/windows-control2.yml:61) | 正式 Windows 作业为 `windows-2022`；要求同 SHA 完整 producer，执行 `:desktopApp:test` 和 JUnit 来源/完整性检查 | 任务 266 平台测试仍须保留；双机 `NativeMediaWindowCloudTest` 的条件跳过不能作为媒体通过 |
| [virtual-display-control2.yml:25](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/virtual-display-control2.yml:25) | helper/driver 为 `windows-2022`；`device_test` 默认 false，device 仅接受 choice `windows-2025` 或 `windows-2022`；acceptance 为 `ubuntu-24.04` | 当前没有自定义 GPU label、runner group 或专属云 runner 的路由输入；device 缺失/失败时 acceptance 保持失败 |

初次读取时，`media-control2.yml`、`virtual-display-control2.yml`，以及 `cloud_checks.py`、`renderer_smoke.cpp`、`live_sinks.py`、`native_client.py`、VDD 的 `install-test.ps1`、`cloud.ps1`、`acceptance.py`、`device_e2e.py`，本轮逐字节比对均与 `d3fcf57…` 中的对应文件一致，均为 LF。交付前 `media-control2.yml` 已增加上述隐藏文件上传配置；其余所列路径没有并行增量。Windows bridge 的帧身份修复是新代码，不能继承旧 SHA 的运行结论。

实际 GPU、刷新率与呈现统计的约束也需要区分：

- [windows_session.ps1:9](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/media/windows_session.ps1:9) 记录会话、屏幕尺寸和音频设备；桌面 preflight 检查输入桌面及像素可读。两者没有枚举物理 GPU、DXGI adapter LUID、WDDM、D3D11 VideoDecoder profile 或实际 D3D11VA/DXVA2 选中结果。SDL 使用 `direct3d` 渲染不等于视频由 GPU 解码。
- [moonlight_video.cpp:36](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/client/windows/native/moonlight_video.cpp:36) 将请求 FPS 传给 Moonlight，启用 vsync/pacing。`hardware=false` 是强制软件；`hardware=true` 只是 `VDS_AUTO`，硬件失败后仍可回退软件。上游 [ffmpeg.cpp:1691](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg.cpp:1691) 保留该回退，首次硬件候选优先 D3D11VA，后续可尝试 DXVA2。
- [capabilities.cpp:17](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/client/windows/native/capabilities.cpp:17) 用软件 decoder 自检，公布 `hardware=false`；`max_fps=INT_MAX` 表达未设固定上限，不能当作吞吐能力证据。[moonlight_bridge.cpp:86](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/client/windows/native/moonlight_bridge.cpp:86) 的 `decoder_name` 只有 codec 名和 hardware/software 后缀，也不足以区分 D3D11VA、DXVA2 及实际 adapter。
- [streamutils.h:18](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/client/windows/compat/streaming/streamutils.h:18) 查询 SDL 当前显示模式，失败时使用 60Hz；没有协商或切换为 120Hz。[pacer.cpp:234](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/pacer/pacer.cpp:234) 会在积压时释放帧并递增 `pacerDroppedFrames`。因此低刷新率桌面上的高解码吞吐不等于持续高帧率呈现。
- [moonlight_observer.cpp:102](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/client/windows/native/moonlight_observer.cpp:102) 在 D3D Present 返回 `S_OK` 且窗口可见时计 presented；SDL 路径在 RenderPresent 返回且无错误时计数。这是实际 renderer 提交证据；显示合成器是否丢弃提交帧，还需对应显示侧 trace。[common.h:74](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/client/windows/native/common.h:74) 只给 presented/audio 事件填 `monotonic_us`，decoded 事件时间为 0；live Python 入口还只保留 presented 的帧号/PTS。120 FPS 测试需补采真实 decoded 回调完成时间及每次呈现时间。

本轮重新读取 GitHub API，精确媒体 run 为 [46690853822](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46690853822)，event `push`、attempt `1`、`completed/failure`，SHA 为 `d3fcf573ca8416e44eca09e63795bf5c091f6446`。`windows-native` job `142797980243` 为 success；`interactive` job `142822418713` 和 `windows-media-gate` job `142834509632` 为 failure。前两个 job 的 labels 都是 `windows-2022`，runner group name 都是 `GitHub Actions`，不是组织 GPU runner 组。

| 精确 artifact | API 身份及本轮复核 | 可证明的结果 |
|---|---|---|
| `media-hosted-evidence-46690853822-1`，ID `15514507773` | 37,885,408 bytes，未过期；GitHub digest `sha256:fd8775bb74690bb29e912d9d60bf576880fd71c4bfe353d37547dd3011d3f15e`。已有解包目录中 `media-hosted-evidence/SHA256SUMS` 的 42 项全部匹配 | BUILD-INFO 同 run/attempt/SHA；软件 H.264 yuv420p、SDL renderer；两轮各 782 decoded、782 unique presented，首帧 9/5ms；桌面 1024×768 |
| `media-interactive-evidence-46690853822-1`，ID `15514839560` | 21,064,982 bytes，未过期；GitHub digest `sha256:8435eea9e6d70fbf5b95bd373513f81c487e94c3038e548e75dcc3b1df5d3065`。已有内部清单 248 项，246 项匹配、2 项缺失、无摘要错误 | `live-evidence.json` 为 failed，`rounds=[]`；Tesseract 读取 `live-1.bmp` 退出码 1。保留了一次按钮及文本 OS 观察，但没有完整 live round 的 FPS/重连通过结果 |

媒体 artifact 的现有解包根为 `C:/Users/HEI/.fastctx/world/conversations/codex-c66fb750/scratch/283-run-46690853822/`，分别位于 `hosted/media-hosted-evidence/` 与 `interactive/media-interactive-evidence/`；会话文件位于 `hosted/media-hosted-session/windows-session.json`。本轮复用这些文件，只读校验；未重新下载媒体程序。两个内部 SHA256SUMS 自身摘要依次为 `6672e72fc1616654416b05f587ecd208f7676378e9061160b9a86689a6e66565`、`789ea3f96421f1139d871cb387c156ee87712bde263bc1d72a480fc9006fd6e9`。交互清单缺少 `tooling/source/.gitignore`、`tooling/source/docs/.readthedocs.yaml`，不将该包记为完整封存通过。

从真实 `renderer/events-{1,2}.jsonl` 计算，首尾 presented 时间跨度为 29.960079 / 29.963887 秒，按 `(N-1)/(t_last-t_first)` 得到 26.068022 / 26.064709 FPS；这包含两次 resize 恢复间断。两轮中位呈现间隔均为 32.995ms，最大间隔分别 1998.706 / 1995.917ms。按大于 250ms 的间断描述性分段后，连续段约 29.940819–30.025133 FPS；该分段只解释原始 30 FPS smoke，不用来挑选高帧率通过窗口。所有 decoded 事件的原始 `monotonic_us` 都为 0。日志的 `Frame pacing: target 64 Hz with 30 FPS stream` / `DISPLAY1 64 Hz` 是该会话报告的模式和 pacing 目标，未证明 120Hz；也没有物理 GPU 或实际硬件 decoder 选中证据。

VDD 采用更严格的环境入口：[cloud.ps1:4](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/virtual-display/ci/cloud.ps1:4)、[device_e2e.py:14](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/virtual-display/tests/device_e2e.py:14)、[acceptance.py:25](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/virtual-display/ci/acceptance.py:25) 都要求真实 `github-hosted`，并要求 Windows x64、管理员和交互桌面。因此，“已有一台云 GPU 自托管机器”即使成立，也不能直接通过当前 VDD 门禁；不得把 `RUNNER_ENVIRONMENT` 伪写成 `github-hosted`。

[install-test.ps1:18](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/virtual-display/ci/install-test.ps1:18) 读取当前 boot policy，拒绝启用的 `testsigning/nointegritychecks`；先于 `pnputil` 安装执行。Secure Boot 当前只采集原值，不以开启作为现有断言；报告不能把它描述成“要求关闭 Secure Boot 才能安装”，也不能将 Secure Boot=false 的结果当成 Secure Boot 开启环境的证明。

本轮读取较新的两次 device/acceptance ZIP，仅在内存中检查原文、服务端 digest 与清单，无文件安装或执行：

| Run / attempt / SHA | 镜像与 jobs | 原始结果和 artifact |
|---|---|---|
| [46692303840](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46692303840) / 1 / `d3fcf573ca8416e44eca09e63795bf5c091f6446` | device `142803450425`，`windows-2025`，`win25-vs2026` image `20261123.321.1`，Server 2025 build 26100；helper/driver success，device/acceptance failure | device ID `15511837333`，28,483 bytes，digest `a0edefe3b2b72c19ebc7226ee42da7fc014fc1d7c92a5886e28fa412d123d1bb`；acceptance ID `15512247048`，digest `6660bbc0d38919c89b32dd6bb24469988059b01b5266e1ed33088c3b9ff73b85` |
| [46694929742](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46694929742) / 1 / `93d54089ed48891df6c08448c60d780b04923979` | device `142812879563`，`windows-2022`，`win22` image `20261123.376.1`，Server 2022 build 20348；helper/driver success，device/acceptance failure | device ID `15512782780`，104,235 bytes，digest `ea046cfb38f509056e616d68d692cd1104d0525fbe0311afbff13315a3a135b2`；acceptance ID `15511283707`，digest `260425f49c04bbb65fd48ace2000151637d02a33fdc5ec387fc07b903ba3ef2f` |

两个 device artifact 名称分别为 `vdd77-device-46692303840-1`、`vdd77-device-46694929742-1`；acceptance 使用对应 `vdd77-acceptance-<run>-1`。四个 ZIP 摘要与 API 全部一致、ZIP 完整；两个设备清单各 15/15 项匹配。每次 `cloud-device.json`、`install-status.json` 和签名记录均绑定本行完整 SHA/run/attempt。

两次都记录 `testsigning Yes`、Secure Boot=false、interactive/administrator=true；PnP 显示适配器为 `Microsoft Hyper-V Video`。`install-status.json` 均为 `stage=cloud_preflight`、`install=not_started`、`cleanup=not_needed`、`production_installable=false`；acceptance 均为 `accepted=false`。官方固定包的 DLL/CAT Authenticode 为 Valid，INF/DLL CAT 成员检查 passed，签名证书摘要为 `69dfd3e1cbd49f039463edfe4c0d876c1dc7fdcd3aef08700a41355dc6c15fdb`。这里的直接阻断是宿主启动策略，未发生驱动安装。`/kp` 返回码 1 是现有 UMDF/IddCx 策略保留的非适用内核签名诊断；它不是本次失败原因。

官方 runner-images 固定提交 `1ede08b87c78b9a8871f4761a20f9b5fd94796c4` 的 [Windows 2022 模板](https://github.com/actions/runner-images/blob/1ede08b87c78b9a8871f4761a20f9b5fd94796c4/images/windows/templates/build.windows-2022.pkr.hcl#L57) 和 [Windows 2025 模板](https://github.com/actions/runner-images/blob/1ede08b87c78b9a8871f4761a20f9b5fd94796c4/images/windows/templates/build.windows-2025.pkr.hcl#L57) 第 57 行均为 `bcdedit.exe /set TESTSIGNING ON`，本轮从官方仓库重新读取确认。模板与实际 artifact 相互印证，不能靠再跑一次相同标准镜像预期消除阻断；这也不推断所有伙伴/自定义镜像都使用该配置。

当前 VDD 设备脚本从 `800×600@30Hz` lease 开始；替代模式条件只要求不同模式、24–120Hz 和宽度不大于 1920，没有强制选择 120Hz。[device_e2e.py:26](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/virtual-display/tests/device_e2e.py:26) 的生命周期通过不等于 120Hz 通过。底层 [display.cpp:108](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/virtual-display/helper/display.cpp:108) 允许参数 24–240Hz，但必须实际枚举到该分辨率/刷新率，并在 `SetDisplayConfig` 后用 `QueryDisplayConfig` 验证精确有理刷新率及原有屏幕拓扑不变。因此可以设计额外的 120Hz 用例，但不能从参数范围推定固定驱动已经提供该模式。

Runner 资源与权限结论采用主代理已完成的查询，避免重查无效的个人账号组织端点：

| 查询或证据 | 已知结果 | 精确含义 |
|---|---|---|
| `GET /repos/chenming0v0/Chenova-Oreach/actions/runners` | HTTP 200，`total_count=0`（主代理提供；STATE:289 同步记录） | 该接口可见的已登记 self-hosted runners 为 0；它不枚举标准 GitHub-hosted 池，也不能用来证明所有组织 GPU 产品不存在 |
| repo owner | `chenming0v0`，`type=User`（主代理提供） | 当前仓库属于个人账号，不是 Team/Enterprise 组织仓库 |
| `GET /orgs/chenming0v0/actions/runner-groups` | HTTP 404（主代理提供） | 这个名称已知是个人账号，不能将 404 写成有效组织的 runner groups 为空，也不能改记为已证实的 403 权限不足 |
| 本轮 run/jobs/artifacts REST 读取 | 成功读取精确媒体 run、两个 VDD run 及其 job/artifact | 只证明这些运行和产物可读；实际 job label/group 见上文 |
| 其他组织、企业或已批准的专属云环境 | 本任务没有得到具体组织名、授权清单、runner label/group 或机器证据 | 当前没有证据；未查询的组织不能列为“没有 runner”，也不能列为“已经可用” |

官方候选资源依据如下，均为 2026-12-02 读取的官方页面：

- [Larger runners](https://docs.github.com/en/actions/reference/runners/larger-runners)：GPU 规格为 4 vCPU、1 张 Tesla T4、28GB RAM、16GB VRAM、176GB SSD，OS 包括 Ubuntu/Windows；伙伴镜像列表包括 Data Science Virtual Machine – Windows 2019。该页面没有承诺 D3D11VA/DXVA2、WDDM、交互桌面刷新率、Secure Boot 或测试签名状态；创建时仍须确认 GPU 与所选 Windows 镜像组合。
- [Managing larger runners](https://docs.github.com/en/actions/how-tos/manage-runners/larger-runners/manage-larger-runners)：仅面向 GitHub Team 或 Enterprise Cloud 的组织/企业；runner 经组织/企业管理员配置，由 runner group 授权组织内仓库访问。还要求有效计费方式和非零支出额度。当前个人仓库不能直接使用另一个组织的 runner group。
- [Actions runner pricing](https://docs.github.com/en/billing/reference/actions-runner-pricing)：Windows 4-core GPU 公示为 USD 0.102/执行分钟，即 60 执行分钟 USD 6.12；公共仓库也不免费。费用可按符合条件的组织账单抵扣 included compute value，具体以该账单配置为准；组织套餐和存储另计。
- [Using custom images](https://docs.github.com/en/actions/how-tos/manage-runners/larger-runners/use-custom-images)：支持 Windows x64，组织/企业须启用 custom image policy，管理员须具有对应 image 和 runner/group 管理权限；可从 clean base image 构建，镜像存储单独计费。文档支持自定义镜像这个机制，并未保证任一自定义 Windows 镜像可选 GPU 尺寸或已满足本项目 VDD/120Hz 合同。

| 候选环境 | OS / GPU 与解码可见性 | 桌面、VDD 与刷新率 | 权限/成本前提及当前分类 |
|---|---|---|---|
| 已使用的标准 GitHub-hosted Windows | 实测 Server 2022/2025 x64；VDD 运行见 Hyper-V Video；媒体运行强制软件，缺硬件 decoder 证据 | 媒体桌面 1024×768，SDL/monitor 报告 64Hz；两种镜像均因 testsigning 拒绝 VDD | 已可使用，但当前不能完成目标；适合继续同 SHA 编译、软件回归、B-frame 身份和 OCR 修复验证 |
| GitHub Windows Tesla T4 GPU larger runner | 官方存在；实际 Windows 镜像需选择确认，候选列表含 DSVM Windows 2019。需实测 NVIDIA adapter/WDDM、D3D11VA 或 DXVA2 context 与解码帧格式 | 交互会话、可捕获桌面、≥120Hz 活动输出、boot policy、VDD 安装兼容性均未实测。T4 规格或 CUDA 可用不能代替这些证据 | 文档可获取、当前未配置/未授权：需符合资格的组织仓库、管理员、runner group、计费和非零预算；运行按公示 GPU 费率计 |
| GitHub larger runner 上经管理员提供的干净 Windows x64/base/custom image | 可作为 VDD 合规环境候选；没有 GPU 的 CPU larger runner 不提供本任务所需硬解证明 | 必须原生满足 testsigning/nointegritychecks 未启用，无需更改安全策略；验证 IddCx、活动桌面及驱动安装。自定义镜像机制本身不证明合规或 120Hz | 需组织资格、custom image policy、image 管理权限、镜像版本及存储预算；GPU 与镜像组合仍需平台确认。可将 VDD 与 GPU 性能验收拆为同 SHA 的两个合格环境 |
| 预先批准的专属云 GPU Windows self-hosted runner | 本任务没有找到已登记或获批实例证据；GPU 型号、WDDM、硬件 codec 与显示状态均未知 | 即使存在，当前 VDD 的三个 github-hosted 来源检查也会拒绝它 | 现有门禁下不适用；不能作为本任务的直接执行方案，不建议借伪写环境变量接入 |
| Ubuntu GPU larger runner / Android AVD | Linux GPU 不提供 Windows D3D11VA/DXVA2/IddCx 验收环境；当前 Android AVD 固定软件 codec | 无 Windows VDD 设备链，也没有 Android 真机 120Hz 显示证据 | 不能替代本目标平台的验收 |

需要管理员实际提供的外部条件是：一条满足组织资格与仓库授权的 GitHub-hosted runner 路径，明确的 Windows/GPU 镜像与 runner/group 名称、预算和执行权限，以及该环境的 WDDM 硬解、活动高刷新率桌面和原生合规启动策略。仓库保持个人所有权时，管理员需另行决定组织内的受控验收仓库安排；这属于新的外部授权，不是当前代码内能补出的条件。若控制 workflow 与源码来自不同仓库/提交，必须分别记录控制 workflow SHA 和被测 source SHA，并明确原仓库 producer 的来源校验如何认可，不能把镜像仓库的绿色结果直接登记为原仓库同 SHA 完整 producer 成功。

无需关闭 Secure Boot、完整性检查或测试签名门禁的候选是原生符合策略的 Windows GitHub-hosted base/custom/partner 镜像。**本轮没有证明其中任何一个已对本仓库可用或已成功安装固定 VDD。** 官方固定包的用户模式签名验证已通过；目标 Windows edition/Code Integrity 如仍拒绝该包，应由维护者提供符合目标系统要求且来源可追溯的签名版本，再固定摘要验证，不能通过导入测试根或放宽策略解决。具体策略依据见 [SIGNING-POLICY.md](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/virtual-display/docs/SIGNING-POLICY.md)。

下面是条件齐备后最小、可审查的云端验收方案；它是后续实现合同，本任务未修改 workflow 或执行这些步骤。

1. **冻结一个候选源码 SHA S。** S 必须包含 `c9a966a` 的帧身份修复及后续获批的测试采集代码。构建 DLL、客户端/host、FFmpeg 素材工具、helper/driver 输入和每份证据都绑定 S、run ID、attempt、repository、依赖锁及文件 SHA-256；不能拿 `d3fcf57` 的 DLL 验收新 bridge。Windows 编译、vendor/许可、签名、ABI、完整媒体、正式平台 JUnit 与 VDD acceptance 门禁全部保留。
2. **先做环境资格预检。** 记录 runner/group/image/version、Windows edition/build、实际管理员/交互会话、GPU 名称/PCI ID/adapter LUID/驱动版本/WDDM、DXGI 硬件 adapter 与 H.264 decoder profile、boot policy/Secure Boot/Device Guard。确认输入桌面和活动输出可捕获；记录 `QueryDisplayConfig` 的分辨率及刷新率分子/分母、SDL 模式与 vsync 来源。缺硬件解码或没有实际 ≥120Hz 输出即停止性能验收，保留明确阻断；不改启动策略。
3. **先完成 VDD 合同，再建立高刷新率模式。** helper/driver/device 使用同一 run/attempt/SHA；原样执行官方包 hash、DLL/CAT 签名和成员核验、实际 PnP 绑定、独立扩展、双屏不同 nonce 的 DXGI 像素、五种生命周期/恢复、本次 OEM INF 清理。额外从真实 modes 选择目标 `1280×720@120Hz`，应用后按 helper 的 CCD 回读核验精确模式；没有该模式就记录不可用。将实际渲染窗口放到已核实的高刷新率输出。测性能时固定窗口尺寸且保持可见，之后另跑 resize/恢复合同，不能删除原用例。若 VDD 与性能在两个环境运行，分别记录机器与结果；只有另有同机组合运行，才能声明 VDD 上的 120 FPS 媒体集成通过。
4. **使用真实 B-frame 素材验证身份重排和吞吐。** 最小分辨率固定为现有基准的 `1280×720`，H.264 SDR 8-bit、120 FPS、30 秒；成功只覆盖该分辨率。由云端 FFmpeg 生成含 `-bf 2` 的素材，使用能保留 packet PTS/DTS 的容器与解复用，按解码顺序提交完整 AU，给每个 AU 分配唯一 ID 并保留真实 PTS。`ffprobe` 帧/包清单必须证明实际出现 B 帧及重排，记录素材 hash。现有 raw-H264 smoke 按输入序号递增 PTS，不能只改 `-bf` 后复用为 B-frame 正确性证据。示例生成参数为 `testsrc2=size=1280x720:rate=120`、`-t 30 -c:v libx264 -preset medium -bf 2 -g 120 -x264-params b-adapt=0:scenecut=0 -pix_fmt yuv420p -colorspace bt709 fixture-b2-120.mp4`；不得保留会消除 B 帧的 zerolatency 配置。输入帧清单、输出 tag/PTS 和实际内容标识共同核对，Python 队列模拟不算运行通过。
5. **硬件选择须由真实 decoder 证明。** 在实际 Oreach/Moonlight sink 运行中请求硬件，记录所选 renderer、`AVHWDeviceContext.type`、硬件 AVFrame pixel format 和对应 adapter LUID；要求真实选中 `d3d11va` 或 `dxva2`，至少一条符合目标后端的路径通过。若要声明两条后端均可用，应分别跑且分别留证。`VDS_AUTO` 回退软件、单独的 ffmpeg 硬件探测、GPU 利用率或 `decoder_name` 的泛化后缀都不足以通过该门槛。保留实际 backend 初始化日志和持续帧的 context 证据。
6. **采集至少 10 秒的连续稳定段。** 每轮运行 30 秒、预先规定首帧后 3 秒预热，再测固定 12 秒窗口；执行两轮以覆盖重建。逐帧记录 unique frame ID/PTS、真实 decoded 回调完成 QPC/steady-clock 时间和 presented 的 `monotonic_us`，补充周期计数 `frames_decoded/frames_presented`、队列长度/年龄、错误和 dropped 增量。测试回调可另记 decoded 到达时间，无需用输入 PTS 伪造零值时间戳。按同一时钟的固定窗口计算计数增量/实际秒数，并附首尾事件 `(N-1)/Δt`、present 间隔 p50/p95/p99/max、逐秒及滑动 10 秒结果。每轮固定段必须 `decoded>0`、`presented>0`，真实 decoded/presented 持续速率均 ≥120 FPS；低于 120 的数值如实报告，不四舍五入补绿，不从失败长段中事后挑窗口。
7. **证明渲染器没有靠丢帧维持速率。** 对测量段 AU cohort 在允许排空后核对每个 decoded 身份对应唯一 presented，PTS/内容映射正确；记录 bridge dropped、上游 pacer/render 队列丢帧为零，队列没有持续增长。以对应进程/swapchain 的 DXGI/DWM ETW 或经批准的 PresentMon 实际 trace 核对 display/drop 状态和显示间隔；若只有 Present 返回成功，结果须标成“成功提交 FPS”，不足以声明显示侧无丢帧。截图只在测量窗口外取样，保留真实变化/帧标识读回，避免同步读回人为扰动测量。达到 ≥120 FPS 的更高原生模式可以单独报告，但须记录真实输入/显示频率，不能用它冒充精确 120Hz 模式已经通过。
8. **媒体闭环与封存继续走原门禁。** 本地文件输入证明 decoder/renderer；另在同 SHA 的真实 capture→encode→transport→decode→present 入口请求目标帧率，修正现有 live offer 的 60 FPS 上限与 30 FPS 请求，并证明源桌面真实产生不同的高帧率内容。实际 host/capture/encoder 必须能持续供应目标帧率；固定 software encoder 的 30 FPS live harness 不能直接成为高帧率闭环证据。保留音频、OCR、输入释放、重连、窗口恢复和清理断言。封存逐帧 JSONL、显示 trace、实际解码器上下文、模式/适配器、素材及包 hash、完整日志和机器可校验摘要；成功/失败均上传并复核隐藏文件清单完整性。正式 Windows 发行仍需任务 266 的同 SHA producer 与平台 JUnit。

如果目标终端为 Android，需单列云端机房中的实际 ARM64 设备或可审计的真机设备服务：型号/SoC/API、真实 ≥120Hz 面板及当前 Display.Mode、应用 Surface、不会被省电/温控降频的持续测量条件、可在测试中取得的硬件 MediaCodec 和帧渲染时间。Android workflow 当前为 `ubuntu-24.04` 上 API34 x86_64 AVD，固定 `MEDIA_CODEC=c2.android.avc.decoder`，不能证明真机硬件 120 FPS。应在实际会话记录最终所选 codec 的 `isHardwareAccelerated()` / `isSoftwareOnly()`、目标分辨率帧率能力、真实输出与 `OnFrameRenderedListener` 时间戳，配合 SurfaceFlinger/FrameTimeline 显示证据核对持续帧率和丢帧。现有 [MoonlightRenderer.java:95](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightRenderer.java:95) 在真实 onRendered 后补发 decoded/presented，因此这些 decoded 计数证明该帧已解码，不能单独给出独立的解码完成延时。新 APK、ABI、素材和原生库同样绑定 S；既有模拟器媒体门禁继续保留。

| 状态分类 | 本轮结论 |
|---|---|
| 已证明 | 指定旧 SHA 的真实 Windows 软件解码/呈现；精确 artifact 和计数；标准 Windows 2022/2025 VDD 在 testsigning 预检阻断；固定包签名/CAT 验证通过；当前源码/门禁的上述约束 |
| 文档可获取、当前未授权/配置 | 组织级 Windows T4 larger runner；组织级 Windows custom/base image。均需管理员实际提供资源与访问/预算条件 |
| 当前没有证据 | `c9a966a` 的云端 Windows/B-frame 通过；≥120 FPS 硬解和显示无丢帧；任一候选的合规 VDD 安装及 120Hz 模式；Android 真机硬件 120 FPS；获批的专属云 runner |
| 因权限看不到或未查询 | 本轮没有已确认有效组织上的 403 权限失败；个人 owner 的 org endpoint 返回 404。未提供的其他组织/企业清单属于未查询，不能宣称为空或可用 |

现实下一步是先由主集成在标准 hosted 环境继续验证新 SHA 的编译/B-frame 帧身份，并云端复验已合入的 OCR 与证据封存修复；120 FPS 与 VDD 设备项保持待验。同时由管理员落实上面的组织 runner/镜像/桌面与计费前提，先做环境资格预检，合格后再实现并执行增量性能合同。增加标准 runner 的 CPU、把 `fps` 字段改成 120、放宽现有门禁或把软件 smoke 计为硬件成功，都不能解决当前缺证据的问题。

本任务仅新增本报告。全部操作为源码/文档/官方网页与 GitHub run/artifact 读取、内存 ZIP/hash 校验和真实事件文件统计；没有运行应用、媒体、驱动或项目构建，没有修改代码、workflow、runner/组织配置、资源或签名策略，没有推送、dispatch、联系或派生代理。报告使用 UTF-8/LF；其他已有工作区及暂存变更保持原样。
