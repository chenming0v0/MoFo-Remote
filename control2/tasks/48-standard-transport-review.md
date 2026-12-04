> 最新执行约束：先读 `control2/CLOUD-ONLY.md`，禁止本机安装/运行/调试任何媒体程序，包括将本机注册为CI runner。

# 48：标准传输独立审查
工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)，仅只读源码，报告可写control2/reports/48-standard-transport-review.md，临时脚本写fastctx当前会话scratch。不要修改仓库业务文件、Git写、派/联系其他代理；不得本地编译。先完整读取35报告、35执行任务、Ornova spec/v0.2.md及当前impl传输/identity/invite和Oreach engine core/mini/ffi相关改动。当前Ornova e64dd0b、Oreach即将集成35。

要求审查真实密码边界、邀请授权一次性消费、证书长期身份绑定、同步runtime取消/超时与资源回收、候选同socket、半帧/流控制。沿官方已下载quinn/rustls/rcgen源码核对版本API。重点兼容性和真实可触发失败，不做理论攻击大礼包；按严重度列路径/行号/复现。必须编写临时验证脚本重现可静态执行问题；需要编译的Rust复现写到scratch并给主代理云端命令，不能在本地编译运行。不要把未实现媒体DATAGRAM作为安全缺陷，它另有后续任务；但指出准确需扩展接口。
只读审查期间主代理可能修云端编译/提交，上报告需写读取commit和工作区状态，禁止阻止其他独占owner推进。给通过项及具体问题，不把静态检查当网络测试结果。
