/**
 * SPDX-FileCopyrightText: 2025 Jeff Welling <real.jeff.welling@gmail.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Pure helpers for parsing trigger label strings and matching them against a
 * file's labels. Kept side-effect-free so they can be unit-tested without
 * pulling in DOM or @nextcloud/* modules.
 *
 * Parsing must mirror the PHP backend exactly: `explode('=', $trigger, 2)` —
 * the first '=' separates key from value; further '=' belong to the value.
 */

/**
 * Parse a single "key=value" trigger string.
 * @param {string} trigger
 * @returns {{key: string, value: string} | null} null if malformed
 */
export function parseTrigger(trigger) {
	if (typeof trigger !== 'string') {
		return null
	}
	const eq = trigger.indexOf('=')
	if (eq < 1) {
		return null
	}
	return {
		key: trigger.slice(0, eq),
		value: trigger.slice(eq + 1),
	}
}

/**
 * @param {Record<string, string> | null | undefined} fileLabels
 * @param {string[]} triggerLabels
 * @returns {boolean} true if any trigger matches the file's labels
 */
export function isSpoilered(fileLabels, triggerLabels) {
	if (!fileLabels || typeof fileLabels !== 'object') {
		return false
	}
	if (!Array.isArray(triggerLabels)) {
		return false
	}
	for (const trigger of triggerLabels) {
		const parsed = parseTrigger(trigger)
		if (parsed === null) {
			continue
		}
		if (fileLabels[parsed.key] === parsed.value) {
			return true
		}
	}
	return false
}
