# 333：正式根状态订阅修复

方案已在333任务文件保存。已完整读取310证据报告和两处正式源码；当前Oreach4e87e8d8d58503378e53e4d22c9e65d9f629e328，工作树干净。两处声明使用委托，实际消费在根SideEffect与内层lambda；依据310两次云端234份真实状态观测，需要根立即读取State.value才能持续触发外层applySnapshot。

仅将DesktopApp.kt:28与PhoneShell.kt:80改为根内`.collectAsState().value`，保持现有所有挂载和系统设置。LF/diff与精确两行写集检查，本机不编译。云端完整预览和真实根重组回归待新候选。

提交：`0d2521723432a8b215d7d31fcf81f1d227b0beda`，已推送Oreach dev。改动恰为两文件各一行，独立真实根回归由334工作树实现。
