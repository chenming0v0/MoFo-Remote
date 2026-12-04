# 78：真实媒体云端编译与签名失败修复

## 交付状态

已完成15份Oreach文件的修复、云端回归接线及静态检查，另交付本报告。**新代码的Android双ABI编译、Windows真实验签/构建及MTU测量须由主代理提交后在GitHub运行，本轮没有新的云端通过结果。**

工作根`C:/Users/HEI/Desktop/MoFo-Remote(2)`，实现根`Chenova-Oreach`，分支`dev2`。本轮无Git暂存/提交/推送/dispatch，无代理联系/派遣；没有本机编译、媒体/网络测试、应用安装启动或runner注册。75的Android Java/Kotlin/AndroidApp/FFI未修改。

## 实施方案与起始核查

2026-11-29，源码编辑前完整阅读任务78、CLOUD-ONLY、报告68/73、MTU README、两个media workflow与相关构建源码。使用run 46259224904的主日志及下载的原始失败产物定位。独占范围起始tracked diff为空，diff --check通过；83份相关文件均为LF、无BOM。上游`.temp/Sunshine`为CRLF，只读，归一化后与固定归档核对。

1. 从固定Sunshine来源补回stream.cpp的直接RTSP依赖，沿入选编译单元核对声明、定义与平台实现。
2. 读取两个Windows原始signature-logs及实际pacman版本的脚本实体，修复验签前置条件，保留官方信任链和失败传播。
3. 为真实验签和失败诊断补云端回归，接入任务73已有Opus/ENet测试并保存真实测量。
4. 同步补丁/来源hash和许可证锁，静态检查后报告主流程命令与待验项。

## 真实证据与根因

真实失败run：[46259224904](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46259224904)，attempt 1，产物BUILD-INFO确认源码为`cf07a07bb49ea65e68ad459543b58c97ba6218e5`，旧来源锁为`476e89b82133fb1487d954600458edf39d97b5babd07df4262ecdd8c17aaf326`。

### Android

- 主日志`.local/control2-ci/media-46259224904.log:21617`和`:43212`分别为arm64-v8a、x86_64的stream.cpp失败；两个原始`logs/host/build.log:9`均为`launch_session_clear`缺失，后续13项错误为访问不完整的`launch_session_t`。
- 上游`src/process.h:22`包含`rtsp.h`。Android补丁用`apps_android.h`替换了桌面process.h，`android_hooks.h:5`只保留会话类型前置声明，导致stream.cpp丢失原有传递依赖。
- `src/rtsp.h:84`定义实际会话结构，`:124`声明清理函数；实际定义仍在已入链的rtsp.cpp。恢复直接include即可引用上游实现，无新增替代类型或空函数。

已下载原始Android失败产物：arm64 artifact `15308848507`、x86_64 artifact `15309212896`。

### Windows

原始Windows Sunshine artifact `15308559431`及Windows native artifact `15309262695`中的binutils签名日志内容相同：

```text
==> ERROR: You do not have sufficient permissions to run this command.
==> Use 'pacman-key --init' to correct the keyring permissions.
```

各自JSON记录exit 1，解释器均为`D:/a/_temp/msys64/usr/bin/bash.exe`。被验证包SHA256为`5a7d1127df76c2a06e37659cee57b18a3e4a59b2714e71469aa90049831a667d`，签名SHA256为`02c27aa4d0eb7a737c6cb25e8b5ac3c6fe10913cec206889f859dcfa93c3939f`。

主日志43560–43589显示setup已初始化公钥环、导入官方msys2根及完成trustdb检查；43614行显示随后更新到`pacman-6.1.0-31`。本轮从[官方包](https://repo.msys2.org/msys/x86_64/pacman-6.1.0-31-x86_64.pkg.tar.zst)下载5798449字节，只解包读取`usr/bin/pacman-key`；包SHA256为`0270d9f921ac11393b86a8e5ce435c56194758985d258f21cec8803cb8090193`，未运行该包中的程序。

该真实脚本的`check_keyring`在265–288行：读取公钥/信任库失败使用另一条错误；此次错误唯一对应273–277行的VERIFY分支，即`gpg.conf`缺少`lock-never`。`initialize`的225–263行设置若干配置但不添加`lock-never`，因此再调用`--init`并不能修复此条件。此次错误发生在实际密码学验签之前。

继续检查同一脚本还发现`verify_sig:607–617`先检查`PIPESTATUS[0]`，随后读取已被前一条命令覆盖的`PIPESTATUS[1]`，可能丢失信任状态。修复继续调用官方pacman-key，并另用同一GnuPG和公钥/信任库核对机器状态，拒绝仅有数学有效签名但不受信任的来源。

### 云端桌面与音频

任务引用的`.local/control2-ci/hosted-session-46258739678/media-hosted-session/windows-session.json`确认为session_id=2、interactive=true、DISPLAY1 1024×768；sound_devices=[]，AudioEndpointBuilder/Audiosrv均Status=1。不能据hosted runner名称认定没有桌面；实际声音及两端云端媒体资源仍待主集成验证。

## 修复与精确文件

下列路径相对`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`：

| 文件 | 修改 |
| --- | --- |
| `third_party/media/patches/sunshine-android/0002-stream-rtsp-dependency.patch` | 新增直接包含上游rtsp.h的最小补丁 |
| `third_party/media/patches/sunshine-android/series` | 登记第二个补丁，保留原补丁原文 |
| `engine/host/android/upstream-hashes.json` | 从7项扩为19项，覆盖全部12个核心编译单元与实际依赖头，逐项核对固定归档 |
| `engine/host/android/integration.md` | 记录根因、补丁及云端诊断行为 |
| `scripts/media/android_host.py` | Ninja用`-k 0`收集其余编译错误，失败仍传播；finally保存已生成的编译/链接元数据 |
| `scripts/media/msys_tools.py` | 绑定同安装目录pacman-conf/GnuPG；从官方公钥和trustdb生成顺序使用的临时验签快照，配置lock-never，真实pacman-key及GnuPG信任检查，原始日志与hash |
| `scripts/media/windows_dependencies.py` | binary/source/expanded-lock重放共用上述验签上下文，全部验签成功后才继续安装/归档 |
| `tests/media/build/test_cloud_fixes.py` | 更新接口回归，新增官方信任快照、未受信任/非零退出拒绝、失败编译元数据留存；共7个测试方法 |
| `tests/media/build/test_msys_signatures.py` | 新增真正云端Windows回归：官方包接受、篡改包拒绝、未受信任自签拒绝；含空格路径，保存每项原始日志及结果 |
| `scripts/media/protocol_mtu.py` | 从共享锁的四个原始归档准备MTU源码，交叉核对测试来源，执行已有任务73入口并绑定SHA/锁/run身份 |
| `.github/workflows/media-control2.yml` | Windows native构建前执行真实签名回归并归档；继续复用source workflow，使MTU失败进入最终门禁 |
| `.github/workflows/media-source-control2.yml` | Windows Sunshine执行相同签名回归；独立protocol-mtu job与Windows并行，实际测量和失败日志均归档；补MTU路径触发 |
| `scripts/media/README.md` | 更新实际信任链、回归、MTU门禁与证据说明 |
| `third_party/media/upstreams.lock.json` | 更新Android原始文件清单/series hash，登记新补丁hash，35个上游版本不变 |
| `licenses/media/catalog.json` | 同步新的来源锁hash，许可正文不变 |

验签临时目录只复制`pubring.gpg`和`trustdb.gpg`，不复制私钥；系统官方密钥环不变。配置使用PGP信任模型，禁止自动取钥和自动更新信任库。两次真实验证都必须exit 0，GnuPG还须给出`VALIDSIG`及`TRUST_FULLY`或`TRUST_ULTIMATE`。新增自签公钥只导入回归专用临时快照，不导入ownertrust。

MTU测试源码与README保持原文。输入为校验过共享锁SHA256的原始归档，避免Windows/Android补丁导致原始证据hash不匹配。既有run_cloud.py负责实际编译/执行Opus、OpenSSL及ENet，并强制日志出现1320与900/1400/576。保留`media_presented=false`，不把包长用例当首帧结果。

原有完整对应源码打包已包含scripts/media、tests/media/build、tests/media/protocol、Android host及补丁，无需缩减或另造来源。新锁SHA256：`d11654c9ffaf60c18f07845cc7ed292e6b4b6693ab295f7779709d605d9de5a6`。

## 实际静态验证

| 检查 | 本轮结果 |
| --- | --- |
| Android来源/补丁 | 固定Sunshine归档SHA匹配；19份原始文件hash一致；两项补丁精确应用成功 |
| Android静态检查 | check_static.py输出51 files、29 syntax_trees、10 host_abi_exports、patch_applied=true、built=false、device_run=false |
| 后续原生依赖核查 | 检查12个核心编译单元、9个native适配实现及固定common-c/ENet/Opus/nanors调用和CMake入链；rtsp声明/实际定义均在固定来源，平台签名匹配；未发现另一个可由源码确定的缺失实现。类型编译/链接结果以新云端为准 |
| MTU来源 | 四份已存在官方归档先校验SHA，再静态解包；原始12份关键文件通过任务73的check_sources.verify |
| Python | scripts/media、tests/media/build、tests/media/android-host共35份AST解析通过；没有执行unittest或签名回归 |
| Workflow | 两份YAML解析通过，10/3个job的needs引用存在；33段shell通过bash -n，只解析不执行正文 |
| 来源与许可 | load_lock通过35来源、16项集成hash；catalog锁一致，74份许可正文hash一致 |
| 格式与边界 | 本轮15份Oreach文件UTF-8无BOM/LF；限定范围diff --check通过；未触及75或其他owner范围 |

静态证据位于会话scratch：`C:/Users/HEI/.fastctx/world/conversations/codex-ac2b6375/scratch/validation78.json`、`files78.json`、`baseline78.json`。原始下载产物在同目录`run46259224904/`。关键结论与来源已完整写入本报告，不依赖scratch长期保存。

## 主集成步骤与云端命令

1. 将上述15份文件连同本报告纳入统一dev2提交。**新增`tests/media/build/test_msys_signatures.py`被`.gitignore:6`的`build/`规则忽略，主流程必须显式纳入。** 同时确认新补丁和protocol_mtu.py实际入提交。任务75涉及的hash由主代理最终整合；其提交后再复核共享来源锁。
2. 在确认包含本轮修改的新SHA后运行，不能对旧ref重跑后认领本次修复：

```bash
gh workflow run media-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 -f interactive=false
# 如需独立排查来源、MTU及Sunshine，可单独调度：
gh workflow run media-source-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 -f windows=true
gh run list --repo chenming0v0/Chenova-Oreach --branch dev2 --limit 10
gh run view RUN_ID --repo chenming0v0/Chenova-Oreach --json headSha,conclusion,jobs
gh run watch RUN_ID --repo chenming0v0/Chenova-Oreach --exit-status
gh run download RUN_ID --repo chenming0v0/Chenova-Oreach --dir NEW_SHA_EVIDENCE_DIRECTORY
```

3. 回归入口由workflow实际执行：

```bash
# GitHub托管Windows / MSYS2 UCRT64
export OREACH_MSYS2_BASH="$(cygpath -am /usr/bin/bash.exe)"
python -B tests/media/build/test_msys_signatures.py --output build/media-signature-regression
# GitHub托管Ubuntu；原始归档下载与hash核验由入口执行
CMAKE_POLICY_VERSION_MINIMUM=3.5 python -B scripts/media/protocol_mtu.py --work build/media-protocol-mtu --cache build/media-download-cache
```

4. 必须保留并审核：双ABIhost完整build.log、compile_commands、link map、导出与DT_NEEDED/16KiB；两套Windows签名回归三项case及真实包/源码签名日志；`media-protocol-mtu-RUN-ATTEMPT`的BUILD-INFO、source-ledger及configure/build/test/result日志。原有source/native完整源码、许可和包hash审计继续执行。

## 待验

Android双ABI完整类型编译、链接、AVD ABI；Windows真实三项验签回归、全部binary/source包验签及完整构建；Opus1320/ENet900/1400/576实际测量均等待新SHA云端运行。本轮没有把skip或静态结果标为运行通过。

`interactive=false`仍会使最终完整媒体门禁因交互job未执行而失败；应分别查看构建与新增回归结果。正式Android授权、真实声音、跨平台画面、输入和两端云端资源仍由主集成矩阵验收。
