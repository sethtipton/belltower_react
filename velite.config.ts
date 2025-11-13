import { defineConfig, s, z } from 'velite'

export default defineConfig({
	root: 'src/content',
	collections: {
		posts: {
			name: 'Post',
			pattern: 'posts/**/*.md',
			schema: z.object({
				title: z.string(),
				slug: s.slug('posts'),
				date: s.isodate(),
				description: z.string(),
				image: z.string().optional(),
				authorSlug: z.string(),
				tags: z.array(z.string()).default([]),
				body: s.markdown(),
			}),
		},
		pages: {
			name: 'Page',
			pattern: 'pages/**/*.md',
			schema: z.object({
				title: z.string(),
				slug: s.slug('pages'),
				description: z.string().optional(),
				heroImage: z.string().optional(),
				ctaLabel: z.string().optional(),
				ctaHref: z.string().optional(),
				body: s.markdown(),
			}),
		},
		events: {
			name: 'Event',
			pattern: 'events/**/*.md',
			schema: z.object({
				title: z.string(),
				slug: s.slug('events'),
				date: s.isodate(),
				time: z.string(),
				location: z.string(),
				excerpt: z.string(),
				ticketUrl: z.string().optional(),
				body: s.markdown(),
			}),
		},
		authors: {
			name: 'Author',
			pattern: 'authors/**/*.md',
			schema: z.object({
				name: z.string(),
				slug: s.slug('authors'),
				role: z.string(),
				photo: z.string().optional(),
				bio: s.markdown(),
			}),
		},
	},
})
