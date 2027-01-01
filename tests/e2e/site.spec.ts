import { test, expect, type Page } from '@playwright/test'
import { onProjects } from './projects'
import AxeBuilder from '@axe-core/playwright'
import { professionalProfile } from '../../src/data/portfolio'
import { learningCourses, publishedCourses, conceptCourseHref } from '../../src/data/learningCourses'

const conceptIds = learningCourses.filter(course => course.available).flatMap(course => [...course.concepts])

const retiredBlogIds = [
  'entorno-reproducible',
  'lo-que-decidi-no-contar-en-este-portfolio',
  'entorno-reproducible-con-agentes',
  'setup-pi-orquestacion-subagentes',
  'hermes-agent-hetzner-instalacion-segura',
  'pi-orquestacion-subagentes',
  'arquitecturas-plataformas-iot',
  'rabbitmq-celery-procesos-pesados',
  'infraestructura-distribuida-latencia',
]

const collectUnexpectedRemote = async (page: Page) => {
  const requests: string[] = []
  await page.route(/^https?:\/\//, route => {
    const url = new URL(route.request().url())
    if (url.hostname === '127.0.0.1') return route.continue()
    requests.push(url.href)
    return route.abort()
  })
  return requests
}

const materialAxeViolations = async (page: Page) => {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      document.getAnimations()
        .filter(animation => animation.effect?.getComputedTiming().iterations !== Infinity)
        .map(animation => animation.finished.catch(() => {})),
    )
  })
  return (await new AxeBuilder({ page }).analyze()).violations
    .filter(value => ['moderate', 'serious', 'critical'].includes(value.impact ?? ''))
}

const selectLearningCourse = async (page: Page, id: string) => {
  const nav = page.getByRole('navigation', { name: 'Cursos de la especialización' })
  if (await nav.locator('details').getAttribute('open') === null) await nav.locator('summary').click()
  await nav.locator(`a[href="/genai/${id}/"]`).click()
}

test.beforeEach(async ({ page }, info) => {
  if (info.project.name === 'chromium-reduced-motion') await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('portfolio links open the learning notebook hub and first course subroute', onProjects('firefox', 'webkit', 'chromium-768', 'chromium-1024'), async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Marc Teixidó', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Ver cuaderno GenAI', exact: true }).click()
  await expect(page).toHaveURL(/\/genai\/$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Generative AI Engineering with LLMs' })).toBeVisible()
  await page.getByRole('link', { name: 'Abrir Curso 01' }).click()
  await expect(page).toHaveURL(/\/genai\/curso-1\/$/)
  await expect(page.locator('[data-genai-canvas-stage]')).toBeVisible()
})

test('landing makes projects, formation and contact discoverable', onProjects('chromium', 'chromium-js-off', 'chromium-mobile-320', 'chromium-1440'), async ({ page }, info) => {
  const remoteRequests = await collectUnexpectedRemote(page)
  await page.goto('/')
  const navigation = page.getByRole('navigation', { name: 'Navegación principal' })
  await expect(page).toHaveTitle(professionalProfile.identity.seo.title)
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', professionalProfile.identity.seo.description)
  await expect(page.getByRole('heading', { level: 1, name: 'Marc Teixidó', exact: true })).toBeVisible()
  await expect(page.getByText(professionalProfile.identity.headline, { exact: true })).toBeVisible()
  await expect(page.getByText(professionalProfile.identity.summary, { exact: true })).toBeVisible()
  const currentEmployment = professionalProfile.experience.find(entry => entry.endDate === null)!
  await expect(page.locator('section[aria-labelledby="hero-title"]')).not.toContainText(currentEmployment.company)
  await expect(page.locator('#about')).toContainText(currentEmployment.company)
  await expect(navigation.locator('a')).toHaveText(['Perfil', 'Proyectos', 'Cómo trabajo con IA', 'Formación', 'Contacto'])
  if (info.project.name !== 'chromium-js-off') {
    await page.getByRole('button', { name: 'Producto y Negocio', exact: true }).click()
    await expect(page.getByText(professionalProfile.identity.headline, { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Resumen 30s', exact: true }).click()
  }
  await expect(page.locator('.ds-evidence-card')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Cómo se generó este 3D', exact: true })).toHaveAttribute('href', '/ia/#experimentos')
  for (const id of ['about', 'projects', 'formacion', 'contact']) await expect(page.locator(`#${id}`)).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver cuaderno GenAI', exact: true })).toHaveAttribute('href', '/genai/')
  for (const project of professionalProfile.projects) {
    await expect(page.getByRole('link', { name: `Conocer ${project.canonicalName}`, exact: true })).toHaveAttribute('href', project.href)
    await expect(page.getByRole('link', { name: project.websiteLabel, exact: true })).toHaveAttribute('href', project.website)
    await expect(page.getByText(project.availability, { exact: true })).toBeVisible()
    const logo = page.getByRole('img', { name: `Logo de ${project.canonicalName}`, exact: true })
    await logo.scrollIntoViewIfNeeded()
    await expect(logo).toBeVisible()
    await expect(logo).toHaveJSProperty('naturalWidth', project.logo.width)
  }
  await expect(page.getByRole('link', { name: 'Escríbeme por correo', exact: true })).toHaveAttribute('href', `mailto:${professionalProfile.contacts.email}`)
  await expect(page.locator('#contact')).not.toContainText(professionalProfile.contacts.email)
  const cvLinks = page.locator(`a[href="${professionalProfile.contacts.cvPdf}"]`)
  expect(await cvLinks.count()).toBeGreaterThanOrEqual(3)
  await expect(page.locator('#blog, a[href="#blog"], a[href^="/blog/"]')).toHaveCount(0)
  await expect(page.locator('#formacion')).toContainText('En curso · IBM / Coursera')
  await expect(page.locator('#formacion')).toContainText('estoy cursando esta especialización')
  await expect(page.locator('#formacion')).not.toContainText('AWS')
  await expect(page.locator('#formacion article')).toHaveCount(2)
  const formationCards = await page.locator('#formacion article').evaluateAll(cards => cards.map(card => {
    const bounds = card.getBoundingClientRect()
    const container = card.parentElement!.getBoundingClientRect()
    return { left: bounds.left, right: bounds.right, containerLeft: container.left, containerRight: container.right }
  }))
  for (const card of formationCards) {
    expect(card.left).toBeGreaterThanOrEqual(card.containerLeft - 1)
    expect(card.right).toBeLessThanOrEqual(card.containerRight + 1)
  }
  await expect(page.locator('#formacion article').first()).toContainText(professionalProfile.education.qualification)
  await expect(page.locator('a[href="/career-sprint-daily/"], a[href="/roadmap/"]')).toHaveCount(0)
  expect(remoteRequests).toEqual([])
})

test('mobile navigation labels fit inside their own targets', onProjects('chromium-mobile-320'), async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const geometry = await page.locator('.ds-nav-link').evaluateAll(links => links.map(link => {
    const box = link.getBoundingClientRect()
    const range = document.createRange()
    range.selectNodeContents(link)
    const text = range.getBoundingClientRect()
    return { label: link.textContent, box: { left: box.left, right: box.right, height: box.height }, text: { left: text.left, right: text.right }, width: link.clientWidth, scroll: link.scrollWidth }
  }))
  for (const link of geometry) {
    expect(link.text.left, link.label ?? '').toBeGreaterThanOrEqual(link.box.left - 1)
    expect(link.text.right, link.label ?? '').toBeLessThanOrEqual(link.box.right + 1)
    expect(link.scroll, link.label ?? '').toBeLessThanOrEqual(link.width + 1)
    expect(link.box.height).toBeGreaterThanOrEqual(44)
  }
})

test('learning follows dedicated course subroutes with per-course glossaries, pitfalls and stable earlier URLs', onProjects('chromium', 'chromium-mobile-320', 'chromium-js-off'), async ({ page }, info) => {
  await page.goto('/')
  await expect(page.locator('#formacion [data-education]')).toContainText(professionalProfile.education.qualification)
  await page.getByRole('link', { name: 'Ver cuaderno GenAI', exact: true }).click()
  await expect(page).toHaveURL(/\/genai\/$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Generative AI Engineering with LLMs' })).toBeVisible()
  await expect(page.locator('.hub-course-card')).toHaveCount(7)
  await expect(page.locator('#glosario-humano [data-glossary-item]')).toHaveCount(52)
  await expect(page.locator('#checklist-entrenamiento .check-card')).toHaveCount(11)
  await expect(page.locator('[data-reading-root], .concept-card')).toHaveCount(0)

  await page.getByRole('link', { name: 'Abrir Curso 01' }).click()
  await expect(page).toHaveURL(/\/genai\/curso-1\/$/)

  for (const course of publishedCourses) {
    if (!page.url().endsWith(course.href)) {
      await selectLearningCourse(page, course.id)
    }
    await expect(page).toHaveURL(new RegExp(`${course.href.replaceAll('/', '\\/')}$`))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(course.title)
    await expect(page.locator('#glosario-curso')).toBeVisible()
    await expect(page.locator('#fallos-curso')).toBeVisible()
    await expect(page.locator('#ponte-a-prueba details')).toHaveCount(course.quiz.length)
    if (info.project.name !== 'chromium-js-off') {
      const nav = page.getByRole('navigation', { name: 'Cursos de la especialización' })
      await expect(nav.locator('[aria-current="page"]')).toHaveAttribute('href', course.href)
    }
  }

  await page.goto('/aprendizaje/')
  await expect(page).toHaveURL(/\/genai\/$/)
  for (const id of conceptIds) {
    await page.goto(`/aprendizaje/${id}/`)
    await expect(page).toHaveURL(new RegExp(`${conceptCourseHref(id).replaceAll('/', '\\/')}$`))
  }

  if (info.project.name !== 'chromium-js-off' && publishedCourses.some(c => c.id === 'curso-3')) {
    await page.goto('/genai/#curso-3')
    await expect(page).toHaveURL(/\/genai\/curso-3\/$/)
  }
})

test('pending courses remain visible but cannot be opened, including direct non-existent subroutes', onProjects('chromium', 'chromium-mobile-320', 'chromium-js-off'), async ({ page }, info) => {
  const lastPublished = publishedCourses.at(-1)!
  await page.goto(lastPublished.href)
  const nav = page.getByRole('navigation', { name: 'Cursos de la especialización' })
  if (await nav.locator('details').getAttribute('open') === null) await nav.locator('summary').click()
  await expect(nav.locator('a[data-course-link]')).toHaveCount(publishedCourses.length)
  const pendingCourses = learningCourses.filter(course => !course.available)
  await expect(nav.getByRole('button', { disabled: true })).toHaveCount(pendingCourses.length)
  for (const course of pendingCourses) {
    const pending = nav.getByRole('button', { name: course.shortTitle })
    await expect(pending).toBeVisible()
    await expect(pending).toBeDisabled()
    await expect(pending).toContainText('Contenido no publicado')
  }
  if (info.project.name === 'chromium-mobile-320') await page.screenshot({ path: info.outputPath('pending-courses.png') })
  for (const course of pendingCourses.slice(-2)) {
    const res = await page.goto(`/genai/${course.id}/`)
    expect(res?.status()).toBe(404)
  }
})

test('genai course 5 draws the matching example after seeking between lessons', onProjects('chromium', 'chromium-reduced-motion'), async ({ page }) => {
  await page.goto('/genai/curso-5/')
  const stage = page.locator('[data-genai-canvas-stage]')
  await expect(stage).toHaveAttribute('data-canvas-ready', 'true')
  const frames = await stage.evaluate(el => {
    const player = el as HTMLElement & { __renderAt: (time: number) => void }
    const cues: { tag: string, start: number, end: number }[] = JSON.parse(player.dataset.audioCues!)
    const ctx = player.querySelector<HTMLCanvasElement>('[data-gax-canvas]')!.getContext('2d')!
    const original = ctx.fillText
    const frames: Record<string, string[]> = {}
    try {
      for (const { tag, start, end } of cues.reverse()) {
        const words: string[] = []
        ctx.fillText = (...args) => {
          words.push(args[0])
          original.apply(ctx, args)
        }
        player.__renderAt(start + 0.88 * (end - start))
        frames[tag] = words
      }
    } finally {
      ctx.fillText = original
    }
    return frames
  })
  expect(frames['PÉRDIDA POR TOKEN']).toEqual(expect.arrayContaining(['70 %', '0,36']))
  expect(frames['REWARD MODEL']).toEqual(expect.arrayContaining(['0,89', '0,03']))
  expect(frames['MARGEN']).toContain('0,89 − 0,03 = 0,86')
  expect(frames['EL 100 %']).toContain('YA VISTOS')
})

test('genai course subroutes expose Canvas 2.5D narrated stages (C1–C5), no-JS fallback, reduced motion and glossary search', onProjects('chromium', 'chromium-mobile-320', 'chromium-js-off', 'chromium-reduced-motion'), async ({ page }, info) => {
  const publishedIds = new Set(publishedCourses.map(c => c.id))
  const courseStageChecks = ([
    { id: 'curso-1', jumpLabel: '04 · Lotes [B, S]', expectedScene: 'lotes-tensor', expectedTag: 'TRÍO PYTORCH', glossaryTerm: 'DataLoader' },
    { id: 'curso-2', jumpLabel: '06 · Métricas', expectedScene: 'tribunal-metricas', expectedTag: 'PPL · BLEU · ROUGE · METEOR', glossaryTerm: 'Perplejidad' },
    { id: 'curso-3', jumpLabel: '04 · GPT y BERT', expectedScene: 'gpt-bert', expectedTag: 'GPT · MÁSCARA CAUSAL', glossaryTerm: 'Multi-Head' },
    { id: 'curso-4', jumpLabel: '04 · LoRA', expectedScene: 'lora', expectedTag: 'LORA · BAJO RANGO', glossaryTerm: 'QLoRA' },
    { id: 'curso-5', jumpLabel: '04 · Reward Model', expectedScene: 'reward-judge', expectedTag: 'PARES VS NOTAS', glossaryTerm: 'Bradley-Terry' },
  ] as const).filter(c => publishedIds.has(c.id))

  for (const check of courseStageChecks) {
    await page.goto(`/genai/${check.id}/`)
    await expect(page.locator('.learning-lab, [data-walkthrough]')).toHaveCount(0)
    const stage = page.locator('[data-genai-canvas-stage]')
    await expect(stage).toBeVisible()
    await expect(stage.locator('audio[data-gax-audio]')).toHaveAttribute('preload', 'none')

    if (info.project.name === 'chromium-js-off') {
      await expect(stage.locator('audio[data-gax-audio]')).toBeVisible()
      await expect(stage.locator('.gax-nojs-summary')).toBeVisible()
      continue
    }

    await expect(stage).toHaveAttribute('data-canvas-ready', 'true')
    await expect(stage).toHaveAttribute('data-playing', 'false')
    await expect(stage.locator('canvas[data-gax-canvas]')).toBeVisible()
    await stage.getByRole('button', { name: check.jumpLabel, exact: true }).click()
    await expect(stage).toHaveAttribute('data-active-scene', check.expectedScene)
    await expect(stage.locator('[data-gax-caption-tag]')).toContainText(check.expectedTag)
    await stage.locator('[data-gax-rate]').click()
    await expect(stage.locator('[data-gax-rate]')).toContainText('1,25×')

    await page.locator('#glosario-curso [data-glossary-search]').fill(check.glossaryTerm)
    await expect(page.locator('#glosario-curso [data-glossary-item]:visible')).toHaveCount(1)
  }

  if (info.project.name !== 'chromium-js-off') {
    await page.goto('/genai/')
    await page.locator('#glosario-humano [data-glossary-search]').fill('Bradley')
    await expect(page.locator('#glosario-humano [data-glossary-item]:visible')).toHaveCount(1)
  }
})

test('learning course navigation stays visible while reading and supports keyboard selection', onProjects('chromium', 'chromium-mobile-320', 'chromium-1440', 'chromium-js-off'), async ({ page }) => {
  await page.goto('/genai/curso-1/')
  const nav = page.getByRole('navigation', { name: 'Cursos de la especialización' })
  const header = await page.locator('.learning-header').boundingBox()
  const initialNav = await nav.boundingBox()
  expect(initialNav!.y).toBeGreaterThanOrEqual(header!.y + header!.height - 6)
  await page.locator('#glosario-curso').scrollIntoViewIfNeeded()
  if (await nav.locator('details').getAttribute('open') === null) {
    await nav.locator('summary').focus()
    await page.keyboard.press('Enter')
  }
  const targetCourse = publishedCourses.find(c => c.id === 'curso-3') ?? publishedCourses.at(-1)!
  const targetLink = nav.locator(`a[href="${targetCourse.href}"]`)
  await targetLink.focus()
  if (page.viewportSize()!.width < 1024) {
    await page.keyboard.press('Escape')
    await expect(nav.locator('details')).not.toHaveAttribute('open')
    await expect(nav.locator('summary')).toBeFocused()
    await nav.locator('summary').click()
    await targetLink.focus()
  }
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(new RegExp(`${targetCourse.href.replaceAll('/', '\\/')}$`))
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(targetCourse.title)
})

test('profile facts stack cleanly on mobile and span three equal columns on desktop', onProjects('chromium'), async ({ page }) => {
  const profileFacts = page.locator('#about .profile-facts')
  const measureProfileFacts = () => profileFacts.evaluate(element => {
    const container = element.parentElement
    const [firstCard, secondCard, thirdCard] = Array.from(element.children)
    if (!container || element.children.length !== 3 || !(firstCard instanceof HTMLElement) || !(secondCard instanceof HTMLElement) || !(thirdCard instanceof HTMLElement)) {
      throw new Error('Expected profile facts to have a container and three HTML cards')
    }
    const blockRect = element.getBoundingClientRect()
    const containerRect = container.getBoundingClientRect()
    const containerStyle = getComputedStyle(container)
    const containerInnerWidth = containerRect.width
      - Number.parseFloat(containerStyle.paddingLeft)
      - Number.parseFloat(containerStyle.paddingRight)
    const columns = getComputedStyle(element).gridTemplateColumns
      .trim()
      .split(/\s+/)
      .map(column => Number.parseFloat(column))
    return {
      block: { left: blockRect.left, right: blockRect.right, width: blockRect.width },
      container: { left: containerRect.left, right: containerRect.right, width: containerInnerWidth },
      cards: {
        first: { top: firstCard.offsetTop, bottom: firstCard.offsetTop + firstCard.offsetHeight },
        second: { top: secondCard.offsetTop, bottom: secondCard.offsetTop + secondCard.offsetHeight },
        third: { top: thirdCard.offsetTop },
      },
      columns: { count: columns.length, first: columns[0] ?? 0, second: columns[1] ?? 0, third: columns[2] ?? 0 },
      hasHorizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }
  })

  await page.setViewportSize({ width: 390, height: 900 })
  await page.goto('/')
  const mobile = await measureProfileFacts()
  expect(Math.abs(mobile.block.width - mobile.container.width)).toBeLessThanOrEqual(1)
  expect(mobile.columns.count).toBe(1)
  expect(mobile.cards.second.top).toBeGreaterThanOrEqual(mobile.cards.first.bottom - 1)
  expect(mobile.cards.third.top).toBeGreaterThanOrEqual(mobile.cards.second.bottom - 1)
  expect(mobile.hasHorizontalOverflow).toBe(false)

  await page.setViewportSize({ width: 1440, height: 1000 })
  const desktop = await measureProfileFacts()
  expect(Math.abs(desktop.block.width - desktop.container.width)).toBeLessThanOrEqual(1)
  expect(desktop.columns.count).toBe(3)
  expect(Math.abs(desktop.columns.first - desktop.columns.second)).toBeLessThanOrEqual(1)
  expect(Math.abs(desktop.columns.second - desktop.columns.third)).toBeLessThanOrEqual(1)
  expect(Math.abs(desktop.cards.first.top - desktop.cards.second.top)).toBeLessThanOrEqual(1)
  expect(Math.abs(desktop.cards.second.top - desktop.cards.third.top)).toBeLessThanOrEqual(1)
  expect(desktop.hasHorizontalOverflow).toBe(false)
})

test('404 offers only a return to the portfolio', onProjects('chromium', 'chromium-js-off', 'chromium-mobile-320'), async ({ page }) => {
  const response = await page.goto('/missing/')

  expect(response?.status()).toBe(404)
  await expect(page).toHaveTitle('Página no encontrada — Marc Teixidó')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'Esta página no existe o ha cambiado de dirección. Puedes volver al portfolio.')
  await expect(page.getByText('Página no disponible', { exact: true })).toBeVisible()
  await expect(page.getByText('Esta página no existe o ha cambiado de dirección. Puedes volver al portfolio.', { exact: true })).toBeVisible()
  await expect(page.getByRole('link')).toHaveCount(1)
  await expect(page.getByRole('link', { name: 'Volver al portfolio', exact: true })).toHaveAttribute('href', '/')
})

test('removed CMS, blog and archive routes return the portfolio fallback', onProjects('chromium', 'chromium-js-off', 'chromium-mobile-320'), async ({ page }) => {
  for (const path of ['/admin/', '/admin/index.html', '/admin/config.yml', '/admin/bootstrap.js', '/admin/sveltia-cms.js', '/admin/locales/es.json', '/blog/', ...retiredBlogIds.map(id => `/blog/${id}/`), '/roadmap/', '/career-sprint-daily/', ...['2026-08-24', '2026-08-25', '2026-08-29', '2026-08-31'].map(date => `/career-sprint-daily/${date}/`)]) {
    const response = await page.goto(path)
    expect(response?.status(), path).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: 'No encuentro esa página', exact: true })).toBeVisible()
    await expect(page.locator('a[href^="/blog/"]')).toHaveCount(0)
  }
})

test('Ainkii remains a separate project in development', onProjects('chromium', 'chromium-mobile-320'), async ({ page }) => {
  await page.goto('/proyectos/ainkii/')
  await expect(page).toHaveTitle('Ainkii — Producto educativo en desarrollo | Marc Teixidó')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Proyecto en desarrollo con landing pública; aplicación interna aún no abierta al público\./)
  const backLink = page.locator('a.control').first()
  await expect(backLink).toHaveAttribute('href', '/#projects')

  await expect(page.getByRole('heading', { level: 1, name: 'Ainkii' })).not.toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.locator('.ds-brand')).toBeFocused()
  await backLink.focus()
  await expect(backLink).toBeFocused()
  const ainkii = professionalProfile.projects.find(project => project.id === 'ainkii')!
  await expect(page.getByText(ainkii.description, { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { level: 3, name: 'De entender a practicar', exact: true })).toBeVisible()
  await expect(page.locator('.ainkii-capabilities li p')).toHaveText(ainkii.capabilities)
  await expect(page.locator('.ainkii-human-gate')).toHaveCount(1)
  expect(await page.locator('.ainkii-route-actions a').evaluateAll(controls => controls.every(control => control.scrollWidth <= control.clientWidth))).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
})

test('Ainkii model labels fit their cards at each layout width', onProjects('chromium'), async ({ page }) => {
  for (const width of [320, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of ['/proyectos/ainkii/']) {
      await page.goto(route)
      await page.evaluate(() => document.fonts.ready)
      const labels = await page.locator('.ainkii-model li strong').evaluateAll(items => items.map(item => {
        const card = item.parentElement!.getBoundingClientRect()
        const range = document.createRange()
        range.selectNodeContents(item)
        const label = range.getBoundingClientRect()
        return { text: item.textContent, left: label.left, right: label.right, cardLeft: card.left, cardRight: card.right }
      }))
      for (const label of labels) {
        expect(label.left, label.text ?? '').toBeGreaterThanOrEqual(label.cardLeft)
        expect(label.right, label.text ?? '').toBeLessThanOrEqual(label.cardRight)
      }
    }
  }
})

const publicRoutes = [
  '/',
  '/ia/',
  '/genai/',
  ...publishedCourses.map(course => course.href),
  '/proyectos/ainkii/',
  '/proyectos/butipunt/',
  '/colophon/',
]

for (const route of publicRoutes) {
  test(`layout and first-party requests on ${route}`, onProjects('chromium', 'chromium-mobile-320', 'chromium-mobile-375', 'chromium-1440'), async ({ page }, info) => {
    // Sweep the three original widths once. The other Desktop Chrome
    // projects now exercise their configured viewport instead of repeating it.
    const desktop = info.project.name === 'chromium'
    const viewports = desktop
      ? [320, 390, 1440].map(width => ({ width, height: 900 }))
      : [page.viewportSize()!]
    const remoteRequests = await collectUnexpectedRemote(page)
    for (const viewport of viewports) {
      remoteRequests.length = 0
      await page.setViewportSize(viewport)
      await page.goto(route)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
      expect(remoteRequests).toEqual([])
      if (desktop && viewport.width === 1440) expect(await materialAxeViolations(page)).toEqual([])
    }
  })

  test(`mobile accessibility on ${route}`, onProjects('chromium-mobile-320'), async ({ page }) => {
    await page.goto(route)
    expect(await materialAxeViolations(page)).toEqual([])
  })
}

test('primary navigation moves focus to visible landing anchors', onProjects('chromium'), async ({ page }) => {
  await page.goto('/')
  const navigation = page.getByRole('navigation', { name: 'Navegación principal' })
  await navigation.getByRole('link', { name: 'Perfil', exact: true }).click()
  await expect(page).toHaveURL(/\/#about$/)
  await expect(page.getByRole('heading', { level: 2, name: 'Experiencia', exact: true })).toBeFocused()

  await page.goto('/')
  await navigation.getByRole('link', { name: 'Formación', exact: true }).click()
  await expect(page).toHaveURL(/\/#formacion$/)
  await expect(page.getByRole('heading', { level: 2, name: 'Formación', exact: true })).toBeFocused()

  await page.goto('/')
  const contactLink = navigation.getByRole('link', { name: 'Contacto', exact: true })
  await contactLink.focus()
  await contactLink.press('Enter')
  await expect(page).toHaveURL(/\/#contact$/)
  await expect(page.getByRole('heading', { name: '¿Hablamos?', exact: true })).toBeFocused()
})

test('portfolio and learning remain usable without JavaScript', onProjects('chromium-js-off'), async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Marc Teixidó', exact: true })).toBeVisible()
  await page.goto('/ia/')
  await expect(page.getByRole('heading', { level: 1, name: 'Cómo trabajo con IA', exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  await page.goto('/genai/')
  await expect(page.locator('.hub-course-card')).toHaveCount(7)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  await page.goto('/genai/curso-1/')
  await expect(page.locator('.gax-nojs-summary')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
})


test('reduced motion keeps portfolio content static and readable', onProjects('chromium-reduced-motion'), async ({ page }) => {
  await page.goto('/')
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true)
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('project navigation completes native transitions and respects reduced motion', onProjects('chromium', 'chromium-mobile-320', 'chromium-js-off', 'chromium-reduced-motion'), async ({ page, javaScriptEnabled }, info) => {
  if (javaScriptEnabled !== false) {
    await page.addInitScript(() => {
      addEventListener('pagereveal', event => {
        const transition = (event as Event & { viewTransition: ViewTransition | null }).viewTransition
        document.documentElement.dataset.transitionResult = transition ? 'pending' : 'none'
        if (transition) {
          transition.ready.then(() => transition.finished).then(
            () => { document.documentElement.dataset.transitionResult = 'finished' },
            () => { document.documentElement.dataset.transitionResult = 'skipped' },
          )
        }
      })
    })
  }

  await page.goto('/#projects')
  // The pageshow handler scrolls to the fragment on the next frame.
  // Wait for that scroll before Playwright positions the pointer.
  const projectsHeading = page.getByRole('heading', { name: 'Proyectos de software', exact: true })
  if (javaScriptEnabled !== false) await expect(projectsHeading).toBeFocused()
  for (const project of professionalProfile.projects) {
    await page.getByRole('link', { name: `Conocer ${project.canonicalName}`, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`${project.href}$`))
    await expect(page.getByRole('heading', { level: 1, name: project.canonicalName, exact: true })).toBeVisible()
    await expect(page.getByRole('img', { name: `Logo de ${project.canonicalName}`, exact: true })).toBeVisible()
    if (javaScriptEnabled !== false) {
      await expect(page.locator('html')).toHaveAttribute('data-transition-result', info.project.name === 'chromium-reduced-motion' ? 'none' : 'finished')
    }
    await page.getByRole('link', { name: 'Volver a los proyectos', exact: true }).first().click()
    await expect(page).toHaveURL(/\/#projects$/)
    await expect(projectsHeading).toBeInViewport()
    if (javaScriptEnabled !== false) {
      await expect(page.locator('html')).toHaveAttribute('data-transition-result', info.project.name === 'chromium-reduced-motion' ? 'none' : 'finished')
      await expect(projectsHeading).toBeFocused()
    }
  }
})

test('/ia/ exposes interactive T3 Code + Grok Bot topology, task router, 4 real theses and filterable prompts', onProjects('chromium', 'chromium-mobile-320', 'chromium-reduced-motion', 'chromium-js-off'), async ({ page }, info) => {
  await page.goto('/ia/')
  await expect(page.getByRole('heading', { level: 1, name: 'Cómo trabajo con IA', exact: true })).toBeVisible()
  await expect(page.locator('#topologia')).toContainText('T3 Code')
  await expect(page.locator('#topologia')).toContainText('Grok Bot')
  await expect(page.locator('#topologia')).toContainText('coding-vps')
  await expect(page.locator('#topologia')).toContainText('t3os-agents')
  await expect(page.locator('#topologia')).toContainText('local-dev')
  await expect(page.locator('#topologia')).not.toContainText('hp-victus')
  await expect(page.locator('#tesis .ia-thesis')).toHaveCount(4)
  await expect(page.locator('#tesis')).toContainText('El código nunca ha sido el moat; el producto sí.')
  await expect(page.locator('#experimentos')).toContainText('Experimentos divertidos con IA')
  await expect(page.locator('#experimentos')).toContainText('MCP de Blender')
  await expect(page.locator('#experimentos')).toContainText('EXP-02 · PIPELINE GUION + ELEVENLABS + CANVAS 2.5D')
  await expect(page.locator('#experimentos')).toContainText('API ElevenLabs')
  await expect(page.locator('#experimentos .ia-factory-note')).toHaveCount(0)
  await expect(page.locator('#experimentos article')).toHaveCount(2)
  if (info.project.name !== 'chromium-js-off') {
    const topoGroup = page.locator('[data-panel-group="topology"]')
    await expect(topoGroup).toHaveAttribute('data-active-panel', 't3code')
    const grokBtn = topoGroup.locator('[data-panel-btn="grok-bot"]')
    await grokBtn.click()
    await expect(grokBtn).toHaveAttribute('aria-pressed', 'true')
    await expect(topoGroup).toHaveAttribute('data-active-panel', 'grok-bot')
    await expect(topoGroup.locator('[data-panel-view="grok-bot"]')).toHaveAttribute('data-active', 'true')

    const gcpBtn = topoGroup.locator('[data-panel-btn="gcp"]')
    await gcpBtn.click()
    await expect(gcpBtn).toHaveAttribute('aria-pressed', 'true')
    await expect(topoGroup).toHaveAttribute('data-active-panel', 'gcp')
    await expect(topoGroup.locator('[data-panel-view="gcp"]')).toHaveAttribute('data-active', 'true')

    const dispatch = page.locator('[data-dispatch-matrix]')
    await dispatch.locator('[data-dispatch-env="t3os"]').click()
    await dispatch.locator('[data-dispatch-harness="opencode"]').click()
    await expect(dispatch.locator('[data-dispatch-env-out]')).toContainText('t3os-agents')
    await expect(dispatch.locator('[data-dispatch-harness-out]')).toContainText('OpenCode · Astra 6.3')
    await expect(topoGroup).toHaveAttribute('data-active-panel', 't3os')

    const blender = page.locator('[data-blender-stage]')
    await blender.scrollIntoViewIfNeeded()
    const video = blender.locator('video')
    await expect(video).toBeVisible()
    await expect(video).toHaveAttribute('poster', '/media/ia/blender-mcp-poster.webp')
    await expect(video).toHaveAttribute('preload', 'none')
    const toggle = blender.locator('[data-motion-toggle]')

    if (info.project.name === 'chromium-reduced-motion') {
      await expect(toggle).toHaveAttribute('aria-pressed', 'true')
      expect(await video.evaluate(el => (el as HTMLVideoElement).paused)).toBe(true)
    } else {
      const materialsBtn = blender.getByRole('button', { name: '03 · Materiales', exact: true })
      await materialsBtn.click()
      await expect(materialsBtn).toHaveAttribute('aria-pressed', 'true')
      await expect(blender.locator('[data-motion-pane="2"]')).toHaveAttribute('data-active', 'true')
      await expect.poll(async () => video.evaluate(el => (el as HTMLVideoElement).currentTime)).toBeGreaterThanOrEqual(16.5)
      await toggle.click()
      await expect(toggle).toHaveAttribute('aria-pressed', 'true')
      expect(await video.evaluate(el => (el as HTMLVideoElement).paused)).toBe(true)
    }

    const pipelineCard = page.locator('[data-genai-pipeline-card]')
    await pipelineCard.scrollIntoViewIfNeeded()
    const pipeVideo = pipelineCard.locator('video')
    await expect(pipeVideo).toBeVisible()
    await expect(pipeVideo).toHaveAttribute('poster', '/media/ia/genai-pipeline-poster.webp')
    await expect(pipeVideo).toHaveAttribute('preload', 'none')
    const pipeToggle = pipelineCard.locator('[data-motion-toggle]')
    const pipePosterPlay = pipelineCard.locator('[data-motion-poster-play]')
    const pipeMute = pipelineCard.locator('[data-motion-mute]')

    // Manual-play card stays paused on scroll until user clicks Play, then starts with volume enabled
    await expect(pipeToggle).toHaveAttribute('aria-pressed', 'true')
    await expect(pipePosterPlay).toBeVisible()
    expect(await pipeVideo.evaluate(el => (el as HTMLVideoElement).paused)).toBe(true)
    await expect(pipeMute).toHaveAttribute('aria-pressed', 'true')
    expect(await pipeVideo.evaluate(el => (el as HTMLVideoElement).muted)).toBe(false)

    // Both EXP-01 and EXP-02 show their card title above the video frame
    const exp1HeadingY = await blender.locator('h3').boundingBox()
    const exp1VideoY = await video.boundingBox()
    expect(exp1HeadingY!.y).toBeLessThan(exp1VideoY!.y)
    const exp2HeadingY = await pipelineCard.locator('h3').boundingBox()
    const exp2VideoY = await pipeVideo.boundingBox()
    expect(exp2HeadingY!.y).toBeLessThan(exp2VideoY!.y)

    if (info.project.name !== 'chromium-reduced-motion') {
      const ttsBtn = pipelineCard.getByRole('button', { name: '02 · API ElevenLabs', exact: true })
      await ttsBtn.click()
      await expect(ttsBtn).toHaveAttribute('aria-pressed', 'true')
      await expect(pipelineCard.locator('[data-motion-pane="1"]')).toHaveAttribute('data-active', 'true')
      await expect(pipePosterPlay).toBeHidden()
      await expect.poll(async () => pipeVideo.evaluate(el => (el as HTMLVideoElement).currentTime)).toBeGreaterThanOrEqual(10.5)
      expect(await pipeVideo.evaluate(el => (el as HTMLVideoElement).muted)).toBe(false)
      await pipeMute.click()
      await expect(pipeMute).toHaveAttribute('aria-pressed', 'false')
      expect(await pipeVideo.evaluate(el => (el as HTMLVideoElement).muted)).toBe(true)
      await pipeMute.click()
      await expect(pipeMute).toHaveAttribute('aria-pressed', 'true')
      expect(await pipeVideo.evaluate(el => (el as HTMLVideoElement).muted)).toBe(false)
      await pipeToggle.click()
      await expect(pipeToggle).toHaveAttribute('aria-pressed', 'true')
      expect(await pipeVideo.evaluate(el => (el as HTMLVideoElement).paused)).toBe(true)
    }
    const lastCourse = publishedCourses.at(-1)!
    await expect(pipelineCard.getByRole('link', { name: 'Curso 01' })).toHaveAttribute('href', '/genai/curso-1/')
    await expect(pipelineCard.getByRole('link', { name: `Curso ${lastCourse.number}` })).toHaveAttribute('href', lastCourse.href)

    await page.locator('[data-prompt-filter="calidad"]').click()
    await expect(page.locator('[data-prompt-item]:visible')).toHaveCount(1)
  }
})

test('portrait subtly follows the pointer in a clean frame without extra chrome', onProjects('chromium'), async ({ page }) => {
  const start = new Date('2026-01-01T10:00:00Z')
  await page.clock.install({ time: start })
  await page.goto('/')
  const stage = page.locator('[data-avatar-stage]')
  const avatar = page.getByRole('img', { name: 'Retrato 3D de Marc Teixidó' })
  await expect(avatar).toBeVisible()
  await expect(avatar).toHaveAttribute('data-avatar-ready', 'true')
  await expect(stage.getByRole('button')).toHaveCount(0)
  await expect(stage).not.toContainText(/WEBGL|SPECIMEN|READY|ROT|Malla|3\/4/)
  await page.clock.pauseAt(new Date(start.getTime() + 60_000))
  await page.mouse.move(10, 100)
  await page.clock.fastForward(700)
  await expect(avatar).toHaveAttribute('data-avatar-facing', 'left')
  await page.mouse.move(page.viewportSize()!.width - 1, 500)
  await page.clock.fastForward(700)
  await expect(avatar).toHaveAttribute('data-avatar-facing', 'right')
})

test('portrait holds a static pose with reduced motion', onProjects('chromium-reduced-motion'), async ({ page }) => {
  await page.goto('/')
  const avatar = page.locator('[data-avatar-ready=true]')
  await expect(avatar).toBeVisible()
  await expect(avatar).toHaveAttribute('data-avatar-state', 'static')
  await page.mouse.move(10, 10)
  await expect(avatar).toHaveAttribute('data-avatar-facing', 'center')
  const before = await avatar.screenshot()
  await page.mouse.move(1180, 40)
  expect((await avatar.screenshot()).equals(before)).toBe(true)
})

test('portrait stays visible without scripting or WebGL', onProjects('chromium', 'chromium-js-off'), async ({ page, javaScriptEnabled }) => {
  if (javaScriptEnabled) await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/')
  await expect(page.getByRole('img', { name: 'Retrato de Marc Teixidó' })).toBeVisible()
  await expect(page.locator('[data-avatar-ready]')).toBeHidden()
})

test('project motion demos expose posters, pause controls, chapter seeking and reduced-motion respect', onProjects('chromium', 'chromium-reduced-motion', 'chromium-js-off'), async ({ page }, info) => {
  await page.goto('/proyectos/butipunt/')
  const showcase = page.locator('#showcase-motion-butipunt')
  const video = showcase.locator('video')
  await expect(video).toBeVisible()
  await expect(video).toHaveAttribute('poster', '/media/projects/butipunt-poster.webp')
  await expect(video).toHaveAttribute('preload', 'none')
  const toggle = showcase.locator('[data-motion-toggle]')

  if (info.project.name === 'chromium-reduced-motion') {
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(await video.evaluate(el => (el as HTMLVideoElement).paused)).toBe(true)
    return
  }

  if (info.project.name === 'chromium') {
    const chapter3 = showcase.getByRole('button', { name: '03 · Proyección en sala', exact: true })
    await chapter3.click()
    await expect(chapter3).toHaveAttribute('aria-pressed', 'true')
    await expect.poll(async () => video.evaluate(el => (el as HTMLVideoElement).currentTime)).toBeGreaterThanOrEqual(8)
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(await video.evaluate(el => (el as HTMLVideoElement).paused)).toBe(true)
  }
})
