# 255：安全整合原型实现与云端验收

主代理执行。用户授权实施/提交/push，不能clean/reset，保留原43WIP。等待245/246/247/252/253报告全文审阅并关闭，先核对232-ui-preservation.json中主Oreach43文件哈希和53cd29d快照，当前工作树只允许预期改动。

方案：主Oreach的43原件先显式提交原样保存到dev（即使与53快照重复，避免直接丢未提交内容）；再merge独立UI分支。若43文件因同名新增/双方修改产生冲突，逐项验证主侧为已保存原WIP、UI侧为已审阅最终实现，再按UI最终内容解冲突；其他冲突按实际逻辑合并，不全量ours/theirs。原WIP可从独立53及dev保存提交完整找回。不得覆盖代理正在修改的工作树。

随后接桌面SecretGuideSeenStore，按各报告补明确根接口差异，核对全部common Kotlin/资源/source pin/正式Android和desktop入口。共源预览G报告确认后同步根gitlink并更新合同快照。所有编译/程序/截图/媒体均在云端，先真实shared/engine，再media producer与Androidrelease/R8、prototype同尺寸深浅色截图，看到实际结果再宣称完成。workflow成功不代替实际像素审阅/硬件120fps。
