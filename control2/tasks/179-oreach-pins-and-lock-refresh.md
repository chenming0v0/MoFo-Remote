# 任务179：Ornova全门禁成功后同步Oreach固定revision并刷新Cargo lock

## 前置条件

仅在父代理提供完整成功Ornova `dev2` SHA `O`，且最新protocol run/attempt所有required jobs、TURN九场景和最终gate全成功后动手。读取明确的 O/run/attempt；缺失时不选远端head猜测。当前 Oreach `dev2` 已有大量跨app、media、engine、workflow与task162/173等未提交工作，必须全部保留。

## 实施步骤

只更新报告168列出的Oreach Ornova固定引用：`engine/Cargo.toml`、`.github/workflows/media-transport-control2.yml`、`tests/media/transport/cloud_evidence.py`、`tests/media/transport/README.md` 到同一完整SHA O。查找所有实际 revision引用；若另有新硬编码引用，在报告中先列出并只添加任务范围内必要接点。初步检查 `engine/Cargo.lock`仍旧值并由Hosted `lock-refresh-control2.yml`生成新候选；不手改未审核锁、不动其他依赖。父代理负责提交/推送、审候选artifact、回填Cargo.lock和后续全workflow。代理任务不得commit/push/dispatch。

保证 `check_transport_lock.py`、`static_check.py`与README命令都引用O；lock候选审核后query与precise都必须恰等O及workflow固定crates。保持TS/auth/OpenAPI和QUIC安全设计不变。写report179列Ornova O/run/attempt、所有pin路径变更、Oreach manifest SHA/lock-refresh结果由父代理补交、最终lock SHA、限定路径diff-check和行尾。只有hosted lock成功证据才写刷新完成。

## 当前进度
Ornova 固定 SHA `b48125bf327183d352675bf034823ddd6eb9312f` 的 runs `46384486049`、`46384477850` attempt 1 已完成所有门禁。Oreach 四处 revision 已同步；静态验收通过，未改 Cargo.lock。详细证据见 `control2/reports/179-oreach-ornova-pin.md`。hosted lock刷新、回填及新 SHA 完整 CI 仍待整合。

2026-11-30 独立静态复核确认 Oreach `dev2` HEAD 为 `58441e1939e7f8b60dda4ca2244ac47daeeecdef`。四个目标文件均只有本任务 pin 更新且处于未暂存状态；`engine/Cargo.lock` 未修改，其他工作树差异保留。四处来源值一致为 `b48125bf327183d352675bf034823ddd6eb9312f`，旧 pin `959f725ab9547e41a704ad4ebacf94ab6ae60847` 无残留；`static_check.py` 通过，`check_transport_lock.py` 因 manifest 与锁仍不一致而按预期失败。详细复核、行尾及限定 diff 结果见报告。

## 共同执行边界

仅 `C:/Users/HEI/Desktop/MoFo-Remote(2)` 本组和dev2工作树；main/dev/main2不动，禁止另一组。先读PLAN、CLOUD-ONLY、STATE/TODO和本任务，再核对HEAD/差异/行尾并记录方案，保留其它代理未提交变化。只改task列明路径与report；不commit/push/merge/PR/Release、不改其它仓。所有应用/Rust/Gradle/CF构建与测试仅GitHub-hosted，禁止本机Cargo/Gradle/Node/应用/媒体/driver/ADB/AVD/Sunshine/Moonlight。不要读或输出secret，不rm -rf。验证现实问题和锁确切绑定；写明静态与hosted结果边界。
