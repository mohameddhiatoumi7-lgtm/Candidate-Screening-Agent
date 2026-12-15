/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },

  images: {
    unoptimized: true,
  },

  async rewrites() {
    // Use environment variables for upstream targets so dev doesn't break
    // when an ngrok tunnel expires. Set APP1_URL and APP2_URL in your
    // environment (or in .env.local) to override the defaults below.
    // Default to your provided IP-based upstreams. You can still override
    // by setting APP1_URL and APP2_URL in your environment or in `.env.local`.
    const app1 = process.env.APP1_URL ||
      "http://41.225.2.218:8000/app1";
    const app2 = process.env.APP2_URL ||
      "http://41.225.2.218:8000/app2";

    return [
      {
        // Proxy API quiz global & skills vers app1
        source: "/api/external/app1/:path*",
        destination: `${app1}/:path*`,
      },
      {
        // Proxy API matching vers app2
        source: "/api/external/app2/:path*",
        destination: `${app2}/:path*`,
      },
    ];
  },
};

export default nextConfig;
