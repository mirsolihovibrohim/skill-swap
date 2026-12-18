const backend = process.env.BACKEND_URL; // адрес backend на Render

const nextConfig = {
  async rewrites() {
    return backend ? [{ source: '/api/:path*', destination: `${backend}/api/:path*` }] : [];
  },
};

export default nextConfig;