import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const gaMeasurementId =
    process.env.VITE_GA_MEASUREMENT_ID || env.VITE_GA_MEASUREMENT_ID || 'G-QFYBNQCTYD';
  const metaPixelId =
    process.env.VITE_META_PIXEL_ID || env.VITE_META_PIXEL_ID || '1627665848697345';

  // Ensure %VITE_*% placeholders in index.html are always substituted cleanly
  process.env.VITE_GA_MEASUREMENT_ID = gaMeasurementId;
  process.env.VITE_META_PIXEL_ID = metaPixelId;

  return {
    base: '/',
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react(), tailwindcss()],
    build: {
      // Preserve Vite 6 browser compatibility baseline under Vite 7 (Safari/iOS 14+)
      target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
    },
    define: {
      // Only expose public analytics identifiers to the client bundle.
      // Server-side secrets (e.g. GEMINI_API_KEY, ADMIN_API_KEY) are intentionally NOT defined here.
      'import.meta.env.VITE_GA_MEASUREMENT_ID': JSON.stringify(gaMeasurementId),
      'import.meta.env.VITE_META_PIXEL_ID': JSON.stringify(metaPixelId),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
  };
});
