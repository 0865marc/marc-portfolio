import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'esbuild'
import { chromium } from '@playwright/test'

const root = process.cwd()

const loadProfile = async () => {
  const result = await build({
    entryPoints: [join(root, 'src/data/portfolio.ts')],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
  })
  const code = result.outputFiles[0].text
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`
  const mod = await import(moduleUrl)
  return mod.professionalProfile
}

const fontFaceCss = () => {
  const weights = [300, 400, 500, 900]
  const subsets = ['latin-ext', 'latin']
  const rules = []
  for (const weight of weights) {
    for (const subset of subsets) {
      const file = join(root, `node_modules/@fontsource/kanit/files/kanit-${subset}-${weight}-normal.woff2`)
      const b64 = readFileSync(file).toString('base64')
      rules.push(`@font-face {
  font-family: 'Kanit';
  font-style: normal;
  font-weight: ${weight};
  font-display: block;
  src: url(data:font/woff2;base64,${b64}) format('woff2');
}`)
    }
  }
  return rules.join('\n')
}

const escapeHtml = value => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')

const splitSentences = text => text.split(/(?<=\.)\s+(?=[A-ZÁÉÍÓÚ])/)

const buildCvHtml = profile => {
  const { identity, experience, education, languages, projects, contacts } = profile
  const telHref = contacts.phone.replace(/\s+/g, '')
  const butipunt = projects.find(project => project.id === 'butipunt')
  const ainkii = projects.find(project => project.id === 'ainkii')
  const skillRows = [
    [
      'Producto y negocio',
      'Product Discovery y roadmap · Priorización de backlog · Métricas de uso y observabilidad · Gestión de stakeholders y distribuidores',
    ],
    [
      'Tecnología y cloud',
      'Infraestructura multicloud · IaC (Terraform) · Ciberseguridad · Python (FastAPI, Django) · TypeScript (Angular, NestJS) · Astro · Celery / RabbitMQ · IoT y MQTT',
    ],
    [
      'IA aplicada',
      'LLMs y flujos agénticos · Prototipado rápido con IA · Automatización operativa · Diseño human-in-the-loop · Fundamentos técnicos de LLMs (IBM)',
    ],
  ]

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>CV — ${escapeHtml(identity.fullName)}</title>
  <style>
    ${fontFaceCss()}
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 210mm;
      min-height: 297mm;
      background: #ffffff;
      color: #141414;
      font-family: 'Kanit', system-ui, -apple-system, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .sheet {
      width: 210mm;
      height: 297mm;
      padding: 9.5mm 13mm 9mm;
      border-top: 4px solid #ff5a1f;
      display: flex;
      flex-direction: column;
      gap: 3.6mm;
    }
    .header {
      border-bottom: 1px solid #d6d3c9;
      padding-bottom: 3.2mm;
    }
    .kicker {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 7.4pt;
      font-weight: 700;
      letter-spacing: 0.13em;
      text-transform: uppercase;
      color: #9a3412;
    }
    h1 {
      margin-top: 1mm;
      font-size: 21pt;
      font-weight: 900;
      line-height: 1;
      letter-spacing: 0;
      word-spacing: 0.08em;
      text-transform: uppercase;
      color: #141414;
    }
    .headline {
      margin-top: 1.4mm;
      font-size: 10.6pt;
      font-weight: 500;
      color: #262623;
    }
    .meta-row {
      margin-top: 2mm;
      display: flex;
      flex-wrap: wrap;
      gap: 1.2mm 4.5mm;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 7.6pt;
      color: #4f4e48;
    }
    .meta-row a {
      color: #141414;
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    section {
      display: flex;
      flex-direction: column;
      gap: 1.7mm;
    }
    h2 {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 7.8pt;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #141414;
      border-bottom: 1px solid #d6d3c9;
      padding-bottom: 1.1mm;
      display: flex;
      align-items: center;
      gap: 2mm;
    }
    h2::before {
      content: "";
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #ff5a1f;
      display: inline-block;
    }
    .summary {
      font-size: 8.8pt;
      font-weight: 300;
      line-height: 1.4;
      color: #262623;
    }
    .exp-item {
      display: flex;
      flex-direction: column;
      gap: 1mm;
    }
    .exp-item + .exp-item {
      margin-top: 1.4mm;
      padding-top: 1.4mm;
      border-top: 1px dashed #e2dfd6;
    }
    .exp-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 4mm;
    }
    .exp-role {
      font-size: 10.2pt;
      font-weight: 500;
      color: #141414;
    }
    .exp-company {
      font-size: 9.2pt;
      font-weight: 400;
      color: #4f4e48;
    }
    .exp-period {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 7.5pt;
      font-weight: 600;
      color: #4f4e48;
      white-space: nowrap;
    }
    .bullets {
      list-style: square;
      padding-left: 4mm;
      display: flex;
      flex-direction: column;
      gap: 0.75mm;
    }
    .bullets li {
      font-size: 8.35pt;
      font-weight: 300;
      line-height: 1.35;
      color: #262623;
    }
    .bullets li::marker {
      color: #9a3412;
      font-size: 7pt;
    }
    .projects-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 3.5mm;
    }
    .project-box {
      border: 1px solid #d6d3c9;
      border-radius: 6px;
      padding: 2.5mm 3mm;
      background: #faf9f5;
      display: flex;
      flex-direction: column;
      gap: 1mm;
    }
    .project-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 2mm;
    }
    .project-name {
      font-size: 9.5pt;
      font-weight: 500;
      color: #141414;
    }
    .project-link {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 7pt;
      color: #9a3412;
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .project-stack {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 7pt;
      color: #4f4e48;
    }
    .project-desc {
      font-size: 8.2pt;
      font-weight: 300;
      line-height: 1.38;
      color: #262623;
    }
    .skills {
      display: flex;
      flex-direction: column;
      gap: 1.2mm;
    }
    .skill-row {
      font-size: 8.5pt;
      font-weight: 300;
      line-height: 1.38;
      color: #262623;
    }
    strong {
      word-spacing: 0.05em;
    }
    .skill-row strong {
      font-weight: 500;
      color: #141414;
    }
    .bottom-grid {
      display: grid;
      grid-template-columns: 1.45fr 0.75fr;
      gap: 5mm;
    }
    .edu-item {
      font-size: 8.5pt;
      font-weight: 300;
      line-height: 1.38;
      color: #262623;
    }
    .edu-item + .edu-item {
      margin-top: 1.6mm;
    }
    .edu-item strong {
      font-weight: 500;
      color: #141414;
    }
    .edu-item a {
      color: #9a3412;
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .lang-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 1.2mm;
    }
    .lang-list li {
      font-size: 8.4pt;
      font-weight: 300;
      line-height: 1.35;
      color: #262623;
    }
    .lang-list strong {
      font-weight: 500;
      color: #141414;
    }
  </style>
</head>
<body>
  <main class="sheet">
    <header class="header">
      <p class="kicker">Currículum Vitae · ${escapeHtml(identity.availability)}</p>
      <h1>${escapeHtml(identity.fullName)}</h1>
      <p class="headline">${escapeHtml(identity.headline)}</p>
      <div class="meta-row">
        <span>${escapeHtml(identity.location)}</span>
        <a href="tel:${escapeHtml(telHref)}">${escapeHtml(contacts.phone)}</a>
        <a href="mailto:${escapeHtml(contacts.email)}">${escapeHtml(contacts.email)}</a>
        <a href="${escapeHtml(contacts.linkedin)}">linkedin.com/in/marc-teixido-rosauro</a>
        <a href="https://mteixido.dev/">mteixido.dev</a>
      </div>
    </header>

    <section aria-label="Resumen profesional">
      <h2>Perfil profesional</h2>
      <p class="summary">${escapeHtml(identity.summary)}</p>
    </section>

    <section aria-label="Experiencia profesional">
      <h2>Experiencia profesional</h2>
      ${experience.map(entry => `
      <article class="exp-item">
        <div class="exp-head">
          <div>
            <span class="exp-role">${escapeHtml(entry.role)}</span>
            <span class="exp-company"> · ${escapeHtml(entry.company)} (${escapeHtml(entry.location)})</span>
          </div>
          <span class="exp-period">${escapeHtml(entry.period)}</span>
        </div>
        <ul class="bullets">
          ${splitSentences(entry.summary).map(sentence => `<li>${escapeHtml(sentence)}</li>`).join('')}
        </ul>
      </article>`).join('')}
    </section>

    <section aria-label="Proyectos propios">
      <h2>Proyectos propios · Producto e IA</h2>
      <div class="projects-grid">
        <article class="project-box">
          <div class="project-head">
            <span class="project-name">${escapeHtml(butipunt.canonicalName)} (${escapeHtml(butipunt.status)})</span>
            <a class="project-link" href="${escapeHtml(butipunt.website)}">butipunt.mteixido.dev</a>
          </div>
          <p class="project-stack">${escapeHtml(butipunt.stack.join(' · '))}</p>
          <p class="project-desc">${escapeHtml(butipunt.teaser)} ${escapeHtml(butipunt.proof)}</p>
        </article>
        <article class="project-box">
          <div class="project-head">
            <span class="project-name">${escapeHtml(ainkii.canonicalName)} (${escapeHtml(ainkii.status)})</span>
            <a class="project-link" href="${escapeHtml(ainkii.website)}">ainkii.mteixido.dev</a>
          </div>
          <p class="project-stack">${escapeHtml(ainkii.stack.join(' · '))}</p>
          <p class="project-desc">${escapeHtml(ainkii.teaser)} ${escapeHtml(ainkii.availability)}</p>
        </article>
      </div>
    </section>

    <section aria-label="Competencias y stack">
      <h2>Competencias y stack</h2>
      <div class="skills">
        ${skillRows.map(([label, items]) => `<p class="skill-row"><strong>${escapeHtml(label)}:</strong> ${escapeHtml(items)}</p>`).join('')}
      </div>
    </section>

    <div class="bottom-grid">
      <section aria-label="Formación">
        <h2>Formación</h2>
        <p class="edu-item">
          <strong>${escapeHtml(education.qualification)}</strong> — ${escapeHtml(education.institution)} (${education.startYear}–${education.endYear}). ${escapeHtml(education.context)}
        </p>
        <p class="edu-item">
          <strong>Generative AI Engineering with LLMs</strong> — IBM / Coursera (En curso). Fundamentos técnicos de LLMs (Transformers, LoRA/QLoRA, SFT, Reward Modeling y RAG). Cuaderno y laboratorios públicos en <a href="https://mteixido.dev/genai/">mteixido.dev/genai/</a>.
        </p>
      </section>

      <section aria-label="Idiomas">
        <h2>Idiomas</h2>
        <ul class="lang-list">
          ${languages.map(lang => `<li><strong>${escapeHtml(lang.language)}:</strong> ${escapeHtml(lang.level)}</li>`).join('')}
        </ul>
      </section>
    </div>
  </main>
</body>
</html>`
}

const main = async () => {
  const profile = await loadProfile()
  const browser = await chromium.launch()
  try {
    // 1. Render public/og-card.png from public/og-card.svg
    const ogPage = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
    const svgSource = readFileSync(join(root, 'public/og-card.svg'), 'utf8')
    await ogPage.setContent(`<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#F3F2EE">${svgSource}</body></html>`, { waitUntil: 'load' })
    await ogPage.screenshot({ path: join(root, 'public/og-card.png'), type: 'png' })
    await ogPage.close()

    // 2. Render public/cv-marc-teixido.pdf as a single-page A4 ATS-friendly PDF
    const cvPage = await browser.newPage({ viewport: { width: 794, height: 1123 } })
    await cvPage.setContent(buildCvHtml(profile), { waitUntil: 'load' })
    await cvPage.evaluate(() => document.fonts.ready)
    const metrics = await cvPage.evaluate(() => {
      const sheet = document.querySelector('.sheet')
      return {
        scrollHeight: document.documentElement.scrollHeight,
        sheetScrollHeight: sheet?.scrollHeight ?? 0,
        sheetClientHeight: sheet?.clientHeight ?? 0,
      }
    })
    if (metrics.scrollHeight > 1126 || metrics.sheetScrollHeight > metrics.sheetClientHeight + 2) {
      throw new Error(`CV overflows a single A4 page (${JSON.stringify(metrics)})`)
    }
    const pdfBuffer = await cvPage.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    })
    writeFileSync(join(root, 'public/cv-marc-teixido.pdf'), pdfBuffer)
    await cvPage.close()

    console.log(JSON.stringify({
      ogCard: 'public/og-card.png',
      cvPdf: 'public/cv-marc-teixido.pdf',
      cvBytes: pdfBuffer.length,
      cvScrollHeightPx: metrics.scrollHeight,
    }, null, 2))
  } finally {
    await browser.close()
  }
}

await main()
