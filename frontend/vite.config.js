import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, loadEnv } from 'vite';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

// The production build is written into the ASP.NET project's wwwroot. That keeps one deployable
// output (dotnet publish) and lets the API serve the app from the same origin as /api.
const outDir = path.resolve(rootDir, '../VelvetVinylApi/wwwroot');

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, rootDir, '');

  // The ASP.NET API. The dev server forwards /api and /images (uploaded product photos) to it,
  // so the browser only ever talks to this origin and no CORS setup is needed.
  const backend = env.BACKEND_URL || 'https://localhost:7114';
  const proxy = {
    '/api': { target: backend, changeOrigin: true, secure: false },
    '/images': { target: backend, changeOrigin: true, secure: false },
  };

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        // Remove only the files this build generates. wwwroot/images holds uploaded product
        // photos and must survive a rebuild.
        name: 'clean-frontend-output',
        apply: 'build',
        buildStart() {
          for (const entry of ['assets', 'index.html', 'src']) {
            const target = path.join(outDir, entry);
            if (fs.existsSync(target)) fs.rmSync(target, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error) {
          if (error) {
            return;
          }
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const builtAssets = path.join(outDir, 'src/assets');
          if (fs.existsSync(outDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, builtAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      outDir,
      emptyOutDir: false,
    },
    resolve: {
      alias: {
        '@': rootDir,
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy,
    },
    preview: { proxy },
  };
});
