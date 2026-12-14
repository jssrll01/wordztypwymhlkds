import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

function precache() {
  let names = [];
  return {
    name: 'wordz-precache',
    apply: 'build',
    generateBundle(_, bundle) {
      names = Object.keys(bundle);
    },
    closeBundle() {
      const f = 'dist/sw.js';
      if (!existsSync(f)) return;
      let h = 5381;
      for (const c of names.join('|')) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
      const src = readFileSync(f, 'utf8')
        .replace('__VERSION__', h.toString(36))
        .replace('__FILES__', () => JSON.stringify(names));
      writeFileSync(f, src);
    },
  };
}

export default defineConfig({
  plugins: [react(), precache()],
  build: { target: 'es2020', sourcemap: false, chunkSizeWarningLimit: 700 },
  worker: { format: 'es' },
  test: { environment: 'node', include: ['src/**/*.test.js'] },
});
