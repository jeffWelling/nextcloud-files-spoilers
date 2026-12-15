/**
 * SPDX-FileCopyrightText: 2026 Jeff Welling <real.jeff.welling@gmail.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { test, expect, config, selectors } from './fixtures/nextcloud'

test('a labeled file hides its preview and can be revealed', async ({ page, nextcloud }) => {
	const settings = await page.request.get(`${config.baseUrl}/ocs/v2.php/apps/files_spoilers/api/v1/settings?format=json`, {
		headers: { 'OCS-APIRequest': 'true' },
	})
	expect(settings.ok()).toBeTruthy()
	expect((await settings.json()).ocs.data.trigger_labels).toContain('sensitive=true')

	await nextcloud.goToFiles()
	const row = nextcloud.getFileRow('spoilers-smoke.txt')
	await expect(row).toBeVisible()
	const fileId = await nextcloud.getFileId('spoilers-smoke.txt')
	expect(fileId).not.toBeNull()

	await nextcloud.setLabelViaAPI(fileId!, 'sensitive', 'true')
	await page.evaluate(() => localStorage.clear())
	await page.reload()
	await expect(nextcloud.getFileRow('spoilers-smoke.txt').locator(selectors.spoilerPlaceholder)).toBeVisible()
	await nextcloud.revealSpoiler('spoilers-smoke.txt')
	await nextcloud.deleteLabelViaAPI(fileId!, 'sensitive')
})
