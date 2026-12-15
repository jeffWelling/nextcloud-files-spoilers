/**
 * SPDX-FileCopyrightText: 2025 Jeff Welling <real.jeff.welling@gmail.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Persistent label cache backed by localStorage. Warm cache eliminates the
 * preview-flash race on subsequent visits — the spoiler state for a known
 * file is decided synchronously, before the file's row is rendered.
 *
 * Storage layout (one key per user):
 *   files_spoilers.labels.v1.<userId> = { entries: { [fileId]: { l: labels, t: ts } } }
 *
 * Entries older than TTL_MS are ignored on read and pruned on write.
 */

const STORAGE_KEY_PREFIX = 'files_spoilers.labels.v1.'
const TTL_MS = 24 * 60 * 60 * 1000 // 24h
const MAX_ENTRIES = 5000 // bound storage growth
let activeUserId = null

function storageKey() {
	return activeUserId === null ? null : STORAGE_KEY_PREFIX + encodeURIComponent(activeUserId)
}

export function setUser(userId) {
	activeUserId = typeof userId === 'string' && userId.length > 0 ? userId : null
}

function safeParse() {
	try {
		const key = storageKey()
		if (key === null) return { entries: {} }
		const raw = window.localStorage?.getItem(key)
		if (!raw) return { entries: {} }
		const parsed = JSON.parse(raw)
		if (!parsed || typeof parsed !== 'object' || typeof parsed.entries !== 'object') {
			return { entries: {} }
		}
		return parsed
	} catch (_) {
		return { entries: {} }
	}
}

function safeWrite(state) {
	try {
		const key = storageKey()
		if (key !== null) window.localStorage?.setItem(key, JSON.stringify(state))
	} catch (_) {
		// Quota exceeded or storage disabled — silently degrade to in-memory.
	}
}

/**
 * @param {number} fileId
 * @returns {Record<string, string> | null} labels, or null if missing/expired
 */
export function get(fileId) {
	const state = safeParse()
	const entry = state.entries[fileId]
	if (!entry || typeof entry.t !== 'number') return null
	if (Date.now() - entry.t > TTL_MS) return null
	return entry.l ?? null
}

/**
 * @param {number} fileId
 * @param {Record<string, string>} labels
 */
export function set(fileId, labels) {
	const state = safeParse()
	state.entries[fileId] = { l: labels, t: Date.now() }

	const ids = Object.keys(state.entries)
	if (ids.length > MAX_ENTRIES) {
		// Drop oldest 10% to make room.
		ids.sort((a, b) => (state.entries[a].t || 0) - (state.entries[b].t || 0))
		const drop = Math.ceil(MAX_ENTRIES * 0.1)
		for (let i = 0; i < drop && i < ids.length; i++) {
			delete state.entries[ids[i]]
		}
	}
	safeWrite(state)
}

export function clear() {
	try {
		const key = storageKey()
		if (key !== null) window.localStorage?.removeItem(key)
	} catch (_) {
		// noop
	}
}
