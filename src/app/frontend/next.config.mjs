const backendUrl = process.env.BACKEND_URL || 'http://localhost:5000';

export default {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};
