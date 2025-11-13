import Link from 'next/link'
import { getAllPosts, getPageBySlug } from '@/lib/content'

export const metadata = {
	title: 'Bell Tower Blog',
	description: 'Stories and release notes from Bell Tower Brewing Co.',
}

export default function BlogPage() {
	const page = getPageBySlug('blog')
	const posts = getAllPosts()

	return (
		<div className="grid" style={{ gap: '2rem' }}>
			<header className="hero-card">
				<span className="pill">Journal</span>
				<h1>{page?.title ?? 'Bell Tower Journal'}</h1>
				{page?.body ? (
					<div
						style={{ color: '#4a4038', lineHeight: 1.6 }}
						dangerouslySetInnerHTML={{ __html: page.body }}
					/>
				) : null}
			</header>

			<div className="grid">
				{posts.map((post) => (
					<article key={post.slug} className="hero-card" style={{ padding: '1.5rem' }}>
						<p style={{ fontSize: '0.9rem', color: '#6a5d52' }}>
							{new Date(post.date).toLocaleDateString()}
						</p>
						<h2 style={{ fontSize: '1.5rem' }}>{post.title}</h2>
						<p style={{ color: '#4a4038' }}>{post.description}</p>
						<Link
							href={`/posts/${post.slug}`}
							style={{ color: '#a9492c', fontWeight: 600 }}
						>
							Read →{' '}
						</Link>
					</article>
				))}
			</div>
		</div>
	)
}
