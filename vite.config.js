import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The app references media by ABSOLUTE root paths (/forge-assets, /PicsAndVidsOfPeople,
// /DownloadedImagesFromCurrentSite, ...) that live one level up at the PROJECT ROOT,
// outside this package. In a production build those are served by an http server rooted
// at the project root; in `vite dev` the server root is this folder, so without help
// every clip/photo 404s. This dev-only plugin serves any media file that exists at the
// project root (letting this package's own public/ win first), with HTTP Range for
// <video>, so the HMR dev server renders identically to the built site. `vite build`
// output is untouched (apply: 'serve').
const CONFIG_DIR = fileURLToPath(new URL('.', import.meta.url));
// SNAPSHOT copy: this folder IS the project root (media was copied into public/,
// variant-state/ sits at this root) - the original resolved one level up.
const PROJECT_ROOT = path.resolve(CONFIG_DIR, '.');
const PUBLIC_DIR = path.join(CONFIG_DIR, 'public');
const MIME = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.avif': 'image/avif', '.pdf': 'application/pdf',
};

function serveRootAssets() {
  return {
    name: 'serve-root-assets',
    apply: 'serve', // dev only; never affects `vite build`
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url || '').split('?')[0]);
        const ext = path.extname(url).toLowerCase();
        // SNAPSHOT copy: the app boot-fetches /variant-state/*.json from the folder
        // root, outside public/. ONLY that path may serve raw JSON - src/content/*.json
        // are ES MODULE imports that need vite's transform, and serving them raw
        // breaks every content page ("failed to fetch dynamically imported module").
        const isVariantState = url.startsWith('/variant-state/') && ext === '.json';
        if (!MIME[ext] && !isVariantState) return next(); // only take over media requests
        if (isVariantState) {
          const f = path.normalize(path.join(PROJECT_ROOT, url));
          if (!f.startsWith(PROJECT_ROOT) || !fs.existsSync(f)) return next();
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-cache');
          fs.createReadStream(f).pipe(res);
          return;
        }
        if (fs.existsSync(path.join(PUBLIC_DIR, url))) return next(); // let vite serve public/
        const file = path.normalize(path.join(PROJECT_ROOT, url));
        if (!file.startsWith(PROJECT_ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
        const type = MIME[ext];
        const stat = fs.statSync(file);
        const range = req.headers.range;
        if (range && type.startsWith('video')) {
          const m = /bytes=(\d+)-(\d*)/.exec(range);
          const start = m ? parseInt(m[1], 10) : 0;
          const end = m && m[2] ? parseInt(m[2], 10) : stat.size - 1;
          res.statusCode = 206;
          res.setHeader('Content-Type', type);
          res.setHeader('Accept-Ranges', 'bytes');
          res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
          res.setHeader('Content-Length', end - start + 1);
          fs.createReadStream(file, { start, end }).pipe(res);
        } else {
          res.setHeader('Content-Type', type);
          res.setHeader('Content-Length', stat.size);
          fs.createReadStream(file).pipe(res);
        }
      });
    },
  };
}

export default defineConfig({
  base: './',
  // own cache dir: node_modules is a junction to the frozen baseline, so keep this
  // working copy's vite cache local instead of writing back through the junction.
  cacheDir: '.vite-cache',
  plugins: [react(), serveRootAssets()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        /* v6 audit: vendor split so the framework caches across deploys */
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          carbon: ['@carbon/react', '@carbon/icons-react'],
        },
      },
    },
  },
});
