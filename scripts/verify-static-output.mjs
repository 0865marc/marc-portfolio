import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const dist = process.argv[2] || 'dist'
const required = [
  'index.html',
  'proyectos/ainkii/index.html',
  'proyectos/butipunt/index.html',
  'genai/index.html',
  'genai/curso-1/index.html',
  'genai/curso-2/index.html',
  'genai/curso-3/index.html',
  'genai/curso-4/index.html',
  'genai/curso-5/index.html',
  'aprendizaje/index.html',
  'colophon/index.html',
  'llms.txt',
  '404.html',
  'robots.txt',
  'sitemap.xml',
  'og-card.svg',
  'og-card.png',
  'cv-marc-teixido.pdf',
  'media/projects/butipunt-demo.webm',
  'media/projects/butipunt-poster.webp',
  'media/projects/ainkii-demo.webm',
  'media/projects/ainkii-poster.webp',
]

for (const path of required) {
  const file = join(dist, path)
  if (!existsSync(file) || !readFileSync(file).length) throw new Error(`missing ${path}`)
}
const retiredRoutes = ['admin', 'blog', 'roadmap', 'career-sprint-daily', 'progreso', 'propuestas']
for (const route of retiredRoutes) {
  if (existsSync(join(dist, route))) throw new Error(`removed route emitted: ${route}`)
}

const assets = readdirSync(join(dist, 'assets'))
if (!assets.some(name => /\.[A-Za-z0-9_-]+\.(js|css)$/.test(name))) throw new Error('missing hashed JS/CSS assets')
if (!assets.some(name => name.endsWith('.woff2'))) throw new Error('missing self-hosted font assets')

const landing = readFileSync(join(dist, 'index.html'), 'utf8')
if (landing.includes('id="root"')) throw new Error('SPA root found')
if (/<(?:audio|img|source|video)\b[^>]+(?:src|srcset)=["']https?:\/\//i.test(landing)) throw new Error('remote media found')
if (landing.includes('fonts.googleapis.com') || landing.includes('fonts.gstatic.com')) throw new Error('remote font found')
if (landing.includes('/admin/')) throw new Error('removed CMS linked from landing')

const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8')
for (const path of ['/', '/genai/', '/genai/curso-1/', '/genai/curso-2/', '/genai/curso-3/', '/genai/curso-4/', '/genai/curso-5/', '/colophon/', '/proyectos/ainkii/', '/proyectos/butipunt/']) {
  if (!sitemap.includes(`<loc>https://mteixido.dev${path}</loc>`)) throw new Error(`sitemap is missing ${path}`)
}
for (const route of retiredRoutes) {
  if (sitemap.includes(`/${route}/`)) throw new Error(`removed route in sitemap: ${route}`)
}

console.log(`verified ${required.length} documents/assets and ${assets.length} hashed assets`)
