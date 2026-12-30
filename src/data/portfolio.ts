export const PROFILE_SOURCE_ID = 'profile-2026-12-25' as const
export const PROJECT_SOURCE_ID = 'public-projects-2026-12-25' as const

export type ProfileFact = {
  label: string
  value: string
  context: string
}

export type Experience = {
  id: string
  company: string
  role: string
  startDate: string
  endDate: string | null
  period: string
  location: string
  summary: string
  sourceId: typeof PROFILE_SOURCE_ID
}

export type ProjectMotionChapter = {
  time: number
  label: string
}

export type Project = {
  id: 'ainkii' | 'butipunt'
  canonicalName: string
  aliases: string[]
  category: string
  status: string
  availability: string
  website: string
  websiteLabel: string
  logo: { src: string; width: number; height: number }
  motion: {
    video: string
    poster: string
    durationSeconds: number
    summary: string
    chapters: ProjectMotionChapter[]
  }
  href: string
  teaser: string
  description: string
  focus: string
  tags: string[]
  stack: string[]
  proof: string
  audience: string
  model: string[]
  capabilities: string[]
  principle: string
  sourceId: typeof PROJECT_SOURCE_ID
}

export type ProfessionalProfile = {
  source: {
    id: typeof PROFILE_SOURCE_ID
    reviewedAt: string
    visibility: 'public'
    authority: string
  }
  identity: {
    fullName: string
    displayName: string
    location: string
    availability: string
    focus: string
    headline: string
    positioning: string
    summary: string
    aboutIntro: string
    seo: {
      title: string
      description: string
      imageAlt: string
    }
  }
  facts: ProfileFact[]
  capabilities: string[]
  experience: Experience[]
  education: {
    qualification: string
    institution: string
    startYear: number
    endYear: number
    context: string
  }
  languages: Array<{
    language: string
    level: string
    context: string
  }>
  projects: Project[]
  contacts: {
    email: string
    phone: string
    linkedin: string
    cvPdf: string
    cvFilename: string
  }
  knowledgePolicy: {
    unknownAnswer: string
    rules: string[]
  }
}

export const professionalProfile: ProfessionalProfile = {
  source: {
    id: PROFILE_SOURCE_ID,
    reviewedAt: '2026-12-25',
    visibility: 'public',
    authority: 'Fuente factual revisada con Marc Teixidó Rosauro.',
  },
  identity: {
    fullName: 'Marc Teixidó Rosauro',
    displayName: 'Marc Teixidó',
    location: 'Balaguer, Lleida',
    availability: 'Remoto · Híbrido Barcelona · Lleida',
    focus: 'Producto · Negocio · IA aplicada',
    headline: 'Technical Product Manager (IoT) · Producto digital, cloud e IA aplicada',
    positioning: 'Technical Product Manager (IoT) con base de ingeniería en Python, experiencia en entornos multicloud y enfoque práctico en IA aplicada',
    summary: 'Con base real de ingeniería en Python e IoT, lidero producto digital multiplataforma e infraestructura multicloud conectando negocio, métricas y criterio técnico, apoyándome en flujos modernos de IA y agentes para validar y construir soluciones con rapidez.',
    aboutIntro: 'Venir del código me permite priorizar con criterio realista, medir el coste técnico de cada decisión y apoyarme en la IA para pasar antes de la idea a algo usable.',
    seo: {
      title: 'Marc Teixidó — Technical Product Manager (IoT) · Producto, cloud e IA aplicada',
      description: 'Technical Product Manager (IoT) con base de ingeniería en Python, producto multiplataforma, infraestructura multicloud y enfoque práctico en IA aplicada.',
      imageAlt: 'Marc Teixidó — Technical Product Manager (IoT) especializado en producto digital, arquitectura multicloud e IA aplicada.',
    },
  },
  facts: [
    {
      label: 'Producto y negocio',
      value: 'Roadmap y métricas',
      context: 'Definición de roadmap, descubrimiento y priorización de producto desde métricas de uso, observabilidad y objetivos de dirección, negocio y distribuidores.',
    },
    {
      label: 'Base técnica y cloud',
      value: 'Cloud y criterio técnico',
      context: 'Base en desarrollo Python/Django, gestión directa de infraestructura multicloud, revisión técnica en TypeScript (Angular/NestJS) y despliegues multiplataforma.',
    },
    {
      label: 'IA aplicada y prototipado',
      value: 'LLMs y agentes',
      context: 'Uso avanzado de modelos, agentes de desarrollo y automatización para diseñar, prototipar y llevar a producción productos reales con rapidez.',
    },
  ],
  capabilities: [
    'Roadmap y descubrimiento',
    'Métricas y observabilidad',
    'Infraestructura multicloud',
    'Python · FastAPI · Django',
    'TypeScript (Angular / NestJS)',
    'Astro',
    'IoT y MQTT',
    'LLMs y flujos agénticos',
  ],
  experience: [
    {
      id: 'current-it-projects',
      company: 'Taurus Research & Development',
      role: 'Technical Product Manager (IoT)',
      startDate: '2025-06',
      endDate: null,
      period: 'Jun 2025 — Actualidad',
      location: 'Cataluña',
      summary: 'Propongo y lidero el roadmap de un producto IoT multiplataforma (web, app móvil, cloud y firmware), alineando prioridades entre dirección, áreas de negocio y distribuidores internacionales. Analizo métricas de uso y observabilidad del sistema para detectar oportunidades de mejora, priorizar el backlog y validar decisiones de producto. Traduzco necesidades de negocio en especificaciones técnicas acotadas, reviso arquitectura e implementaciones en TypeScript (Angular y NestJS) y asumo los despliegues en producción. Gestiono la infraestructura multicloud del producto; lideré su modernización y estandarización con Terraform, la actualización de dependencias críticas y la auditoría de ciberseguridad del sistema. Diseño e implanto flujos con IA para automatizar y mejorar procesos.',
      sourceId: PROFILE_SOURCE_ID,
    },
    {
      id: 'mcsystems',
      company: 'MCSystems',
      role: 'Ingeniero de software full-stack',
      startDate: '2022-09',
      endDate: '2025-06',
      period: 'Sep 2022 — Jun 2025',
      location: 'Cataluña',
      summary: 'Único desarrollador interno de la startup, colaborando directamente con dirección para definir y construir la evolución técnica de la plataforma IoT. Lideré la migración de la plataforma interna (CRM y ERP en Python y Django con procesos asíncronos en Celery y RabbitMQ), asumiendo despliegues y entornos de pruebas y producción. Diseñé e integré la arquitectura de ingesta MQTT para sensores IoT dentro de la plataforma. Desarrollé paneles de seguimiento y modelos estadísticos predictivos sobre datos de consumo para anticipar reposiciones y planificar entregas en granjas, aportando un argumento comercial clave para grandes integradoras.',
      sourceId: PROFILE_SOURCE_ID,
    },
  ],
  education: {
    qualification: 'Grado en Ingeniería Electrónica Industrial y Automática',
    institution: 'Universitat de Lleida',
    startYear: 2018,
    endYear: 2022,
    context: 'Base transversal en ingeniería, programación y comunicaciones. Orienté las optativas hacia el Internet de las Cosas (IoT), la programación y los sistemas conectados.',
  },
  languages: [
    { language: 'Catalán', level: 'Nativo', context: '' },
    { language: 'Español', level: 'Nativo', context: '' },
    { language: 'Inglés', level: 'Uso profesional técnico', context: 'Reuniones técnicas, documentación y comunicación habitual con equipos y distribuidores internacionales.' },
  ],
  projects: [
    {
      id: 'butipunt',
      canonicalName: 'ButiPunt',
      aliases: [],
      category: 'Producto web en producción',
      status: 'Disponible',
      availability: 'Aplicación pública y gratuita. Validada en directo en un torneo presencial de 100 personas en Granyena de les Garrigues.',
      website: 'https://butipunt.mteixido.dev/',
      websiteLabel: 'Abrir ButiPunt',
      logo: { src: '/media/projects/butipunt-logo.svg', width: 320, height: 100 },
      motion: {
        video: '/media/projects/butipunt-demo.webm',
        poster: '/media/projects/butipunt-poster.webp',
        durationSeconds: 14,
        summary: 'Recorrido animado de ButiPunt: alta de parejas sin registro, anotación de resultados con empates, clasificación en directo por victorias, diferencia y puntos a favor, y proyección de mesas a pantalla completa.',
        chapters: [
          { time: 0, label: '01 · Preparación' },
          { time: 3.3, label: '02 · Mesas y clasificación' },
          { time: 8.2, label: '03 · Proyección en sala' },
          { time: 11.4, label: '04 · Validado en directo' },
        ],
      },
      href: '/proyectos/butipunt/',
      teaser: 'He diseñado y construido una aplicación web sin registro para organizar torneos presenciales de butifarra: parejas, mesas, rondas, resultados y clasificación con guardado local.',
      description: 'He diseñado y construido ButiPunt para llevar la organización de un torneo presencial de butifarra de principio a fin. Reúne parejas, mesas, rondas y clasificación en directo mientras las partidas se juegan en la mesa.',
      focus: 'El juego, en la mesa. El torneo, organizado.',
      tags: ['Astro (client-side)', 'Sin backend ni registro', 'Guardado local'],
      stack: ['Astro (client-side)', 'Sin backend', 'Guardado local'],
      proof: 'Utilizada en producción en un torneo presencial de 100 personas en Granyena de les Garrigues.',
      audience: 'Personas que organizan torneos presenciales de butifarra por parejas.',
      model: ['Parejas', 'Rondas', 'Resultados', 'Clasificación'],
      capabilities: [
        'Crear un torneo con nombre, número de rondas y los dos jugadores de cada pareja, con guardado automático en el navegador.',
        'Sortear la primera ronda, ajustar emparejamientos si hace falta y proyectar las mesas asignadas a pantalla completa.',
        'Anotar y confirmar resultados (incluidos empates), corregir los de la ronda actual y consultar rondas anteriores.',
        'Actualizar la clasificación en directo por victorias, diferencia de puntos y puntos totales a favor para preparar las siguientes rondas.',
      ],
      principle: 'Las partidas se juegan en la mesa; la aplicación lleva la organización.',
      sourceId: PROJECT_SOURCE_ID,
    },
    {
      id: 'ainkii',
      canonicalName: 'Ainkii',
      aliases: ['Ainki'],
      category: 'Producto educativo con IA',
      status: 'En desarrollo',
      availability: 'Presentación y demo públicas. Aplicación interna en desarrollo, todavía sin acceso público.',
      website: 'https://ainkii.mteixido.dev/',
      websiteLabel: 'Ver presentación y demo',
      logo: { src: '/media/projects/ainkii-logo.svg', width: 320, height: 100 },
      motion: {
        video: '/media/projects/ainkii-demo.webm',
        poster: '/media/projects/ainkii-poster.webp',
        durationSeconds: 14,
        summary: 'Recorrido animado de Ainkii: lectura del temario con requisitos previos, práctica con tarjetas vinculadas, estadísticas de constancia de 16 semanas e IA editorial con revisión docente obligatoria.',
        chapters: [
          { time: 0, label: '01 · Temario conectado' },
          { time: 3.5, label: '02 · Tarjetas y constancia' },
          { time: 7.4, label: '03 · IA editorial + revisión' },
          { time: 11.6, label: '04 · Control humano' },
        ],
      },
      href: '/proyectos/ainkii/',
      teaser: 'Diseño y construyo una plataforma educativa que conecta contenidos, tarjetas de práctica y seguimiento del aprendizaje para alumnos y academias, con IA editorial bajo revisión docente.',
      description: 'Diseño y construyo Ainkii para conectar lo que una academia enseña con lo que sus alumnos comprenden y practican: temarios estructurados con requisitos, tarjetas vinculadas y seguimiento real del aprendizaje.',
      focus: 'Entender, practicar y reconocer el avance.',
      tags: ['Astro · FastAPI / Python', 'IA editorial', 'Revisión docente'],
      stack: ['Astro', 'FastAPI', 'Python'],
      proof: 'Presentación y demostración pública del flujo editorial asistido por IA con control humano.',
      audience: 'Alumnos que estudian con su academia y docentes que preparan y acompañan ese recorrido.',
      model: ['Temarios', 'Temas', 'Conocimientos', 'Tarjetas de aprendizaje'],
      capabilities: [
        'Organizar temarios en temas y conocimientos conectados mediante relaciones y prerrequisitos que guían el orden de estudio.',
        'Desbloquear tarjetas de práctica al leer cada conocimiento y sus requisitos, priorizando el repaso según resultados y fechas.',
        'Seguir la constancia con lecturas, tarjetas practicadas, precisión y mapa de actividad de 16 semanas, además de conversaciones contextuales.',
        'Generar borradores desde PDF, vídeo y plantillas, auditar el curso para proponer mejoras y revisar cada cambio antes de aplicarlo.',
      ],
      principle: 'El profesor decide los cambios.',
      sourceId: PROJECT_SOURCE_ID,
    },
  ],
  contacts: {
    email: '0865marc@gmail.com',
    phone: '+34 689 654 818',
    linkedin: 'https://linkedin.com/in/marc-teixid%C3%B3-rosauro',
    cvPdf: '/cv-marc-teixido.pdf',
    cvFilename: 'Marc-Teixido-CV.pdf',
  },
  knowledgePolicy: {
    unknownAnswer: 'Ese dato no consta en el perfil público de Marc.',
    rules: [
      'Responder únicamente con hechos presentes en esta fuente pública.',
      'No inferir empresas, tecnologías, cifras, resultados o certificaciones no acreditadas.',
      'Usar Ainkii como nombre canónico y tratar Ainki únicamente como alias histórico.',
      'No presentar el inglés como nativo o bilingüe.',
      'No elevar el posicionamiento a investigador en IA, CTO o consultor sénior de IA.',
      'No exponer infraestructura privada ni detalles internos de operación de Taurus.',
    ],
  },
}

export const experience = professionalProfile.experience
export const projects = professionalProfile.projects
