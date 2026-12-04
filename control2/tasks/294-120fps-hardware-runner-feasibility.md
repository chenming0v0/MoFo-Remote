# 294：真实120 FPS与合规VDD云端验收环境可行性

## 目标与用户要求

辰林要求把 Moonlight 视频解码继续改好，并确认视频至少达到目标高帧率；当前已有的 Windows runner 只证明30 FPS软件解码。本任务只读核实能否通过现有 GitHub-hosted 或已配置的专属云端环境，对当前 Oreach 源码取得真实120 FPS解码/呈现及硬件解码、合规虚拟显示设备证据。

## 基线与材料

- 主仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；Oreach：`.../Chenova-Oreach`。
- 先读取本任务、`control2/CLOUD-ONLY.md`、最新 `STATE.md`、`reports/283-moonlight-windows-current-audit.md`、`reports/271-native-decoder-success-evidence.json`、`tasks/266-formal-windows-test-gate.md`、`tasks/155-virtual-display-hosted-runner-policy.md`及相关 `media-control2.yml`/`virtual-display-control2.yml` 作业。
- 当前Oreach本地dev基线在审计启动时读取；最新 Windows帧身份修复提交 `c9a966a` 尚无云端Windows验证。

## 边界

只读审计并仅写父仓报告 `control2/reports/294-120fps-hardware-runner-feasibility.md`。不改代码、workflow、runner注册、组织设置、设备策略、秘密或云资源；不推送、不dispatch、不注册本机/个人runner，不关闭安全门禁，不下载/安装运行媒体、驱动或应用。不得输出runner secret、token或private key。

## 审计步骤

1. 从实际 workflow 确认当前 Windows native/media/VDD 作业的 runner labels、屏幕捕获、物理GPU检测、硬件解码选择、刷新率协商、present统计以及测试通过条件。以 `46690853822` 的精确run/attempt/artifact结论为证据，不混用其他SHA。
2. 只读检查GitHub Actions repository/org runner inventory与可见labels/runner groups。若API权限不足，记录准确HTTP/权限失败，不把“看不到”推断为“没有”。不要查询或输出secrets。
3. 核对当前标准 `windows-2022` runner的Hyper-V虚拟显示与`testsigning`策略门禁，以及已知VDD作业为何拒绝安装；确认是否存在无需关闭Secure Boot/签名检查的合规环境。
4. 以官方GitHub文档/实际组织runner清单评估可用候选（标准hosted、大型runner、预先批准的专属云runner），记录OS、GPU/D3D11VA或DXVA2可见性、实际刷新率/显示适配器和成本/权限前置条件。假设不得记作已可用环境。
5. 给出精确的最小验收run方案：同SHA源码、B-frame素材、稳定至少10秒的`frames_decoded`与实际presented间隔统计，证明`decoded>0`、`presented>0`、实测≥120 FPS、D3D11VA/DXVA2实际选中、渲染器不丢帧；如目标终端为Android，单列真机/硬件MediaCodec条件。保留现有全部门禁，不把软件30fps smoke称为通过。
6. 明确标注已证明、可获取但未授权、当前没有证据或因权限看不到的项目；只建议现实可行的下一步，务实审查。

## 交付

报告须写明各来源路径/run/artifact/权限结果、候选环境矩阵、当前能达到的性能证据边界，以及能否在现有已授权runner上完成120 FPS/VDD验收。给出需要用户或管理员实际提供的外部前置条件（如果确实存在），不进行任何不可逆资源操作；不得派生子代理。
