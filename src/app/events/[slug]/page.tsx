import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getAllEvents, getEventBySlug } from '@/lib/content'

export function generateStaticParams() {
	return getAllEvents().map((event) => ({ slug: event.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
	const event = getEventBySlug(params.slug)
	if (!event) {
		return {}
	}
	return {
		title: `${event.title} · Bell Tower Brewing Co.`,
		description: event.excerpt,
	}
}

export default function EventDetailPage({ params }: { params: { slug: string } }) {
	const event = getEventBySlug(params.slug)
	if (!event) {
		notFound()
	}

	return (
		<article className="hero-card">
			<p className="pill">Bell Tower Event</p>
			<h1>{event.title}</h1>
			<p style={{ color: '#6a5d52' }}>
				{new Date(event.date).toLocaleDateString(undefined, {
					weekday: 'long',
					month: 'long',
					day: 'numeric',
				})}
				{' · '}
				{event.time}
			</p>
			<p style={{ color: '#4a4038', fontWeight: 600 }}>{event.location}</p>
			<p style={{ color: '#4a4038' }}>{event.excerpt}</p>

			<div
				style={{ color: '#4a4038', lineHeight: 1.7 }}
				dangerouslySetInnerHTML={{ __html: event.body }}
			/>

			<div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
				<Link href="/events" style={{ color: '#a9492c', fontWeight: 600 }}>
					Back to events
				</Link>
				{event.ticketUrl ? (
					<a href={event.ticketUrl} style={{ color: '#1f1b16', fontWeight: 600 }}>
						Get tickets →
					</a>
				) : null}
			</div>
		</article>
	)
}
