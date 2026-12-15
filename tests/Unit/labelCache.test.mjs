import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import * as labelCache from '../../src/utils/labelCache.js'

const previousWindow = global.window
const entries = new Map()

before(() => {
	global.window = {
		localStorage: {
			getItem: (key) => entries.get(key) ?? null,
			setItem: (key, value) => entries.set(key, value),
			removeItem: (key) => entries.delete(key),
		},
	}
})

after(() => {
	global.window = previousWindow
})

test('cached labels cannot cross accounts on the same browser', () => {
	labelCache.setUser('alice')
	labelCache.set(42, { sensitive: 'true' })
	assert.deepEqual(labelCache.get(42), { sensitive: 'true' })

	labelCache.setUser('bob')
	assert.equal(labelCache.get(42), null)
	labelCache.set(42, {})
	assert.deepEqual(labelCache.get(42), {})

	labelCache.setUser('alice')
	assert.deepEqual(labelCache.get(42), { sensitive: 'true' })

	labelCache.setUser('bob')
	labelCache.clear()
	labelCache.setUser('alice')
	assert.deepEqual(labelCache.get(42), { sensitive: 'true' })
})

test('no persistent cache is used before user identity is known', () => {
	const storedKeys = [...entries.keys()]
	labelCache.setUser(null)
	labelCache.set(99, { sensitive: 'true' })
	assert.equal(labelCache.get(99), null)
	assert.deepEqual([...entries.keys()], storedKeys)
})
