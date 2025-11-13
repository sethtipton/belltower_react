import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPageBySlug } from '@/lib/content'

export const metadata: Metadata = {
	title: 'Food Partners · Bell Tower Brewing Co.',
	description: 'Weekly collaborations with chefs and food trucks.',
}

export default function FoodPage() {
	const page = getPageBySlug('food')
	if (!page) {
		notFound()
	}

	return (
		<article className="hero-card">
			<span className="pill">Food Partners</span>
			<h1>{page.title}</h1>
			{page.description ? <p style={{ color: '#4a4038' }}>{page.description}</p> : null}
			<div
				style={{ color: '#4a4038', lineHeight: 1.7 }}
				dangerouslySetInnerHTML={{ __html: page.body }}
			/>
		</article>
	)
}
