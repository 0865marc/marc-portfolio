import type { APIRoute } from 'astro'
import { professionalProfile } from '../data/portfolio'
import { learningCourses, specializationUrl } from '../data/learningCourses'
import { aiPractice } from '../data/aiPractice'

export const prerender = true

export const GET: APIRoute = ({ site }) => {
  const origin = (site ?? new URL('https://mteixido.dev')).href.replace(/\/$/, '')
  const { identity, facts, capabilities, experience, education, languages, projects, contacts, knowledgePolicy } = professionalProfile
  const publishedCourses = learningCourses.filter(course => course.available)

  const lines = [
    `# ${identity.fullName}`,
    '',
    `> ${identity.headline} · ${identity.availability}`,
    '',
    identity.summary,
    '',
    identity.aboutIntro,
    '',
    '## Identidad y posicionamiento',
    `- Nombre completo: ${identity.fullName}`,
    `- Ubicación base: ${identity.location}`,
    `- Modalidad: ${identity.availability}`,
    `- Enfoque: ${identity.focus}`,
    `- Posicionamiento: ${identity.positioning}`,
    ...facts.map(fact => `- ${fact.label} (${fact.value}): ${fact.context}`),
    '',
    '## Capacidades y stack',
    `- ${capabilities.join(' · ')}`,
    '',
    '## Trayectoria profesional',
    ...experience.flatMap(entry => [
      `### ${entry.role} — ${entry.company} (${entry.period})`,
      entry.summary,
      '',
    ]),
    '## Formación',
    `- ${education.qualification} — ${education.institution} (${education.startYear}–${education.endYear}). ${education.context}`,
    `- Especialización en curso: Generative AI Engineering with LLMs (IBM / Coursera, ${specializationUrl}).`,
    `- Cuaderno técnico en subrutas con animaciones Canvas 2.5D narradas publicado (${publishedCourses.length}/${learningCourses.length} cursos): ${origin}/genai/`,
    ...publishedCourses.map((course, index) => `  - Curso ${String(index + 1).padStart(2, '0')} (${course.statusLabel}): ${course.title} (${origin}${course.href})`),
    '',
    '## Idiomas',
    ...languages.map(lang => `- ${lang.language} (${lang.level})${lang.context ? `: ${lang.context}` : ''}`),
    '',
    '## Proyectos personales',
    ...projects.flatMap(project => [
      `### ${project.canonicalName} (${project.status})`,
      `- Categoría: ${project.category}`,
      `- Stack: ${project.stack.join(', ')}`,
      `- Ficha en portfolio: ${origin}${project.href}`,
      `- Web pública: ${project.website}`,
      `- Disponibilidad y validación: ${project.availability}`,
      `- Descripción: ${project.description}`,
      `- Principio: ${project.principle}`,
      '',
    ]),
    '## Cómo trabajo con IA (/ia/)',
    `- Enfoque (${aiPractice.rev}): ${aiPractice.subtitle}`,
    `- Topología remota personal (ajena a la infraestructura y operativa de sus experiencias profesionales): T3 Code como backend/engine central alimentado por sesiones directas de Marc y de forma autónoma por su setup de Grok Bot (PRs, correos, tareas periódicas, feedback de usuarios). Desde T3 Code gestiona suscripciones y harnesses para decidir por tarea qué entorno (coding-vps en GCP, t3os-agents con t3os o local-dev, conectados vía Tailscale, fallback T3 Connect y enlaces Full access hacia t3os-agents), qué harness y qué modelo utilizar.`,
    `- Nodos documentados en /ia/: ${aiPractice.topologyNodes.map(node => `${node.name} (${node.badge})`).join(' · ')}.`,
    `- Stack de agentes actual (${aiPractice.rev}): Antigravity con Gemini Neon como agente principal; delegación en Codex u OpenCode (Astra 6.3 reutilizando suscripciones activas) y ocasionalmente Claude Code (Opus 5.6).`,
    `- Experimentos IA (/ia/#experimentos): EXP-01 captura real en Blender 5.0.1 dirigido por MCP JSON-RPC (malla base → esculpido MatCap → Principled BSDF en EEVEE → iluminación de estudio sobre el busto 3D de portada) y EXP-02 demostración narrada en 4 fases (Canvas 2.5D + voz de ElevenLabs al pulsar Play) que explica el flujo genérico de texto técnico → guion doble → TTS con timestamps → animación sincronizada, hoy desplegado en vivo en Canvas 2.5D (60 fps) en las ${publishedCourses.length} subrutas publicadas de /genai/ (Cursos 01–05).`,
    `- Tesis clave: ${aiPractice.theses.map(thesis => thesis.title).join(' / ')}`,
    `- Ficha completa: ${origin}${aiPractice.route}`,
    '',
    '## Rutas del sitio',
    `- Portfolio principal: ${origin}/`,
    `- CV descargable (PDF): ${origin}${contacts.cvPdf}`,
    `- Cómo trabajo con IA: ${origin}${aiPractice.route}`,
    `- Ainkii: ${origin}/proyectos/ainkii/`,
    `- ButiPunt: ${origin}/proyectos/butipunt/`,
    `- Cuaderno técnico GenAI (índice y glosario completo): ${origin}/genai/`,
    ...publishedCourses.map(course => `- GenAI Curso ${course.number} (${course.shortTitle}): ${origin}${course.href}`),
    `- Colofón técnico: ${origin}/colophon/`,
    `- Mapa del sitio: ${origin}/sitemap.xml`,
    '',
    '## Contacto',
    `- Correo: ${contacts.email}`,
    `- LinkedIn: ${contacts.linkedin}`,
    `- CV en PDF: ${origin}${contacts.cvPdf}`,
    '',
    '## Política de precisión para asistentes y agentes',
    `- Si un dato no figura aquí: "${knowledgePolicy.unknownAnswer}"`,
    ...knowledgePolicy.rules.map(rule => `- ${rule}`),
    '',
  ]

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
