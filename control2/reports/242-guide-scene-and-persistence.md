# 242：引导场景与持久化适配

独立UI工作树提交 `5fedbdc`（基线53cd29d），尚未集成主dev。

GuideHost现在一次移动一步，先打开对应弹窗，再由既有1400ms布局等待判断目标是否存在，避免设备引导1直接跳到5。返回时缺失目标保持返回方向。新增 `ui/guide/SecretGuideSeenStore.kt`，构造 `SecretGuideSeenStore(secrets: SecretStore)`，实现原有GuideSeenStore，key为ui-guide-seen-v1；重启读取各页已读、reset写空值。切线引导说明同步真实“下次连接/立即切换需重连”语义。

临时脚本主代理scratch/242-guide-fixtures.py抽取实际DEVICE六步，复现旧1→5→6与修复后的完整六步；前进、返回、双向缺失目标序列与存储重置格式通过。UTF-8/LF及限定diff检查通过，未执行Kotlin或应用。

240状态组完成后，主代理仍需把 `rememberGuideRegistry(SecretGuideSeenStore(secrets))` 接到正式PhoneShell/DesktopShell，并在重看入口调用现有GuideController.replay。DesktopGuideSeen内存兼容对象当前保留，不能把新增存储适配器写成已正式持久化。手机页面目标注册、引导挂载和扫码属于后续接线；云端验证device-1→2→3→4→5→6及重启/重看。
