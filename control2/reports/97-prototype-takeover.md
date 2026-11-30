# 97：接手共源 UI 原型云端修复准备

日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 实施方案与接手基线

本任务独占 `design-preview/**`，包括 `qa/geometry.mjs` 与 `qa/geometry.test.mjs`；只读 `Chenova-Oreach/app/src/commonMain`，不修改生产 UI、平台源码、仓库根 workflow 或其他任务路径。

修改源码前先完整阅读共同交接要求、`CLOUD-ONLY.md`、任务97、`UI-REQUIREMENTS.md`、报告80/85/86/90。按如下顺序执行：继承并审查90留下的18份预览文件；核对生产共源DTO、媒体接口和按钮操作；通过只读GitHub日志定位已有失败；只在预览独占目录修复有直接云端证据的断点；最后复核差异、换行、静态合同和数量门禁。没有运行本机 Node、Gradle、浏览器、Playwright、应用或媒体测试。

根仓开工 HEAD 为 `0111f9b011de7e3e4ef966f01d7563d6e9d1efe8`，Oreach 工作树 HEAD 为 `905133a66cc9fc68b2c54139bc855f1654424cba`，根仓当前 Oreach gitlink 为 `ac7ff0088572f54b6c7a04ffa74317a8f1e9a164`。目录中还有其他任务的并行改动；本任务未清理、覆盖或计入它们。报告90的18份原型文件全部继承，未重做其共源适配和交互实现。

编辑前对 `design-preview` 执行 `git diff --check`，结果通过；当时18份继承文件均为 UTF-8/LF、无 BOM、无尾随空白并有末尾换行。

## 云端失败证据与实际断点

只读检查 GitHub Actions run [46281530828](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46281530828)。run 的根仓 SHA 是 `0111f9b011de7e3e4ef966f01d7563d6e9d1efe8`，事件为 `pull_request`，workflow 为 `Control2 shared UI prototype`。日志显示几何回归步骤与 Wasm 构建步骤成功；当时执行的旧 Playwright 集合为31组，30组通过、1组失败。失败发生在 `accounts.spec.mjs:8` 的 Windows“四导航、在线离线设备、分页与收藏”场景，准确错误为“滚轮未移动目标区域”。

失败目标是窗口底边的离线设备卡：可见框为 `y=888, height=12`，剪裁框也是 `y=888..900`；滚动区域覆盖正文 `y=126..900`。卡片前有可见同列内容、后面没有同列内容，目标应向下滚动进入视口。旧 `geometry.mjs` 用目标自身与所有祖先求交后的剪裁框判断方向；剪裁顶部恰好等于目标顶部，于是“靠顶部向上”的分支覆盖了“位于滚动区底部应向下”的真实方向，最后发出 `direction=-1`，连续三次未移动后失败。run 日志附带的完整几何对象确认轮点命中 Canvas，问题出在方向推断，不是按钮缺失或轮点落到外框。

该 run 是旧31组集合在根 SHA 上的证据，早于本地未提交的90交接改动；它只用于定位共享几何辅助中仍存在的实际底边断点，不代表当前41组源码已在云端通过。包含本次修复的文件尚未进入任何已运行的新SHA。

## 修复内容与接口接缝

`design-preview/qa/geometry.mjs` 现在用目标可见框相对实际滚动区域上下边缘的位置判定部分裁剪方向。位于滚动区上边缘时向上滚动，位于下边缘时向下滚动；目标可见框同时贴住两边时保留同列文档顺序结果。这样不会再把目标本身仅露出的矩形当成完整滚动视口。

`design-preview/qa/geometry.test.mjs` 在既有“边缘13px控件”回归内加入云端失败的精确边界：整宽目标只在窗口底部露出12px，语义父节点同样被裁成12px，断言剪裁框位置和滚动方向为向下。该断言扩展已有回归，没有增加或删除测试组，也未改变双列、离屏定位及向上滚动断言。

90交接的正式共源适配已对照当前 `commonMain` 复核：合同覆盖43份文件，SHA与源码一致；本次没有改合同或生产源。媒体合同继续沿用 `MediaAuthorization` 原八个位置字段及末尾默认的 `source`、`tailnet`，Tailnet route 使用 `requested_grant=media_session`、TCP、默认端口46980、30秒期限和再次确认的 `user_confirmed=true`。演示端接收 sessions/listen/get/accept/reject/cancel/stop，client route 消费后不得重用；host 必须先明确监听，再按 session/revision/stable peer 明确批准。登录本身不会监听或批准。

预览中的真实共源UI仍采用演示port：client批准后只显示等待首帧，host只显示等待系统权限；DTO带 `prototype_demo`、`demo=true`、`real_media_evidence=false`。媒体帧数和音频帧数固定为0，呈现时钟为空，事件列表为空。旧TS诊断合同仍是 `transport_ready` 且 `media_ready=false`。账户身份优先级、深色miuix卡片和四导航遵循 `UI-REQUIREMENTS.md`，未因媒体演示改变正式源码或实际网络能力。

## QA数量与静态结果

当前源码定义及打包门禁的数量如下：

| 项目 | 数量 | 核对结果 |
|---|---:|---|
| 原交互组 | 31 | accounts 10、control-plane 8、preview 7、tailscale 6 |
| Tailnet媒体交互 | 10 | 5种每平台场景：申请/取消/刷新后重确认、client拒绝、client到期、host批准、host拒绝 |
| Playwright动作日志 | 41 | `verify_qa.py` 要求恰好41份；40组须有真实Canvas交互，另1组外框场景须有双平台截图 |
| 几何回归 | 8 | 4个历史trace夹具和4个针对性场景；本次在原场景中增加断言，数量保持8 |
| 截图 | 每平台56 | 原47个场景加9个Tailnet媒体场景；Windows 1440×900、Android 390×844 |

实施后已执行 `python -B design-preview/scripts/preflight.py`：Gradle wrapper固定校验通过，43份 `commonMain` 合同及85接口/演示适配门禁通过，共源 Kotlin 文件摘要为 `7e8bca7becfd0d27c86ec0c4b001ae69b047def60a911a04e98632f8eb6d5540`。Python静态复核检查了20份当前 `design-preview` 改动/新增文件的UTF-8、LF、末尾换行、尾随空白、JSON与Python AST；交互、几何和截图清单计数通过。`git diff --check -- design-preview` 通过。

合同文件 SHA-256：`c246b6697abb93a9914dda3c4c8205a97e7ef75eefd6beda4b933b87f15b0fc8`。

本次修复文件 SHA-256：

| 文件 | SHA-256 |
|---|---|
| `design-preview/qa/geometry.mjs` | `afd48b8fce40bfba549d1a2dfe8d2c58eecfef427ecd2f5d673915e31d7a3b6f` |
| `design-preview/qa/geometry.test.mjs` | `0a7ec5df5c0f50ff5aa3f70bf118ca04e67f7893d603aa78188fb0e92b2aad04` |

以上静态检查不执行JavaScript测试，也不构成修复后的几何或Playwright通过结果。没有下载或启动预览包，没有执行本机应用、媒体或浏览器。

## 精确文件与云端待验

本任务新增改动仅限：

- `design-preview/qa/geometry.mjs`
- `design-preview/qa/geometry.test.mjs`
- `control2/reports/97-prototype-takeover.md`（本报告）

90交回的另外18份原型文件及其SHA和完整路径见 `control2/reports/90-prototype-tailnet-sync.md`，本任务继承后未重复实现。本任务只修改两个QA几何文件，没有修改生产逻辑、共源合同或 workflow。

云端真实状态：旧 run46281530828 的几何步骤与 Wasm构建通过；旧31组 Playwright 为30通过、1失败。报告编写期间主集成方已把根仓 HEAD 前进到 `4fc5944a71f6223265d008414c8d8e3d6bae5131`，并启动 run [46285429319](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46285429319)。最近一次只读查询显示该 run 仍在进行中：几何回归步骤通过，Wasm构建正在运行。该提交里的 `geometry.mjs` blob 与本报告修复后的工作树文件不同，且该提交尚无 `tailnet-media.spec.mjs`；所以当前 run 不包含本次12px底边修复或90交接新增的10组媒体交互，不能作为本次修复的云端验收。

修复后的两个文件仍是主仓工作树改动，尚无包含它们的提交SHA。待主集成方提交本次原型文件、固定对应Oreach gitlink并在新SHA触发 hosted workflow 后，才能验收41组/8项几何/双平台各56图。推荐沿现有入口执行：

```bash
gh workflow run prototype-control2.yml --repo chenming0v0/MoFo-Remote --ref dev2
gh run list --repo chenming0v0/MoFo-Remote --workflow prototype-control2.yml --limit 5
gh run view <新run-id> --repo chenming0v0/MoFo-Remote --log-failed
```

验收应确认新SHA下8项几何全过、41/41交互无失败/skip/flaky、每平台56张截图齐全并通过finish打包门禁。实际Tailnet网络、双端owner、系统权限、首帧、音频、输入和媒体回收仍由真正云端双端流程验证，原型演示证据不能替代这些结果。

本任务未执行Git写入/提交/推送、workflow触发、外部写入、代理派遣或代理联络。报告记录的待验SHA由主集成方提交后产生；当前没有修复后云端SHA或通过结论。
