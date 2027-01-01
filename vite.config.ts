import { defineConfig } from 'vite';

/* The street is one page; each game system opens in a locked-down page of its own. */
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    modulePreload: { polyfill: false },
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: ['index.html', 'games/cartridge.html', 'games/console.html', 'games/ds.html'],
    },
  },
});
