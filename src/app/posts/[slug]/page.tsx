import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAllPosts, getPostBySlug } from '@/lib/content'

export function generateStaticParams() {
	return getAllPosts().map((post) => ({ slug: post.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
	const post = getPostBySlug(params.slug)
	if (!post) {
		return {}
	}
	return {
		title: post.title,
		description: post.description,
	}
}

export default function PostPage({ params }: { params: { slug: string } }) {
	const post = getPostBySlug(params.slug)
	if (!post) {
		notFound()
	}

	return (
		<article>
			<p>
				Published{' '}
				<time dateTime={post.date}>{new Date(post.date).toLocaleDateString()}</time>
			</p>
			<h1>{post.title}</h1>
			<p>{post.description}</p>
			<div dangerouslySetInnerHTML={{ __html: post.body }} />
		</article>
	)
}
