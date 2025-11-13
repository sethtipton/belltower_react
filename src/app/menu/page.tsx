import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPageBySlug } from '@/lib/content'

export const metadata: Metadata = {
	title: 'Taproom Menu · Bell Tower Brewing Co.',
	description: 'Seasonal plates and shareables from Chef Camila.',
}

export default function MenuPage() {
	const page = getPageBySlug('menu')
	if (!page) {
		notFound()
	}

	return (
		<article className="hero-card">
			<span className="pill">Kitchen</span>
			<h1>{page.title}</h1>
			{page.description ? <p style={{ color: '#4a4038' }}>{page.description}</p> : null}
			<div
				style={{ color: '#4a4038', lineHeight: 1.7 }}
				dangerouslySetInnerHTML={{ __html: page.body }}
			/>
		</article>
	)
}
