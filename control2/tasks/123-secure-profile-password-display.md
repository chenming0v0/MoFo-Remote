# 任务 123：按服务器隔离的加密密码展示

## 用户要求与决议

用户最新要求“我的”页面按官方账号 > 用户自建服务器账号 > Tailscale 身份展示；自建账号显示其用户名与密码，官方账号显示官方账号凭据，Tailscale 仅显示实际身份名。既有 Oreach Issue #4 曾规定密码只用于单次登录、不持久化；此处以用户最新明确要求为准，但账号密码只能放入现有平台加密 `SecretStore`，界面默认遮蔽且必须由用户主动点击显示。禁止明文偏好、日志、测试快照、issue、报告和普通文件。

## 工作根与先读

`C:/Users/HEI/Desktop/MoFo-Remote(2)`；只改根 `control2/DECISIONS.md`/Issue 和 Oreach `dev2`。先读 `AGENTS.md`（若存在）、任务/报告119、Oreach Issue #4、`DECISIONS.md`、`AccountStore.kt`、`AccountState.kt`、`ServerProfiles.kt`、`AccountScreen.kt`、`MineScreen.kt`、Android `KeystoreSecretStore.kt`、Windows `DpapiSecretStore.kt`、相关 `AccountStoreTest`/`AccountLogoutTest`/`MultiAccountTest`。检查当前 git 状态与目标文件换行；先在任务写入实施方案，再实现。

## 独占写入范围

- `Chenova-Oreach/app/src/commonMain/**` 中上述账号/身份/我的界面直接相关模块
- `Chenova-Oreach/app/src/commonTest/**` 中账号凭据回归
- 根 `control2/DECISIONS.md`、Oreach `control2/tasks/123-secure-profile-password-display.md` 与 `control2/reports/123-secure-profile-password-display.md`
- GitHub `chenming0v0/Chenova-Oreach` Issue #4：更新规则正文/追加决议注释

不得修改 Android/Windows `SecretStore` 加密实现、Engine/FFI/API、预览仓、workflow、其它平台或其它代理文件；不提交/推送，不派生代理。

## 实施与验收

1. 核实现有 Android Keystore AES-GCM 与 Windows DPAPI `SecretStore` 实现后，在 profile 隔离的 key（例如 `profile-<id>-password`）保存密码；只在 `/v0/auth/login` 响应完整通过并确认身份后持久化。不可将密码并入 profile JSON、token、普通设置或共享状态的持久数据。
2. 用户点击“我的”展示身份后显示用户名和密码状态；密码默认遮蔽，设置明确的眼睛按钮才显当前来源 profile 的密码。Tailscale 没有账号密码时仅显示身份名与“无密码凭据”。老版本只有 token、没有已存密码时显示“密码未保存，可重新登录保存”，不得生成假密码。
3. 切换展示来源必须联动该来源各自 profile 密码；官方、自建与多个自建 profile 不能串值。注销和删除 profile 必须删对应密码；改变自建服务器地址/证书/信任配置时按现有 token 失效规则清掉密码。账号 token 与用户名身份状态保持现有隔离语义。
4. `MineScreen` 离开/遮蔽身份、切换来源、退出或删除账号后应清空内存中的已显示密码；未主动点击时不把密码加载到 UI state。无密码身份、缺失 legacy 密码和登录失败的状态均需可读且无假成功。
5. 补 commonTest：登录成功按 profile 保存；无效登录不保存/覆盖；不同 profile 互相隔离；logout/remove/trust-change 清除对应密码但不清其他服务器密码；官方/自建展示选对密码；Tailscale 不读服务器密码；默认隐藏与主动 reveal/hide 生命周期。测试不得把明文写入快照或日志。
6. 在 `DECISIONS.md` 新增 D019，说明这是用户对原“不持久化密码”规则的显式覆盖，密码只存在 Android Keystore AES-GCM / Windows DPAPI 保护的 `SecretStore`，展示默认隐藏、显式显示、注销/移除清除。更新 Issue #4 的正文或追加 comment 同步同一决定；不在 Issue 中写测试密码。
7. 仅做限定 Kotlin 静态检查、轻量逻辑复现、UTF-8/LF 与 diff 检查；禁止本机 Gradle/Kotlin/Compose、应用、Android、浏览器、媒体、Sunshine/Moonlight、模拟器、驱动和编译。报告列 exact file list、profile 状态行为与 hosted shared-ui CI 重跑条件。

## 实施方案（先行锁定）

1. 在 `ProfileRepository` 增加 profile 专属密码 key `profile-<id>-password` 的读写与删除；本地令牌清理一并删除同 profile 密码。服务器编辑保留原 profile ID，因此地址、证书或指纹变化会清除旧凭据。Android Keystore AES-GCM 和 Windows 当前用户 DPAPI 的现有 `SecretStore` 已按 key 加密隔离，无需修改平台实现。
2. `AccountStore.login` 仅在登录响应、Bearer 类型、过期时间和账号身份字段全部通过校验后，才把密码写入对应 profile 的 `SecretStore`，随后接受身份。失败响应不写入或覆盖已存密码；成功登录刷新该 profile 密码。
3. 新增一次性异步读取入口，只允许读取当前有效且当前展示的官方/自建 profile 密码；Tailscale 返回无密码凭据且不访问服务器密码 key。返回内容只交给“我的”页面的临时显隐状态，不加入 `AccountState`、profile JSON、设置或诊断信息。身份 ID、账号变更代数不匹配时丢弃迟到结果。
4. “我的”默认显示用户名和“密码默认隐藏”状态，不读取或伪造密码值；只有点击“显示密码”才读加密存储。隐藏、展示身份切换、退出/移除/信任变更或离开页面时清空页面持有的明文。首次查看发现老版本没有密码时显示“密码未保存，可重新登录保存”。
5. commonTest 覆盖登录保存与失败不覆盖、跨 profile 隔离、官方/自建选择、Tailscale 不读取服务器凭据、注销/移除/信任变更清除、legacy 缺失提示，以及默认隐藏/显式显示/隐藏/身份切换重置。测试桩中的凭据仅驻留内存，不输出日志或快照。
6. 在根 `DECISIONS.md` 追加 D019；更新 Oreach Issue #4 正文并追加简短决议评论，明确该决定覆盖早先“不持久化密码”表述。随后写执行报告与本任务静态验证和 hosted shared-ui CI 待验条件。

## 执行状态

本地共享层实现、commonTest 用例、D019 和 Issue #4 同步已完成。仅完成静态检查；受本任务限制，commonTest、Compose/平台编译和 hosted CI 均待 GitHub `dev2` 上包含本次源码的 SHA 验收。具体结果、文件清单和运行条件见 `control2/reports/123-secure-profile-password-display.md`。未提交或推送。

## 务实原则

只增加用户明确要求且保护实际账号体验所需的 credential persistence；复用已有加密 SecretStore，不引入新密钥算法、明文备份机制或第二套账号模型。
