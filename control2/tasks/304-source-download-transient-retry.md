# 304：修复固定上游源码下载的真实 502 中断

辰林授权继续实现与temp隔离工作树。先读本文件、control2/CLOUD-ONLY.md、现有脚本与测试，先写实施方案/HEAD/diff/LF/owner到control2/reports/304-source-download-transient-retry.md。父仓 C:/Users/HEI/Desktop/MoFo-Remote(2)。从 Chenova-Oreach 当前dev建立 .temp/agent-worktrees/oreach-304-source-retry，分支codex/oreach-source-download-retry。

真实证据：Oreach run46710904472 / SHA382b43350e32e66e354c5c3506ae39d35fa9de59 / job142870155897（sources-and-sunshine/source-license），Fetch immutable source trees and licenses在scripts/media/fetch_sources.py的下载urlopen抛HTTP502，导致Sunshine构建链跳过。主代理已保存完整job日志 C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/46710904472-source-license.log（296–322行附近）。旧run的安全/hash/合同检查已通过，失败为下载瞬断。

独占 scripts/media/fetch_sources.py 及这一文件现有/必要新增的纯Python测试。不得改源码锁、上游URL/版本/hash、vendor、ABI、其他脚本或workflow；其他worktree只读。确认下载/缓存现有逻辑后，对可重试瞬时HTTP 429/500/502/503/504和现实连接中断/超时做有界重试，沿用既有信任和完整hash校验。错误不得被标success，404/鉴权和hash不匹配不得换源/跳过，半包不得成为有效cache。兼顾没有Content-Length和中途断开，不写几百行通用网络框架。日志标出组件/attempt/原因，不打印敏感token。

用临时/现有mock Python验证首次502后成功、超过次数失败、不可重试立即失败、部分写入不污染cache、hash不匹配仍拒绝；本机只跑纯文件/内存/mock，不启动服务，不编译/媒体，不实际下载依赖来假装CI通过。保留静态/源码/hash门槛。使用精确路径commit --only到隔离分支，英文前缀中文专业正文。不推送/dispatch，不派生/联系其他代理，不clean/reset/rm-rf。交付报告、修改路径与commit SHA供主代理审查整合。
