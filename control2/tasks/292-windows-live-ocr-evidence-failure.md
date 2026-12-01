# 292：Windows 真实交互 OCR 失败与证据封存修复

## 目标与当前授权

辰林要求继续完成月光解码和云端验收。本任务基于 Windows 审计283发现的同 SHA 真实失败，修复可复现的 live OCR 诊断/证据封存故障，不得降低交互门槛。

## 已知云端证据

- Oreach run `46690853822`，attempt 1，source SHA `d3fcf573ca8416e44eca09e63795bf5c091f6446`，最终 failure。
- job `142822418713`（`interactive`）的 `Prepare hosted desktop, audio endpoint and fixed OCR` 成功，`Run real Windows loopback and live interaction` 失败，最后验证准确报告 `real interactive media test did not pass` 与 `full native loopback evidence is not passed`。
- `tests/media/windows-client/run_live_cloud.py` 中实际 Tesseract OCR 进程退出码为1；probe已确认 Tesseract 5.5.0 和 eng model可用，但该OCR调用没有保存 stderr，无法区分真实识别失败、命令/图像参数错误或运行环境问题。此前 OS 真实点击、文本输入和BMP读回已有部分通过证据。
- artifact `media-interactive-evidence-46690853822-1` ID `15514839560`，报告 SHA清单缺失两个隐藏实体（`tooling/source/.gitignore`、`tooling/source/docs/.readthedocs.yaml`），workflow upload未包括隐藏文件，包内另有 `tooling/SHA256SUMS`。
- 详见 `control2/reports/283-moonlight-windows-current-audit.md`，不得重复旧 run `46660930296`。

## worktree与独占写入

在 Oreach当前本地`dev`精确HEAD上创建：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-292-windows-live-ocr`，分支`codex/oreach-windows-live-ocr-evidence`。

允许写入：
- `tests/media/windows-client/**` 中最少的 live runner / targeted Python test路径；
- `.github/workflows/media-control2.yml` 中当前 interactive evidence 上传配置（只在确认 hidden-file 缺口后改）；
- 父仓报告 `control2/reports/292-windows-live-ocr-evidence-failure.md`。

不得改生产解码器/ABI、其它workflows、Android、Ornova/Onexus、依赖锁、测试成功标准、OCR匹配规则、输入/渲染断言或截图数量。不得推送或dispatch。

## 执行顺序

1. 读取本任务、报告283、CLOUD-ONLY及当前相关workflow和`run_live_cloud.py`。核对 worktree HEAD/diff、行尾和真实路径 owner；将方案、预计修改路径、基线和LF记录到报告后再编辑。
2. 下载仅上述同SHA交互artifact，并核对run/attempt/SHA、artifact digest、内部manifest。查看live-evidence、截图和可用OCR日志。复核失败命令参数与Tesseract默认输出语义，定位exit 1的具体原因；不得在本机运行Tesseract/应用/媒体。
3. 若根因是证据不足，增加失败也保留的OCR stdout/stderr、命令参数（不含凭证）、返回码和输入图片SHA；确保最后验证失败且不得伪报passed。若有明确可修的真实 harness错误则最小修复，并以纯Python临时夹具复现OCR非零返回与失败证据保留。若只说明当前像素识别不匹配，则保留严格失败、记录确切图片与识别输出，不能自动重试/接受空OCR。
4. 针对SHA清单确认上传步骤是否缺`include-hidden-files: true`，只在确保安全且隐藏测试凭据不被收集的前提下修。不得公开private-host、秘密或runner临时敏感文件；构造临时目录夹具核对清单实体集与upload glob。
5. 保留测试完整两轮连接、OS输入、截图OCR与状态门禁。执行必要Python静态/临时fixture、YAML/路径/LF/git diff检查，不运行本地Windows媒体或浏览器。
6. 精确路径commit --only，不推送。报告写源SHA、run/artifact、实际根因、变更/验证、commit SHA以及同SHA cloud rerun待办。不要派生子代理或联系其它运行代理。
