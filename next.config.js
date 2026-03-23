/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuración para el despliegue inmersivo de Vanguard
  reactStrictMode: true,
  images: {
    unoptimized: true, // Para mantener compatibilidad con los assets actuales en Vercel
  },
};

module.exports = nextConfig;
