# 交付校验修复

根目录C:/Users/HEI/Desktop/MoFo-Remote(2)。24独立审查已完成，读取control2/reports/24-delivery-review.md、RELEASE-CHECKLIST和scripts/collect_release.py、verify_delivery.py。直接修复4个报告问题，写control2/reports/33-delivery-fix.md。只准修改根scripts/collect_release.py、verify_delivery.py、可新增delivery_policy.py/test_delivery.py、control2/release-plan.schema.json和release-plan.example.json。不能改子仓或真实artifacts。所有shell fastctx on hei1491；functions.exec首行 // @exec: {"max_output_tokens": 60000}；禁止git写操作/编译/再叫代理。

审核SHA/精确资产角色/构建元信息/完整必需workflow集合要冻结在明确计划中，脚本不能由调用者随意省略导致假阳性。工作流集合按路径固定：Ornova protocol-control2.yml；Oreach engine-control2.yml/android-control2.yml/windows-control2.yml；Onexus cf-control2.yml/rust-control2.yml；主仓control2.yml也需要记录（可单列发布前检查）。每run必须明确path、同审核SHA与main2，保存原始run API、Release API、原始校验和与非空日志并交叉核对。标签/run自洽但不是审核SHA需拒绝。

资产角色按可执行交付冻结：Oreach-app arm64 APK、其构建记录；exe setup.exe+portable.zip+source.zip+native-sources.zip+构建记录；Onexus Linux/Windows服务包（内有server+setup）、CF部署包、openapi与源；Ornova Windows/Android/Linux平台包和源。具体文件名可由审核发布计划传入但角色集合必须完整，不能源码包冒充平台包。归档内检查必要成员和build-info版本/commit/run/target/Ornova rev。build-info字段现有各平台不统一，提供显式adapter而非随便信provenance。原始Actions artifact与Release上传资产的哈希关联保留并验证，能通过下载审核run artifact比较或云端产物meta清单；不能仅重算上传后hash就声称来自run。

如当前各CI产物不适合平铺Release，可以制定明白的云端外层归档规则（建议平台独立zip/tar.gz包含整个dist及原始SHA256SUMS），在报告列主代理需补的CI打包步骤，不能替主代理假填运行ID/SHA。发布计划示例只能占位且默认不放行。

复用24临时复现样本思路，增加针对实际修复的正/负Python测试且在本机执行（纯Python无需编译）。正常fixture通过、六个假阳性及原来拒绝的场景都必须拒绝；不能所有输入一律失败。务实模块化，现有规则不需实现泛化供应链平台。完成报告测试输出和新调用方式，供主代理使用。
