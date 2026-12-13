export default {
  devIndicators: false,
  transpilePackages: ['@gianis/api-client', '@gianis/ui-admin'],
  async rewrites() {
    const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    return [
      {
        source: '/api/:path*',
        destination:
          api.replace('://localhost:', '://127.0.0.1:') + '/:path*',
      },
    ];
  },
};
