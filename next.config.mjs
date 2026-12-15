/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    // Panoramas et vignettes Poly Haven (CC0) pour la visite 360°.
    remotePatterns: [
      { protocol: 'https', hostname: 'dl.polyhaven.org', pathname: '/file/ph-assets/HDRIs/**' },
      { protocol: 'https', hostname: 'cdn.polyhaven.com', pathname: '/asset_img/**' },
    ],
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
