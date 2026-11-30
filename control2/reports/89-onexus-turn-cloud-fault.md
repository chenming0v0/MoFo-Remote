# 89：标准 TURN 云端互通故障修复

## 核对范围与继承状态

工作根为 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；Onexus 基线提交为 `dev2` / `12391418c845d1e2681e35f77d466199683a8a38`。接手时 Onexus 已有未提交测试差异：修改 `tests/relay_runtime.py`，并新增 `tests/relay_data_cases.py`、`tests/relay_lifetime_cases.py`、`tests/relay_probe.py`。本次在这些差异上审查和补充，没有覆盖或清除它们。

完整核对了任务 89、`control2/CLOUD-ONLY.md`、报告 76、报告 89 草稿、Onexus 当前差异、失败运行日志及该仓库当前远端 Rust workflow。后端路径实际为 `server/`；本任务没有改后端实现、OpenAPI、依赖锁、workflow 或其他生产文件。改动限于上述 `tests/relay*` 与本报告。

## 失败 46270211194 与根因

GitHub Actions 失败运行 [46270211194](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46270211194) 的 HEAD 是上述基线 SHA。Linux 的源码检查、Rust test/clippy/release build、HTTPS/UDP runtime、WebUI 与 PTY 部署步骤均通过；独立 aioice TURN 步骤失败。日志显示旧版 `tests/relay_runtime.py:34` 在读取 `message.attributes["DATA"]` 时抛出 `KeyError`，之后等待 `with-permission` 数据的队列超时。Linux 打包和上传因此跳过。Windows 矩阵任务通过；独立 TURN 与 PTY 步骤按 workflow 条件跳过。当前远端最新 Rust control2 运行仍是该失败运行；单独的 CF 运行 46270211239 成功。

失败日志没有保存原始 UDP 字节，因而不能单凭该日志判断服务端发出的 DATA 是否为空或缺失。固定 aioice 0.10.2 的 [STUN 属性表与解析器](https://github.com/aiortc/aioice/blob/0.10.2/src/aioice/stun.py)没有登记类型 `0x0013 DATA`：解析器只为已登记的类型生成属性项，未登记项会被略过。于是即使线上 Data Indication 携带了合法 DATA，旧探针读取字典时仍会得到 `KeyError`，并在入队前退出。这是测试客户端属性注册缺项的直接解释；旧日志本身不构成服务端违反协议的证据。

[RFC 8656 §11.2、§11.3、§11.4 和 §18.4](https://www.rfc-editor.org/rfc/rfc8656.html)规定 Send indication 必须含 `XOR-PEER-ADDRESS` 与 `DATA`，Data indication 对 UDP 数据必须带这两项；DATA 是可变长字节串，允许零字节，长度非四字节倍数时由 STUN 属性层填充。修复保留空 UDP、非空 UDP、缺失属性和长度边界覆盖，没有把空数据视为异常，也没有自制 TURN 客户端或替代 aioice 解析器。

## 测试变更

- `tests/relay_probe.py` 在 aioice 的原生 `ATTRIBUTES_BY_TYPE` 与 `ATTRIBUTES_BY_NAME` 表中登记标准 `DATA`，复用 aioice 自带的 `pack_bytes` / `unpack_bytes`、`parse_message` 和 `Message` 序列化。固定 STUN 报文覆盖非空、空 DATA、缺失 DATA 和缺失 peer；暂时移除类型登记可重现旧解析器静默略过 DATA 的行为。另对长度 `0..1400` 的每个负载长度逐一序列化、解析并逐字节复序列化，覆盖全部 STUN 四字节填充状态。真实探针遇到缺失 DATA 或 peer 时会保留原始报文十六进制并明确失败，不再让 `KeyError` 遮蔽报文内容。
- `tests/relay_data_cases.py` 使用 aioice 与真实 UDP 验证未授权 permission 丢包、建立 permission 后的 Data Indication、标准 Send indication、双向 ChannelData、空包及 `1/3/1400/1401` 字节边界；也验证缺少必要属性及超长负载不会转发。
- `tests/relay_lifetime_cases.py` 根据固定 `turn 0.17.3` 修正非零 `Refresh(LIFETIME=1)` 预期：RFC 8656 §8.2 采用服务器默认寿命，0.17.3 的 `DEFAULT_LIFETIME` 是 600 秒；零寿命仍用于显式删除。源码依据见 [turn 0.17.3 `lifetime.rs`](https://docs.rs/crate/turn/0.17.3/source/src/proto/lifetime.rs) 与 [`request.rs`](https://docs.rs/crate/turn/0.17.3/source/src/server/request.rs)。测试停止 A 的自动 Refresh，真实等待其 600 秒分配到期；等待期间通过 HTTPS 续双方 media lease、单独续 permission，并让 B 的分配保持自动 Refresh。到期后验证双向 UDP 断流、A 的 permission 请求失败而 B 仍可 Refresh。
- `tests/relay_runtime.py` 保留批准、凭据鉴权、60 秒新分配准入、旧分配在媒体续租期间继续 Refresh、重新签发凭据、设备分配配额、Refresh=0 释放与复用、限流、HTTP relay 撤销、媒体 lease 撤销、会话关闭、后台授权到期和设备撤销场景。自然分配到期使用真实计时，不修改服务器时钟；完成时的 JSON 证据记录 DATA 编解码覆盖长度数、UDP边界、准入、撤销和分配到期结果。

## 静态检查结果

本机只进行了源码与文件静态检查：四个 `tests/relay*` Python 文件通过 AST 解析；四个测试文件与本报告为 UTF-8、LF 换行，没有 CRLF；测试源码没有行尾空白；当前已跟踪差异的 `git diff --check` 通过。另只读核对 aioice 0.10.2、TURN 0.17.3 发布源码及 RFC 8656 相关条款。

没有在本机编译、启动服务或运行测试/程序，没有写 Git。上述静态结果不代表测试通过。

## 云端待验

46270211194 运行的 SHA 与本次工作区一致，但它运行的是旧提交中的测试源码，没有包含这里继承和补充的未提交差异；该运行不能作为修复通过证据。没有触发新 workflow，也没有可用的该失败运行 Linux relay verification artifact，因为 Linux 在 TURN 验收失败后跳过打包上传。

需由主代理把当前改动纳入 GitHub hosted runner 对应提交后，重跑原 `Rust control2` workflow。通过门槛仍是 Linux 与 Windows 原有门禁通过，并由 Linux 隔离网络步骤实际完成 aioice 标准 TURN UDP 与 600 秒自然到期验证，产出本次提交对应的 `relay-verification.json`。在这项云端运行完成前，状态为：**根因已由失败日志、固定 aioice 源码和 RFC 交叉确认；测试源码及静态核对完成；真实云端修复验收待验。**
