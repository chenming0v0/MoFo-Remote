# 任务179进度：Oreach 固定 Ornova 成功提交

日期：2026-11-30。仓库：`chenming0v0/Chenova-Oreach`，分支：`dev2`。

## Ornova 来源验收

固定来源为 `b48125bf327183d352675bf034823ddd6eb9312f`。该 SHA 的 Ornova `protocol-control2.yml` push run `46384486049` 与 PR run `46384477850`，attempt 1，branch-policy、lock、source、Linux、Windows、Android arm64、真实 TURN relay 和最终 gate 全部成功。PR #3 对应 checks 均为 SUCCESS。

## 修改与静态验证

在此前 Oreach `dev2` 的多任务差异上，仅同步以下四处固定 revision：

- `engine/Cargo.toml` 的 `workspace.dependencies.ornova.rev`；
- `.github/workflows/media-transport-control2.yml` 的固定 Ornova checkout；
- `tests/media/transport/cloud_evidence.py` 的来源 SHA；
- `tests/media/transport/README.md` 的说明值。

四处统一从 `959f725ab9547e41a704ad4ebacf94ab6ae60847` 更新为上述 SHA。搜索确认 Oreach 实际源码与工作流中的 Ornova pin 无遗漏；`python -B tests/media/transport/static_check.py` 通过，覆盖 UTF-8/LF、Python AST/TOML、分支与读权限、固定源码同值、完整 FIN gate 和 lock evidence 接线。限定 diff-check 与 LF 检查通过。未运行本机 Cargo 或应用。

## 待完成

`engine/Cargo.lock` 仍需以 GitHub-hosted `lock-refresh-control2.yml` 生成候选，并逐项核验 Ornova query/precise 与固定 Quinn/rustls/registry 项后回填。Oreach 仍有其他任务的未提交工作，本次只做静态 pins；当前远端 `dev2` 仍是旧 SHA `58441e1939e7f8b60dda4ca2244ac47daeeecdef`，相关 engine、transport、media、virtual-display 和原生媒体 workflow 尚未在新 SHA 验收。不能把旧 run 或本地静态检查当作整仓 hosted 成功。

## 独立静态复核补充（2026-11-30）

复核基线为 Oreach `dev2`，当前本地 HEAD `58441e1939e7f8b60dda4ca2244ac47daeeecdef`。本次未暂存的目标差异仅涉及以下四个文件，均将旧来源值替换为 `b48125bf327183d352675bf034823ddd6eb9312f`：

- `engine/Cargo.toml`：`workspace.dependencies.ornova.rev`；
- `.github/workflows/media-transport-control2.yml`：固定 Ornova checkout `ref`；
- `tests/media/transport/cloud_evidence.py`：`ORNOVA_SHA`；
- `tests/media/transport/README.md`：检出说明中的固定 SHA。

对 Oreach（排除 `.git` 与 `.local`）搜索来源 SHA，旧 pin `959f725ab9547e41a704ad4ebacf94ab6ae60847` 没有残留。额外的 `tests/media/transport/static_check.py` 不硬编码 Ornova SHA；它解析 `cloud_evidence.py` 的 `ORNOVA_SHA` 并与 transport workflow checkout ref 比较。执行 `python -B tests/media/transport/static_check.py` 通过，输出确认仅做静态检查、未编译或执行网络。

`engine/ci/check_transport_lock.py` 从 manifest 与 Cargo.lock 读取来源，并要求 manifest revision、lock query `rev` 与 `precise` 完全一致。本地 Cargo.lock 未修改，唯一 Ornova 项的 query 与 precise 仍均为 `acd6a0291b26f33d301587065ccc170a17cc8417`；运行该 Python 检查器按预期失败，明确指出 manifest=`b48125bf327183d352675bf034823ddd6eb9312f`、lock=`acd6a0291b26f33d301587065ccc170a17cc8417`。这证明锁刷新仍是实际阻断，不能将当前工作树用于 `--locked` 的 Engine/transport hosted 验收。

`git diff --check` 对四个目标文件通过；目标文件无暂存差异，Cargo.lock 状态干净。四个目标文件、两个静态检查器、Cargo.lock 与本任务/报告均为 UTF-8/LF、无 BOM、无 CRLF。Oreach 工作树含其他任务的并行未提交内容，本次没有改写或整理这些差异，也没有 commit、push、dispatch、Cargo、Gradle 或媒体运行。

下一步由父代理将四处 pin 随集成提交到 Oreach `dev2`，在该准确提交上运行 GitHub-hosted `lock-refresh-control2.yml`。审核产物绑定的 repository/ref/SHA/run/attempt、`BUILD-INFO.json`、Ornova query/precise、固定 Quinn/rustls/registry 版本及 Cargo.lock SHA256；通过后再由父代理回填锁并生成新 SHA，随后运行 Engine、transport、media、shared UI、virtual-display 与打包所需的 hosted 门禁。lock-refresh artifact 成功本身不代表后续完整 CI 已通过。
