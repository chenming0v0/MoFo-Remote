# 任务215报告：Windows stereo 初始零音量 hosted 覆盖独立复审

日期：2026-11-30。目标仓库：`Chenova-Oreach`，分支：`dev2`。复审时 HEAD 为 `1cbb1e1acf917f9a0896277d843d7349915b8313`。复审结论：**没有发现需要修复的 P1/P2 缺陷。**

## 复审范围与差异归属

只审 task212 增加的四个 workflow 步骤：证据根初始化（`.github/workflows/media-control2.yml:342-356`）、stereo WASAPI renderer（`449-459`）、always evidence validation（`522-600`）和 always artifact upload（`601-607`）。对照了 `scripts/media/cloud_checks.py`、`tests/media/windows-client/renderer_smoke.cpp`、`tests/media/windows-client/verify_evidence.py`、`scripts/media/provenance.py`、最终 `windows-media-gate`，以及 task208/task211 的报告。

当前 workflow 整体相对 HEAD 的 dirty diff 为 938 行新增、20 行删除；这些差异包含 task212 开始前就存在的工作。task212 记录的目标文件在编辑前为 1242 行，编辑后为 1354 行，净增112行；按任务记录和当前步骤边界，不能把其余 workflow diff 归为 task212。`renderer_smoke.cpp` 当前也有既存 dirty 修改，属于 task208 的静音/音量工作，不是 task212 的改动。

## 结论依据

| 检查点 | 结果 | 证据 |
| --- | --- | --- |
| 零音量恢复路径和固定轮次 | 通过 | `renderer_smoke.cpp:61-79` 在 audio/stereo 模式下先将音量设为0，再执行音频 setup/start，随后恢复到100；`112-127` 要求真实播放帧不少于48,000，并依次运行 round 1、round 2。每轮都会重新进入上述 `run()` 路径。`verify_evidence.py:14-32` 逐轮校验播放帧、呈现、清理及三张读回图。 |
| muted/no-device 顺序 | 通过 | workflow 原有默认 muted 调用位于 `399-401`，先于真实端点准备 `441-448`；该 muted 命令未传 `--audio`，也没有 WASAPI step 环境变量。task212 没有移动或改写该调用。 |
| output 目录互斥要求 | 通过 | 初始化步骤只建立 `build/media-stereo-zero-evidence/` 并写状态文件，没有创建 `renderer/`。`cloud_checks.py:22` 以 `mkdir(parents=True, exist_ok=False)` 独占创建 `--output` 目录；当前 workflow 中此前没有其他步骤创建这个 renderer 子目录。 |
| hosted、MSYS2 与 WASAPI 环境 | 通过 | renderer 步骤依赖 `steps.sdl-audio-setup.outcome == 'success'`，并在同一 `windows-native` job 的 `msys2 {0}` shell 中设置 `SDL_AUDIODRIVER=wasapi`、打印并断言其值，再运行 `cloud_checks.py --audio`。`cloud_checks.py:28-31` 复制当前环境给子进程，只重设 PATH，保留 SDL 变量传给 renderer。 |
| 失败传播 | 通过 | `522-600` 的校验步骤使用 `if: always()`，检查端点/renderer outcome、source/run/attempt、BUILD-INFO 状态、音频模式、evidence verifier、WASAPI 记录、SHA256SUMS，以及两个 round 的 `muted=false` 和至少48,000播放帧；错误写入状态与 `validation.json` 并以非零退出。artifact upload 同样 `if: always()`。`windows-media-gate:1335-1354` 将 `windows-native` 纳入 `needs`，并拒绝任何非 success 结果。 |
| 成功/失败证据内容 | 通过 | artifact 上传整个独立根目录，包含 collection state、driver log、validation、renderer 日志、BUILD-INFO、两轮 smoke/读回证据和 SHA256SUMS。`cloud_checks.py:30-33,46-51` 为每项子进程保存日志，并在 finally 写 BUILD-INFO 与目录 SHA256SUMS；验证/上传失败不会被 continue-on-error 隐去。 |

SHA256SUMS 由现有 `checksum_directory()` 生成，范围包括 renderer 子目录中的日志、BUILD-INFO 和实际 smoke 文件，且随整个证据根目录上传。workflow 内联校验要求该文件存在，但不重新解析并计算其中的每个摘要；当前 renderer 输出在生成摘要后没有其他写入步骤，因此这不构成此次范围内的 P1/P2 阻断问题。

## Python-only 验证

从目标 workflow 提取原样内联校验代码，在独立临时目录执行五种合成状态：

- 完整证据：退出码0，状态 `passed`。
- 每轮播放帧为47,999：非零退出，状态 `failed`。
- endpoint outcome 为 failure：非零退出，状态 `failed`。
- renderer outcome 为 failure：非零退出，状态 `failed`。
- 缺少 SHA256SUMS：非零退出，状态 `failed`。

另以合成 JSON/BMP 证据调用既有 `verify_evidence.py --smoke`：两轮有效样例通过；把第二轮降至47,999帧后按预期拒绝。静态合同检查通过，覆盖调用先后、WASAPI step 环境、exclusive output、always 校验/上传、固定两轮阈值和最终 gate 依赖。没有运行 C++、renderer、SDL、WASAPI、Sunshine/Moonlight 或媒体程序。

## 行尾、工作树与 hosted 状态

当前 workflow 为1354行，1354个 LF、0个 CRLF、0个孤立 CR；task212 记录的修改前快照为1242个 LF、0个 CRLF。当前文件相对 HEAD 的整体差异包含此前 dirty 改动，`git diff --check -- .github/workflows/media-control2.yml` 通过。Oreach 当前 `dev2` 工作树本来就有多项并行修改；本复审没有更改源码、workflow 或 task212 文件。

复审期间第一次执行临时内联 fixture 时遗漏将 cwd 切至临时目录，因而在忽略的 `build/media-stereo-zero-evidence/` 写入了两份测试 JSON。它们带有唯一夹具标记（source SHA 为全 `a`、run id `12345`）；确认目录只含这两份夹具文件后，已逐个删除并移除空的目标目录，保留原有 `build/` 父目录。之后所有 fixture 均在临时目录通过；最终检查未发现该路径残留，tracked 源码仍保持原状态。

`gh run list` 对基线 SHA `1cbb1e1acf917f9a0896277d843d7349915b8313` 的 `media-control2.yml` 返回空列表。task212 workflow 改动尚未进入新提交 SHA，本次没有提交、推送或触发 Actions。因此 Windows hosted stereo 两轮、artifact 和 `windows-media-gate` 的真实验收仍待整合到新 SHA 后运行。
