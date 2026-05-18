import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */

  // Headers para compatibilidad con ngrok
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'ngrok-skip-browser-warning',
            value: 'true',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
