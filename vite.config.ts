import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    const gaMeasurementId = process.env.VITE_GA_MEASUREMENT_ID || env.VITE_GA_MEASUREMENT_ID || 'G-QFYBNQCTYD';
    const metaPixelId = process.env.VITE_META_PIXEL_ID || env.VITE_META_PIXEL_ID || '1627665848697345';
    process.env.VITE_GA_MEASUREMENT_ID = gaMeasurementId;
    process.env.VITE_META_PIXEL_ID = metaPixelId;

    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      build: {
        // Same browsers as Vite 6. Vite 7's newer default would drop some older ones.
        target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
      },
      define: {
        // Never add server-side secrets (such as GEMINI_API_KEY) here: values
        // in "define" are compiled into the public JavaScript bundle.
        'import.meta.env.VITE_GA_MEASUREMENT_ID': JSON.stringify(gaMeasurementId),
        'import.meta.env.VITE_META_PIXEL_ID': JSON.stringify(metaPixelId),
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
