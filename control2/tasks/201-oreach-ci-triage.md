# 任务201：Oreach dev2 失败复盘与 hosted 重跑顺序

## 目标与边界

仅针对 `C:/Users/HEI/Desktop/MoFo-Remote(2)` 的 Oreach `dev2`，只读复盘 GitHub Actions runs `46363099098`、`46363099032`，核对 `control2/STATE.md` 最新接手波次、task/report 192–200、GitHub 原始失败日志、artifact 与当前 Oreach dirty diff，判断失败根因是否已有本地覆盖，并给出依赖顺序的后续提交和 hosted workflow 重跑计划。

允许的写入仅为本任务及 `control2/reports/201-oreach-ci-triage.md`。禁止修改四仓源码或 workflow、暂存/提交/推送/dispatch/cancel GitHub Actions、联系或打扰其他代理、派生子代理；禁止本机 Cargo、Gradle、应用、Sunshine/Moonlight、driver、媒体或其他产品运行测试。遵循 `control2/CLOUD-ONLY.md`。只记录现实中可复现且影响产品验收或发布 CI 的问题。

## 读取范围

- `control2/STATE.md` 最新接手波次及 Oreach 依赖状态。
- `control2/CLOUD-ONLY.md`。
- `control2/tasks/192` 至 `control2/tasks/200` 中实际存在的全部 Oreach/相关依赖任务文件，以及编号对应的现存报告；另读 task179 与 report190 以核对 revision/锁及 Rustfmt 衔接。
- GitHub Actions 两次目标 run 的 REST 元数据、job 列表、完整失败日志；run `46363099098` 的 Tailnet consent artifact 及其内部 SHA256；run `46363099032` 的 Windows failure、source/license、signature artifact 元数据。
- Oreach 当前 `dev2` HEAD、远端 ref、staged/unstaged/untracked 状态、dirty diff 及关键文件的精确 revision 和行尾。

## 已核验基线

- 本地 Oreach `dev2` HEAD 与 GitHub `origin/dev2`：`58441e1939e7f8b60dda4ca2244ac47daeeecdef`。两个目标 Actions run 都绑定该 SHA；当前复盘未发现远端产生新 SHA。
- 复盘时 Oreach 工作树已有大量 staged、unstaged 和 untracked 工作。原始未暂存 `git diff HEAD` 快照 SHA256=`f9d012b47d4c2fac9e3debe4c7ddf18e04e5ad6147302a5b3be73c7878e694bd`（469802 bytes）；index diff SHA256=`6644e55bd55e09f92e177765d371bb9fe2ad56c080adc25e36a8e124aaef7c8f`（28327 bytes）。这些摘要只标识本轮读取的 dirty snapshot，不代表可直接整体提交；准确文件、状态、原因和重跑顺序见 report201。
- GitHub Ornova `dev2` 已到 `b48125bf327183d352675bf034823ddd6eb9312f`。push run `46384477850` attempt 1 的 branch-policy、lock、source、Linux、Windows、Android、TURN relay、final gate 全部成功；PR run `46384486049` attempt 1 全部成功。该 SHA 可作为 Oreach 后续依赖 pin 的已验证输入。
- 当前 Oreach dirty diff 已把 `engine/Cargo.toml`、`media-transport-control2.yml`、`tests/media/transport/cloud_evidence.py`、`tests/media/transport/README.md` 的 Ornova pin 统一改为 `b48125...`，并将 `tests/media/transport/static_check.py` 改为提取并交叉核对 pin。`engine/Cargo.lock` 仍为 Ornova `acd6a0291b26f33d301587065ccc170a17cc8417`，与新 manifest 不一致；静态 transport 合同检查通过，`engine/ci/check_transport_lock.py` 明确拒绝该 mismatch，需 hosted lock-refresh 先生成候选锁。

## 已得结论

1. **Transport 两个 matrix job 的旧静态合同失败已有本地修复覆盖。** 旧 SHA `58441e...` 的 `static_check.py` 硬编码要求 workflow 含 `ref: 959f725...`，但同 SHA workflow 实际检出 `acd6a029...`，因此 QUIC 与 Tailnet 两个 job 都在静态断言退出，未编译或执行 transport suite。dirty diff 去掉了易漂移的重复字面量，改为从 `cloud_evidence.py` 读取完整 ORNOVA_SHA，再校验 workflow pin 完全相等；当前静态检查通过。pin 也已在当前工作树统一到已通过 Ornova SHA `b48125...`。
2. **Tailnet consent 仍有未覆盖的实际失败。** 同一旧 run 的 consent job 在真实 hosted 环境编译、启动两个 tsnet 节点和 testcontrol 后，`tailnet_pending_expires_and_never_revives` 等待 70 秒仍未观察到 `state=expired`；同 suite 另外三项通过，testcontrol 最终退出码为 0。目标 test 与 support wait 未在当前 diff 修改，相关 `control_plane` 源码 diff 仅为 task190 Rustfmt import 排序。当前改动没有证据证明已经修复“pending 会话到期状态可见/不得复活”这一行为。新 SHA hosted 必须重新跑此测试；若再失败，需读取 state snapshot/明确终态证据并针对实际根因修复，不得缩短/弱化 60 秒生产期限、忽略失败或改成宽松断言。
3. **Windows Sunshine gettext 源归档失败已有针对性本地修复覆盖，尚无 hosted 验收。** 旧 run 在 GPG `VALIDSIG`、`TRUST_FULLY` 之后，旧 `validate_source_archive(src)` 因缺少普通源码实体失败。task194 已把已验签包元信息传入验证器；`mingw-w64-gettext` 无条件走 `.SRCINFO`、PKGBUILD、唯一 `.tar.lz` 来源及 SHA 校验，因此保留 `helper.py` 不会触发通用 fallback。报告记录 29 项 Python fixture 及真实 gettext 归档通过，但新 SHA Windows hosted 尚未执行。task195 独立审查任务存在，编号报告当时不存在，故独立复审状态不能标成完成。
4. **任务192 Windows hosted 交互媒体接线也尚无新 SHA 验收。** 其报告记录限定 Python/YAML/fixture 静态结果，不能替代 Windows hosted 的音频端点准备、Tesseract、SDL/WASAPI 和两轮 Sunshine 配对证据。当前 diff 中任务192涉及 `media-control2.yml`、`scripts/media/hosted_desktop/**`、`cloud_interactive.py` 与 Windows client/host 测试接缝。
5. task196/200针对 Onexus Linux 包 mode；task197–199针对 Ornova TURN，不是两个 Oreach 旧 run 的根因。Ornova 的已通过 `b48125...` hosted结果提供依赖基准，但 Oreach仍需锁刷新及自身全部 hosted 验收。

## 依赖顺序及 hosted 验收

详见 report201 “按依赖排序的下一步”。核心顺序：先把 Oreach task179 的 Ornova pin/合同同步单独提交到 `dev2`，用同 SHA hosted `lock-refresh-control2.yml` 取得并审核 lock candidate；再回填候选 `engine/Cargo.lock`，产生锁一致的新 SHA；将该锁一致 SHA 与已复核 Oreach 改动一起提交/推送，检查该精确 SHA 的 Engine、Transport（含三项 consent）、Media Source 和完整 Media workflows。所有跑次记录 `head_sha/run_id/run_attempt/job/artifact digest`；旧 SHA runs 不能替代新 SHA。

## 状态

只读复盘和两个 control2 文档已完成。未触碰 Oreach 源码/workflow、其他报告/任务或代理；未提交、推送或运行任何本机产品构建/媒体测试。完整证据、未决项与 hosted 执行顺序见 `control2/reports/201-oreach-ci-triage.md`。
