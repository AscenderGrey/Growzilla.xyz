/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Homepage: pages/index.tsx — B2B LinkedIn meetings engine (content + setters).
  async redirects() {
    return [
      // Legacy CTAs from old /home and partner links
      { source: '/book-call', destination: '/call', permanent: false },
      { source: '/meeting', destination: '/call', permanent: false },
    ];
  },
};

module.exports = nextConfig;
