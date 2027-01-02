import { existsSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Connect, type Plugin } from 'vite'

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

export default defineConfig({
  plugins: [otherTastePages(), react(), tailwindcss()],
  // Which optional sounds exist, so the page never asks for one that is not there.
  define: { __AUDIO_FILES__: JSON.stringify(readdirSync(fileURLToPath(new URL('./public/audio', import.meta.url)))) },
})
