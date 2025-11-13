import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getEventBySlug } from '@/lib/content'

const slug = 'saison-fest'

export const metadata: Metadata = {
	title: 'Saison Fest · Bell Tower Brewing Co.',
	description: 'A day-long celebration of farmhouse ales in downtown Turlock.',
}

export default function SaisonFestPage() {
	const event = getEventBySlug(slug)
	if (!event) {
		notFound()
	}

	return (
		<article className="hero-card">
			<span className="pill">Festival</span>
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
			<div
				style={{ color: '#4a4038', lineHeight: 1.7 }}
				dangerouslySetInnerHTML={{ __html: event.body }}
			/>
			<div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
				<Link href="/events" style={{ color: '#a9492c', fontWeight: 600 }}>
					View all events
				</Link>
				{event.ticketUrl ? (
					<a href={event.ticketUrl} style={{ color: '#1f1b16', fontWeight: 600 }}>
						Buy tickets
					</a>
				) : null}
			</div>
		</article>
	)
}
