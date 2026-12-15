// SPDX-FileCopyrightText: 2026 Jeff Welling <real.jeff.welling@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

module.exports = {
	root: true,
	env: {
		browser: true,
		es2021: true,
	},
	extends: ['eslint:recommended', 'plugin:vue/essential'],
	parserOptions: {
		ecmaVersion: 'latest',
		sourceType: 'module',
	},
}
