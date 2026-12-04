# 418：固定已编译Ornova profile并云端刷新锁（主代理）

404实现3bbbfe4已整合Ornova7e2bb82；414依真实云端格式结果改为73d5bd3d1b03d756addfb58aeb238d81abfdf8dd并推dev。该SHA/run46763051127的Linux实际format/tests/clippy已全部success，Android/Windows仍在运行。Oreach协议运行默认仍旧Legacy，升级库不自动opt-in，后续395装配协商。

仅改Oreach engine/Cargo.toml的ornova rev为上述完整SHA，push触发现有lock-refresh-control2；核该候选来源/回填产物Cargo.lock仅Ornova Git source变化，精确应用。不得本机cargo/rustfmt，不伪造编译，format如有只按同SHA云端产物。主根gitlink固定已推各仓SHA，原型65项/共源172文件预检在提交gitlink后再执行，避免旧gitlink误判。

记录新完整PIN_SHA和LOCK_SHA供395固定基线；独占core任务与411 route/412 client互斥。精确路径git add/commit --only，英文前缀专业中文正文，保留WIP，所有编译仅云端。
