import { authors, events, pages, posts } from '../../.velite'
import type { Author, Event, Page, Post } from '../../.velite'

export function getAllPosts(): Post[] {
	return posts.slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function getPostBySlug(slug: string): Post | undefined {
	return posts.find((post) => post.slug === slug)
}

export function getAllPages(): Page[] {
	return pages.slice()
}

export function getPageBySlug(slug: string): Page | undefined {
	return pages.find((page) => page.slug === slug)
}

export function getAllEvents(): Event[] {
	return events.slice().sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

export function getEventBySlug(slug: string): Event | undefined {
	return events.find((event) => event.slug === slug)
}

export function getAllAuthors(): Author[] {
	return authors.slice()
}

export function getAuthorBySlug(slug: string): Author | undefined {
	return authors.find((author) => author.slug === slug)
}

export type { Page, Post, Event, Author }
