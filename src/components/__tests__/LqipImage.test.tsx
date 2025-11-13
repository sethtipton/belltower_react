import React from 'react'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { describe, beforeEach, afterEach, it, expect, vi } from 'vitest'
import LqipImage from '../LqipImage'

describe('LqipImage', () => {
	const originalFetch = global.fetch

	beforeEach(() => {
		global.fetch = vi.fn((url: string) => {
			if (url.endsWith('/images/derivatives/manifest.json')) {
				return Promise.resolve({
					ok: true,
					json: () =>
						Promise.resolve({
							'test-hero': {
								lqip: 'data:image/webp;base64,AAA',
								color: '#112233',
								sources: [
									{
										type: 'image/webp',
										srcSet: '/images/derivatives/test-hero-640.webp 640w',
									},
								],
								fallback: '/images/derivatives/test-hero-1280.jpg',
								width: 1280,
								height: 720,
							},
						}),
				} as any)
			}
			return Promise.resolve({ ok: false }) as any
		}) as any
	})

	afterEach(() => {
		vi.restoreAllMocks()
		global.fetch = originalFetch
	})

	it('renders placeholder then fades image in after load', async () => {
		render(<LqipImage slug="test-hero" alt="Test hero" />)

		const container = await screen.findByLabelText(/test hero/i)
		expect(container).toBeDefined()

		const img = await screen.findByRole('img', { name: /test hero/i })
		fireEvent.load(img)

		await waitFor(() => {
			expect(img.className).toContain('lqip__img--loaded')
		})

		const wrapper = img.closest('.lqip')
		expect(wrapper?.className).toContain('lqip--loaded')
	})
})
