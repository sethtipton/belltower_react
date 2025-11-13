import type { StorybookConfig } from '@storybook/nextjs'
import webpackModule from 'next/dist/compiled/webpack/webpack'

const webpack: any = webpackModule.default ?? webpackModule
if (webpack?.Cache && !webpack.Cache.__storybookPatched) {
	const { SyncHook } = webpack
	const OriginalCache = webpack.Cache
	class CacheWithShutdownHook extends OriginalCache {
		constructor(...args: any[]) {
			super(...args)
			if (!this.hooks) {
				this.hooks = {}
			}
			if (typeof this.hooks.shutdown?.tap !== 'function') {
				this.hooks.shutdown = new SyncHook([])
			}
		}
	}
	Object.setPrototypeOf(CacheWithShutdownHook, OriginalCache)
	webpack.Cache = CacheWithShutdownHook
	webpack.Cache.__storybookPatched = true
}

const config: StorybookConfig = {
	stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
	addons: ['@storybook/addon-essentials', '@storybook/addon-interactions'],
	framework: {
		name: '@storybook/nextjs',
		options: {},
	},
	docs: {
		autodocs: 'tag',
	},
	webpackFinal: async (baseConfig) => {
		class CacheShutdownPolyfillPlugin {
			apply(compiler: { hooks: { environment: { tap: Function } }; cache?: any }) {
				compiler.hooks.environment.tap('CacheShutdownPolyfillPlugin', () => {
					if (!compiler.cache || typeof compiler.cache !== 'object') {
						compiler.cache = {}
					}
					const hooks = compiler.cache.hooks || {}
					if (typeof hooks.shutdown?.tap !== 'function') {
						hooks.shutdown = { tap: () => {} }
					}
					compiler.cache.hooks = hooks
				})
			}
		}

		baseConfig.cache = { type: 'filesystem' }
		baseConfig.plugins = [...(baseConfig.plugins ?? []), new CacheShutdownPolyfillPlugin()]
		return baseConfig
	},
}

export default config
