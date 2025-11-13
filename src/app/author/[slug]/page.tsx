import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getAllAuthors, getAllPosts, getAuthorBySlug } from '@/lib/content'

export function generateStaticParams() {
	return getAllAuthors().map((author) => ({ slug: author.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
	const author = getAuthorBySlug(params.slug)
	if (!author) {
		return {}
	}
	return {
		title: `${author.name} · Bell Tower Brewing Co.`,
		description: author.role,
	}
}

export default function AuthorPage({ params }: { params: { slug: string } }) {
	const author = getAuthorBySlug(params.slug)
	if (!author) {
		notFound()
	}

	const posts = getAllPosts().filter((post) => post.authorSlug === author.slug)

	return (
		<div className="grid" style={{ gap: '2rem' }}>
			<article className="hero-card">
				<span className="pill">Author</span>
				<h1>{author.name}</h1>
				<p style={{ color: '#6a5d52' }}>{author.role}</p>
				{author.photo ? (
					// eslint-disable-next-line @next/next/no-img-element
					<img
						src={author.photo}
						alt={author.name}
						style={{
							width: '280px',
							borderRadius: '1rem',
							marginTop: '1rem',
						}}
					/>
				) : null}
				<div
					style={{ color: '#4a4038', lineHeight: 1.7 }}
					dangerouslySetInnerHTML={{ __html: author.bio }}
				/>
			</article>

			<section className="grid" style={{ gap: '1.5rem' }}>
				<header>
					<span className="pill">Posts</span>
					<h2>Stories by {author.name}</h2>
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
							<h3>{post.title}</h3>
							<p style={{ color: '#4a4038' }}>{post.description}</p>
							<Link
								href={`/posts/${post.slug}`}
								style={{ color: '#a9492c', fontWeight: 600 }}
							>
								Read →
							</Link>
						</article>
					))}
					{posts.length === 0 ? (
						<p style={{ color: '#4a4038' }}>
							No posts yet—check back after the next brew day.
						</p>
					) : null}
				</div>
			</section>
		</div>
	)
}
