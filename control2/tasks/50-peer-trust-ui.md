> 最新执行约束：先读 `control2/CLOUD-ONLY.md`，禁止本机安装/运行/调试任何媒体程序，包括将本机注册为CI runner。

# 50：共享界面设备配对信任持久化

根 C:/Users/HEI/Desktop/MoFo-Remote(2)，读取35/40报告、UI-REQUIREMENTS、实际commonMain/domain/ConnectionStore、DeviceLibrary和SecretStore。用户已授权直接实现。唯一可写：Oreach app/src/commonMain的domain/PeerTrustStore.kt、ConnectionStore.kt、ConnectionState.kt、DeviceLibrary.kt、ui/ConnectionScreens.kt、ui/SavedDevices.kt，以及commonTest相应配对信任测试；App.kt仅构造ConnectionStore传入SecretStore的注入（保持其他结构）。报告control2/reports/50-peer-trust-ui.md。不要改Routes/AccountStore/主题/EnginePort/平台层/原型。47独占原型，49正写core/后端线路；不联络代理。

目标：首次连接验证后显示对端身份并允许用户明确记住，安全存储已认证peer_public_key；后续从当前选定设备记录取得pin，在connect/listen实际传expected_peer_public_key。不得只根据新邀请自报device_id查找空记录，造成换公钥逃过检查。按profile/手动命名空间与用户选定设备隔离。发生identity_changed必须用户显式重新配对才能替换；失败/取消/未认证响应不写信任。旧身份恢复仍沿identity-pkcs8原key。

必须支持选择历史/收藏设备时真正携带设备记录信任，不只文本ID；可在ConnectionStore选择设备上下文方法并由现有onAssist注入，若需要App.kt该局部接线允许。首次空邀请/无登录按真实提示，不加入mock。连接成功字段要求protocol ornova/0.2/transport quic-v1/public key合法；长邀请允许新协议24KiB，与引擎一致（当前UI16KiB上限偏小）。

保持Application controller生命周期和34个现有共享测试，新增有意义测试覆盖首次未记住、明确记住后pin入真实payload、伪换device_id但已选记录仍pin、跨profile隔离、失败不覆盖、重新配对确认。只编写测试不本机执行Kotlin；主代理云端跑。不得Git写、本地编译、派/联系其他代理；shell只fastctx。先方案/源码/diff行尾，专业中文注释，模块化。
