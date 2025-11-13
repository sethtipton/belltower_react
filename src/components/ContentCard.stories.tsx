import type { Meta, StoryObj } from '@storybook/react'
import { ContentCard } from './ContentCard'

const meta = {
	title: 'Components/ContentCard',
	component: ContentCard,
	parameters: {
		layout: 'centered',
	},
	args: {
		href: '/posts',
		badge: 'Featured',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof ContentCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
	args: {
		title: 'Hello World',
		description: 'Decap CMS post rendered through Velite content helpers.',
	},
}

export const LongDescription: Story = {
	args: {
		title: 'Velite Pipelines',
		description:
			'Showcase how content builds travel from Markdown to `.velite` outputs, powering posts and static pages throughout the Next.js App Router.',
		badge: 'Guide',
	},
}
