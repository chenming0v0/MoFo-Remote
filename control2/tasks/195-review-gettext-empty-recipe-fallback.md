# 任务195：独立复审 task194 gettext recipe fail-closed 修复

辰林已明确授权持续实施/审查，不需固定“动手”口令。根 C:/Users/HEI/Desktop/MoFo-Remote(2)，目标 Chenova-Oreach dev2。只读复审，不改产品代码、不提交推送、不派下级代理、不联系其它代理。先读 CLOUD-ONLY、reports/tasks 108/189/194 与当前目标 diff：
- `scripts/media/windows_dependencies.py`
- `tests/media/build/test_windows_licenses.py`

现实原 P2 在 signed MSYS2 gettext源归档缺 `.tar.lz` 但保留 helper.py 时触发：task108 `_verify_lzip_recipe` 只在 `lzip_members`非空进入，普通源fallback会放行且跳过配方/版本/`.SRCINFO`。task194 改为 gettext base无条件进专用校验。

验证真实调用path：prepare_packages将已验签包元信息传递给validate_source_archive；gettext缺PKGBUILD/.SRCINFO、缺`.tar.lz`但有`.py`、version错、recipe/.SRCINFO drift、hash错都必须拒绝；真实匹配固定 source 与其他非gettext普通实体必须继续通过；异常不能被generic fallback捕获吞掉。检查不运行PKGBUILD、不放松官方签名/外层hash或现有其他包规定。

写临时纯Python脚本，优先实际 import/run `check_file_fixtures` 或建立与实际解析器共享逻辑的临时归档；包含旧算法反例和修复前后比较。运行允许的 Python AST / fixtures / 临时file/hashes，不运行MSYS、Cargo、build、Sunshine/Moonlight、app、media。只报现实实质问题。写 `control2/reports/195-review-gettext-empty-recipe-fallback.md` 与任务状态，注明静态检查不是hosted Windows build。目标 Oreach有大量其他未提交差异，只读不碰。
