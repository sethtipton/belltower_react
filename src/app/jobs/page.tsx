import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPageBySlug } from '@/lib/content'

export const metadata: Metadata = {
	title: 'Jobs · Bell Tower Brewing Co.',
	description: 'Current openings in the taproom, kitchen, and brewhouse.',
}

export default function JobsPage() {
	const page = getPageBySlug('jobs')
	if (!page) {
		notFound()
	}

	return (
		<article className="hero-card">
			<span className="pill">Careers</span>
			<h1>{page.title}</h1>
			{page.description ? <p style={{ color: '#4a4038' }}>{page.description}</p> : null}
			<div
				style={{ color: '#4a4038', lineHeight: 1.7 }}
				dangerouslySetInnerHTML={{ __html: page.body }}
			/>
		</article>
	)
}
