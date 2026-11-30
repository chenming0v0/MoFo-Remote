# 任务212：补齐 Windows stereo 初始零音量 hosted 验收

日期：2026-11-30。目标仓库：`Chenova-Oreach`，分支：`dev2`。根任务目录：`control2`。

## 问题与证据

task211/report211 确认 task208 的产品逻辑已有 stereo 初始音量 0、`setup/start` 后恢复音量并检查真实播放帧的 renderer 分支，但当前 hosted `windows-native` 只调用默认 muted 模式的 `cloud_checks.py`。独立 SDL 音量 smoke 从 75% 开始，不能覆盖该 stereo 分支，因此该需求尚无同 SHA 的 hosted 验收。

当前 Oreach HEAD 为 `1cbb1e1acf917f9a0896277d843d7349915b8313`，分支为 `dev2`。目标 `media-control2.yml` 已有并行未提交改动，包含独立 `windows-wasapi-tone` job、交互默认值和 gate 调整等；这些既有差异均予保留。本次仅在该 workflow 中增补 stereo smoke、状态验证及独立 artifact。

workflow 修改前行尾检查：1242 个 LF，0 个 CRLF，0 个孤立 CR。当前文件为 LF；修改时保留 LF，避免整文件换行转换。

## 源码与 workflow 调用顺序

- task208/report208 与 `renderer_smoke.cpp` 确认 `cloud_checks.py --audio` 会运行真实 renderer 的 audio 分支两轮；该分支先设音量 0，再执行 audio setup/start，随后恢复到 100%，并由 `verify_evidence.py --smoke` 检查真实音频播放及画面证据。
- `windows-native` 的现有 muted smoke 位于 bundle 构建后、音频端点准备前。该调用保持不变，且不得给它设置 WASAPI。
- 同一 `windows-native` job 的 `Prepare the fixed signed Windows render endpoint`（step id `sdl-audio-setup`）会准备签名音频端点与默认路由。现有 `Run actual SDL and Opus volume, flush and cleanup checks` 单独设置 `SDL_AUDIODRIVER=wasapi`。
- 顶层 `windows-wasapi-tone` 是另一 job/runner，其 WASAPI loopback 录音不能提供给 `windows-native` 使用；新 renderer 必须在 `windows-native` 自己的 `sdl-audio-setup` 成功后执行，并自行设置 `SDL_AUDIODRIVER=wasapi`。
- `cloud_checks.py` 要求其 `--output` 目录不存在，运行期间会保存各子检查日志、`BUILD-INFO.json` 和校验和；因此先创建专属证据根和状态文件，renderer 输出使用根目录下尚不存在的子目录。
- 当前 `windows-media-gate` 已将 `windows-native` 纳入 `needs`，只接受所有依赖 job 为 success。本次不改 gate；令测试/验证步骤非成功即可使 native job 与最终 gate 失败。

## 实施方案

1. 在 `windows-native` 构建前初始化专属目录 `build/media-stereo-zero-evidence/` 和带 source SHA、run id、attempt 的 pending 状态文件；不预建 `renderer/`，以满足 `cloud_checks.py` 的独占新建要求。
2. 在 `sdl-audio-setup` 后、现有 SDL volume smoke 前增加 stereo renderer 步骤。仅当端点准备成功时运行；使用 `msys2 {0}`、`SDL_AUDIODRIVER=wasapi`，将实际 driver 值写入证据日志，并调用 `python -B scripts/media/cloud_checks.py --bundle build/media-release-clients --output build/media-stereo-zero-evidence/renderer --audio`。不加 `continue-on-error`，不调整任何阈值，不触碰原 muted 两轮。
3. 增加 `if: always()` 的证据终态校验，检查端点步骤和 stereo 步骤均 success，且 renderer `BUILD-INFO.json` 标记 `status=passed`、`audio=device-playback-passed`；记录 run identity、结果与错误到证据目录。测试失败、端点失败或 smoke 被跳过均令校验步骤失败。
4. 增加 `if: always()` 的独立上传，将状态、WASAPI driver 记录、renderer 日志、播放/画面证据及 checksum 一并上传；目录在构建前初始化，失败时也保留诊断。
5. 仅新增上述 workflow 步骤，并在 `control2/tasks/212-windows-stereo-zero-hosted-coverage.md`、`control2/reports/212-windows-stereo-zero-hosted-coverage.md` 留记录。保留其他 dirty/staged 文件；不改 C++、测试源码、其它 workflow、根仓状态文件或其它仓库。不提交、不推送、不 dispatch、不调用子代理。

## 本地与 hosted 验收

本机只用 Python 标准库静态 fixture 检查 workflow 中步骤顺序、运行条件、WASAPI 环境作用域、证据目录隔离、always 上传和失败传播；另外检查目标 diff、行尾与 `git diff --check`。不运行本地 C++、SDL、WASAPI、Windows app、Sunshine/Moonlight 或项目测试，也不运行 Cargo/Gradle/Node。

修改后的同一 SHA 必须由 GitHub Actions 实测 `windows-native` 与 `windows-media-gate`：确认 muted 两轮仍在端点准备前运行，stereo audio 两轮仅在真实端点准备成功后启动、初始音量 0 完成 setup/start 后恢复并产生真实播放帧，证据完整上传，且最终 gate 成功。静态 fixture 不替代 hosted 设备验收。

## 实施状态（2026-11-30）

已在 `.github/workflows/media-control2.yml` 增加 stereo 零音量 renderer、source/run 绑定校验与始终上传的独立证据 artifact。逐回合检查 `muted=false` 和至少 48,000 个真实播放帧，并检查 `BUILD-INFO`、WASAPI driver、renderer evidence verifier 与 SHA256SUMS。原有 muted smoke 保持原样。

Python 标准库夹具验证了 workflow 顺序、环境范围、上传与 gate 合同，并覆盖成功、播放帧不足、endpoint 准备失败及 renderer 失败。目标 workflow 的 `git diff --check` 通过，行尾保持 LF（0 CRLF）。本轮未提交、推送、dispatch 或运行 native 项目测试。新 SHA 的 Windows hosted `windows-native` 和 `windows-media-gate` 仍待实测。
