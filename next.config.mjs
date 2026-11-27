const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    agentUpgrade: 'security',
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
