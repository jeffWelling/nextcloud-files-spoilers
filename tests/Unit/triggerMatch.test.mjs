/**
 * SPDX-FileCopyrightText: 2025 Jeff Welling <real.jeff.welling@gmail.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Unit tests for the trigger-label parser/matcher. Runs under node:test
 * (built into Node 20+) — no Jest/Vitest installation needed.
 *
 *   npm run test:unit
 *
 * The matcher MUST stay aligned with the PHP backend (SpoilerService::isSpoilered
 * and ::parseTriggerLabel). The "equals in value" cases below regression-guard
 * F4: a `split('=')` parser silently dropped triggers like `category=adult=hard`.
 */

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseTrigger, isSpoilered } from '../../src/utils/triggerMatch.js'

// ---------- parseTrigger ----------

test('parseTrigger: simple key=value', () => {
	assert.deepEqual(parseTrigger('sensitive=true'), { key: 'sensitive', value: 'true' })
})

test('parseTrigger: value containing additional "=" stays in the value (F4 regression)', () => {
	assert.deepEqual(
		parseTrigger('category=adult=hard'),
		{ key: 'category', value: 'adult=hard' },
	)
})

test('parseTrigger: value containing many "=" stays whole', () => {
	assert.deepEqual(
		parseTrigger('a=b=c=d=e'),
		{ key: 'a', value: 'b=c=d=e' },
	)
})

test('parseTrigger: empty value is permitted (regex-permissive backend)', () => {
	assert.deepEqual(parseTrigger('key='), { key: 'key', value: '' })
})

test('parseTrigger: missing "=" returns null', () => {
	assert.equal(parseTrigger('no-equals-sign'), null)
})

test('parseTrigger: leading "=" returns null (no key)', () => {
	assert.equal(parseTrigger('=value-only'), null)
})

test('parseTrigger: empty string returns null', () => {
	assert.equal(parseTrigger(''), null)
})

test('parseTrigger: non-string input returns null', () => {
	assert.equal(parseTrigger(null), null)
	assert.equal(parseTrigger(undefined), null)
	assert.equal(parseTrigger(123), null)
	assert.equal(parseTrigger({}), null)
	assert.equal(parseTrigger(['a', 'b']), null)
})

// ---------- isSpoilered ----------

test('isSpoilered: matches a single trigger', () => {
	assert.equal(isSpoilered({ sensitive: 'true' }, ['sensitive=true']), true)
})

test('isSpoilered: returns false when value differs', () => {
	assert.equal(isSpoilered({ sensitive: 'false' }, ['sensitive=true']), false)
})

test('isSpoilered: returns false when key missing', () => {
	assert.equal(isSpoilered({ category: 'work' }, ['sensitive=true']), false)
})

test('isSpoilered: OR-matches across multiple triggers', () => {
	assert.equal(
		isSpoilered({ nsfw: 'yes' }, ['sensitive=true', 'nsfw=yes', 'spoiler=1']),
		true,
	)
})

test('isSpoilered: "=" in trigger value is matched (F4 regression)', () => {
	// Pre-fix, frontend split() with no limit produced 3 parts and silently
	// skipped this trigger, so the file appeared unspoilered in the UI even
	// though the backend agreed it was spoilered.
	assert.equal(
		isSpoilered({ category: 'adult=hard' }, ['category=adult=hard']),
		true,
	)
})

test('isSpoilered: "=" in trigger value does not falsely match a shorter value', () => {
	assert.equal(
		isSpoilered({ category: 'adult' }, ['category=adult=hard']),
		false,
	)
})

test('isSpoilered: malformed triggers are skipped, valid ones still match', () => {
	assert.equal(
		isSpoilered({ sensitive: 'true' }, ['malformed-no-equals', 'sensitive=true']),
		true,
	)
})

test('isSpoilered: empty fileLabels returns false', () => {
	assert.equal(isSpoilered({}, ['sensitive=true']), false)
})

test('isSpoilered: null/undefined fileLabels returns false', () => {
	assert.equal(isSpoilered(null, ['sensitive=true']), false)
	assert.equal(isSpoilered(undefined, ['sensitive=true']), false)
})

test('isSpoilered: non-array triggerLabels returns false', () => {
	assert.equal(isSpoilered({ a: 'b' }, null), false)
	assert.equal(isSpoilered({ a: 'b' }, 'a=b'), false)
})

test('isSpoilered: empty triggerLabels returns false', () => {
	assert.equal(isSpoilered({ sensitive: 'true' }, []), false)
})
