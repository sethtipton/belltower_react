'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'

/**
 * Minimal manifest cache so multiple components don't re-fetch the JSON on each render.
 */
const manifestCache: {
	data: Record<string, LqipMeta> | null
	promise: Promise<Record<string, LqipMeta> | null> | null
} = {
	data: null,
	promise: null,
}

export type LqipSource = {
	type: string
	srcSet: string
	sizes?: string
}

export type LqipMeta = {
	lqip?: string
	color?: string
	sources?: LqipSource[]
	fallback: string
	width?: number
	height?: number
}

export type LqipImageProps = {
	slug: string
	alt?: string
	isLCP?: boolean
	sizes?: string
	style?: React.CSSProperties
	className?: string
}

async function fetchManifest(): Promise<Record<string, LqipMeta> | null> {
	if (!manifestCache.promise) {
		manifestCache.promise = (async () => {
			try {
				const res = await fetch('/images/derivatives/manifest.json', {
					cache: 'no-store',
				})
				if (!res.ok) {
					manifestCache.promise = null
					return null
				}
				const json = (await res.json()) as Record<string, LqipMeta>
				manifestCache.data = json
				return json
			} catch (error) {
				console.warn('[LqipImage] Failed to load manifest.json', error)
				manifestCache.data = null
				manifestCache.promise = null
				return null
			}
		})()
	}
	return manifestCache.promise
}

function sanitizeSlug(input: string) {
	return input.replace(/[^a-z0-9\-_.]/gi, '-').toLowerCase()
}

function useGlobalDefaults() {
	if (typeof window === 'undefined') return {}
	return (window as any).LQIP_DEFAULTS ?? {}
}

export default function LqipImage({
	slug,
	alt = '',
	isLCP = false,
	sizes = '100vw',
	style,
	className = '',
}: LqipImageProps) {
	const sanitizedSlug = sanitizeSlug(slug)
	const [meta, setMeta] = useState<LqipMeta | null>(null)
	const [lqip, setLqip] = useState<string | undefined>(undefined)
	const [loaded, setLoaded] = useState(false)
	const defaults = useGlobalDefaults()
	const abortRef = useRef(false)

	useEffect(() => {
		abortRef.current = false
		setLoaded(false)
		;(async () => {
			if (!sanitizedSlug) return
			const manifest = (await fetchManifest()) ?? manifestCache.data
			if (!manifest || !manifest[sanitizedSlug]) {
				const fallbackMeta = await buildFallbackMeta(sanitizedSlug)
				if (!abortRef.current) {
					setMeta(fallbackMeta)
					setLqip(fallbackMeta.lqip)
				}
				return
			}
			if (!abortRef.current) {
				setMeta(manifest[sanitizedSlug])
				setLqip(manifest[sanitizedSlug].lqip)
			}
		})()
		return () => {
			abortRef.current = true
		}
	}, [sanitizedSlug])

	const shouldEagerLoad = useMemo(() => {
		if (defaults.lazy === false) return true
		return Boolean(isLCP)
	}, [defaults.lazy, isLCP])

	const loading = shouldEagerLoad ? 'eager' : 'lazy'
	const decoding = shouldEagerLoad ? 'sync' : 'async'

	if (!meta) {
		return (
			<section
				className={`lqip ${className}`.trim()}
				style={{
					backgroundColor: '#f2f2f2',
					backgroundImage: lqip ? `url("${lqip}")` : undefined,
					...style,
				}}
				aria-label={alt}
			>
				<div className="lqip__overlay" />
			</section>
		)
	}

	return (
		<section
			className={`lqip ${className} ${loaded ? 'lqip--loaded' : ''}`.trim()}
			style={{
				backgroundColor: meta.color || '#f2f2f2',
				backgroundImage: lqip ? `url("${lqip}")` : undefined,
				...style,
			}}
			data-lqip-slug={sanitizedSlug}
			aria-label={alt}
		>
			<picture className="lqip__picture">
				{meta.sources?.map((source, index) => (
					<source
						key={`${source.type}-${index}`}
						type={source.type}
						srcSet={source.srcSet}
						sizes={source.sizes || sizes}
					/>
				))}
				<img
					className={`lqip__img ${loaded ? 'lqip__img--loaded' : ''}`.trim()}
					src={meta.fallback}
					alt={alt}
					loading={loading as 'eager' | 'lazy'}
					decoding={decoding as 'sync' | 'async'}
					width={meta.width || 1600}
					height={meta.height || 900}
					onLoad={() => setLoaded(true)}
				/>
			</picture>
			<div
				className={`lqip__overlay ${loaded ? 'lqip__overlay--visible' : ''}`}
				aria-hidden
			/>
		</section>
	)
}

function buildConventionalMeta(slug: string): LqipMeta {
	const base = `/images/derivatives/${slug}`
	return {
		lqip: undefined,
		color: '#f2f2f2',
		sources: [
			{ type: 'image/avif', srcSet: `${base}-640.avif 640w, ${base}-1280.avif 1280w` },
			{ type: 'image/webp', srcSet: `${base}-640.webp 640w, ${base}-1280.webp 1280w` },
		],
		fallback: `${base}-1600.jpg`,
	}
}

async function buildFallbackMeta(slug: string): Promise<LqipMeta> {
	const meta = buildConventionalMeta(slug)
	const base = `/images/derivatives/${slug}`

	try {
		const res = await fetch(`${base}-lqip.txt`, { cache: 'force-cache' })
		if (res.ok) {
			const txt = (await res.text()).trim()
			meta.lqip = txt.startsWith('data:') ? txt : `data:image/webp;base64,${txt}`
		}
	} catch (error) {
		console.warn('[LqipImage] Missing lqip txt for', slug, error)
	}

	try {
		const res = await fetch(`${base}-color.txt`, { cache: 'force-cache' })
		if (res.ok) {
			meta.color = (await res.text()).trim()
		}
	} catch (error) {
		console.warn('[LqipImage] Missing color txt for', slug, error)
	}

	return meta
}
