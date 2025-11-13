import type { NextConfig } from 'next'
import { build } from 'velite'

let hasBuiltInDev = false

export const withVelite = (config: NextConfig = {}): NextConfig => {
	const originalWebpack = config.webpack

	return {
		...config,
		webpack: async (webpackConfig, options) => {
			if (options.isServer) {
				const shouldBuild = !options.dev || !hasBuiltInDev
				if (shouldBuild) {
					await build()
					hasBuiltInDev = options.dev
				}
			}

			if (typeof originalWebpack === 'function') {
				return originalWebpack(webpackConfig, options)
			}

			return webpackConfig
		},
	}
}
