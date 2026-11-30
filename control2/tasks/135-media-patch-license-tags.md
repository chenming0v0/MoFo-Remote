# 任务135：Sunshine/Moonlight 补丁与来源锁许可标记

## 背景

review130在D002许可边界静态审查中发现：随源码归档的若干第三方补丁文件无文件级SPDX；Moonlight与Sunshine Android patch来源锁没有明确上游许可证/组件对应关系；现有patch hash与上游修订值本身一致，尚未发现GPL正文缺失。补齐补丁可独立辨识的许可标记和上游来源锁字段，并验证实际归档会带齐记录。

## 必读及范围

根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，Oreach dev2。先读review130报告/证据、D002、`NOTICE.media.md`、来源锁、`third_party/media/patches/**`、现有patch应用/lock verifier、打包源码归档入口。仅改Oreach `third_party/media/patches/**` 的GPL衍生patch头（仅在来源可确认时）、相应 `scripts/media/source_lock.py`/固定source lock字段和必要纯Python许可回归、任务/报告135。不得改上游代码、引擎/产品行为、Windows/Android构建、其他仓或其他代理文件；不提交推送、不联系/派生代理。

## 要求

- 逐个patch核对被修改上游组件与其许可；GPL代码补丁使用准确 `SPDX-License-Identifier: GPL-3.0-only`，不要给自有AGPL patch误贴GPL，也不要无证据改变许可证文本。
- 来源锁显式记录patch target/source revision/component/license/patch sha，校验器验证字段与实际固定源一致；保持patch hash与应用顺序校验。
- 纯Python fixtures覆盖缺失/错误license、组件/修订不符、patch hash改动、有效项通过；source archive测试/脚本确认lock、patch和GPL文本在交付包中。
- 不运行本机MSYS/CMake/Cargo/Gradle/Node/媒体/App/Sunshine/Moonlight/driver。报告列文件与法律事实界限，需上游license无法静态确认时保留为待证而不猜。

## 执行状态

已完成本地补丁标记、source lock 绑定、补丁解析兼容与源码归档 fail-closed 校验。四个目标补丁对应的上游组件及原始许可证均从固定来源锁、NOTICE 和已锁许可证实体交叉确认；Moonlight Embedded 的原始 `GPL-3.0-or-later` 文件标记未改动，补丁文件许可和来源许可证在锁中分开记录。详细文件清单、法律事实边界及测试结果见 `control2/reports/135-media-patch-license-tags.md`。

本地 Python 验证已通过；没有提交或推送，因此新 SHA 的 GitHub-hosted `media-source-control2` 结果仍待后续集成验收。本任务未修改 task136 的许可扫描 workflow。
