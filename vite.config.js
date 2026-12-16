import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function resolveSiteOrigin() {
  const explicit = (process.env.VITE_SITE_URL || '').trim().replace(/\/+$/, '');
  if (explicit) return explicit;
  const vercelProd = (process.env.VERCEL_PROJECT_PRODUCTION_URL || '').trim().replace(/\/+$/, '');
  if (vercelProd) return vercelProd.startsWith('http') ? vercelProd : `https://${vercelProd}`;
  return '';
}

function seoStaticOriginPlugin() {
  return {
    name: 'technest-seo-origin',
    transformIndexHtml(html) {
      const origin = resolveSiteOrigin();
      if (!origin) return html;
      return html
        .replaceAll('content="/images/technest-logo.jpg"', `content="${origin}/images/technest-logo.jpg"`)
        .replace('</head>', `    <meta property="og:url" content="${origin}/" />\n  </head>`);
    },
    closeBundle() {
      const origin = resolveSiteOrigin();
      if (!origin) return;
      const distDir = path.resolve('dist');
      for (const file of ['robots.txt', 'sitemap.xml']) {
        const target = path.join(distDir, file);
        if (fs.existsSync(target)) {
          const content = fs
            .readFileSync(target, 'utf8')
            .replaceAll('Sitemap: /sitemap.xml', `Sitemap: ${origin}/sitemap.xml`)
            .replaceAll('<loc>/', `<loc>${origin}/`);
          fs.writeFileSync(target, content, 'utf8');
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), seoStaticOriginPlugin()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          motion: ['framer-motion'],
          router: ['react-router-dom'],
          firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/storage'],
        },
      },
    },
  },
});
