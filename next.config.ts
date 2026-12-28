import type { NextConfig } from "next";
import { resolverBackend } from "./src/config/backend";
import { HOSTS_DE_POSTERS } from "./src/config/imagenes";

const { url: apiUrl, origen } = resolverBackend(process.env);
// Una línea al arrancar, para saber contra qué backend corre el sitio sin abrir el .env.
console.log(`Backend: ${apiUrl} (${origen})`);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: HOSTS_DE_POSTERS.map((hostname) => ({ protocol: "https", hostname })),
  },
  // Proxy del mismo origen para el navegador cuando no hay NEXT_PUBLIC_API_URL (ver src/api/navegador.ts).
  async rewrites() {
    const agenteUrl = process.env.AGENTE_URL?.replace(/\/+$/, "");
    return [
      { source: "/api/:path*", destination: `${apiUrl}/api/:path*` },
      // Asistente del chat (servicio Python aparte).
      ...(agenteUrl ? [{ source: "/agente/:path*", destination: `${agenteUrl}/:path*` }] : []),
    ];
  },
  // Una respuesta del asistente puede tardar más que los 30 s por defecto si el backend duerme.
  experimental: { proxyTimeout: 90_000 },
};

export default nextConfig;
