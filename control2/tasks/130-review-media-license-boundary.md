# 任务 130：Sunshine/Moonlight 与 Oreach 自有代码许可边界独立审查

## 目标

独立确认当前实现和发布包遵守控制组 D002：Oreach 自有 glue/UI/通用 Rust 代码按 AGPL-3.0；直接复制/修改的 Sunshine、Moonlight GPL 代码与 patch 保持 GPL-3.0-only；第三方依赖逐项 NOTICE/source lock 完整；源码归档可以复现对应修改。特别检查 engine crate SPDX 头、Moonlight/Sunshine patch/source tree、README/NOTICE、release_media 完整源码包与 CI license gate 是否一致，避免把混合程序误标成单许可证。

## 必读与工作根

`C:/Users/HEI/Desktop/MoFo-Remote(2)`，根仓和 Oreach `dev2`。先读根 `control2/DECISIONS.md` D002、`ISSUE-D001.md`、Oreach `NOTICE.media.md`、`licenses/media/catalog.json`、media source lock/sources.json、`third_party/media/patches/**`、`scripts/media/provenance.py`、`release_media/**`、`engine/**/Cargo.toml` 许可证字段、当前源码头 SPDX 与 media license hosted workflow。对比 task82/83/86/92/108 报告和子仓实际 git diff；不读签名私钥、`.local/control2-signing` 或任何secret内容。

## 独占写入范围

只写本任务、`control2/reports/130-review-media-license-boundary.md` 与 `.local/control2-ci/review130/` 静态证据。不得修改源码、许可证、NOTICE、workflow、Issue、Cargo manifest或其它代理文件；不提交/推送，不联系/派生代理。

## 审查方法

- 以文件来源和实际改动为依据区分自有 glue、从 GPL 上游派生/修改的代码、独立 MIT/BSD/其他许可证代码；不能仅按目录名猜测。
- 检查每个 Oreach engine crate manifest SPDX 与涉及 Sunshine/Moonlight 的源文件/patch 头一致；patch 进入构建后是否保留准确上游revision/patch摘要和对应GPL源包。
- 检查 Windows Sunshine 子进程、Windows Moonlight公共客户端、Android Sunshine host/Moonlight client 各平台 source archive、runtime/package SPDX、NOTICE、源码下载/许可交付和 hosted license scanner 是否覆盖新增平台补丁、生成文件、npm/FFmpeg/MSYS依赖。
- 可运行纯Python/JSON/TOML/文件摘要静态审计，不运行 Cargo、MSYS2、CMake、Gradle、Node、项目测试、应用、媒体、Sunshine/Moonlight或驱动。
- 报告按P级列出真实分发/源码提供/用户合规后果、精确文件与行号、可复核静态证据、最小修复与需要同步的 Issue/MD。只报实际随程序分发或仓库源码会遇到的缺陷。

## 务实原则

区分组合程序许可义务与各来源文件许可；不要求把整个作品重复标成GPL，也不把自有 glue 错贴 GPL。无实际违规时明确给出覆盖范围和证据，不制造理论问题。

## 审查状态

已完成只读审查。结论与三项 P2 发现见 `control2/reports/130-review-media-license-boundary.md`；机器可读证据见 `.local/control2-ci/review130/`。当前未见已证实的 GPL 源码/许可正文缺失；补丁级 SPDX/许可绑定、Moonlight Qt/Android 上游基线锁定及 hosted 文件级 SPDX 覆盖仍需后续修复与新 SHA 云端验收。本任务未改 Issue、代码、许可证、NOTICE、workflow，也未提交或推送。
