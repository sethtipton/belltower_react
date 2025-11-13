import Link from 'next/link'
import { getAllEvents, getPageBySlug } from '@/lib/content'

export const metadata = {
	title: 'Bell Tower Events',
	description: 'Trivia, festivals, and pop-ups at Bell Tower Brewing Co.',
}

export default function EventsPage() {
	const page = getPageBySlug('events')
	const events = getAllEvents()

	return (
		<div className="grid" style={{ gap: '2rem' }}>
			<header className="hero-card">
				<span className="pill">Calendar</span>
				<h1>{page?.title ?? 'Events'}</h1>
				{page?.body ? (
					<div
						style={{ color: '#4a4038', lineHeight: 1.6 }}
						dangerouslySetInnerHTML={{ __html: page.body }}
					/>
				) : null}
			</header>

			<div className="grid">
				{events.map((event) => (
					<article key={event.slug} className="hero-card" style={{ padding: '1.5rem' }}>
						<p style={{ fontSize: '0.9rem', color: '#6a5d52' }}>
							{new Date(event.date).toLocaleDateString(undefined, {
								weekday: 'long',
								month: 'long',
								day: 'numeric',
							})}{' '}
							· {event.time}
						</p>
						<h2 style={{ fontSize: '1.5rem' }}>{event.title}</h2>
						<p style={{ color: '#4a4038' }}>{event.excerpt}</p>
						<div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
							<Link
								href={`/events/${event.slug}`}
								style={{ color: '#a9492c', fontWeight: 600 }}
							>
								Details →
							</Link>
							{event.ticketUrl ? (
								<a
									href={event.ticketUrl}
									style={{ color: '#1f1b16', fontWeight: 600 }}
								>
									Tickets
								</a>
							) : null}
						</div>
					</article>
				))}
			</div>
		</div>
	)
}
