361：固定 fdd Windows 原生云端结果取证与 Python 文件验证

核验完成。327/330 的真实多参考 B 帧生产 bridge、独立 no-B/ref1 完整 Moonlight DLL、隐藏回收及原两轮烟测，均在本次精确云端产物中通过既有门槛。Windows native 和 Sunshine 构建 job 均为 success。结束查询时，整轮 Media Native run 与 interactive 已为 failure，不能将两个成功 job 写成完整 Windows 端到端验收通过。

固定来源：Oreach `fdd9536b97dc97475e9ff99575ced00ec7916f7a`；[run 46734165393 / attempt 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46734165393/attempts/1)，push，工作流 `.github/workflows/media-control2.yml`。原生 [job 142955633852](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46734165393/job/142955633852) 于 2026-12-01 20:46:40 UTC 完成；Sunshine [job 142957799674](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46734165393/job/142957799674) 于 20:43:15 UTC 完成。最终查询时间 `2026-12-01T21:02:24.868569+00:00`。GitHub attempt jobs、artifact.workflow_run、BUILD-INFO、上传日志中的 artifact ID 与 digest 均绑定同一 SHA/run/attempt。

以下五个精确归档已全部下载并通过 API size、SHA-256、ZIP CRC 校验。原始文件均在本会话 scratch 的 `downloads/<artifact-id>.zip`；没有使用旧 164 产物。

| Artifact | 字节数 | ZIP SHA-256 |
| --- | ---: | --- |
| [media-hosted-evidence-46734165393-1 · 15538521433](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46734165393/artifacts/15538521433) | 38528183 | `ec52a8405f98787f4d63e7d2e18a51180923adc3ffbe5ee5e5970fb20a83d6f8` |
| [media-native-clients-46734165393-1 · 15538525640](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46734165393/artifacts/15538525640) | 1217373706 | `c5b4d1f7d9a9ad6cfa670a1157caa5b979c8d1c1df9b8aacc99c776f24049a67` |
| [media-stereo-zero-evidence-46734165393-1 · 15537611797](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46734165393/artifacts/15537611797) | 38042601 | `f8ef046271b380bd0230b02fef5c1f62743621de91216ff3d8b759a8a6a81bc4` |
| [media-sdl-volume-46734165393-1 · 15537773304](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46734165393/artifacts/15537773304) | 176248 | `a2b9e52d5c9f8e60b9c3f7d8963f9a7d0da90ca6703cba0b65ead0e31329da9a` |
| [media-windows-sunshine-46734165393-1 · 15537932272](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46734165393/artifacts/15537932272) | 1889942453 | `5da1a8028afefc3fe80ad1cb7e012084daef0d87f0a16071f3b0a436389bad44` |

来源与构建核对结果：

- 生产 bridge 修复 `c9a966a562b96baf2f4cf9802bc492d61c7203df`、327 整合 `b0a83a9eebb5cd7a760350ba5e5c7922f3c195e3`、330 整合 `8d37981237934442f3ea3eba269db1f49162ef2d`、338 整合 `b0f54b3aa4ccaf8799b10c0eb4476ef96c9f5bbc` 均是 fdd 的祖先。327/330 验收路径相对 8d37981 未改变；生产 Windows 目录相对 c9a966a 未改变。
- 来源锁 SHA-256 为 `995beb85718def57e00c4470661a41dce79e596988580513337387caf18e0f09`。所有所核 BUILD-INFO 的 57 项构建脚本、36 项上游 revision、run/attempt/source 均与固定 Git 对象一致。原生实际 compile_commands 有 74 个编译单元，包含生产 bridge 的 DLL/EXE 两处编译、observer、upstream_ffmpeg 及四个 reorder 场景源。
- 两份对应源码各包含 1000 个可绑定 fdd Git blob 的仓库文件；204 个 Windows 生产/测试/构建关键文件与固定导出逐字节相同。仅 `gradlew.bat` 因固定 `.gitattributes:2` 的 `*.bat text eol=crlf` 从 Git LF 变为 82 个 CRLF，归一后完全一致；原始归档未修改。
- 两个来源账本各有 122146 个 upstream 文件、1715 个 prepared 文件和 16 个 integration 文件，均与实际归档成员摘要/大小及锁匹配。Sunshine controlled-host 的 8 个 before/after 补丁文件，与独立下载的固定上游和包内应用结果逐项一致；三份锁定补丁本体摘要均通过。
- 独立下载 Moonlight Qt `a85f933ed0bcdefd47e70719a3b8d2f98b840897`、common-c `b618ef257573b49d779ed8bf47ff1f46deca7154` 和 Sunshine `738edb646494753fed1a4e4155389ae8e6e11fba` 原始归档，摘要与固定记录相符；36 个 Windows vendor 文件（含 5 个 shader）逐字节对应。FFmpeg `946fcce07b6dcd0331c8cc609192aeff5e1924f8` 的 ffprobe/H264 源码及 x264 `b35605ace3ddf7c1a5d67a2eb553f034aef41d55` 的 set.c，也与精确源包对应。
- 原生/Sunshine 实际 MSYS expanded-lock 分别含 63/65 包；252/260 个二进制、源码和签名摘要引用均对应包内实体。构建记录为 `bootstrap-review-required`，实际依赖已完整保存并复核，不把它写成预先传入锁的 locked 模式。

| 包内归档 | 实际文件数 / 清单核验 | 包内 ZIP SHA-256 |
| --- | --- | --- |
| 原生完整包 | 236 文件；file-manifest 227 项；SHA256SUMS 237 项 | `5fb514d350d85cf8fdb7c78593c8ee3579540ad82a0d1ff4c170920fc54a2e58` |
| 原生对应源码 | 125827 文件；file-manifest 125826 项；SHA256SUMS 0 项 | `4fe274b8a1d483cec519c718703a4a3b58dc5213ed17def0a99e2d8cfc4d9546` |
| Sunshine 完整包 | 316 文件；file-manifest 0 项；SHA256SUMS 317 项 | `ba23a157f144a376852b84ba8bc1b2f36c767b4c9def40f4a3d766b933471a88` |
| Sunshine portable | 644 文件；file-manifest 642 项；SHA256SUMS 643 项 | `4497acb5929c0d18fa0b938013b30a3058af3c55c2468e9eda94ffbf8e80220b` |
| Sunshine 对应源码 | 126410 文件；file-manifest 126409 项；SHA256SUMS 0 项 | `c00104899cbc40cde2d46ac2f63cac51265ed0060ddab88031fbba8cc59cc34a` |

原生完整包最终顶层 SHA 清单覆盖 234 项，另有对应源码目录的 3 项；Sunshine 完整包为 314+3 项。原生 file-manifest 在复制最终 logs 前生成，后加文件全部由最终 SHA 清单覆盖；源码 file-manifest 不包含自身。完整成员清单及逐项摘要保留于 JSON 所引用的 scratch 审计文件。

B 帧生产 bridge 与完整 DLL 的实际结果如下。第二次为 WASAPI 音频执行入口再次运行相同三场景；B bridge 自身只调用生产呈现接点，不代表真实窗口 Present。

| 执行入口 | 场景 | 提交 / 解码 / 呈现或接点 / dropped | 关键实测 |
| --- | --- | --- | --- |
| 静音 | 真实 B bridge | 48 / 47 / 24 / 24 | 48 次接点调用只计 24 次；最后引用 dropped 23→24 |
| 静音 | 完整 DLL 可见 | 48 / 48 / 48 / 0 | idle 48；cleanup 15971 µs；destroy 后事件总数 99 |
| 静音 | 完整 DLL 隐藏 | 12 / 12 / 0 / 12 | cleanup 21382 µs；destroy 后事件总数 13 |
| WASAPI 入口 | 真实 B bridge | 48 / 47 / 24 / 24 | 48 次接点调用只计 24 次；最后引用 dropped 23→24 |
| WASAPI 入口 | 完整 DLL 可见 | 48 / 48 / 48 / 0 | idle 48；cleanup 14181 µs；destroy 后事件总数 99 |
| WASAPI 入口 | 完整 DLL 隐藏 | 12 / 12 / 0 / 12 | cleanup 21341 µs；destroy 后事件总数 13 |

Python 从两套 `fixture.h264` 直接解析 SPS 与 slice 类型，并根据 packet offset/size、ffprobe 输出重建 AU 表：B 流为 640×360/12 FPS、refs=3、31 个真实 B 帧，显示顺序确有重排；完整 DLL 流为同尺寸/帧率、refs=1、has_b_frames=0、无 B 帧、无重排。B 流 SHA-256 `bae3ca5a1f9818ac78a2becfe1e4dd31838cb04e2c751ba409d15ca3adfc99be`；low-delay 流 `cdd065e798d7fd525fd4823d341c0a7b04c73ec93a9f8c64a5a0c0df77079e35`，两次执行各自相同。

每条 decoded/presented 的 64 位 index 和 PTS 均对应真实 AU，未退回 FIFO；B 事件顺序起始为 4294967396、4294967398、4294967399、4294967397。保留的最后未呈现引用为 4294967398；stop 后尚有一个解码尾帧，最终 48 received = 24 presented + 24 dropped。每个 low-delay 场景均为 received = presented + dropped，无 decoder error/IDR 请求。

330 的 `-count_frames` 修复已出现在精确包内 [fixture.cpp:58](https://github.com/chenming0v0/Chenova-Oreach/blob/fdd9536b97dc97475e9ff99575ced00ec7916f7a/tests/media/windows-client/reorder/fixture.cpp#L58)，真实 `stream.txt` 均输出 refs。固定 ffprobe 只有 `do_read_frames` 时输出 `dec_ctx->refs`；H264 将实际 SPS 的 ref_frame_count 写入该值。完整 DLL 的 no-B/ref1 合同与 common-c 请求及 Sunshine max_b_frames=0 相符；固定 Moonlight SPS fixup 仍存在。

真实窗口呈现从 [moonlight_observer.cpp:28](https://github.com/chenming0v0/Chenova-Oreach/blob/fdd9536b97dc97475e9ff99575ced00ec7916f7a/engine/client/windows/native/moonlight_observer.cpp#L28) 的 SDL_RenderPresent 返回且无错误、窗口可见后记录。日志为 SDL/direct3d renderer；decoder_name 为 `moonlight-h264-software`。生产 [moonlight_video.cpp:71](https://github.com/chenming0v0/Chenova-Oreach/blob/fdd9536b97dc97475e9ff99575ced00ec7916f7a/engine/client/windows/native/moonlight_video.cpp#L71) 在 decoder/pacer stop/join 后 reset bridge、输出最终统计；cleanup 再 join Video 线程。固定上游 reset 先 join decoder，再销毁 pacer、释放 AVFrame 和 codec。B bridge 的最后引用计数与该所有权规则对应；完整 sink 同时通过 HWND 保留、stale handle 拒绝、idle 去重和 destroy 后 100 ms 无新事件检查。

原 1280×720/30 FPS 两轮烟测与首帧、恢复及声音实测：

| 入口 / 轮次 | 提交 / 解码 / 真实呈现 | 首帧 | 音频播放帧 | 两次 resize 后 IDR 恢复间隔 |
| --- | --- | ---: | ---: | --- |
| 静音 / 1 | 900 / 782 / 782 | 22 ms | 0 | 1.977940 s / 1.998267 s |
| 静音 / 2 | 900 / 782 / 782 | 14 ms | 0 | 1.975541 s / 1.986382 s |
| WASAPI / 1 | 900 / 782 / 782 | 5 ms | 1421440 | 1.999768 s / 1.994073 s |
| WASAPI / 2 | 900 / 782 / 782 | 9 ms | 1424256 | 1.994717 s / 1.978210 s |

四轮均有两次真实 IDR 请求，呈现从 frame301 到 frame361、frame601 到 frame661 恢复；每次缺 59 帧，共 118 帧，因此 782 是实际输出，不能写成 900 帧全呈现。两轮均完成 stop/cleanup、再次创建及 HWND/旧句柄门槛。每轮三张读回 BMP 均非空且不同，尺寸为 944×561、984×749、1028×611；已查看三种独立画面，其余轮次对应读回具有相同摘要。两次完整 renderer step 实际耗时为 85/77 秒，包含夹具与验证，均低于 180 秒 watchdog。

隐藏场景执行 SW_HIDE 后直接 stop/cleanup，验证范围为隐藏时继续解码、零呈现与完整回收；没有执行同一 sink 再显示后的首帧恢复。本报告中的首帧和恢复通过，分别对应四次启动和 resize/IDR 重建。

SDL/Opus 独立音量回归：初始播放 32960 帧，静音前/后均 32960，恢复到 66624；stale generation 拒绝、cleanup_joined 均 true。WASAPI 端点准备 result 与本轮 SHA/run/attempt 绑定，volume-evidence 为 passed，50 项最终内部 SHA 清单通过。初始化 `collection-state.json` 仍为 pending，最终状态来自实际 `volume-evidence.json` 与封存 SUMMARY，已按固定 workflow 的验证/封存顺序核对。三份签名 CLIXML 已按 XML 解析；此 job 没有 JUnit XML。

原生 ABI/装载证据包括 protocol C ABI、Python ABI、Windows C ABI，以及两个 Rust native_loading 测试和两个 host_lifecycle 测试，云端控制台均为 passed、零 ignored。host_lifecycle 两项只验证路径与撤销前不启动；338 新增的 SelectedEncoder 单元测试未由该 job 的 `--test host_lifecycle` 命令执行。

实际运行目录的 20 个 PE 均为 AMD64/PE32+。其中 `oreach_windows_media.dll` 为 664737 字节，SHA-256 `1870068a1b10fe1892d371f6e6eb235b31e65bdf4c1324d569ed396c16d36cb7`，六个冻结导出精确匹配 sources.json；`renderer_smoke.exe` 为 285389 字节，SHA-256 `6cac9465c8e09b795d395e26bbff7c67d2a9d1136e53e77dfb68029a29e2b85a`，导入生产 DLL、avcodec、avutil、Opus。原生构建包中的全部 20 个 EXE/DLL 与静音执行目录相同，两套执行目录中的二进制摘要亦一致。

Sunshine 构建与自动选择的结论：

- 精确包来自相同 fdd，BUILD-INFO 为 built；124 个真实编译单元、145 条 PE 依赖记录、完整 portable/源码包及受控 integration=1 标记通过。`sunshine.exe` 为 184201768 字节，AMD64/PE32+，SHA-256 `b256dacd1f1a375caedae715086d66da6efeb5ad7247ce64c7e56650b3c195fd`；标记中的二进制摘要一致。
- fdd 的生产配置已省略强制 software；观察器仅接受当前进程 stdout 的最终 `Found H.264 encoder`，已选实现及 hardware 属性由该记录回填。固定上游在 chosen_encoder 确定后输出 Found，源码顺序为 NVENC→QuickSync→AMDVCE→MediaFoundation→software。
- 所核 Sunshine 构建 job/包内日志没有运行时最终 Found 记录，因此本报告只验收构建、打包和来源，实际选中编码器仍无本报告内的运行证据。默认 H.264 720p30 SDR、完整进程生命周期、捕获、网络和 OS 输入须由真实 interactive 证据验收。最终 API 显示 interactive 的 `Validate full interactive evidence and source/run binding` 步骤失败，本任务没有将其状态升级为成功。
- 此 fdd 结果明确使用软件解码，Windows 正式客户端 AUTO 后续接线不在本候选内；没有 AUTO 硬解或硬件全链 120 FPS 通过证据。文件解码数、bridge 接点吞吐与约 30 FPS 的夹具均不能替代该验收。

Python 验证与原始证据位置：

自有 scratch：`C:/Users/HEI/.fastctx/world/conversations/codex-9e98b315/scratch`。原始静音事件位于 `artifacts/15538521433/media-hosted-evidence/renderer/`；WASAPI 两轮位于 `artifacts/15537611797/renderer/renderer/`；各自 `reorder/` 和 `reorder/low-delay/` 保留原始码流、ffprobe 表、JSON/JSONL。原始 job 日志为 `api/job-142955633852-early.log` 与 `api/job-142957799674-early.log`；完整来源 ZIP 为 `bundles/<artifact-id>-sources.zip`。

- `361_validate_evidence.py` 与 `361_formats.py`：独立重建 AU、解析 SPS/slice/PE、核对原始事件及统计；再执行已阅读的固定 Python 文件验证器。两套真实数据各验证 30 个拒绝场景，共 60 次，涵盖 FIFO、64 位截断、重复计数、错误最后引用、跨生命周期、缺最终统计、双流错用、16 项必需证据逐项缺失、refs 缺失/错误及 B 标记错误，全部拒绝。
- `361_upstream_audit.py`、`361_source_contract.py`：固定 Git blob、原始上游归档及关键合同/执行日志核对。`361_bundle_audit.py`、`361_bundle_contracts.py`：全量 ZIP 成员 CRC/摘要、manifest、Git 源、来源账本、实际依赖锁及补丁 before/after 核对。结果全部保存为 `361-*.json`，交付 JSON 包含精确路径和 SHA-256，便于复审。
- 本机实际执行仅为 Git/GitHub 只读获取、Python 文件/归档/摘要/静态解析；未执行下载的 EXE/DLL、应用、编译器或媒体。没有修改生产源码、门槛、STATE 或其他报告，没有派生/联系代理、推送、dispatch、取消、提交或清理工作树。父仓写入仅本 Markdown 与同名 JSON。

完整机器可读报告：[361-windows-native-current-evidence.json](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/361-windows-native-current-evidence.json>)。
