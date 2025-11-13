import Link from 'next/link'
import { getAllPosts } from '@/lib/content'

export const metadata = {
	title: 'Posts',
	description: 'Sample posts powered by Velite content collections.',
}

export default function PostsIndexPage() {
	const posts = getAllPosts()

	return (
		<section>
			<header>
				<p>Decap CMS demo</p>
				<h1>Latest Posts</h1>
				<p>Each entry comes from Markdown written to `src/content/posts`.</p>
			</header>
			<ul>
				{posts.map((post) => (
					<li key={post.slug}>
						<time dateTime={post.date}>{new Date(post.date).toLocaleDateString()}</time>
						<h2>
							<Link href={`/posts/${post.slug}`}>{post.title}</Link>
						</h2>
						<p>{post.description}</p>
					</li>
				))}
			</ul>
		</section>
	)
}
