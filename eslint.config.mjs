import { FlatCompat } from '@eslint/eslintrc'
import { defineConfig } from 'eslint/config'
import path from 'node:path'
import url from 'node:url'

const __dirname = path.dirname(url.fileURLToPath(import.meta.url))
const compat = new FlatCompat({
	baseDirectory: __dirname,
})

export default defineConfig([
	...compat.extends('next/core-web-vitals'),
	{
		ignores: ['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'storybook-static/**'],
	},
])
