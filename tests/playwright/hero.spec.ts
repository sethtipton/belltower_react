import { test, expect } from '@playwright/test'

test.describe('Hero LQIP', () => {
	test('home hero transitions from blur to loaded image', async ({ page }) => {
		await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' })
		const container = page.locator('.lqip').first()
		await expect(container).toHaveCount(1)

		// Ensure inline background uses a data URL (the generated LQIP placeholder)
		const background = await container.evaluate((el) => getComputedStyle(el).backgroundImage)
		expect(background).toContain('data:image')

		// Eventually, the actual image should report as loaded
		await page.waitForSelector('.lqip__img--loaded', { timeout: 5000 })
		await expect(page.locator('.lqip').first()).toHaveClass(/lqip--loaded/)
	})
})
