# 对照组恢复状态

## 禁止混淆
当前 cwd 是 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；另一组在不带 (2) 的目录，绝不读写其实现。四仓实际 Git 元数据都独立。本组全部 dev2；main2 有分支保护（PR + branch-policy，同仓 dev2 来源）。main/dev 不动。

## 已完成
- 四仓 baseline tag: snapshot-control2-20261129；基线 SHA 见 BASELINE.json。
- 六份探索任务已派发，报告在 control2/reports。第一轮只读，除指定报告外不修改代码。
- 用户追加 OpenAPI 要求：先派单独代理规划，任务书 tasks/07-openapi-plan.md；尚因六代理并发上限而未成功派发。第一个探索代理完成后关闭其槽位并立即派发。
- issue: 主仓 #2 隔离流程、#3 许可修正；Onexus #1 隔离、#2 OpenAPI；Ornova #1、Oreach #1。
- 主仓 CI d7c9237 对应 run 46215490985 成功；上一轮 46215238778 因旧 .gitmodules ./ 地址错误失败，已修成 ../。
- scripts/verify_delivery.py 验证四组组件和云端清单/格式/来源，当前空目录测试如预期失败。

## 六探索代理 ID
01-android 01a22516-09a0-7ac2-970f-27a511bf9f9f
02-windows 01a22516-055c-76f0-a397-09da27369a8d
03-cf 01a22516-083d-7ac0-ad98-bd7bc942c68d
04-rust 01a22516-06ba-77c3-be20-22125c5f7040
05-protocol 01a22516-0b18-7553-9b21-1389267b8e55
06-ui 01a22516-0cac-7eb0-a98e-056b0ad847ea

## 下一步
等探索最终报告；不得发消息打扰运行中的代理。完成后先读报告再关闭槽位，启动 OpenAPI 规划。六探索全部回来后敲定跨模块契约和第二轮实现任务书，第二轮新代理按不相交文件实现；主要代码交给代理。构建只在 GitHub。最后独立审查、云端失败修复、dev2→main2 PR、三仓预发布、下载四组 artifacts、Python 二次验证、交付表格。没有完成不要自行结束。

## 实现轮已启动
第一轮六代理均完成并关闭；报告已读。OpenAPI代理 01a2252e-f053-7251-ae8c-0c3ad5607f6d 正在规划。
第二轮：11-protocol 01a22534-9839-7231-a7ef-a84593634b02；12-engine 01a22534-94e1-7761-9a7a-48c680c040b3；13-ui 01a22534-96a1-7501-94cb-9e30148bde38；14-android 01a22534-99db-73b3-9557-d646b099395c；15-windows 01a22534-9345-7fd2-a437-7965a899cdbc。
共同接口锁定在 IMPLEMENTATION-CONTRACT.md，版本选Android报告稳定组合（miuix0.9.4）而非UI报告RC。协议crate的DirectListener/DirectSession、FFI Engine.request JSON、common EnginePort/SecretStore均已写固定签名。不能打扰运行代理；结果回来后审查再更改。OpenAPI完成后释放槽位启动CF，然后有槽位启动Rust Onexus，后端必须共用OpenAPI。

## 签名与发布状态补充
固定Android预览签名已生成并放入本机忽略目录 .local/control2-signing，Oreach GitHub四个CONTROL2_签名secrets已配置（不得读取或输出值）。公开证书指纹见SIGNING.md。主仓草稿PR #4 https://github.com/chenming0v0/MoFo-Remote/pull/4 已关联聊天；当前两项检查通过。OpenAPI计划草案与报告已出现但代理仍运行，等最终报告后关闭槽位再启动16-cf。17-onexus任务书已准备，后续有槽位就启动。不要提前改正在工作的代理文件。

OpenAPI代理已完成并关闭；CF实现代理 01a2254b-98a0-7be1-8261-f158aed1ed8f 已启动。17-onexus仍待有空槽位。
