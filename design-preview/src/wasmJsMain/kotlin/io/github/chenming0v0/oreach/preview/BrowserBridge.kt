// SPDX-License-Identifier: AGPL-3.0-only
@file:OptIn(kotlin.js.ExperimentalWasmJsInterop::class)

package io.github.chenming0v0.oreach.preview

import kotlin.JsFun

@JsFun("(name) => new URLSearchParams(window.location.search).get(name) || ''")
external fun parameter(name: String): String

// 只向验收脚本暴露状态，不暴露邀请、密码或令牌。
@JsFun("(operation, status) => { document.body.dataset.demoOperation = operation; document.body.dataset.demoStatus = status; }")
external fun publishEngine(operation: String, status: String)

// 仅记录虚拟来源、接口路径和结果，供验收跨账号隔离；不记录请求体或令牌。
@JsFun("(profile, path, outcome) => { const entries = JSON.parse(document.body.dataset.demoBackend || '[]'); entries.push({profile, path, outcome}); document.body.dataset.demoBackend = JSON.stringify(entries.slice(-100)); }")
external fun publishBackend(profile: String, path: String, outcome: String)

@JsFun("(route, keys) => { document.body.dataset.demoConnectRoute = route; document.body.dataset.demoConnectKeys = keys; }")
external fun publishConnect(route: String, keys: String)

@JsFun("(theme) => { document.body.dataset.demoTheme = theme; }")
external fun publishTheme(theme: String)

@JsFun("() => { document.body.dataset.previewReady = 'true'; document.getElementById('boot').hidden = true; }")
external fun publishReady()

@JsFun("() => { document.getElementById('boot').textContent = '中文字体加载失败，请刷新或检查预览包是否完整。'; }")
external fun publishFontFailure()

@JsFun("(entry) => { const entries = JSON.parse(document.body.dataset.demoCalls || '[]'); entries.push(JSON.parse(entry)); document.body.dataset.demoCalls = JSON.stringify(entries.slice(-500)); }")
external fun publishDto(entry: String)

@JsFun("(platform, scenario, entry, root) => { Object.assign(document.body.dataset, { previewPlatform: platform, previewScenario: scenario, previewEntry: entry, previewRoot: root }); }")
external fun publishContext(platform: String, scenario: String, entry: String, root: String)

@JsFun("(action) => { document.body.dataset.previewWindowAction = action; }")
external fun publishWindow(action: String)

// 保留启动阶段40条及最近80条；失败时仍能定位 list、身份过滤与页面快照之间的接缝。
@JsFun("(value) => { const entry = JSON.parse(value); const history = JSON.parse(document.body.dataset.previewStateHistory || '[]'); history.push(entry); if (history.length > 120) history.splice(40, history.length - 120); document.body.dataset.previewState = value; document.body.dataset.previewStateHistory = JSON.stringify(history); }")
external fun publishPreviewState(value: String)
