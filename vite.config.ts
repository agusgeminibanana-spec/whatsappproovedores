import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { VitePWA } from 'vite-plugin-pwa';

// Plugin para integrar el servidor de Express con Vite de forma dinámica
const expressDevServerPlugin = () => ({
  name: 'express-dev-server',
  async configureServer(server) {
    // Importa y crea el servidor DENTRO del hook para aplazar la ejecución
    const { createServer } = await import('./server/index.js');
    const app = createServer();
    server.middlewares.use(app);
  }
});

export default defineConfig({
  server: {
    port: 8080,
  },
  build: {
    outDir: "dist/spa",
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'My Awesome App',
        short_name: 'MyApp',
        description: 'My Awesome App description',
        theme_color: '#ffffff',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    }),
    // Usa el nuevo plugin de carga diferida
    expressDevServerPlugin(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./client"),
      "@shared": path.resolve(__dirname, "./shared"),
    },
  },
});
