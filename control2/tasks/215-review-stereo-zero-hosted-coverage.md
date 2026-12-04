# 任务215：独立复审 Windows stereo 初始零音量 hosted 覆盖

日期：2026-11-30。目标仓库：`Chenova-Oreach`，分支：`dev2`。复审基线 HEAD：`1cbb1e1acf917f9a0896277d843d7349915b8313`。本任务只读复审，不调用子代理、不改 Oreach 文件、不提交/推送、不触发 GitHub Actions。

## 目标

独立复审 task212 在 `.github/workflows/media-control2.yml` 对 `windows-native` 增加的 stereo 初始零音量 WASAPI renderer/evidence 流程。以 task212 的实施记录和当前具体步骤为范围；将当前 workflow 中早已存在的并行 dirty 改动与本任务新增步骤分开判断。

## 检查范围

- 证据根目录初始化是否只创建父目录；`cloud_checks.py --output` 对 renderer 子目录的独占新建要求是否成立。
- stereo renderer 是否只在 `sdl-audio-setup` 成功后于同一 Windows hosted job 运行，并通过 MSYS2 shell 将 `SDL_AUDIODRIVER=wasapi` 传入 Python 和 renderer。
- `renderer_smoke.cpp` 是否在每轮 setup/start 前设置零音量、启动后恢复、固定运行两轮，并对每轮要求至少 48,000 个实际播放帧；既有 muted/no-device smoke 是否仍先于端点准备。
- `if: always()` 校验与 artifact 上传是否保留成功/失败证据并让失败传到 `windows-native` 和 `windows-media-gate`。
- 对照 `cloud_checks.py`、`verify_evidence.py`、task208/task211 记录；检查行尾与 `git diff --check`。

## 验收方式

仅使用源码读取、Python 标准库静态 fixture 和既有 Python 证据校验器的合成文件夹具。禁止在本机运行 renderer、C++、SDL、WASAPI、Sunshine/Moonlight 或媒体测试。记录 hosted 验收是否已在包含 task212 改动的新 SHA 上完成。
