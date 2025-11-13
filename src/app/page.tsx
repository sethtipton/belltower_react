import Link from 'next/link'
import { getAllEvents, getAllPosts, getPageBySlug } from '@/lib/content'
import LqipImage from '@/components/LqipImage'

export const metadata = {
	title: 'Bell Tower Brewing Co.',
	description:
		'Downtown Turlock’s neighborhood brewery for saisons, lagers, and vibrant community events.',
}

export default function HomePage() {
	const home = getPageBySlug('home')
	const events = getAllEvents().slice(0, 2)
	const posts = getAllPosts().slice(0, 2)

	return (
		<div className="grid" style={{ gap: '2.5rem' }}>
			<section className="hero-card">
				{/*
					For true LCP preloading you can add in <head>:
					<link rel="preload" as="image" href="/images/derivatives/home-hero/home-hero-1600.jpg">
				*/}
				<LqipImage slug="home-hero" alt="Belltower taproom interior" isLCP />
				<span className="pill">In the shadow of the bell</span>
				<h1 style={{ fontSize: '2.75rem', lineHeight: 1.1 }}>
					{home?.title ?? 'Bell Tower Brewing Co.'}
				</h1>
				{home?.description ? (
					<p style={{ fontSize: '1.2rem', color: '#4a4038' }}>{home.description}</p>
				) : null}
				{home?.body ? (
					<div
						style={{ color: '#4a4038', lineHeight: 1.6 }}
						dangerouslySetInnerHTML={{ __html: home.body }}
					/>
				) : null}
				{home?.ctaLabel && home.ctaHref ? (
					<Link href={home.ctaHref} className="btn">
						{home.ctaLabel}
					</Link>
				) : (
					<Link href="/events" className="btn">
						Explore Events
					</Link>
				)}
			</section>

			<section className="grid" style={{ gap: '1.5rem' }}>
				<header>
					<span className="pill">Coming Up</span>
					<h2 style={{ fontSize: '1.75rem', marginTop: '0.4rem' }}>
						Events ringing through the tower
					</h2>
				</header>
				<div className="grid grid--two">
					{events.map((event) => (
						<article
							key={event.slug}
							className="hero-card"
							style={{ padding: '1.5rem' }}
						>
							<p style={{ fontSize: '0.9rem', color: '#6a5d52' }}>
								{new Date(event.date).toLocaleDateString(undefined, {
									weekday: 'long',
									month: 'long',
									day: 'numeric',
								})}{' '}
								· {event.time}
							</p>
							<h3 style={{ fontSize: '1.3rem' }}>{event.title}</h3>
							<p style={{ color: '#4a4038' }}>{event.excerpt}</p>
							<Link
								href={`/events/${event.slug}`}
								style={{ color: '#a9492c', fontWeight: 600 }}
							>
								Event details →
							</Link>
						</article>
					))}
				</div>
			</section>

			<section className="grid" style={{ gap: '1.5rem' }}>
				<header>
					<span className="pill">Journal</span>
					<h2 style={{ fontSize: '1.75rem', marginTop: '0.4rem' }}>
						Fresh stories from the brewhouse
					</h2>
				</header>
				<div className="grid grid--two">
					{posts.map((post) => (
						<article
							key={post.slug}
							className="hero-card"
							style={{ padding: '1.5rem' }}
						>
							<p style={{ fontSize: '0.9rem', color: '#6a5d52' }}>
								{new Date(post.date).toLocaleDateString()}
							</p>
							<h3 style={{ fontSize: '1.3rem' }}>{post.title}</h3>
							<p style={{ color: '#4a4038' }}>{post.description}</p>
							<Link
								href={`/posts/${post.slug}`}
								style={{ color: '#a9492c', fontWeight: 600 }}
							>
								Read story →
							</Link>
						</article>
					))}
				</div>
			</section>
		</div>
	)
}
