import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // CH-07a: the browser suite builds into its own directory so it can run while
  // `npm run dev` holds the lock on `.next/dev`. Next 16 refuses a second dev
  // server in the same distDir, even on another port.
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  experimental: {
    agentUpgrade: 'security',
  },
}

export default nextConfig
