#!/usr/bin/env node
import { promises as fs } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import sharp from 'sharp'

const MASTER_DIR = path.resolve(process.env.IMAGE_MASTER_DIR || 'public/uploads')
const OUTPUT_DIR = path.resolve(process.env.IMAGE_DERIVATIVE_DIR || 'public/images/derivatives')
const SIZE_LIST = (process.env.SIZES || '640,1280,1600')
	.split(',')
	.map((v) => Number(v.trim()))
	.filter((n) => Number.isFinite(n) && n > 0)
const QUALITY = Number(process.env.IMAGE_QUALITY || 80)
const LQIP_WIDTH = Number(process.env.LQIP_WIDTH || 24)
const FORMATS = (process.env.FORMATS || 'avif,webp')
	.split(',')
	.map((f) => f.trim().toLowerCase())
	.filter(Boolean)
const FALLBACK_EXTENSION = process.env.FALLBACK_EXT || 'jpg'
const FALLBACK_MIME =
	FALLBACK_EXTENSION === 'jpg' || FALLBACK_EXTENSION === 'jpeg'
		? 'image/jpeg'
		: `image/${FALLBACK_EXTENSION}`
const DRY_RUN = process.argv.includes('--dry-run')

const SUPPORTED_INPUTS = new Set(['.jpg', '.jpeg', '.png', '.webp'])

function log(msg) {
	console.log(`[lqip] ${msg}`)
}

async function ensureDir(dir) {
	await fs.mkdir(dir, { recursive: true })
}

async function getFilesRecursive(dir) {
	const entries = await fs.readdir(dir, { withFileTypes: true })
	const files = await Promise.all(
		entries.map(async (entry) => {
			const fullPath = path.join(dir, entry.name)
			if (entry.isDirectory()) {
				return getFilesRecursive(fullPath)
			}
			return fullPath
		})
	)
	return files.flat()
}

function toPublicUrl(filePath) {
	const normalized = filePath.split(path.sep).join('/')
	const withoutPublic = normalized.replace(/^public\//, '')
	return `/${withoutPublic}`
}

function slugify(relPath) {
	const dir = path.dirname(relPath)
	const base = path.basename(relPath, path.extname(relPath))
	const sanitisedBase = base
		.replace(/[^a-z0-9-_.]/gi, '-')
		.replace(/-+/g, '-')
		.toLowerCase()
	if (!dir || dir === '.' || dir === path.sep) {
		return sanitisedBase
	}
	const dirToken = dir
		.replace(/[\\/]+/g, '-')
		.replace(/[^a-z0-9-]/gi, '-')
		.toLowerCase()
	return `${dirToken}-${sanitisedBase}`.replace(/-+/g, '-').replace(/^-|-$/g, '')
}

async function averageColor(buffer) {
	const { data } = await sharp(buffer)
		.resize(1, 1, { fit: 'cover' })
		.raw()
		.toBuffer({ resolveWithObject: true })
	const [r, g, b] = data
	return `#${[r, g, b].map((val) => val.toString(16).padStart(2, '0')).join('')}`
}

async function createLqip(buffer, slug, outDir) {
	if (LQIP_WIDTH <= 0) return undefined
	const lqipBuffer = await sharp(buffer)
		.resize({ width: LQIP_WIDTH, withoutEnlargement: true })
		.webp({ quality: 45 })
		.toBuffer()
	const dataUrl = `data:image/webp;base64,${lqipBuffer.toString('base64')}`
	const txtPath = path.join(outDir, `${slug}-lqip.txt`)
	if (!DRY_RUN) {
		await fs.writeFile(txtPath, dataUrl, 'utf8')
	}
	return dataUrl
}

async function writeColorFile(color, slug, outDir) {
	const colorPath = path.join(outDir, `${slug}-color.txt`)
	if (!DRY_RUN) {
		await fs.writeFile(colorPath, color, 'utf8')
	}
}

async function processFile(masterPath, manifest) {
	const ext = path.extname(masterPath).toLowerCase()
	if (!SUPPORTED_INPUTS.has(ext)) {
		log(`Skipping unsupported file ${masterPath}`)
		return
	}
	const relPath = path.relative(MASTER_DIR, masterPath)
	const slug = slugify(relPath)
	const outputSlugDir = path.join(OUTPUT_DIR, slug)
	await ensureDir(outputSlugDir)

	const inputBuffer = await fs.readFile(masterPath)
	const metadata = await sharp(inputBuffer).metadata()
	const intrinsicWidth = metadata.width ?? Math.max(...SIZE_LIST)
	const intrinsicHeight = metadata.height ?? Math.max(...SIZE_LIST)

	const color = await averageColor(inputBuffer)
	const lqip = await createLqip(inputBuffer, slug, outputSlugDir)
	await writeColorFile(color, slug, outputSlugDir)

	const sources = []
	for (const format of FORMATS) {
		const mime = `image/${format}`
		const srcSetParts = []
		for (const size of SIZE_LIST) {
			const targetWidth = Math.min(size, intrinsicWidth)
			const outFile = path.join(outputSlugDir, `${slug}-${targetWidth}.${format}`)
			if (!DRY_RUN) {
				await sharp(inputBuffer)
					.resize({ width: targetWidth, withoutEnlargement: true })
					.toFormat(format, { quality: QUALITY })
					.toFile(outFile)
			}
			srcSetParts.push(`${toPublicUrl(outFile)} ${targetWidth}w`)
		}
		sources.push({ type: mime, srcSet: srcSetParts.join(', '), sizes: '100vw' })
	}

	const largest = Math.max(...SIZE_LIST)
	const fallbackPath = path.join(outputSlugDir, `${slug}-${largest}.${FALLBACK_EXTENSION}`)
	const fallbackWidth = Math.min(largest, intrinsicWidth)
	const fallbackHeight = Math.round((fallbackWidth / intrinsicWidth) * intrinsicHeight)
	if (!DRY_RUN) {
		await sharp(inputBuffer)
			.resize({ width: fallbackWidth, withoutEnlargement: true })
			.toFormat(FALLBACK_EXTENSION === 'jpg' ? 'jpeg' : FALLBACK_EXTENSION, {
				quality: QUALITY,
			})
			.toFile(fallbackPath)
	}

	manifest[slug] = {
		lqip,
		color,
		sources,
		fallback: toPublicUrl(fallbackPath),
		width: fallbackWidth,
		height: fallbackHeight,
	}

	log(`${DRY_RUN ? '[dry-run] ' : ''}Processed ${masterPath} -> slug ${slug}`)
}

async function main() {
	await ensureDir(MASTER_DIR)
	await ensureDir(OUTPUT_DIR)

	const files = (await getFilesRecursive(MASTER_DIR)).filter((file) =>
		SUPPORTED_INPUTS.has(path.extname(file).toLowerCase())
	)

	if (files.length === 0) {
		log(`No master images found in ${MASTER_DIR}`)
		return
	}

	const manifest = Object.create(null)

	for (const file of files) {
		await processFile(file, manifest)
	}

	if (!DRY_RUN) {
		const manifestPath = path.join(OUTPUT_DIR, 'manifest.json')
		await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
		log(`Manifest written to ${manifestPath}`)
	}

	log(`Processed ${files.length} master image(s)`)
}

main().catch((error) => {
	console.error('Image generation failed:', error)
	process.exit(1)
})
