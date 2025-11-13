import type { NextConfig } from 'next'
import { withVelite } from './withVelite'

const nextConfig: NextConfig = {
	pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
}

export default withVelite(nextConfig)
