import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPageBySlug } from '@/lib/content'

export const metadata: Metadata = {
	title: 'About Bell Tower Brewing Co.',
	description: 'Learn about our historic taproom and team.',
}

export default function AboutPage() {
	const page = getPageBySlug('about')
	if (!page) {
		notFound()
	}

	return (
		<article className="hero-card">
			<span className="pill">Our Story</span>
			<h1>{page.title}</h1>
			{page.description ? <p style={{ color: '#4a4038' }}>{page.description}</p> : null}
			<div
				style={{ color: '#4a4038', lineHeight: 1.7 }}
				dangerouslySetInnerHTML={{ __html: page.body }}
			/>
		</article>
	)
}
