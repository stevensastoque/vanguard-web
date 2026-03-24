/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuración para el despliegue inmersivo de Vanguard
  reactStrictMode: true,
  images: {
    unoptimized: true, 
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;
