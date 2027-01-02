import { describe, expect, it } from 'vitest'
import { PROFILE_SOURCE_ID, PROJECT_SOURCE_ID, professionalProfile } from '../../src/data/portfolio'
import { AI_PRACTICE_REV, IA_ROUTE, aiPractice } from '../../src/data/aiPractice'
import { genaiAudioExplainers } from '../../src/data/genaiAudioExplainers'
import { publishedCourses } from '../../src/data/learningCourses'

describe('professional profile source', () => {
  it('keeps the approved Technical Product Manager identity and positioning', () => {
    expect(professionalProfile.identity).toMatchObject({
      fullName: 'Marc Teixidó Rosauro',
      location: 'Balaguer, Lleida',
      availability: 'Remoto · Híbrido Barcelona · Lleida',
      focus: 'Producto · Negocio · IA aplicada',
      headline: 'Technical Product Manager (IoT) · Producto digital, cloud e IA aplicada',
      positioning: 'Technical Product Manager (IoT) con base de ingeniería en Python, experiencia en entornos multicloud y enfoque práctico en IA aplicada',
      seo: {
        title: 'Marc Teixidó — Technical Product Manager (IoT) · Producto, cloud e IA aplicada',
        description: 'Technical Product Manager (IoT) con base de ingeniería en Python, producto multiplataforma, infraestructura multicloud y enfoque práctico en IA aplicada.',
        imageAlt: 'Marc Teixidó — Technical Product Manager (IoT) especializado en producto digital, arquitectura multicloud e IA aplicada.',
      },
    })
    expect(professionalProfile.source.id).toBe(PROFILE_SOURCE_ID)
    expect(professionalProfile.facts).toHaveLength(3)
    expect(professionalProfile.facts.map(fact => fact.label)).toEqual([
      'Producto y negocio',
      'Base técnica y cloud',
      'IA aplicada y prototipado',
    ])
    expect(professionalProfile.capabilities).toEqual(expect.arrayContaining([
      'Infraestructura multicloud',
      'Python · FastAPI · Django',
      'LLMs y flujos agénticos',
    ]))
  })

  it('keeps the authorized current role and public previous stage', () => {
    expect(professionalProfile.experience.map(entry => [entry.company, entry.startDate, entry.endDate, entry.period])).toEqual([
      ['Taurus Research & Development', '2025-06', null, 'Jun 2025 — Actualidad'],
      ['MCSystems', '2022-09', '2025-06', 'Sep 2022 — Jun 2025'],
    ])
    expect(professionalProfile.experience[0]).toMatchObject({
      role: 'Technical Product Manager (IoT)',
      location: 'Cataluña',
    })
    expect(professionalProfile.experience[0].summary).toContain('multicloud')
    expect(professionalProfile.experience[0].summary).toContain('Terraform')
    expect(professionalProfile.experience[0].summary).toContain('TypeScript (Angular y NestJS)')
    expect(professionalProfile.experience[0].summary).toContain('automatizar y mejorar procesos')
    expect(professionalProfile.experience[0].summary).not.toContain('incluido TypeScript')
    expect(professionalProfile.experience[0].summary).toContain('métricas de uso y observabilidad')
    expect(professionalProfile.experience[1]).toMatchObject({
      role: 'Ingeniero de software full-stack',
      location: 'Cataluña',
    })
    expect(professionalProfile.experience[1].summary).toContain('MQTT')
    expect(professionalProfile.experience[1].summary).toContain('Único desarrollador interno')
    expect(professionalProfile.experience[1].summary).toContain('grandes integradoras')
    expect(professionalProfile.experience.every(entry => entry.sourceId === PROFILE_SOURCE_ID)).toBe(true)
  })

  it('distinguishes the public ButiPunt app from the Ainkii landing', () => {
    expect(professionalProfile.projects.map(project => project.id)).toEqual(['butipunt', 'ainkii'])
    const [butipunt, ainkii] = professionalProfile.projects
    expect(ainkii.canonicalName).toBe('Ainkii')
    expect(ainkii.aliases).toContain('Ainki')
    expect(ainkii.model).toEqual(['Temarios', 'Temas', 'Conocimientos', 'Tarjetas de aprendizaje'])
    expect(ainkii.status).toBe('En desarrollo')
    expect(ainkii.stack).toEqual(['Astro', 'FastAPI', 'Python'])
    expect(ainkii).toMatchObject({
      href: '/proyectos/ainkii/',
      website: 'https://ainkii.mteixido.dev/',
      availability: 'Presentación y demo públicas. Aplicación interna en desarrollo, todavía sin acceso público.',
    })
    expect(butipunt).toMatchObject({
      canonicalName: 'ButiPunt',
      status: 'Disponible',
      href: '/proyectos/butipunt/',
      website: 'https://butipunt.mteixido.dev/',
    })
    expect(butipunt.stack).toContain('Astro (client-side)')
    expect(butipunt.availability).toContain('100 personas en Granyena de les Garrigues')
    expect(professionalProfile.projects.every(project => project.sourceId === PROJECT_SOURCE_ID)).toBe(true)
  })

  it('does not reintroduce removed employment or agent details', () => {
    const publicEntities = JSON.stringify({
      identity: professionalProfile.identity,
      facts: professionalProfile.facts,
      capabilities: professionalProfile.capabilities,
      experience: professionalProfile.experience,
      projects: professionalProfile.projects,
    })
    for (const removedDetail of ['Oliana', '3 distribuidores', '20–25 servicios', 'Android embebido', 'Grafana', 'Prometheus', 'Telegram', 'Hetzner', '24/7', 'Hermes']) {
      expect(publicEntities).not.toContain(removedDetail)
    }
  })

  it('keeps education, language limits and recruiter contacts explicit', () => {
    expect(professionalProfile.education).toMatchObject({
      institution: 'Universitat de Lleida',
      startYear: 2018,
      endYear: 2022,
    })
    expect(professionalProfile.languages).toEqual(expect.arrayContaining([
      expect.objectContaining({ language: 'Catalán', level: 'Nativo' }),
      expect.objectContaining({ language: 'Español', level: 'Nativo' }),
      expect.objectContaining({ language: 'Inglés', level: 'Uso profesional técnico' }),
    ]))
    expect(professionalProfile.contacts.phone).toBe('+34 689 654 818')
    expect(professionalProfile.contacts.cvPdf).toBe('/cv-marc-teixido.pdf')
    expect(professionalProfile.contacts.cvFilename).toBe('Marc-Teixido-CV.pdf')
  })
})

describe('ai practice source', () => {
  it('exposes interactive /ia/ T3 Code topology, Grok Bot input, task router, 4 real theses, experiments and prompts', () => {
    expect(aiPractice.rev).toBe(AI_PRACTICE_REV)
    expect(aiPractice.route).toBe(IA_ROUTE)
    expect(aiPractice.heroSpecs).toHaveLength(4)
    expect(aiPractice.topologyNodes.map(node => [node.id, node.name])).toEqual([
      ['t3code', 'T3 Code'],
      ['marc', 'Sesión directa (Marc)'],
      ['grok-bot', 'Grok Bot'],
      ['gcp', 'coding-vps'],
      ['t3os', 't3os-agents'],
      ['local', 'local-dev'],
    ])
    expect(aiPractice.harnessPool.map(item => [item.harness, item.model])).toEqual([
      ['Antigravity', 'Gemini Neon'],
      ['Codex', 'Astra 6.3'],
      ['OpenCode', 'Astra 6.3'],
      ['Claude Code', 'Opus 5.6'],
    ])
    expect(aiPractice.separationNote).not.toContain('Taurus')
    expect(aiPractice.theses).toHaveLength(4)
    expect(aiPractice.blenderShowcase.steps.map(step => step.id)).toEqual([
      'mesh',
      'sculpt',
      'materials',
      'lighting',
    ])
    expect(aiPractice.genaiPipelineShowcase.video).toBe('/media/ia/genai-pipeline-demo.webm')
    expect(aiPractice.genaiPipelineShowcase.poster).toBe('/media/ia/genai-pipeline-poster.webp')
    expect(aiPractice.genaiPipelineShowcase.durationSeconds).toBe(40)
    expect(aiPractice.genaiPipelineShowcase.steps.map(step => step.id)).toEqual([
      'transcript',
      'elevenlabs',
      'slides',
      'published',
    ])
    expect(genaiAudioExplainers.map(item => item.id)).toEqual(publishedCourses.map(course => course.id))
    for (const explainer of genaiAudioExplainers) {
      expect(explainer.expCode).toBe('EXP-02')
      expect(explainer.sourceHref).toBe(`/genai/${explainer.courseId}/`)
      expect(explainer.audio).toBe(`/media/ia/genai-${explainer.courseId}-explainer.mp3`)
      expect(explainer.voice.provider).toBe('ElevenLabs')
      expect(explainer.disclosure).toContain('Voz sintética')
      expect(explainer.scenes.length).toBeGreaterThanOrEqual(5)
      expect(explainer.cues.length).toBeGreaterThanOrEqual(10)
      expect(explainer.durationSeconds).toBeGreaterThan(30)
      expect(explainer.envelopeFps).toBeGreaterThanOrEqual(10)
      expect(explainer.envelope.length).toBeGreaterThan(300)
      expect(explainer.cues.every((cue, idx, arr) => idx === 0 || cue.start >= arr[idx - 1].start)).toBe(true)
    }
    expect(aiPractice.prompts).toHaveLength(6)
    for (const id of ['ci-speedup', 'cost-latency-hunt', 'pr-issue-triage', 'test-purge', 'slop-audit', 'ci-regression-guardrails']) {
      expect(aiPractice.prompts.some(prompt => prompt.id === id)).toBe(true)
    }
    const serialized = JSON.stringify(aiPractice)
    for (const forbidden of ['Oliana', 'Hetzner', 'Telegram', '24/7', 'Hermes', 'ChatGPT', 'GPT-4', 'GPT-5', 'portfolio.mybrawl.io', 'hp-victus']) {
      expect(serialized).not.toContain(forbidden)
    }
  })
})
