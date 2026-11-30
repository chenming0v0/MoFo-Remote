# Task 219：复核 hosted relay harness 的 Linux network namespace

## 目标

只读判断 task216 将 Onexus 固定到已验收的 `b0b229f64d360caca8b4d9ba2a233d327985440a` 后，Oreach GitHub-hosted UDP relay 数据面是否仍需 Linux network namespace，以及当前 workflow 是否缺少隔离和 loopback 地址配置。

## 授权范围

只读查看根仓历史记录、Oreach workflow / relay harness / 测试、固定 Onexus 源码；允许运行不写文件的 Python 标准库静态合同检查。仅新增本任务记录与报告：

- `control2/tasks/219-relay-runner-network-namespace-review.md`
- `control2/reports/219-relay-runner-network-namespace-review.md`

不修改 Oreach workflow、harness、产品源码、STATE/TODO 或其它文件；不提交、推送、触发 Actions、运行 `unshare`、UDP 服务、Cargo、Node 或应用；不派生其它代理。task218 正在对同一代码做只读复审，本任务不碰其工作范围。

## 复核重点

1. 对照历史报告中 `sudo unshare --net`、启用 `lo`、添加 `11.87.0.1/32` 的既定运行方式。
2. 核验当前 `ONEXUS_ISOLATED_NET=1` 是实际创建 namespace，还是只有 harness 自检标志。
3. 追踪 Onexus 将 `--relay-ip`、allocation socket 和回报给客户端的 relay 地址如何关联。
4. 核验 Oreach 测试是否真正领取 relay media transport 并双向收发 UDP，避免将 `/v0/capabilities` 的 `relay=true` 误认为数据面通过。
5. 说明 Ubuntu 权限、子进程环境、HTTPS 代理与 namespace 边界的最小云端修复和新 SHA 验收条件。

## 完成条件

报告给出独立结论、P 级别及现实影响，附精确文件行号；提出真实 GitHub-hosted Ubuntu 修复步骤，涵盖 loopback 路由、权限和 runner 身份、Python/Cargo/Onexus 子进程继承、代理环境及三项真实 UDP 测试的通过标准。明确新 SHA 的 hosted 结果尚未取得时仍属待验。

## 完成状态

只读核查完成，发现 1 项 P2：workflow 仅设置隔离标志，未实际创建 netns 和配置 relay IP。本轮 Python 静态合同 fixture 11/11 通过；报告已给出源码行号、真实数据面影响、最小云端修复建议和待验条件。未执行云端或本机网络测试，未修改授权两份 Markdown 之外的文件。
