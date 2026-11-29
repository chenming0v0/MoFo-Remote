# 首轮协议CI与审查修复（审查21完成后才派发）

根目录C:/Users/HEI/Desktop/MoFo-Remote(2)，只可修改Chenova-Ornova，报告control2/reports/31-protocol-fix.md。先读control2/reports/11-implementation.md、21-protocol-review.md、CI-STATUS.md及.local/control2-ci/Chenova-Ornova-46222072148-failed.log。必须等审查21已最终完成后才能修改。所有shell用fastctx on hei1491；functions.exec首行 // @exec: {"max_output_tokens": 60000}。不调用子代理，不git写操作，不本地编译；主代理推送云端验证。

修复真实CI：1) Linux network.rs:294 short_accept_timeouts_preserve_authenticated_pending_state出现WouldBlock，确定是测试时序还是实现遗漏，保留有效回归场景，不能删测试/放宽为假成功；2) handshake_tests.rs chunks_exact新Clippy改为as_chunks；3) Ornova精确serde1.0.219/serde_json1.0.140与Oreach engine1.0.229/1.0.154冲突，统一为后两者，保持密码依赖不漂移；4) 按独立审查21修复实际阻塞问题并加有意义回归。先确认逻辑、diff和LF，模块化，中文注释/SPDX。

可从已完成CI下载Cargo.lock到本机只是读产物；依赖版本修改后由CI重新生成，不能在本地cargo生成或编译。报告逐项说明修复路径、验证方式和需要主代理后续执行步骤。实际通过只认GitHub云端。
