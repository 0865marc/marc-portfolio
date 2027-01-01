import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { professionalProfile } from '../src/data/portfolio'
import { learningCourses, publishedCourses, humanGlossary, trainingChecks, conceptCourseHref } from '../src/data/learningCourses'

const conceptIds = learningCourses.filter(course => course.available).flatMap(course => [...course.concepts])
const dist = join(process.cwd(), 'dist')
const retiredBlogIds = [
  'entorno-reproducible-con-agentes',
  'setup-pi-orquestacion-subagentes',
  'hermes-agent-hetzner-instalacion-segura',
  'pi-orquestacion-subagentes',
  'arquitecturas-plataformas-iot',
  'rabbitmq-celery-procesos-pesados',
  'infraestructura-distribuida-latencia',
]
const read = (path: string) => readFileSync(join(dist, path), 'utf8')
const escapeHtmlText = (value: string) => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
const publicHtmlPaths = [
  'index.html',
  'ia/index.html',
  'genai/index.html',
  ...publishedCourses.map(course => `genai/${course.id}/index.html`),
  'aprendizaje/index.html',
  ...conceptIds.map(id => `aprendizaje/${id}/index.html`),
  'colophon/index.html',
  'proyectos/ainkii/index.html',
  'proyectos/butipunt/index.html',
  '404.html',
] as const
const publicNavigation = publicHtmlPaths.map(path => read(path)).join('\n')
const textOutputExtensions = new Set(['.css', '.html', '.js', '.json', '.map', '.svg', '.txt', '.xml'])
const publicTextFiles = (directory: string): string[] => readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
  const path = join(directory, entry.name)
  if (entry.isDirectory()) return publicTextFiles(path)
  return textOutputExtensions.has(extname(entry.name)) ? [path] : []
})
const readPublicTextOutput = () => publicTextFiles(dist).map(path => readFileSync(path, 'utf8')).join('\n')
const privacyTerms = [
  'Oliana',
  'Director de R+D',
  '3 distribuidores',
  '20–25 servicios',
  'Android embebido',
  '4 desarrolladores externos',
  'India',
  'Grafana',
  'Prometheus',
  'detección de anomalías',
  'Contenido de usuarios',
  'Casi 4 años',
  'Tàrrega',
  'Hetzner',
  'Telegram',
  '24/7',
  '~/.pi',
  'openai-codex',
  'deep-workflow',
  'deep-workflow-observability',
  'downloads/pi',
  'Hermes',
  ...retiredBlogIds,
]
const unauthorizedRoadmapTerms = ['SAA-C03', 'AIP-C01', 'AWS Skill Builder', 'microcredencial', '150 USD', '300 USD']

describe('static output', () => {
  it.each([...publicHtmlPaths, 'llms.txt', 'robots.txt', 'sitemap.xml', 'og-card.svg', 'cv-marc-teixido.pdf'])(
    'emits %s',
    path => expect(statSync(join(dist, path)).size).toBeGreaterThan(50),
  )

  it('uses https://mteixido.dev/ as canonical domain across HTML, robots and sitemap', () => {
    const landing = read('index.html')
    const robots = read('robots.txt')
    const sitemap = read('sitemap.xml')
    expect(landing).toContain('<link rel="canonical" href="https://mteixido.dev/">')
    expect(landing).toContain('property="og:url" content="https://mteixido.dev/"')
    expect(landing).toContain('property="og:image" content="https://mteixido.dev/og-card.png"')
    expect(landing).not.toContain('portfolio.mybrawl.io')
    expect(robots).toContain('Sitemap: https://mteixido.dev/sitemap.xml')
    expect(sitemap).toContain('<loc>https://mteixido.dev/</loc>')
    expect(sitemap).toContain('<loc>https://mteixido.dev/ia/</loc>')
    expect(sitemap).toContain('<loc>https://mteixido.dev/colophon/</loc>')
    expect(sitemap).not.toContain('portfolio.mybrawl.io')
  })

  it('exposes Technical PM positioning, downloadable CV, projects, colophon and llms.txt', () => {
    const landing = read('index.html')
    const { identity, contacts } = professionalProfile
    expect(landing).toContain(`<title>${identity.seo.title}</title>`)
    for (const attribute of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
      expect(landing).toContain(`${attribute} content="${identity.seo.description}"`)
    }
    expect(landing).toContain(identity.headline)
    expect(landing).toContain(identity.summary)
    expect(landing).toContain(identity.aboutIntro)
    expect(landing).toContain(identity.availability)
    expect(landing).toContain('Balaguer, Lleida')
    expect(landing).toContain('"jobTitle":"Technical Product Manager (IoT)"')
    expect(landing).toContain('"worksFor":{"@type":"Organization","name":"Taurus Research & Development"}')
    expect(landing).toContain(`href="${contacts.cvPdf}"`)
    expect(statSync(join(dist, 'cv-marc-teixido.pdf')).size).toBeGreaterThan(5_000)
    for (const id of ['about', 'projects', 'formacion', 'contact']) {
      expect(landing).toContain(`href="#${id}"`)
      expect(landing).not.toMatch(new RegExp(`<section[^>]*id="${id}"[^>]*hidden`))
    }
    expect(landing).toContain('href="/proyectos/ainkii/"')
    expect(landing).toContain('href="/ia/"')
    expect(landing).toContain('href="/genai/"')
    expect(landing).toContain('href="/colophon/"')
    expect(landing).toContain('href="/llms.txt"')
    expect(landing).toContain('class="ds-hero-role"')
    expect(landing).toContain('href="/ia/#experimentos"')
    expect(landing).not.toContain('class="ds-evidence-grid"')
    expect(landing).toContain('En curso · IBM / Coursera')
    expect(landing).not.toContain('Formación prevista')
    expect(landing).not.toContain('href="/career-sprint-daily/"')
    expect(landing).not.toContain('href="/roadmap/"')
    expect(landing).not.toContain('Evidencia publicada')
    expect(landing).toContain('id="career-sprint"')
    expect(landing).toContain('id="progress"')
    expect(landing.match(/class="profile-fact-value"/g) ?? []).toHaveLength(3)
    for (const fact of professionalProfile.facts) {
      expect(landing).toContain(fact.label)
      expect(landing).toContain(fact.value)
      expect(landing).toContain(escapeHtmlText(fact.context))
    }
    for (const entry of professionalProfile.experience) {
      expect(landing).toContain(escapeHtmlText(entry.company))
      expect(landing).toContain(entry.role)
      for (const sentence of entry.summary.split(/(?<=\.)\s+(?=[A-ZÁÉÍÓÚ])/)) expect(landing).toContain(escapeHtmlText(sentence))
    }
    expect(landing).toContain(professionalProfile.education.qualification)
    expect(landing).toContain('Escríbeme por correo')
  })

  it('publishes /llms.txt from the typed profile with CV link and knowledgePolicy guardrails', () => {
    const llms = read('llms.txt')
    expect(llms).toContain(`# ${professionalProfile.identity.fullName}`)
    expect(llms).toContain('https://mteixido.dev/')
    expect(llms).toContain(`https://mteixido.dev${professionalProfile.contacts.cvPdf}`)
    expect(llms).toContain(professionalProfile.identity.availability)
    expect(llms).toContain(professionalProfile.knowledgePolicy.unknownAnswer)
    expect(llms).toContain('https://mteixido.dev/ia/')
    expect(llms).toContain('https://mteixido.dev/colophon/')
    expect(llms).toContain('https://mteixido.dev/genai/')
  })

  it('publishes /ia/ with interactive T3 Code + Grok Bot topology, 4 real theses, experiments lab and copyable prompts', () => {
    const ia = read('ia/index.html')
    expect(ia).toContain('<link rel="canonical" href="https://mteixido.dev/ia/">')
    expect(ia).toContain('Cómo trabajo con IA')
    expect(ia).toContain('T3 Code')
    expect(ia).toContain('Grok Bot')
    expect(ia).toContain('Tailscale')
    expect(ia).toContain('T3 Connect')
    expect(ia).toContain('coding-vps')
    expect(ia).toContain('t3os-agents')
    expect(ia).toContain('local-dev')
    expect(ia).not.toContain('hp-victus')
    expect(ia).toContain('Full access')
    expect(ia).toContain('Suscripciones y harnesses')
    expect(ia).toContain('Gestión de suscripciones y harnesses')
    expect(ia).toContain('VM en GCP')
    expect(ia).toContain('Equipo con t3os')
    expect(ia).toContain('software factory')
    expect(ia).toContain('Antigravity')
    expect(ia).toContain('Gemini Neon')
    expect(ia).toContain('Codex con Astra 6.3')
    expect(ia).toContain('OpenCode')
    expect(ia).toContain('Claude Code')
    expect(ia).toContain('Opus 5.6')
    expect(ia).toContain('El código nunca ha sido el moat; el producto sí.')
    expect(ia).toContain('id="experimentos"')
    expect(ia).toContain('href="#experimentos"')
    expect(ia).not.toContain('id="factory"')
    expect(ia).not.toContain('href="#factory"')
    expect(ia).toContain('Experimentos divertidos con IA')
    expect(ia).toContain('MCP de Blender')
    expect(ia).toContain('mcp.blender.execute_code')
    expect(ia).toContain('src="/media/ia/blender-mcp-demo.webm"')
    expect(ia).toContain('poster="/media/ia/blender-mcp-poster.webp"')
    expect(statSync(join(dist, 'media/ia/blender-mcp-demo.webm')).size).toBeGreaterThan(20_000)
    expect(statSync(join(dist, 'media/ia/blender-mcp-poster.webp')).size).toBeGreaterThan(5_000)
    expect(ia).toContain('EXP-02 · PIPELINE GUION + ELEVENLABS + CANVAS 2.5D')
    expect(ia).toContain('data-motion-manual-play')
    expect(ia).toContain('src="/media/ia/genai-pipeline-demo.webm"')
    expect(ia).toContain('poster="/media/ia/genai-pipeline-poster.webp"')
    expect(ia).toContain('data-motion-poster-play="ia-genai-pipeline-player"')
    expect(ia).toContain('data-motion-mute="ia-genai-pipeline-player"')
    expect(statSync(join(dist, 'media/ia/genai-pipeline-demo.webm')).size).toBeGreaterThan(20_000)
    expect(statSync(join(dist, 'media/ia/genai-pipeline-poster.webp')).size).toBeGreaterThan(5_000)
    expect(ia).toContain('01 · Contenido → Guion')
    expect(ia).toContain('02 · API ElevenLabs')
    expect(ia).toContain('03 · Animación 2.5D')
    expect(ia).toContain('04 · Aplicado a /genai/')
    expect(ia).toContain('voz sintética declarada')
    for (const course of publishedCourses) {
      expect(ia).toContain(`href="${course.href}"`)
    }
    expect(ia).not.toContain('data-genai-canvas-stage')
    expect(ia).toContain('my brawlio')
    expect(ia).toContain('Copiar prompt')
    expect(ia).toContain('Acelerar CI (2x–4x) con PRs medibles y ordenados por riesgo')
    expect(ia).toContain('CI Win')
    expect(ia).toContain('Cazar costes y latencia con validación adversarial y subagentes')
    expect(ia).toContain('Limpiar PRs e issues abiertos en masa con puerta de aprobación')
    expect(ia).toContain('Purgar tests lentos, flaky o redundantes con baseline real')
    expect(ia).toContain('Slop Audit exhaustivo con contraprueba adversarial')
    expect(ia).toContain('Convertir bugs y regresiones pasadas en guardrails deterministas')
    expect(ia).not.toContain('ia-factory-note')
    expect(ia).toContain('no corresponde a la infraestructura ni a la operativa de ninguna de mis experiencias profesionales')
    expect(ia).not.toContain('Taurus')
    expect(ia).toContain('href="/genai/"')
  })

  it('publishes /genai/ hub, 5 dedicated course subroutes with Canvas 2.5D + ElevenLabs, per-course glossaries/pitfalls and 301 redirects from /aprendizaje/', () => {
    const index = read('genai/index.html')
    const legacyRedirect = read('aprendizaje/index.html')
    const sitemap = read('sitemap.xml')
    expect(legacyRedirect).toContain('http-equiv="refresh"')
    expect(legacyRedirect).toContain('/genai/')
    expect(index).not.toMatch(/<article[^>]*data-reading-root/)
    expect(index).not.toContain('min de lectura')
    expect(index).not.toContain('type="Article"')
    expect(sitemap).toContain('<loc>https://mteixido.dev/genai/</loc>')
    expect(sitemap).not.toContain('/aprendizaje/')
    expect(learningCourses).toHaveLength(7)
    expect(publishedCourses.length).toBeGreaterThanOrEqual(1)
    expect(humanGlossary).toHaveLength(52)
    expect(trainingChecks).toHaveLength(11)

    for (const course of learningCourses) {
      if (course.available) {
        expect(index).toContain(`href="${course.href}"`)
        expect(index).toContain(escapeHtmlText(course.title))
        expect(sitemap).toContain(`<loc>https://mteixido.dev${course.href}</loc>`)

        const subpage = read(`genai/${course.id}/index.html`)
        expect(subpage).toContain(`<link rel="canonical" href="https://mteixido.dev${course.href}">`)
        expect(subpage).toContain(escapeHtmlText(course.title))
        expect(subpage).toContain(escapeHtmlText(course.officialTitle))
        expect(subpage).toContain(`href="${course.url}"`)
        expect(subpage).toContain('data-genai-canvas-stage')
        expect(subpage).toContain('CANVAS 2.5D NARRADO · VOZ SINTÉTICA (ELEVENLABS)')
        expect(subpage).toContain('data-gax-canvas')
        expect(subpage).toContain(`src="/media/ia/genai-${course.id}-explainer.mp3"`)
        expect(statSync(join(dist, `media/ia/genai-${course.id}-explainer.mp3`)).size).toBeGreaterThan(50_000)
        expect(subpage).toContain('href="/ia/#experimentos"')
        expect(subpage).toContain('id="ponte-a-prueba"')
        expect(subpage).toContain('id="glosario-curso"')
        expect(subpage).toContain('id="fallos-curso"')
        expect(subpage).not.toContain('data-walkthrough')
        expect(subpage).not.toContain('learning-lab')
      } else {
        expect(index).not.toContain(`href="/genai/${course.id}/"`)
        expect(index).toContain(`<span>${escapeHtmlText(course.shortTitle)}</span><small>Contenido no publicado</small>`)
        expect(existsSync(join(dist, `genai/${course.id}`))).toBe(false)
        expect(sitemap).not.toContain(`/genai/${course.id}/`)
      }
    }

    for (const id of conceptIds) {
      const html = read(`aprendizaje/${id}/index.html`)
      expect(html).toContain(conceptCourseHref(id))
      expect(html).toContain('http-equiv="refresh"')
      expect(sitemap).not.toContain(`/aprendizaje/${id}/`)
    }

    expect(index).not.toContain('learning-lab')
    expect(index).not.toContain('genai-progress-rail')
    expect(index).toContain('id="glosario-humano"')
    expect(index).toContain('id="checklist-entrenamiento"')
    expect(index.indexOf('id="glosario-humano"')).toBeLessThan(index.indexOf('id="checklist-entrenamiento"'))
  })

  it('keeps local identity assets and only local public media', () => {
    const html = read('index.html')
    const ogCard = read('og-card.svg')
    expect(statSync(join(dist, 'favicon.svg')).size).toBeGreaterThan(100)
    expect(statSync(join(dist, 'og-card.svg')).size).toBeGreaterThan(500)
    expect(statSync(join(dist, 'og-card.png')).size).toBeGreaterThan(10_000)
    const currentEmployment = professionalProfile.experience.find(entry => entry.endDate === null)!
    expect(html).toContain(escapeHtmlText(currentEmployment.company))
    expect(html).not.toContain(`${currentEmployment.role} en ${escapeHtmlText(currentEmployment.company)}`)
    expect(html).toContain(professionalProfile.identity.seo.description)
    expect(html).toContain(professionalProfile.identity.seo.imageAlt)
    expect(ogCard).toContain('MTEIXIDO.DEV · REMOTO · BARCELONA · LLEIDA')
    expect(ogCard).toContain('TECHNICAL')
    expect(ogCard).toContain('PRODUCT')
    expect(ogCard).toContain('MANAGER')
    expect(ogCard).toContain('(IoT)')
    expect(ogCard).toContain('PRODUCTO DIGITAL · MULTICLOUD · IA APLICADA')
    expect(ogCard).toContain('PERFIL PROFESIONAL')
    expect(ogCard.toUpperCase()).not.toContain('AINKII')
    expect(ogCard).not.toContain('id="panel"')
    expect(ogCard).not.toContain('CATALUÑA')
    expect(html).toContain(`mailto:${professionalProfile.contacts.email}`)
    expect(html).not.toMatch(/<(?:audio|img|source|video)\b[^>]+(?:src|srcset)=["']https?:\/\//i)
    expect(html).not.toContain('fonts.googleapis.com')
  })

  it('does not publish private terms in textual public output', () => {
    const output = readPublicTextOutput().toLocaleLowerCase('es')
    for (const term of privacyTerms) expect(output).not.toContain(term.toLocaleLowerCase('es'))
  })

  it('does not retain commercial assistant names from the retired daily article', () => {
    expect(readPublicTextOutput()).not.toMatch(/\b(?:ChatGPT|GPT-4|GPT-5)\b/i)
  })

  it('does not publish the replaced certification roadmap', () => {
    const output = readPublicTextOutput()
    for (const term of unauthorizedRoadmapTerms) expect(output).not.toContain(term)
  })

  it('keeps Ainkii as a separate project in development', () => {
    const html = read('proyectos/ainkii/index.html')
    for (const expected of ['Temarios', 'Temas', 'Conocimientos', 'Tarjetas de aprendizaje', 'En desarrollo', 'FastAPI']) {
      expect(html).toContain(expected)
    }
    expect(html).toContain('<title>Ainkii — Producto educativo en desarrollo | Marc Teixidó</title>')
    expect(html).toContain('Proyecto en desarrollo con landing pública; aplicación interna aún no abierta al público.')
    const ainkii = professionalProfile.projects.find(project => project.id === 'ainkii')!
    expect(html).toContain(ainkii.description)
    expect(html).toContain('"@type":"CreativeWork"')
    expect(html).toContain('De entender a practicar')
    expect(html).not.toContain('Proyecto insignia')
    expect(html).not.toContain('próximamente')
  })

  it('publishes both project pages, local logos and links to the public sites', () => {
    const landing = read('index.html')
    const sitemap = read('sitemap.xml')
    for (const project of professionalProfile.projects) {
      const html = read(`proyectos/${project.id}/index.html`)
      expect(landing).toContain(`href="${project.href}"`)
      expect(sitemap).toContain(`${project.href}</loc>`)
      for (const page of [landing, html]) {
        expect(page).toContain(`href="${project.website}"`)
        expect(page).toContain(`src="${project.logo.src}"`)
        expect(page).toContain(`src="${project.motion.video}"`)
        expect(page).toContain(`poster="${project.motion.poster}"`)
        expect(page).toContain(project.availability)
      }
      expect(statSync(join(dist, project.logo.src)).size).toBeGreaterThan(100)
      expect(statSync(join(dist, project.motion.video)).size).toBeGreaterThan(20_000)
      expect(statSync(join(dist, project.motion.poster)).size).toBeGreaterThan(5_000)
    }
    expect(read('proyectos/butipunt/index.html')).toContain('No se sincroniza entre dispositivos')
    expect(read('proyectos/butipunt/index.html')).toContain('100 personas en Granyena de les Garrigues')
    expect(read('proyectos/butipunt/index.html')).toContain('diferencia de puntos')
    expect(read('proyectos/ainkii/index.html')).toContain('16 semanas')
    expect(read('proyectos/ainkii/index.html')).toContain('Propuesta → Tu revisión → Aplicación')
    expect(read('proyectos/ainkii/index.html')).not.toMatch(/href="https:\/\/ainkii\.mteixido\.dev\/login/)
  })

  it('removes blog, CMS, archive and temporary proposal routes', () => {
    for (const route of ['admin', 'blog', 'roadmap', 'career-sprint-daily', 'progreso', 'propuestas']) {
      expect(existsSync(join(dist, route))).toBe(false)
      expect(read('sitemap.xml')).not.toContain(`/${route}/`)
      expect(publicNavigation).not.toContain(`href="/${route}/`)
    }
    expect(readPublicTextOutput()).not.toMatch(/sveltia|cms-auth\.portfolio|api\.github\.com/i)
  })

  it('keeps the fallback page out of the canonical index', () => {
    const html = read('404.html')
    expect(html).toContain('<title>Página no encontrada — Marc Teixidó</title>')
    expect(html).toContain('content="noindex,follow"')
    expect(html).toContain('Página no disponible')
    expect(html).toContain('Esta página no existe o ha cambiado de dirección. Puedes volver al portfolio.')
    expect(html).toContain('Volver al portfolio')
    expect(html).toContain('href="/"')
    expect(html).not.toContain('Explorar conceptos')
    expect(html).not.toContain('href="/aprendizaje/"')
    expect(html).not.toContain('rel="canonical"')
  })
})
