/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      // Upload foto cafe (maks 2 MB) + overhead multipart FormData
      bodySizeLimit: "5mb",
    },
  },
};

export default nextConfig;
