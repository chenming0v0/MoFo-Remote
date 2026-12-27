# Android 本地自动截图

在超仓主检出根目录运行。每次采集都会在本机 Docker 中创建一台无窗口 Android 15 模拟器，安装指定的辰夕易达 APK，跳过首次引导，按未登录状态采集原图并生成离线索引。

## 准备环境

- 本机需要 Python 3.10 或更新版本，以及能提供 `/dev/kvm` 的本地 Linux x86_64 Docker 引擎。模拟器使用 4 核、4096 MiB 内存。
- 本地已有 `ghcr.io/cirruslabs/android-sdk:36` 镜像，以及 Android SDK 下的 `system-images/android-35/google_apis/x86_64/system.img` 和同目录配套文件。脚本依次读取 `ANDROID_HOME`、`ANDROID_SDK_ROOT`，也可传 `--sdk "SDK 根目录"`。
- 使用包含 `lib/x86_64/liboreach_engine.so` 和配套 x86_64 原生库的 APK，支持正式和 `.debug` 包名。仅含 ARM64 的发布包会被提前拒绝。Beta 8 的 ARM64 库在这台模拟器上转译时会触发 `SIGILL`。

## 获取云端截图包

在 [客户端构建](https://github.com/chenming0v0/Chenova-Oreach/actions/workflows/build.yml) 选择 `dev` 与“截图包”或“全部”。从运行页下载 `oreach-android-版本-x86_64-debug` 并解压。也可以使用 GitHub CLI，第一条命令返回运行链接，第二条在构建完成后执行。

```sh
gh workflow run build.yml -R chenming0v0/Chenova-Oreach --ref dev -f target=截图包
gh run download <运行编号> -R chenming0v0/Chenova-Oreach -p 'oreach-android-*-x86_64-debug' -D .local/android-screenshots/packages
```

界面、引擎、采集、解码和隧道均由同一提交构建。记录运行编号和提交号，使用解压出的 APK 路径采集。

## 云端自动截图

总仓的 [Android 自动截图工作流](../../.github/workflows/android-screenshots.yml) 在 `dev` 更新客户端指针或截图脚本时自动运行，也可以手动启动。工作流只构建一次 x86_64 调试 APK，然后准备一份 Android 35 x86_64 系统镜像，最后用 8 台 `ubuntu-24.04` runner 并行采集 10 张截图。每台机器上传自己的清单和诊断日志，汇总 job 会生成一个完整的 `index.html` 截图包。

APK 按 Oreach 子模块提交号缓存，系统镜像单独缓存。缓存命中时截图阶段通常可在三分钟左右完成，第一次构建 APK 或云端排队时长会增加总耗时。

## 采集

将本次要检查的 x86_64 APK 放在任意本地路径。建议用 `--source` 注明界面和原生库各自的版本，方便复核时区分不同构建。

```sh
python scripts/android_screenshots/capture.py ".local/android-screenshots/packages/oreach-x86_64-debug.apk" --source "Oreach 云端运行编号和提交号"
```

默认 `--orientation both` 采集 10 张。传 `--orientation portrait` 或 `--orientation landscape` 可单独采集一个方向。系统密度固定为 480 dpi，竖屏为 1170 × 2532 像素（390 × 844 dp），横屏交换宽高。截图保留系统栏和应用默认主题。

| 页面 | 竖屏首屏 | 横屏首屏 | 横屏上滑后 |
| --- | --- | --- | --- |
| 我的设备 | 还没有可控设备 | 可控设备 | 还没有可控设备 |
| 远程协助 | 远控伙伴设备 | 登录后，同账号设备可直接连接本机。 | 登录后开始远控 |
| 服务器 | 暂无可用线路 | 暂无可用线路 | — |
| 我的 | 点击登录 | 点击登录 | — |

脚本先记录计划，再通过 UI Automator 找到应用内的导航控件，用 ADB 点击或上滑。等表中对应正文出现后，保存整屏 PNG。容器断网运行，不拉取镜像。系统镜像、APK 和采集脚本以只读方式挂载，只有本批输出目录可写。结束后自动回收容器，不连接宿主机上的手机和 ADB 服务。

## 查看和复核

每批输出到 `.local/android-screenshots/<批次>/`，可用 `--out "父目录"` 修改位置。默认目录由 Git 忽略。

1. 打开 `index.html` 查看分组缩略图，点击图片可打开原图。`manifest.json` 中的 `complete` 应为 `true`，`planned` 和 `screens` 逐项对应。索引生成前会核对原图大小。
2. 对照原型时，先核对构建来源、登录状态、方向、主题、首屏或滚动位置，再比较内容、布局、遮挡与操作入口。清单记录了点击或滑动坐标、导航与正文边界、截图时间和尺寸。原生整屏与网页内容区分开留档，不能直接计算两者的像素重合率。
3. 采集中断时查看终端和 `manifest.json` 内的错误及最后成功页面。模拟器启动信息在 `emulator.log`，应用安装后失败会尝试保存 `diagnostic.png` 和 `crash.log`。整个批次超时为 600 秒。

离线截图覆盖未登录界面。若调试包复用了旧版原生库，应在 `--source` 中注明。双机连接、解码和触控需用对应版本的客户端另行验证。原图、调试包和诊断日志留在本机。
