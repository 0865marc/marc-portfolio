import type { APIRoute } from 'astro'
import { professionalProfile } from '../data/portfolio'
import { learningCourses, specializationUrl } from '../data/learningCourses'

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
    `- Cuaderno técnico y laboratorios interactivos publicados (${publishedCourses.length}/${learningCourses.length} cursos): ${origin}/genai/`,
    ...publishedCourses.map((course, index) => `  - Curso ${String(index + 1).padStart(2, '0')} (${course.statusLabel}): ${course.title} (${origin}/genai/#${course.id})`),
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
    '## Rutas del sitio',
    `- Portfolio principal: ${origin}/`,
    `- CV descargable (PDF): ${origin}${contacts.cvPdf}`,
    `- Ainkii: ${origin}/proyectos/ainkii/`,
    `- ButiPunt: ${origin}/proyectos/butipunt/`,
    `- Cuaderno y laboratorios GenAI: ${origin}/genai/`,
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
