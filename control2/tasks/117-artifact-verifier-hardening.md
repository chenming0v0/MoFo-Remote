# 任务 117：发布产物二次校验器加固

## 目标

完成发布前后独立 Python 二次校验：固定检查 `Chenova-Oreach-app`、`Chenova-Oreach-exe`、`Chenova-Onexus`、`Chenova-Ornova` 四类目录，每类至少有一个版本；每个版本必须有发布资产、SHA256SUMS、非空构建记录目录和交付报告。校验器须拒绝空根目录、缺少仓库/版本/资产、坏哈希、重复/不安全清单路径、清单外顶层文件和哈希不符。不得通过重新生成 checksum 掩盖来源产物错误。

## 工作根与先读

`C:/Users/HEI/Desktop/MoFo-Remote(2)`，分支 `dev2`。先读 `control2/RELEASE-CHECKLIST.md`、`control2/IMPLEMENTATION-CONTRACT.md`、当前 `scripts/verify_artifacts.py`、`scripts/test_delivery.py`、`.github/workflows/control2.yml` 及 `control2/STATE.md`。检查工作树和所有目标文件行尾，禁止覆盖并行改动。

## 独占写入范围

- `scripts/verify_artifacts.py`
- `scripts/test_verify_artifacts.py`（新增）
- `.github/workflows/control2.yml`（只可添加运行新校验器回归的步骤）
- 本任务文件及 `control2/reports/117-artifact-verifier-hardening.md`

不得修改 `delivery_policy.py`、`test_delivery.py`、release plan、其它 workflow、子仓或产物本身；不提交/推送，不派生代理，不询问用户。

## 执行要求

1. 先在本任务文件记录简洁实施方案，再检查源逻辑与现有 diff；若目标文件出现 CRLF，先记录并仅对独占范围采用一致 LF，再修改。
2. 对照真实 checksum 格式与固定四类仓库，明确路径、重复记录、哈希长度/字符、空目录和额外文件的处理。校验结果须 fail closed；不能把零个版本报告为全部通过。对 `杂项` 中构建记录/交付报告按清单既定结构核验；不得要求它们出现在云端发布 checksum 中，除非 RELEASE-CHECKLIST 明确要求。
3. 新回归脚本使用标准库临时目录构造成功与失败样例，至少覆盖四类仓库集合、空目录、缺仓、缺版本、坏/重复/路径穿越 checksum、额外顶层资产、资产哈希篡改和杂项缺失；校验脚本不得删除/重写输入文件。
4. 将回归脚本接入 root `control2.yml`，使以后 hosted workflow 持续执行；按文件范围运行纯 Python 验证、workflow YAML 解析（若可用）、`git diff --check`、UTF-8/LF 检查。此类 Python/文件校验允许在本机；禁止应用、媒体、Rust/Kotlin/Gradle/Wasm/浏览器构建或测试。
5. 报告精确列出行为、命令、场景和结果，并说明当前没有 Release 下载目录可验证时不得声称真实发布产物已验收。

## 实施方案（117）

1. 对照发布清单与现有 verifier，确认固定仓库目录、版本布局、资产命名、checksum 语法，以及云端发布包与本地交付杂项的边界。
2. 在独占 verifier 中 fail-closed 校验四类仓库、至少一个版本、每个版本的资产、SHA256SUMS、非空构建记录目录和交付报告；检查 checksum 的相对路径安全性、唯一性、格式、覆盖范围及资产实际哈希，校验过程只读。
3. 新建标准库临时目录回归脚本，覆盖合法四仓样例及任务列出的空缺、格式、重复、路径穿越、额外文件、哈希篡改和杂项缺失场景。
4. 仅在根 `control2.yml` 增加回归步骤，保留现有 `test_delivery.py` 门禁；运行允许的纯 Python、workflow 解析、差异和行尾检查，最后写明结果及尚待 hosted 验收的条件。

## 务实原则

只修复现实中会造成错报、漏验或发布资产漏失的问题；不堆砌对本地固定目录没有实际影响的防御分支。不得删减已有 `test_delivery.py` 门禁。
