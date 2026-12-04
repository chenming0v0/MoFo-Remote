# 第二轮：CF 控制面和 OpenAPI 正式契约

工作根目录 C:/Users/HEI/Desktop/MoFo-Remote(2)。先完整读取 PLAN.md、control2/DECISIONS.md、IMPLEMENTATION-CONTRACT.md、reports/03-cf-explore.md、reports/07-openapi-plan.md 与 contracts/openapi.planned.yaml。用户要求后端 API 用开放格式 openapi.yaml，不写重复对接文档。主代理已授权实现，不需询问。

你独占 Chenova-Onexus/cf-edge/**、Chenova-Onexus/openapi.yaml、Chenova-Onexus/.github/workflows/cf-control2.yml、Chenova-Onexus/webui/**、Chenova-Onexus/scripts/verify_openapi.py；不得改server/tui或根Cargo。当前dev2；主代理负责Git/Issues/发布，禁止切分支/提交/推送。不要调用子代理，不要打扰其他代理。所有shell用fastctx on hei1491，fastctx view绝对路径；functions.exec首行 // @exec: {"max_output_tokens": 60000}。

根据规划实现实际的首版共同API：/v0/health、capabilities、auth/register/login/logout、account、device_challenges、devices创建/列表/详情/改名/撤销/lease、mailbox、sessions创建/列表/详情/accept/reject/candidates/close。支持账号与设备分离token、设备签名challenge、同账号权限约束、一次会话有效期和原子状态变更。register首次部署可配置邀请码，未配置时默认关闭注册，部署配置显式设置open方可开放。密码采用报告scrypt参数，D1持久化hash/会话/设备/信令；KV只读公开配置。鉴权/响应严格遵循共享OpenAPI草案schema，/v0/auth/password 与管理员/relay/punch-grants可以留为未来，不放到正式openapi。capabilities如实返回功能。/v0/sessions通路服务只协调公钥和候选，真正E2E握手由Ornova。

正式openapi.yaml由你从草案裁剪并标明implemented的这些路径，保留完整被引用schema及operationId，按用户要求不再另写API对接文档。Rust实现代理将读相同草案做上述同一集合；字段不可随意改，必要差异在实现报告注明。

Workers使用D1 prepared statements、DB batch/条件更新确保token撤销/accept竞争正确；鉴权实时状态不能放KV。输入大小限制、需要的限频、固定TTL/资源上限。浏览器CORS默认同源或配置白名单。设备公钥只能公钥，账号和设备scope互相限制。不要部署生产或自动创建CF资源，本轮交付可部署包与迁移。

webui做轻量静态HTML/CSS/JS管理入口，可查看capabilities、登录与自己设备/会话；同一套文件由Rust内嵌/CF Pages部署。token只在会话内存，避免XSS危险innerHTML；HTTPS固定、可选择API URL；所有API来自openapi。用户视觉为中文并清楚显示控制面状态。

云端cf-control2.yml包含 branch-policy（PR仅同仓dev2→main2），push仅dev2/main2。Node24.22.3、报告已核实TS/Wrangler/Vitest组合、固定依赖，云端生成package-lock上传作为artifact供主代理回填，后续npm ci。至少真实workerd+D1注册登录、跨账户拒绝、设备挑战验签、租约、会话批准、token撤销、TTL的测试；OpenAPI lint并以schema验证响应。构建wrangler deploy --dry-run 输出dist CF包（不上传生产）、迁移、webui、openapi、许可/对应源文件、SHA256SUMS。no-files-found必须error。

禁止本地任何npm/cargo/gradle编译测试；可静态校验。不要削弱密码哈希来适配免费计划。写code comments中文、SPDX，模块化。完成后写 control2/reports/16-cf-implementation.md（具体文件/真实能力/CI命令/待集成差异），最终报告。报告只报现实会发生的问题，不纠缠理论边角。
