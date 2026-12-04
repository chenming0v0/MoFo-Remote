// SPDX-License-Identifier: AGPL-3.0-only
// 两个平台各保留 10 秒业务截止时间；外层给出完成断言和清理的时间。
config.client = config.client || {};
config.client.mocha = Object.assign({}, config.client.mocha, { timeout: 25000 });
