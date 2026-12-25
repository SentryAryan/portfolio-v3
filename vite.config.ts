import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Which optional sounds exist, so the page never asks for one that is not there.
  define: { __AUDIO_FILES__: JSON.stringify(readdirSync(fileURLToPath(new URL('./public/audio', import.meta.url)))) },
})
