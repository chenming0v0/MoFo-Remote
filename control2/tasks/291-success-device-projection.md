# 291：正式 UI 成功注册后设备列表为空的状态链修复

## 用户目标与当前授权

辰林要求继续完成 Oreach 高保真原型差异，并特别说明需由专门子代理逐项比较；当前对话明确授权“继续工作”。本任务聚焦审计报告280记录的阻断差异：8组 success 设备截图中 reference 有设备列表、app 却显示空态，而同组演示 DTO 记录设备注册及设备列表响应成功。

## 证据与仓库

- Oreach：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`，当前本地 `dev` 已包含手机/桌面视觉修正及 Moonlight许可更正；实施时读取最新 `dev` HEAD。
- 原型只读：`C:/Users/HEI/Desktop/MoFo-Remote(3)`。
- 原审图：`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/280-prototype-image-review.md` 第13行及 JSON `control2/reports/280-prototype-image-review.json`。手机深色成功图 app `619a2919-phone-Dark-success-devices-app.png` 同组 DTO `7a9c8a3f-demo-dto.json` 中有成功 `control_plane.register` 和含设备的 `control_plane.list` 响应；同时其它七组深浅主题/横竖屏截图也呈现一致错配。
- 相关正式路径：`app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiProjection.kt`、`ui/phone/PhoneModel.kt`、`ui/desktop/DesktopModel.kt`、`domain/AccountState.kt`、`domain/AccountStore.kt`、注册/设备库 UI actions 与测试。
- 预览 demo、adapter、workflow 不属于正式产品证据；本任务不得修改它们。

## 独立工作树和写入边界

在当前本地 Oreach `dev` 精确 HEAD 上新建隔离 worktree：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-291-device-projection`，分支 `codex/oreach-success-device-projection`。不得在主 Oreach checkout、其它 `.temp`/`.local` worktree 或原型目录内改代码。

允许写入：
- 本任务新建 worktree 中，经源码追踪确认直接相关的正式 `app/src/commonMain/**` 生产实现路径；
- 对应最少的 `app/src/commonTest/**` 测试；
- 父仓 `control2/reports/291-success-device-projection.md`。

不得修改 UI preview/demo adapter、prototype、测试门槛/截图数、认证或账号权限、不相关 Phone/Desktop视觉文件、媒体 ABI、媒体解码链、依赖锁和工作流。只提交精确改动路径，不推送/dispatch。若最终证明仅是preview DTO对接问题而非正式产品状态链缺陷，则只写报告，不提交代码。

## 先审后改方案

开始时必须读取本任务、`CLOUD-ONLY.md`、`STATE.md`、`DECISIONS.md`、报告280及JSON、Oreach相关 `AGENTS.md`、当前注册/设备 domain 与 UiProjection/model源码和对应测试。先在报告写明精确 HEAD、worktree状态、目标源码行为、文件 owner、目标路径、LF/diff 核验及实施方案，再改代码。

追踪真实流程：成功注册响应 → `AccountStore` 更新 `AccountState.controls/servers` → profile/identity 有效期过滤 → `UiProjection` → 手机/桌面 snapshot → `visibleDevices()`。用对应单测或临时内存/Python fixture复现：有效身份+注册成功+list含一台设备时，正式手机和桌面 projection 至少出现该设备；注册失败、未经授权profile、过期身份、list失败/未加载时保持真实空/错误状态，不能伪造成功。查清楚“成功 DTO”是否只是预览demo路径，避免把fixture假象误判成生产缺陷。

若生产状态链存在实际缺陷，先更新报告方案并只修最小 owner 路径；增加能验证状态投影的定向测试。若只是preview协议/adapter丢失数据，则写清准确适配位置和输入输出差异，交由288总审计复核，不得在本任务违规修改preview。

检查提交路径、CRLF/LF、`git diff --check`，用临时Python/源码夹具作逻辑复现；禁止本机Gradle/Kotlin/Java/Android/浏览器/Playwright/媒体。正式测试待主代理统一推送后由GitHub-hosted workflow执行。遵守务实原则，只处理能从真实生产流程复现且实际影响设备显示的问题；不派生代理，不联系其它代理。

## 交付

写父仓 `control2/reports/291-success-device-projection.md`，记录证据对应关系、源码数据链、复现方法及结果、方案、精确路径与验证、提交SHA或无改动结论，以及同SHA云端验收待办。不得推送。
