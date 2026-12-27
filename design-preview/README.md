# 辰夕易达双平台共源预览

预览直接编译 Oreach 的全部 `commonMain`和 Compose 原图资源。`platform=android` 调用正式 `PhoneApp`，`platform=windows` 调用正式 `DesktopRoot`；账号、设备、线路、偏好和连接继续走同一 UiRuntime/store。演示响应仅由 EnginePort、SecretStore、MediaPlatformPort 适配器提供，外框及截图持续标明“演示”。

## 入口与参数

在允许应用运行的云端环境，通过 HTTP 打开成功制品中的 `index.html`。首页提供双平台外框，单视口入口为 `app.html`。本机 hei1491 只做源码、Python 静态检查与 Git 操作，不启动预览、Gradle、Node 或 Playwright。

| 参数 | 值与作用 |
| --- | --- |
| `platform` | `android` / `windows`，缺省 windows；明确注入对应本机名和平台，不按宽度猜系统 |
| `scenario` | 默认 `signed-out`；下表列出正式根验收使用的夹具 |
| `theme` | `Dark` / `Light` / `System`；缺省深色。每个视口独立内存存储，刷新恢复选定场景 |
| `entry` | 默认 `app`；`glyphs` 调正式 `PrototypeGlyphGallery`；`images` 展示原图组件 |
| `glyphPage` | 0–12；每页最多6项，覆盖73个Glyph及Android遮罩，各有3 API × 14/24/40dp |
| `guide` | `fresh` 启动首次引导专项；普通手机fixture通过正式SecretStore合同预置已读 |
| `motion` | `still` 使用公共减少动态设置，云端截图默认开启；可移除此值观察正常动效 |
| `framed` | `1` 隐藏外层顶部提示条，水印仍存在，应用逻辑视口尺寸不变 |

示例：`app.html?platform=android&scenario=signed-out&theme=Dark&framed=1`；图集为 `app.html?platform=android&entry=glyphs&glyphPage=0&theme=Light&framed=1`。

## 夹具合同

| 场景 | 数据与可验操作 |
| --- | --- |
| `signed-out` | 官方和家庭服务已配置但未登录；任意非空合成账号密码经过真实登录、校验和注册路径 |
| `success` | 官方+家庭已登录，自动注册本机；首次设备页2在线2离线，家庭过期租约归离线；官方另有分页设备 |
| `multi-identity` | 官方+两个独立自建profile；可再登录TS。不同profile相同设备ID仍隔离 |
| `self-only` / `stale-identity` | 仅家庭有效 / 官方验证失败后从置顶回退家庭 |
| `devices-empty` / `empty` | 账号有效但设备空 / 无自建配置，官方仍可登录 |
| `account-error` / `account-recovery` | 登录持续失败 / 第一次失败、用户重新提交后成功 |
| `password-visibility` | 两个账号各有合成密码，切换身份和重开面板均不展示已保存密码 |
| `tailscale-only` / `tailnet-media` | TS初态未登录；Auth Key请求产生演示身份，远控申请保持等待伙伴批准，用户可取消 |
| `tailnet-media-expired` | 明确发起申请后12秒过期；不产生首帧 |
| `preconnect-approval` | 独立演示验收：真实按钮逐次批准，合成720p30能力拒绝120偏好，返回设备页恢复默认后重新连接与批准；最终等待首帧且confirmed为空 |

适配器只识别官方、家庭和工作室的 `.preview.example.invalid` 来源。未知服务器配置可保存，网络请求明确不可用。TS浏览器授权只返回演示HTTPS URL，保持未登录；Auth Key只使用合成值。令牌、密码、邀请码和批准密钥从DTO/日志脱敏，敏感输入流程关闭自动截图、trace 及录像。

真实设备选择进入 `Discover`；返回的不透明 `route_id`、目标及 `requested_grant=media_session` 原样进入连接请求，并检查 `user_confirmed=true`。Tailnet使用TCP 46980、30秒候选有效期；服务器fixture对媒体请求明确返回unsupported，不模拟服务已提供媒体。媒体快照恒为零帧、零音频、空事件流，`real_media_evidence=false`。原生窗口动作返回明确的浏览器演示不可用结果。

## 云端构建和对照图

在总仓[自动化测试](https://github.com/chenming0v0/MoFo-Remote/actions/workflows/ci.yml)选择 `dev` 和需要的任务。普通推送只检查工作区和子模块，修改桌面音频脚本时另跑采集专项。

| 手动任务 | 云端工作 | 可下载附件 |
| --- | --- | --- |
| 快速预览 | 编译共享界面，整理参考页、许可证和对应源码 | `preview-site`，解压后根目录即为站点 |
| 界面对照图 | 先上传同一份预览站点，再由八台机器各拍两组图 | `preview-site` 和 `preview-comparisons` |

```sh
gh workflow run ci.yml -R chenming0v0/MoFo-Remote --ref dev -f mode=快速预览
```

截图覆盖设备、协助、服务器和我的四页。手机竖屏用深色登录态，横屏用浅色未登录态。桌面标准窗口用浅色登录态，紧凑窗口用深色未登录态。每组包含应用图、参考图、差异图和差异数据。像素差异由人工判断。分片失败时仍可下载站点和已生成的分片。

预览编译使用总仓固定的客户端提交、Node 22.14.0、JDK 21 和 Gradle 9.7.0。账号、授权、连接等业务场景脚本保留供排查，云端截图只运行 `visual.spec.mjs`。真实首帧、输入、声音和原生权限需要在对应平台验证。
