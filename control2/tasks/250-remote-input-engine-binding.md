# 250：共享远控输入接现有 media.input 合同

主代理执行，源码UI工作树。已阅读冻结engine/media-api/src/input.rs、MediaStore/MediaState、两端ClientInputMapper/DesktopInputMapper与240 UiActions。保持native/ABI不动；不修改243正在编写的session/keymap或245/246页面。范围ui/integration/UiContract.kt、UiActions.kt、UiRuntime.kt及新增UiInputSender.kt、独立commonTest/ui/inputbinding。先任务后实现，CLOUD-ONLY。

方案：UiAction.SendInput携带明确MediaTarget，UiInput补鼠标按钮、滚轮和相对像素事件。新串行输入适配器将物理键名/文本/鼠标转换成既有media.input JSON，保持media_id/generation并逐批校验schema_version和accepted_count；只接受当前真实客户端首帧/控制授权且inputEnabled。观看模式拒绝下发，释放事件允许清理已持有状态；新会话拒绝旧目标，不能把延迟按键送进新会话。文本按Unicode边界分块，组合键修饰位和extended依现有平台mapper；失败释放并请求停止，避免卡键。

最终243完成后由主代理把RemoteInputEvent映射到UiInput，正式两端挂载原型远控组件；这步不向运行代理发送消息。输入发送结果必须回填，不能仅echo。临时Python AST/冻结schema与键位覆盖检查；Kotlin定向测试fake Engine验证真实序列化、generation/观看拒绝、完整接收、Unicode与释放，云端运行。本机不运行Kotlin或媒体。
