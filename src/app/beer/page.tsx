import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPageBySlug } from '@/lib/content'

export const metadata: Metadata = {
	title: 'Beer & Beverages · Bell Tower Brewing Co.',
	description: 'Explore the rotating tap list and non-alcoholic offerings.',
}

export default function BeerPage() {
	const page = getPageBySlug('beer')
	if (!page) {
		notFound()
	}

	return (
		<article className="hero-card">
			<span className="pill">On Tap</span>
			<h1>{page.title}</h1>
			{page.description ? <p style={{ color: '#4a4038' }}>{page.description}</p> : null}
			<div
				style={{ color: '#4a4038', lineHeight: 1.7 }}
				dangerouslySetInnerHTML={{ __html: page.body }}
			/>
		</article>
	)
}
