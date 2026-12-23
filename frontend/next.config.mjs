// Backend manzili (Render). Vercel sozlamasi bo'lmasa ham ishlaydi
const backend = process.env.BACKEND_URL || 'https://skill-swap-api-l9zl.onrender.com';

const nextConfig = {
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${backend}/api/:path*` }];
  },
};

export default nextConfig;