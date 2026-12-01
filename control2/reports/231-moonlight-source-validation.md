# 231：Moonlight 原始来源校验与源码装配交付

## 提交与完成状态

- 工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`，分支 `dev`。
- 提交：`554f0cb8920987c4fa7cadc9cb305fe06825e2e3`，`fix: 按固定来源校验原样月光源码`。
- 只提交下列8个独占文件；未推送。主代理统一集成和推送。
- 实施方案及 JCodec 并行集成调整已追加到 `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/tasks/231-moonlight-source-validation.md`。
- 全程仅源码编辑、Python文件/AST/hash/归档/临时fixture、只读上游下载与Git操作；未运行应用、媒体、编译或子代理，未联系平台代理。

## 准确变更路径

1. `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/media/vendor_sources.py`
2. `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/media/moonlight-vendor-sources.json`
3. `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/media/package_sources.py`
4. `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/build/check_source_spdx.py`
5. `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/build/check_spdx_coverage.py`
6. `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/build/test_source_spdx.py`
7. `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/build/test_spdx_coverage.py`
8. `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/build/vendor_source_fixture.py`

`check_source_spdx.py`、`test_source_spdx.py` 在任务开始时已存在磁盘，但被 `.gitignore` 的 `build/` 规则忽略、没有纳入 Git；本次连同新 fixture 显式 `git add -f`，因此提交中显示新增文件。没有改忽略规则。

## 实现结果

共享清单从已校验的 tar.gz 原始成员生成，固定 repository、revision、archive_url、archive_sha256、vendor_root、source_prefix、逐文件SHA-256和对应LICENSE文件。平台代理 manifest/sources 的摘要只用于交叉核对，未作为生成来源。

- Android 8份原始文件，Moonlight Qt 29份、Qt内嵌h264bitstream 5份、common-c 2份，共44份。
- 包含4份许可证实体与5份 `.fxc` shader；任何未登记文件（包括资源）、字节变更、缺失LICENSE或目录、平台来源revision/摘要漂移都会失败。
- `.gitattributes` 是本地元数据，只接受 `* -text` 或 `* -text whitespace=-blank-at-eol` 规则，允许中文说明注释，不将其伪装成上游文件。
- 平台尚未接入时允许整个平台vendor树不存在；一旦存在vendor树、已跟踪vendor文件或实际兼容层标记，就要求登记集合完整。
- 两个SPDX校验器只对共享模块验证成功的精确vendor文件免除新增SPDX头。Windows native/compat仍要求GPL，包括无扩展名Qt兼容头。
- Android保留`AudioOutput.java`及`native/audio_opus.cpp`必须存在和GPL角色；MoonBridge常量兼容层保持GPL，独立胶水仍为AGPL。三个旧视频实现不再强制存在；若尚在集成前树中，仍按GPL核验。
- `package_sources.py`继续复制既有engine、androidApp/src和scripts/media，在装配后重新核验vendor，增加`vendor-sources.json`来源账本及4个独立vendor SPDX包；没有重复复制上游大归档。原始许可证随vendor原位置收录。

## 固定来源与摘要

上游归档均在 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/media-plan36/`，先与对应lock.json复核，再逐文件与归档成员比较。

| 来源 | revision | tar.gz SHA-256 |
|---|---|---|
| moonlight-android | b48494cb96bff23d8886c4775cc4f39a1075495d | 92820032a6e59306018a30e5600cf6bde5d4ab8b528f396f4a741876a6d34e3d |
| moonlight-qt | a85f933ed0bcdefd47e70719a3b8d2f98b840897 | 71a912104daf4c9a35ec85dfb40f0af215051d9c229f4cb0d3d45fc35a405cc7 |
| moonlight-common-c | b618ef257573b49d779ed8bf47ff1f46deca7154 | fc32098cbffec8a5c8b01c13a434692ef563d177c647e8ca2dd02de39b833ca4 |

Qt归档实际含`h264bitstream/`；`.gitmodules`及`moonlight-qt.gitlinks.json`均表明它不是额外gitlink。保留原`h264bitstream/LICENSE`的LGPL-2.1正文及源文件“2.1或以后版本”声明，以`LGPL-2.1-or-later`单列。common-c对应Qt真实gitlink `b618ef...`，使用独立已校验归档。

四份LICENSE SHA-256：

- Android `LICENSE.txt`：`8ceb4b9ee5adedde47b31e975c1d90c73ad27b6b165a1dcd80c7c545eb65b903`
- Qt `LICENSE`：`589ed823e9a84c56feb95ac58e7cf384626b9cbf4fda2a907bc36e103de1bad2`
- Qt `h264bitstream/LICENSE`：`fdc16967e0022d62197de82a6efd65638af8741a34248c72ae99df328ff3bb73`
- common-c `LICENSE.txt`：`91dce0f5e08fded79f0eaecd83d8eef8611ed82dfdac4a0eedcbcdcb5f5eb3c8`

## 检查结果

1. `python -B -m unittest discover -s tests/media/build -p 'test*spdx*.py' -q`：**50项通过**。覆盖原始头、文件/许可改字节、缺LICENSE、未登记源码/资源、已接入后误删vendor树、revision漂移、Android旧文件删除、GPL/AGPL兼容层、无扩展名头，以及真实package入口的文件复制/ZIP/SBOM接线。
2. 当前共享仓库 `python -B tests/media/build/check_spdx_coverage.py`：**通过，567份代码、4份集成补丁、3份来源包补丁**。代码数量含当时磁盘上的其他任务文件，最终集成后数量会变化。
3. 全新scratch副本叠加只读的`.local/wt/and/engine/client/android`与`.local/wt/win/engine/client/windows`：**44份vendor通过，全部与原tar字节一致**；`scan_repository`通过：**573份代码、4份集成补丁、3份来源包补丁**。
4. scratch ZIP逐项回读：44份vendor、Windows `compat/QString`、Android `compat/.../MoonBridge.java`、`androidApp/src/main/res/values/moonlight_decoder.xml`、平台SOURCES/manifest及来源清单，字节一致；4个vendor SPDX包与许可证角色一致。
5. 自有Python AST解析、所有8个文件UTF-8/LF、`git diff --check`及提交暂存区检查：通过。上游文件既有行尾/空白按原字节保留。
6. `check_source_spdx.py`全仓扫描仍发现下述三份既有补丁缺SPDX头。只在scratch给这三份补丁加临时fixture头时，检查通过：**322份engine源码、7份补丁**；真实补丁未修改，校验器没有放松规则。

准确失败路径：

- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/host/windows/upstream/0001-oreach-controlled-host.patch`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/media/patches/libvirtualhid-mit-input.patch`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/media/patches/sunshine-internal-portable.patch`

这三份实际文件均直接从`--- a/...`开始，原有扫描逻辑已经要求补丁diff之前的唯一SPDX。本任务不拥有这些补丁或来源总锁；主代理若启用该全仓扫描器为门禁，应补头并同步相应锁定摘要。当前工作流使用的`check_spdx_coverage.py`保持通过。

临时证据（随本次会话scratch生命周期保留）：

- `C:/Users/HEI/.fastctx/world/conversations/codex-8b880bbc/scratch/verify_integrated_vendor.py`
- `C:/Users/HEI/.fastctx/world/conversations/codex-8b880bbc/scratch/generate_vendor_catalog.py`
- `C:/Users/HEI/.fastctx/world/conversations/codex-8b880bbc/scratch/final-validation.txt`
- `C:/Users/HEI/.fastctx/world/conversations/codex-8b880bbc/scratch/final-validation-jahqjbe2/vendor-assembly.zip`

## JCodec来源装配与并行工作

验证期间主代理正在共享树补齐JCodec完整来源；231曾取得官方Maven sources.jar和POM核验摘要，随后发现主代理已完成更完整的发布commit/混合许可核对，因此删除231自己未提交的重复JCodec装配代码，最终提交不引入第二套JCodec锁或下载流程。

已只读检查并运行主代理`python -B scripts/media/jcodec_sources.py`元数据验证，结果通过，锁SHA-256为`995beb85718def57e00c4470661a41dce79e596988580513337387caf18e0f09`。主代理记录的JCodec：

- revision：`05b2e96dc7970fff12b7226ed057d77c39b6b7ae`
- tar SHA-256：`fef83d65f3d236c143d71552b91fa6860d4bf8c81d6df12916d02ea55a00d121`
- Maven sources.jar：`9945efa92e16b3fbe8eb8bf37f00be53fa0adb52d09ac978a0744ca2ef3697db`
- POM：`30f132c786d253a720acbc773fa800a4dfb23c8eb9bf7690bbbcc6aa33d4ee8a`
- 包级许可：`BSD-2-Clause AND Apache-2.0`，包含BSD正文、Apache来源文件声明及完整正文引用。

总锁新增package会被既有`fetch`、`verify_tree`、`collect_licenses`与`spdx`自动纳入源码资产。主代理应保留并提交下列自身变更，与231一起集成：

- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/third_party/media/upstreams.lock.json`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/licenses/media/catalog.json`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/licenses/media/upstream/jcodec/`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/NOTICE.media.md`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/media/jcodec_sources.py`

这些变更不在231提交内。没有运行全依赖下载/实际完整生产打包；本次验证涵盖真实装配入口的临时fixture、真实vendor ZIP副本和JCodec总锁元数据。

## 最终集成需再核对

1. 225/226提交后，以最终`vendor`集合重新运行共享验证。如果平台新增或移动文件，从已验证tar逐文件生成对应条目，补齐`moonlight-vendor-sources.json`中的精确vendor路径、上游source_prefix及摘要；平台清单同步声明。不能把整个vendor目录跳过或仅复制平台代理摘要。
2. 当前稳定清单为Android8、Qt29、内嵌h264bitstream5、common-c2；平台文档、manifest、sources.json必须与最终集合一致。Windows最终SOURCES.md应描述实际vendor/compat模式，其当时文件仍有旧自研实现说明；由226拥有者完成。
3. 主代理JCodec总锁/catalog/许可实体一并集成，确保源码包包含`upstream/jcodec/`、licenses中的BSD/Apache来源声明和总锁的Apache正文引用。
4. 复跑50项fixture与`check_spdx_coverage.py`；若启用`check_source_spdx.py`全仓门禁，先处理上文三份既有补丁头和锁摘要。
5. 云端执行实际源码资产流水线、Android/Windows编译及媒体验收。本次未修改workflow、native_dependencies.py、平台目录或UI。

## 交付文件SHA-256

| 相对上述Oreach根目录的路径 | SHA-256 |
|---|---|
| `scripts/media/moonlight-vendor-sources.json` | `7a20926cd087f996ffc6c1068874bf6349cf4d7e5a6c3107fd5e7c42459028f6` |
| `scripts/media/package_sources.py` | `65b09279d79d94d6dd00b35a65c78cd61bcded844a9bf52117cb45e5e489b820` |
| `scripts/media/vendor_sources.py` | `8f1031f3c3847aa256589cc0928e83c225f2744dd6a13496f1a0bff8537174b0` |
| `tests/media/build/check_source_spdx.py` | `008d4aeef58cf4e94752337a69617f1a9f3dc602aa7281d73ce74d7c8ef59fe4` |
| `tests/media/build/check_spdx_coverage.py` | `fe58d9ded66aedd1fbfb97832b971ec64120b66bd35e924c0cc9d60f4d229919` |
| `tests/media/build/test_source_spdx.py` | `8da6eee43a36b00f9e9a87634cda341795d20f847c9422473e7696df897555a0` |
| `tests/media/build/test_spdx_coverage.py` | `e3f70b6813a3e9adc9d9c4d11dec6785bf87011d8dc4c7735ed7c1f01242c7b2` |
| `tests/media/build/vendor_source_fixture.py` | `0bfc6b8f2450b86cb374494c05309b2f2f310690a3805edcb7c0dd11fd12d11a` |
