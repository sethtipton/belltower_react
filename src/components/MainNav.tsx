import Link from 'next/link'

const links = [
	{ href: '/', label: 'Home' },
	{ href: '/beer', label: 'Beer & Beverages' },
	{ href: '/food', label: 'Food' },
	{ href: '/menu', label: 'Menu' },
	{ href: '/events', label: 'Events' },
	{ href: '/blog', label: 'Blog' },
	{ href: '/about', label: 'About' },
	{ href: '/jobs', label: 'Jobs' },
]

export function MainNav() {
	return (
		<nav className="nav-links">
			{links.map((link) => (
				<Link key={link.href} href={link.href}>
					{link.label}
				</Link>
			))}
		</nav>
	)
}
