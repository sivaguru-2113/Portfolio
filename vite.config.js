import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

function customRouteMiddleware(server, isPreview = false) {
  return async (req, res, next) => {
    const url = (req.url || '/').split('?')[0];
    const accept = req.headers.accept || '';
    const isHtmlReq = req.method === 'GET' && accept.includes('text/html');
    const isKnownRoute =
      url === '/' ||
      url === '/index.html' ||
      url === '/404.html' ||
      url === '/redirect.html';
    const isAssetOrVite =
      url.startsWith('/@') ||
      url.startsWith('/src/') ||
      url.startsWith('/node_modules/') ||
      /\.[a-z0-9]+$/i.test(url);

    if (!isHtmlReq || isKnownRoute || isAssetOrVite) {
      return next();
    }

    if (url === '/redirect' || url === '/redirect/') {
      const redirectPath = resolve(rootDir, isPreview ? 'dist/redirect.html' : 'redirect.html');
      if (fs.existsSync(redirectPath)) {
        let html = fs.readFileSync(redirectPath, 'utf-8');
        if (!isPreview && server.transformIndexHtml) {
          html = await server.transformIndexHtml(url, html);
        }
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html');
        res.end(html);
        return;
      }
    }

    const filePath = resolve(rootDir, isPreview ? 'dist/404.html' : '404.html');
    if (!fs.existsSync(filePath)) return next();

    let html = fs.readFileSync(filePath, 'utf-8');
    if (!isPreview && server.transformIndexHtml) {
      html = await server.transformIndexHtml(url, html);
    }
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html');
    res.end(html);
  };
}

export default defineConfig({
  root: '.',
  publicDir: 'public',
  plugins: [
    {
      name: 'custom-404-and-redirect-routes',
      configureServer(server) {
        server.middlewares.use(customRouteMiddleware(server, false));
      },
      configurePreviewServer(server) {
        server.middlewares.use(customRouteMiddleware(server, true));
      },
    },
  ],
  server: {
    port: 3003,
    strictPort: true,
    host: '127.0.0.1',
    watch: {
      ignored: ['**/*.mp4', '**/*.mov', '**/*.avi', '**/*.webm', '**/*.png', '**/*.jpg'],
    },
  },
  preview: {
    port: 4177,
    host: '127.0.0.1',
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        main: resolve(rootDir, 'index.html'),
        notFound: resolve(rootDir, '404.html'),
        redirect: resolve(rootDir, 'redirect.html'),
      },
      output: {
        // Split heavy vendors so initial landing paint stays light
        manualChunks(id) {
          if (id.includes('node_modules/pdfjs-dist')) return 'pdfjs';
          if (id.includes('node_modules/gsap')) return 'gsap';
          return null;
        },
      },
    },
  },
});
