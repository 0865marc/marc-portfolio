import { readFile, stat } from 'node:fs/promises'

const home = await readFile('dist/index.html', 'utf8')
const anchors = [...home.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)]
const linksTo = (href, pattern) => anchors.some(([, url, body]) =>
  url === href && pattern.test(body.replace(/<[^>]+>/g, ' ')))

const profile = {
  role: /<p\b[^>]*>\s*Technical Product Manager\b/.test(home),
  cv: linksTo('/cv-marc-teixido.pdf', /Descargar CV/) &&
    (await stat('dist/cv-marc-teixido.pdf')).size > 5000,
  contact: anchors.some(([, url]) => /^https:\/\/(www\.)?linkedin\.com\/in\/.+/.test(url)),
}
const projects = {
  butipunt: linksTo('/proyectos/butipunt/', /En producción.*ButiPunt/s),
  ainkii: linksTo('/proyectos/ainkii/', /En desarrollo.*Ainkii/s),
}

for (const [goal, checks] of Object.entries({ G1: profile, G2: projects })) {
  const values = Object.values(checks)
  console.log(goal, values.filter(Boolean).length + '/' + values.length, checks)
  if (!values.every(Boolean)) process.exitCode = 1
}
