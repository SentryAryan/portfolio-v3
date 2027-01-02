import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Connect, type Plugin } from 'vite'
import { WORK } from './src/data/work.ts'

/** Serves `public/another-taste/…/index.html` for folder addresses, as the host does in production. */
function otherTastePages(): Plugin {
  const toIndex: Connect.NextHandleFunction = (request, _response, next) => {
    const [path, query] = (request.url ?? '').split('?')
    if (/^\/another-taste(\/|$)/.test(path) && !path.includes('..')) {
      const index = `${path.replace(/\/$/, '')}/index.html`
      if (existsSync(fileURLToPath(new URL(`./public${index}`, import.meta.url)))) request.url = query ? `${index}?${query}` : index
    }
    next()
  }
  return {
    name: 'other-taste-pages',
    configureServer: (server) => void server.middlewares.use(toIndex),
    configurePreviewServer: (server) => void server.middlewares.use(toIndex),
  }
}

/**
 * Writes a copy of the page at `work/<id>/index.html` for each project, so its address
 * opens on any static host. The server the site runs on does not read `vercel.json`.
 */
function projectPages(): Plugin {
  return {
    name: 'project-pages',
    apply: 'build',
    writeBundle({ dir = 'dist' }) {
      for (const { id } of WORK) {
        mkdirSync(join(dir, 'work', id), { recursive: true })
        copyFileSync(join(dir, 'index.html'), join(dir, 'work', id, 'index.html'))
      }
    },
  }
}

export default defineConfig({
  plugins: [otherTastePages(), projectPages(), react(), tailwindcss()],
  // Which optional sounds exist, so the page never asks for one that is not there.
  define: { __AUDIO_FILES__: JSON.stringify(readdirSync(fileURLToPath(new URL('./public/audio', import.meta.url)))) },
})
