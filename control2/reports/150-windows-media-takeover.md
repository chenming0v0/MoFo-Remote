# 任务 150：Windows 正式媒体与虚拟显示接手报告

## 交付状态

在既有 Windows 媒体实现中修复了一个实际会打断共享画面的显示生命周期问题：授权取消/释放不能在 Sunshine 仍可能采集虚拟屏时提前关闭 helper 管道。已启动或正在启动媒体时，现保留虚拟显示 lease，沿用既有“停止媒体并 join、关闭 route、恢复拓扑、释放 owner”顺序；媒体尚未开始时仍可用管道中断取消正在建立的 helper lease。

Oreach 与父仓均为 `dev2`；Oreach 接手 HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`。Windows 相关源码在接手前已有大量并行未提交改动，本轮保留这些内容，仅追加任务150的 FFI 生命周期门槛，并写入任务方案和本报告。没有暂存、提交、推送、派生或联系代理。

## Hosted 证据与根因

- Oreach [run 46294303680](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303680) 完成于旧 SHA `7e098535ca24a7b35610494f42b936c0c611a193`，结论为 failure。`windows-native` 与 `sources-and-sunshine` 都在固定 MSYS2 来源归档阶段失败：`mingw-w64-gettext-1.0-1.src.tar.zst` 的签名有效，但源码归档校验未找到上游源码实体或有效 Git 镜像。Kotlin job 成功；该 run 的旧源码和工作流不能验收本轮修改。
- 同一 SHA 的 [run 46294309255](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309255) 中 helper 与 driver 构建成功，acceptance 失败，真实 `device` job 为 skipped。因此没有驱动安装、设备绑定、GDI display_id、实际画面或拓扑恢复证据。
- 根仓 [run 46287039506](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46287039506) 在根仓 SHA `533298ced50a94267721b7778c356dddde1c0189` 通过 VB-CABLE/WASAPI 环境回录；其结果明确 `media_e2e=not-run`，不能证明 Oreach Sunshine 捕获、Moonlight 播放或本轮 Rust WASAPI 目标音测试通过。
- 任务116新增的 `windows-wasapi-tone` hosted job 和证据校验目前还没有同 SHA Actions 结果。当前工作树未提交，不能触发包含这些改动的新 SHA run。

另一个由源码生命周期确认的产品根因是：`authorization::cancel/release` 在先取消 job 后调用 `interrupt_virtual_display`；该中断会断开 helper named pipe，而 helper stdin EOF 与正常 stop 一样会立即恢复原拓扑。原释放路径随后才发 `media.stop`、等待 Closed/worker join、关闭 route，顺序可能让 Sunshine 在运行采集期间失去所选输出。这一因果链已由 `process.rs` 的断管实现、helper EOF 收尾和 authorization release 顺序逐段核对；历史 hosted run 没有执行该场景，故修复后的运行效果仍待新 SHA 云端验收。

## 修改内容

仅新增改动：

- `Chenova-Oreach/engine/ffi/src/assembly/windows.rs`：`interrupt_virtual_display` 先读取当前授权的 `job.start`。锁忙（媒体开始正在交接）、锁损坏或已有 `OperationAccepted` 时保留 lease，不断开管道；只有无媒体开始操作时才允许中断 helper。正常释放继续由 `authorization::release` 在媒体 Closed、工作线程 join、route shutdown 后调用 `stop_virtual_display` 恢复拓扑。恢复失败仍保留原 owner/busy 状态。
- `control2/tasks/150-windows-media-takeover.md`：追加编辑前方案。
- `control2/reports/150-windows-media-takeover.md`：本报告。

其余 Windows 接线作为既有并行工作静态审查，没有重写：桌面端让用户选择真实 GDI 显示器或明确选择虚拟屏，虚拟屏 helper 的 GDI ID 进入 host options 并由 FFI 对当前授权 lease 校验；Sunshine prepare 使用所选输出，运行期检查输出是否仍存在。Moonlight Windows client 的 SDL 窗口只在可信 host offer 声明输入能力后发送鼠标/键盘事件，输入启用须由用户控制。WASAPI host 能力来自实际 loopback 初始化，失败回退静音；客户端 stereo 需本机 SDL/Opus 播放和可信 host stereo offer 同时可用，音量初始为零，归零会锁住 SDL callback 并清空 Opus/PCM 队列。任务111目标音匹配及任务116独立 hosted 门禁保持原样。

虚拟显示驱动仍受真实发行条件限制：`production_installable=false`；未验收的签名 helper/设备资产不会被报告为生产可用。用户安装/卸载入口有独立确认并显式请求管理员权限，普通媒体启动不会自动安装驱动。

## 静态复核

实际执行的纯文件生命周期复核读取 `windows.rs`、`authorization.rs`、`process.rs` 与 helper `main.cpp`，断言：

1. `job.start.try_lock()` 和 `started.is_some()` 守卫位于 `lease.interrupt()` 之前。
2. 授权释放顺序仍包含 `media.stop`、worker `join`、`proxy.shutdown()`，最后才 `stop_virtual_display`。
3. helper lease 的 interrupt 确实断开 named pipe，helper stdin EOF 确实进入 `session.stop()`；因此新增守卫覆盖的正是提前恢复路径。

复核结果：`PASS lifecycle contract`。此外，`git diff --check -- engine/ffi/src/assembly/windows.rs` 通过；新增代码和任务记录为 UTF-8/LF、末尾换行完整、无尾随空白。当前 Windows audio runner Python AST 可只读解析，工作流现有门禁接线与任务116报告一致；本轮没有改工作流、测试资产、源锁或 README。

本机未执行 Cargo、Rustfmt、Gradle、Windows app、Sunshine、Moonlight、SDL、WASAPI、显示器 API、helper、驱动或项目测试。静态合同结果不等同类型编译或设备行为验收。

## 新 SHA hosted 验收

改动进入 `dev2` 新 SHA 后，由 GitHub-hosted 流程执行并按同一 SHA/run/attempt 保存原始证据：

1. 运行 `media-control2.yml`，确认独立 `windows-wasapi-tone` 与最终 `windows-media-gate` 均成功；下载 `media-wasapi-tone-<run-id>-<attempt>` artifact，核对 `BUILD-INFO.json`、测试日志、原始 JSON、source/run/attempt/hash、左右声道 440Hz±2Hz、幅度≥0.01、编码相关≥0.92、SNR≥8dB、完整 2 秒采样。该 ignored WASAPI 测试必须出现在本次新 SHA 的实际 job 日志中。
2. 在有真实 SDL 音频设备的 GitHub-hosted Windows x64 runner 执行 `tests/media/windows/run_cloud.py`，确认播放计数、音量归零无播放且清空队列、恢复播放、过期 generation 拒绝与 stop/join 清理均有同次运行证据。
3. 运行 Windows Engine/桌面 hosted 编译与对应测试，确认本次 `windows.rs` 类型及调用链编译通过；在具备真实交互桌面的 hosted 媒体流程确认 Sunshine 捕获用户选定的真实/虚拟 GDI 输出、Moonlight 收到画面，授权输入事件产生 OS 可观察反馈，停止后 owner 和 route 完整释放。
4. 只有准备好 Authenticode 合法、固定 hash 的发行 helper 与驱动资产后，才以 `virtual-display-control2.yml -f device_test=true` 执行真实设备验收。必须采集新增真实 GDI ID、helper lease、显示输出清单、正常 stop/取消或崩溃恢复前后拓扑相同、驱动签名与清理结果；缺资产或 device job skipped 均保持待验。

可由集成流程在变更进入新 SHA 后启动已有工作流，例如：

```bash
gh workflow run engine-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2
gh workflow run windows-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2
gh workflow run media-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2
gh workflow run virtual-display-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 -f device_test=true
```

虚拟屏命令只有在同 SHA 的正式签名资产已就绪时才具备有效验收条件。当前无新 SHA hosted 编译、WASAPI 目标音、SDL 输出、Sunshine/Moonlight 输入画面或虚拟设备拓扑恢复结果；全部保持待云端验收。
