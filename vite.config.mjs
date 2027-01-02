import { defineConfig } from 'vite';

const base = process.env.GITHUB_PAGES === 'true' ? '/lhe-web/' : '/';

export default defineConfig({
  base,
  publicDir: false,
  esbuild: { jsx: 'automatic' },
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      input: [
        'demos/experiencias/index.html',
        'demos/experiencias/cafe/index.html',
        'demos/experiencias/tecnologia/index.html',
        'demos/experiencias/bodega/index.html',
        'demos/experiencias/perfumeria/index.html'
      ],
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/react/') || id.includes('/node_modules/react-dom/')) return 'react-vendor';
          if (id.includes('/node_modules/gsap/')) return 'gsap-vendor';
          if (id.includes('/node_modules/lenis/')) return 'lenis-vendor';
          if (id.includes('/node_modules/@react-three/') || id.includes('/node_modules/three-stdlib/')) return 'fiber-vendor';
          if (id.includes('/node_modules/three/')) return 'three-vendor';
        }
      }
    }
  }
});
