# 81：GitHub Windows云端真实音频环境

工作根C:/Users/HEI/Desktop/MoFo-Remote(2)，只dev2，对照组，禁止触碰main/dev或另一目录。先读CLOUD-ONLY.md、control2/DECISIONS.md、本任务；先写方案、读现有源码和diff/CRLF再编辑。任务已经授权，无需询问。不得联系/派遣其他代理，不得Git暂存/提交/推送。所有编译/运行/驱动安装只能由GitHub云端workflow进行，本机仅编辑/静态/下载/hash；不可本机执行音频设备探测、应用、驱动、模拟器、runner。

背景：Oreach媒体正在修Sunshine Windows/Android编译，真实hosted run46258739678探测文件 .local/control2-ci/hosted-session-46258739678/media-hosted-session/windows-session.json 显示session2 interactive=true、DISPLAY1 1024x768，但sound_devices=[]，AudioEndpointBuilder/Audiosrv stopped。不要泛称云端没有交互桌面。

目标：交付独立、真正GitHub托管Windows音频环境验收workflow和脚本，能够安装可信现成虚拟音频测试工具、启动音频服务、查询真实WASAPI渲染/采集端点、播放动态nonce音调并真实回录验证，记录频率/幅度/时长证据，失败必须红。此任务为媒体矩阵提供基础，不宣称Sunshine端到端音频已完成。尝试成熟现有签名工具，不能自造驱动/自签冒充正式签名；不得关闭安全或导入任意根证书绕过验证。需要重启而云端无法持续应明确报告，不skip成功。

已只读下载官方VB-CABLE zip .local/control2-ci/audio-source/VBCABLE_Driver_Pack46.zip；官方URL https://download.vb-audio.com/Download_CABLE/VBCABLE_Driver_Pack46.zip，SHA256 bc44e8974191a5a2427d6c979e2dab08dbb09925f3f435dfa2f0ba3e45b6eb90，size1324680。readme、manual.pdf、licensing.html、cable-page.html均同目录。只考虑临时云端测试工具，不放入产品Release；核实官方许可再用。官方论坛 https://forum.vb-audio.com/viewtopic.php?t=1766 曾描述-i -y，需自己核对并设计签名校验。也可调查更合适的成熟开源工具，必须固定来源/hash/许可，重要决定写报告供主代理Issue登记。独立官方源可web检索，不依赖非官方脚本。

独占root目录 .github/workflows/cloud-windows-audio-control2.yml、scripts/cloud_audio/**、control2/reports/81-cloud-windows-audio-environment.md；不改Oreach任何文件、prototype workflow（80）、其他代理文件。C#/PowerShell/Python脚本模块化，运行脚本明确验证GITHUB_ACTIONS与RUNNER_ENVIRONMENT。要保存工具原始签名/端点/服务/回录日志，绑定Git SHA/run_id/attempt，禁止保存任何secret。包含最小真实acceptance和机器结果；本机只AST/YAML/bash-n等静态解析，不执行音频逻辑或编译。

最终报告精确路径、必要的主代理dispatch命令、云端待验和限制。务实原则，只处理现实相关问题，不套娃；不要捆绑Windows驱动进发行包，不用rm -rf。
