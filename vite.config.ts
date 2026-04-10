import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  // Carga las variables de entorno si existen en un archivo .env
  const env = loadEnv(mode, '.', '');

  return {
    plugins: [react(), tailwindcss()],
    define: {
      // Esto inyecta la variable globalmente para que el código compilado no falle
      'process.env.API_KEY': JSON.stringify(process.env.API_KEY || env.API_KEY || "TU_API_KEY_AQUI"),
    },
    build: {
      // Aumentamos el límite de advertencia porque la base de datos de cepas es texto pesado
      chunkSizeWarningLimit: 1600,
      rollupOptions: {
        output: {
          manualChunks(id) {
            // 1. Separar librerías de terceros (Vendor)
            if (id.includes('node_modules')) {
              if (id.includes('react') || id.includes('react-dom')) {
                return 'react-vendor';
              }
              if (id.includes('firebase')) {
                return 'firebase-vendor';
              }
              if (id.includes('lucide-react')) {
                return 'ui-vendor';
              }
              return 'vendor';
            }
            
            // 2. Separar la base de datos masiva de cepas del código principal de la UI
            if (id.includes('geminiService')) {
              return 'strain-database';
            }
          },
        },
      },
    },
  };
});