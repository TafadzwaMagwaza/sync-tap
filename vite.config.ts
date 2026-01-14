import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import { fileURLToPath } from 'node:url';
import { visualizer } from 'rollup-plugin-visualizer';
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';

export default defineConfig({
  plugins: [
    react(),
    ViteImageOptimizer({
      png: { quality: 80 },
      jpeg: { quality: 80 },
      webp: { lossless: false, quality: 80 },
      svg: {
        multipass: true,
        plugins: [
          {
            name: 'preset-default',
            params: {
              overrides: {
                cleanupNumericValues: false,
                removeViewBox: false, // Keep viewBox for responsive SVGs
              },
            },
          } as any, // Cast to 'any' to fix the strict TypeScript error
        ],
      },
    }),
    visualizer({
      open: false,
      gzipSize: true,
      brotliSize: true,
      filename: 'stats.html',
    }),
  ],

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 500,

    rollupOptions: {
      onwarn(warning, handler) {
        if (warning.code === 'AMBIGUOUS_CLASS') return;
        if (warning.code === 'CHUNK_SIZE') return;
        if (warning.message?.includes('empty chunk')) return;
        handler(warning);
      },

      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            // AI/LLM packages
            if (/openai|@ai-sdk/.test(id)) return 'ai-vendor';

            // Icons
            if (/lucide-react/.test(id)) return 'icons';

            // Animation
            if (/framer-motion/.test(id)) return 'motion';

            // Charts
            if (/recharts|d3-/.test(id)) return 'charts';

            // PDF/Canvas utilities
            if (/html2canvas/.test(id)) return 'html2canvas';

            // Forms & Validation
            if (/react-hook-form|zod/.test(id)) return 'forms';

            // Radix UI (Shadcn)
            if (/@radix-ui/.test(id)) return 'radix-ui';
          }
        },
      },
    },
  },
});