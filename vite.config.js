import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'
import fs from 'fs'

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'clean-urls',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url && req.url !== '/' && !req.url.startsWith('/@')) {
            const [pathname, search] = req.url.split('?');
            if (!pathname.includes('.')) {
              const candidate = resolve(import.meta.dirname, 'src', pathname.replace(/^\/+/, '') + '.html');
              if (fs.existsSync(candidate)) {
                req.url = `${pathname}.html${search ? `?${search}` : ''}`;
              }
            }
          }
          next();
        });
      },
    },
  ],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'src/index.html'),
        commands: resolve(import.meta.dirname, 'src/commands.html'),
        faq: resolve(import.meta.dirname, 'src/faq.html'),
        docs: resolve(import.meta.dirname, 'src/docs.html'),
        // pricing: resolve(import.meta.dirname, 'src/pricing.html'),
        changelog: resolve(import.meta.dirname, 'src/changelog.html'),
        legal: resolve(import.meta.dirname, 'src/legal.html'),
        embed: resolve(import.meta.dirname, 'src/embed.html'),
        builder: resolve(import.meta.dirname, 'src/builder.html'),
        developers: resolve(import.meta.dirname, 'src/developers.html'),
        team: resolve(import.meta.dirname, 'src/team.html'),
        notfound: resolve(import.meta.dirname, 'src/404.html'),
      },
    },
  },
})
