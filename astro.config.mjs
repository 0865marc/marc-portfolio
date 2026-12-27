import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://mteixido.dev',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', assets: 'assets' },
})
