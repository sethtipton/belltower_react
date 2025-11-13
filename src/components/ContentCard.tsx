import type { CSSProperties } from 'react'
import Link from 'next/link'

export type ContentCardProps = {
	title: string
	description: string
	href: string
	badge?: string
}

const cardStyle: CSSProperties = {
	display: 'flex',
	flexDirection: 'column',
	gap: '0.75rem',
	textDecoration: 'none',
	borderRadius: '1.25rem',
	border: '1px solid #e5e6eb',
	backgroundColor: '#fff',
	padding: '1.5rem',
	transition: 'border-color 150ms ease, transform 150ms ease',
	color: '#111',
}

const badgeStyle: CSSProperties = {
	border: '1px solid #111',
	borderRadius: '999px',
	padding: '0.15rem 0.75rem',
	textTransform: 'uppercase',
	fontSize: '0.65rem',
	fontWeight: 600,
	letterSpacing: '0.08em',
}

const descriptionStyle: CSSProperties = {
	margin: 0,
	color: '#555',
	lineHeight: 1.6,
}

export function ContentCard({ title, description, href, badge }: ContentCardProps) {
	return (
		<Link
			href={href}
			style={cardStyle}
			onMouseEnter={(event) => {
				event.currentTarget.style.borderColor = '#111'
				event.currentTarget.style.transform = 'translateY(-2px)'
			}}
			onMouseLeave={(event) => {
				event.currentTarget.style.borderColor = '#e5e6eb'
				event.currentTarget.style.transform = 'translateY(0)'
			}}
		>
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					gap: '0.75rem',
				}}
			>
				<h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>{title}</h3>
				{badge ? <span style={badgeStyle}>{badge}</span> : null}
			</div>
			<p style={descriptionStyle}>{description}</p>
			<span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Read more →</span>
		</Link>
	)
}
