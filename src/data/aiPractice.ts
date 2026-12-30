export const AI_PRACTICE_REV = 'REV 2026-Q4' as const
export const IA_ROUTE = '/ia/' as const

export type TopologyNode = {
  id: 't3code' | 'gcp' | 't3os' | 'factory'
  step: string
  badge: string
  name: string
  shortRole: string
  headline: string
  summary: string
  whyRemote: string
  configNote: string
  tags: string[]
}

export type TaskMode = {
  id: 'spec' | 'build' | 'review' | 'factory'
  label: string
  primaryAgent: string
  delegated: string
  environment: string
  principle: string
}

export type RealThesis = {
  number: string
  tag: string
  title: string
  body: string
  footnote?: string
}

export type FactoryItem = {
  id: string
  name: string
  status: string
  accent: boolean
  stack: string
  summary: string
  href?: string
  linkLabel?: string
}

export type ConsolePrompt = {
  id: string
  category: 'producto' | 'ingenieria' | 'calidad'
  categoryLabel: string
  title: string
  why: string
  watchout: string
  prompt: string
}

export const aiPractice = {
  rev: AI_PRACTICE_REV,
  route: IA_ROUTE,
  title: 'Cómo trabajo con IA',
  subtitle:
    'El código nunca ha sido el moat; el producto sí. Así monto mis entornos remotos con agentes, estas son mis opiniones sin humo, lo que construyo con este setup y los prompts que de verdad reutilizo.',
  separationNote:
    'Setup personal y opiniones propias sobre mi forma de construir; no corresponde a la infraestructura ni a la operativa de ninguna de mis experiencias profesionales.',
  topologyNodes: [
    {
      id: 't3code',
      step: '01 · ORQUESTACIÓN',
      badge: 'SWEET SPOT',
      name: 'T3 Code',
      shortRole: 'Proyectos exploratorios y trabajo diario',
      headline: 'El sweet spot para proyectos no tan definidos',
      summary:
        'Multiplica mi productividad en el día a día gracias a funciones muy prácticas (hilos en paralelo, worktrees aislados, vista previa con anotaciones y delegación entre modelos/harnesses) para iterar especificaciones, revisar y optimizar sin perder contexto.',
      whyRemote:
        'Por seguridad y fluidez: elimina el riesgo de lectura o ejecución indeseada en mi máquina principal y evita convertir el portátil en un cuello de botella de aprobaciones constantes.',
      configNote:
        'Agente principal: Antigravity con Gemini Neon · Delegación y harnesses: principalmente Codex con Astra 6.3 y, ocasionalmente, Claude Code con Opus.',
      tags: ['Productividad diaria', 'Hilos paralelos', 'Delegación multi-harness'],
    },
    {
      id: 'gcp',
      step: '02 · CLOUD REMOTO',
      badge: 'GUARDRAILS',
      name: 'VM en GCP',
      shortRole: 'Ejecución remota aislada bajo demanda',
      headline: 'Rapidez y seguridad con permisos deterministas',
      summary:
        'Ejecuto los harnesses en una VM Linux remota con permisos acotados y guardrails deterministas: así el agente trabaja con autonomía real sin obligarme a vigilar cada aprobación en mi máquina.',
      whyRemote:
        'Resuelve el tradeoff clásico entre ir rápido y eliminar el riesgo de acceso o ejecución sobre el equipo principal, manteniendo reproducibilidad entre sesiones.',
      configNote:
        'Mismo stack: Antigravity con Gemini Neon como agente principal + Codex con Astra 6.3 y, ocasionalmente, Claude Code con Opus.',
      tags: ['Entorno Linux remoto', 'Permisos deterministas', 'Reproducible'],
    },
    {
      id: 't3os',
      step: '03 · HARDWARE DEDICADO',
      badge: 'MÁQUINA RECICLADA',
      name: 'Equipo con t3os',
      shortRole: 'Runner dedicado fuera del portátil',
      headline: 'Una máquina vieja convertida en puesto de agentes',
      summary:
        'Hardware reutilizado con t3os como entorno remoto dedicado para ejecutar tareas largas, compilaciones y pruebas de agentes sin frenar ni exponer mi máquina principal.',
      whyRemote:
        'Mantiene el mismo aislamiento de seguridad y ejecución remota, pero sobre hardware propio ya amortizado.',
      configNote:
        'Mismo stack: Antigravity con Gemini Neon como agente principal + Codex con Astra 6.3 y, ocasionalmente, Claude Code con Opus.',
      tags: ['Hardware reciclado', 'Aislamiento real', 'Sin exponer el portátil'],
    },
    {
      id: 'factory',
      step: '04 · ESCALA',
      badge: 'PROYECTOS LARGOS',
      name: 'Software Factory',
      shortRole: 'Flujos compartidos y verificación estricta',
      headline: 'Cuando el proyecto crece, el proceso es el multiplicador',
      summary:
        'Para proyectos largos, montar una software factory con metodologías definidas, permisos acotados, pasos de revisión/simulación y flujos compartidos entre desarrolladores aporta valor real.',
      whyRemote:
        'Combina autonomía en remoto con puertas deterministas de verificación antes de que nada llegue a producción.',
      configNote:
        'Optimizado para la tarea y el flujo en cuestión: crear benchmarks propios para decidir qué etapas aportan valor y qué combinación de modelo + harness rinde mejor en cada paso.',
      tags: ['Benchmarks por etapa', 'Simulación y revisión', 'Flujos compartidos'],
    },
  ] satisfies TopologyNode[],
  taskModes: [
    {
      id: 'spec',
      label: 'Especificación y diseño',
      primaryAgent: 'Antigravity · Gemini Neon',
      delegated: 'Codex (Astra 6.3) · ocasionalmente Claude Code (Opus)',
      environment: 'T3 Code + entorno remoto',
      principle:
        'Explicar bien el problema, pulir el diseño y desafiar supuestos antes de tocar código. Aquí es donde la comunicación clara con Gemini Neon marca más diferencia.',
    },
    {
      id: 'build',
      label: 'Implementación aislada',
      primaryAgent: 'Antigravity · Gemini Neon',
      delegated: 'Codex (Astra 6.3) · ocasionalmente Claude Code (Opus)',
      environment: 'VM en GCP o equipo con t3os',
      principle:
        'Ejecutar siempre en remoto con guardrails deterministas para iterar a alta velocidad sin riesgo sobre la máquina principal ni aprobar cada comando en local.',
    },
    {
      id: 'review',
      label: 'Revisión y optimización',
      primaryAgent: 'Antigravity · Gemini Neon (orquestador)',
      delegated: 'Codex (Astra 6.3) · ocasionalmente Claude Code (Opus)',
      environment: 'Hilo independiente en T3 Code',
      principle:
        'Delegar la auditoría y optimización a Codex con Astra 6.3 (y ocasionalmente Claude Code con Opus) para romper sesgos y detectar fallos de producto, rendimiento o bordes.',
    },
    {
      id: 'factory',
      label: 'Proyecto largo (Factory)',
      primaryAgent: 'Flujo compartido entre devs',
      delegated: 'Benchmarks por etapa (combinación óptima modelo + harness)',
      environment: 'Remoto + pasos de revisión y simulación',
      principle:
        'Optimizar cada flujo con datos: crear benchmarks propios para validar si una etapa extra o una combinación concreta de modelo y harness aporta valor real.',
    },
  ] satisfies TaskMode[],
  theses: [
    {
      number: '01',
      tag: 'PRODUCTO · ACCOUNTABILITY · AGENCY',
      title: 'El código nunca ha sido el moat; el producto sí.',
      body:
        'Esta distinción ha quedado en evidencia y cambia qué habilidades pesan más: accountability, agency y excelencia. A medida que escribir código se commoditiza, la ventaja real pasa a ser obsesionarse con la calidad del producto, tener criterio propio y asumir la responsabilidad de iterar y pulir hasta el mínimo detalle.',
    },
    {
      number: '02',
      tag: 'REMOTO · GUARDRAILS DETERMINISTAS',
      title: 'Los harnesses deberían ejecutarse siempre en remoto.',
      body:
        'Correr agentes en tu máquina te obliga a vigilar cada aprobación y expone tu equipo local a riesgos de lectura o ejecución. Llevarlos a un entorno remoto con permisos y guardrails deterministas ofrece el mejor equilibrio entre rapidez y seguridad. Para proyectos largos, una software factory con metodologías, revisión/simulación y flujos compartidos entre devs aporta valor; para proyectos menos definidos, un setup remoto con T3 Code es el sweet spot.',
    },
    {
      number: '03',
      tag: 'MODELO PRINCIPAL · REV 2026-Q4',
      title: 'Gemini Neon es hoy el mejor modelo para trabajar día a día.',
      body:
        'Puede haber alternativas más inteligentes en benchmarks, pero en mi experiencia es el modelo con el que resulta más fácil comunicarse, el que mejor ataca un problema sin distraerse ni irse por las ramas y con mejor capacidad de optimización. Lo uso en Antigravity como agente principal para explicar tareas e iterar especificaciones y diseño, y delego principalmente en Codex con Astra 6.3 (y ocasionalmente Claude Code con Opus) para revisar y optimizar.',
      footnote: 'Stack actual (REV 2026-Q4): Antigravity + Gemini Neon · Codex + Astra 6.3 · ocasionalmente Claude Code + Opus.',
    },
    {
      number: '04',
      tag: 'TASTE · INICIATIVA · ZONA DE CONFORT',
      title: 'Sin «taste» ni iniciativa acabas haciendo lo mismo que el 95 %.',
      body:
        'Cada mes los límites de lo que parecía imposible se desplazan un poco más y cuesta seguir el rastro. La única forma de no quedarse atrás es probar, experimentar, crear y salir de la zona de confort para intentar cosas que antes ni te planteabas. Sin criterio estético y de producto —ese «taste»— es muy fácil acabar entregando resultados genéricos sin diferenciarte. «my brawlio» nace justo de ahí.',
    },
  ] satisfies RealThesis[],
  factoryItems: [
    {
      id: 'butipunt',
      name: 'ButiPunt',
      status: '● En producción · 100 personas',
      accent: true,
      stack: 'Astro · Sin backend · Local',
      summary:
        'Aplicación web para organizar torneos presenciales de butifarra sin registro ni dependencia de red. Validada en directo en Granyena de les Garrigues.',
      href: '/proyectos/butipunt/',
      linkLabel: 'Abrir ficha de ButiPunt',
    },
    {
      id: 'ainkii',
      name: 'Ainkii',
      status: '○ En desarrollo · Demo pública',
      accent: false,
      stack: 'Astro · FastAPI · IA editorial',
      summary:
        'Plataforma educativa que conecta temarios, tarjetas de práctica y seguimiento, con borradores asistidos por IA bajo revisión docente obligatoria.',
      href: '/proyectos/ainkii/',
      linkLabel: 'Abrir ficha de Ainkii',
    },
    {
      id: 'my-brawlio',
      name: 'my brawlio',
      status: '◈ En construcción · Pendiente de despliegue',
      accent: true,
      stack: 'Producto · Experimento 3D (Blender MCP)',
      summary:
        'Ejemplo práctico de salir de la zona de confort combinando criterio de producto, iniciativa y exploración de flujos 3D con MCP/skills de Blender. Todavía sin desplegar en producción ni incorporado al CV.',
    },
    {
      id: 'lab-next',
      name: 'Próximos experimentos',
      status: '◌ En exploración',
      accent: false,
      stack: 'Bot IA · Audio /genai/',
      summary:
        'Setup de bot operativo con IA (cuando tenga problema resuelto y controles verificables) y píldoras cortas explicando los fundamentos de LLMs del cuaderno /genai/.',
      href: '/genai/',
      linkLabel: 'Ver cuaderno /genai/',
    },
  ] satisfies FactoryItem[],
  prompts: [
    {
      id: 'ci-speedup',
      category: 'ingenieria',
      categoryLabel: 'Ingeniería · CI',
      title: 'Acelerar CI (2x–4x) con PRs medibles y ordenados por riesgo',
      why: 'Fuerza al agente a entregar mejoras reales y verificables: divide el trabajo en PRs pequeños con tiempos antes/después, ahorro estimado a 30 días y nivel de riesgo, manteniendo siempre el permiso humano antes del auto-merge.',
      watchout: 'Si no exiges métricas concretas y PRs separados por riesgo, el agente tiende a proponer micro-optimizaciones menores o mezclar cambios delicados de caché y runners en una sola rama.',
      prompt: `I am tired of our CI being so slow. I know we can make it at least 2x faster. Aim for 4x.

Find places to break things up and parallelize. Use the T3 Code repo on Github for inspiration, they've managed to get releases across half a dozen platforms built in under 10 minutes.

If we're still on stock Github Actions or something similarly slow, evaluate faster platforms like Blacksmith and Depot to help speed things up even further.

Open PRs for the wins you find. Label each one "CI Win" at the top of the description, and clearly state the following near the top:

1. The immediate improvement, i.e. "2m31s -> 1m54s (x% reduction)"
2. Estimated time and cost savings over 30 days in the codebase (30 days: 852 hours -> 205 hours (~$85 in savings))
3. Risk associated with merging (high, medium or low)

Rank all the PRs you open in your response to me, sorted by size of win and risk (high win low risk at top). If you find enough wins, ask me for permission and I'll let you start to auto merge the low risk ones`,
    },
    {
      id: 'cost-latency-hunt',
      category: 'ingenieria',
      categoryLabel: 'Ingeniería · Coste y latencia',
      title: 'Cazar costes y latencia con validación adversarial y subagentes',
      why: 'Une tres patrones clave en un solo encargo: validación adversarial previa para descartar falsas optimizaciones, un PR pequeño con cifras antes/después por mejora y límites explícitos de qué espera aprobación humana (billing, auth, migraciones o borrado).',
      watchout: 'Sin condición de parada ni lista explícita de zonas sensibles, un bucle autónomo de optimización acaba abriendo PRs marginales o tocando rutas críticas sin supervisión.',
      prompt: `Dig through this codebase for everything that costs us money or makes users wait: repeated database trips, queries that fetch more than they use, missing caches, huge payloads, noisy logs, jobs that run when nobody needs them. Check the providers and bills where you can, ask me asap if you're unable to find this information.

Before any work starts, have a separate agent try to prove each idea wrong. Only build the ones that survive.

Make one small PR per win. Each gets its own subagent, before and after numbers, and someone watching it until CI is green and review comments are handled.

Merge the easy wins with no downside yourself. Anything that touches billing, auth, migrations or deleting data waits for me.

When you run out of ideas, ask a fresh subagent "how else can we trim database trips?" and go again. Stop when two rounds in a row find nothing worth shipping.`,
    },
    {
      id: 'pr-issue-triage',
      category: 'producto',
      categoryLabel: 'Producto · Triaje de backlog',
      title: 'Limpiar PRs e issues abiertos en masa con puerta de aprobación',
      why: 'Asume que hoy el código es barato y prioriza mantener el backlog vivo: analiza el 100 % con workflows acotados en CPU/RAM, respeta la actividad reciente de maintainers y obliga a enseñar muestras + casos dudosos antes de cerrar nada.',
      watchout: 'Sin la pausa previa con ejemplos dudosos ni la recomprobación de última hora, una pasada masiva puede cerrar issues válidos con actividad reciente o quemar el rate limit de GitHub.',
      prompt: `This repo has too many PRs and open issues right now. Help me close as many as possible without losing anything important. Code is cheap nowadays thanks to agents, operate accordingly.

Review every issue and PR currently open in this repo. Every single one. Use workflows, with about 30 agents at a time so you don't take down this machine. Be conscious of ram and cpu usage.

Make sure each reviewer reads the whole pr/issue, checks it against the current code, recent commits and past closed items. Close it if it's fixed, a duplicate, stale, out of scope or too small to matter. Lean toward closing. We can always reopen.

Anything that was touched by a maintainer in the last 7 days should be left alone.

Before you close anything, show me the totals, 20 examples including the ones you're least sure about, and 3 sample comments.

Once I approve, recheck each one for new activity right before closing it. Leave a short reason, and say it was an automated pass and we'll reopen it if we got it wrong. Try to be efficient with GitHub rate limits. Finish with the open items I should look at first.`,
    },
    {
      id: 'test-purge',
      category: 'ingenieria',
      categoryLabel: 'Ingeniería · Purga de tests',
      title: 'Purgar tests lentos, flaky o redundantes con baseline real',
      why: 'Evita borrar a ciegas: primero mide tiempos y flakes reales (10 ejecuciones) e identifica qué tests sí atraparon regresiones en los últimos 30 días antes de clasificar el resto con agentes ligeros.',
      watchout: 'Si no exiges medir la mejora real de wall time en CI al final, puedes borrar decenas de tests sin tocar el verdadero cuello de botella del pipeline.',
      prompt: `The tests in this repo are slow, flaky and full of junk. I want a purge. I bet half of them could go and nobody would notice.

Get a baseline first: total test time, CI wall time and how often CI fails for no good reason. Run the full suite 10 times to catch the flakes.

After that, I want you to hunt through all the CI failures we've had in real PRs and my own agent use locally over the last 30 days. Find tests that actually caught mistakes or prevented regressions. Flag those as "good tests"

Then use a workflow with a swarm of small, cheap agents to mark remaining tests as keep, trim or delete. Delete tests that can't fail, repeat what the types already prove, test the framework instead of our code or check that a removed feature is still gone (yes those really exist).

Don't come back until you have one PR with before and after numbers. If CI wall time didn't drop, find out what's holding it up and fix that too.`,
    },
    {
      id: 'slop-audit',
      category: 'calidad',
      categoryLabel: 'Calidad IA · Slop Audit',
      title: 'Slop Audit exhaustivo con contraprueba adversarial',
      why: 'Ataca directamente la deuda silenciosa que acumulan los LLMs (wrappers vacíos, tests que nunca fallan, código duplicado) leyendo todo el repo sin muestreo y enfrentando cada hallazgo a un segundo agente que intenta defender el código.',
      watchout: 'Separar la auditoría de la edición («don\'t change any code yet») y comprobar cargadores dinámicos, scripts de build y puntos de entrada evita borrar código aparentemente huérfano que sí está en uso.',
      prompt: `I'm sending you deep on a SLOP AUDIT. Use a workflow with tons of subagents. Leave no stone unturned.

1. Search the web for real examples of the junk LLMs add to codebases and turn them into a catalog: tests that can't fail, wrappers that do nothing, comments that repeat the code, "legacy" support nobody needs, handling for cases that can't happen, the same logic written three times.
2. Read every source and test file in full against that catalog. No sampling.
3. Give every finding to a second agent whose job is to prove the code is needed. Imports aren't the only callers. Check config, entry points, build scripts, dynamic loading and anything other people install or fork.
4. Merge duplicates so each line is only counted once.

Don't change any code yet. Come back with the types of slop, where they are, how many lines can go, how risky each group is and any real bugs you found along the way.`,
    },
    {
      id: 'ci-regression-guardrails',
      category: 'ingenieria',
      categoryLabel: 'Ingeniería · Guardrails CI',
      title: 'Convertir bugs y regresiones pasadas en guardrails deterministas',
      why: 'Traduce el historial real de fallos del repo en reglas baratas y permanentes (tipos, lint y checks de CI) en vez de añadir más tests frágiles, escalando hasta cubrir ~90 % de roturas históricas.',
      watchout: 'Sin priorizar reglas simples de tipado y lint, muchos agentes montan comprobaciones demasiado acopladas a la implementación que acaban rompiéndose con el siguiente refactor.',
      prompt: `Look at every past bug and regression, and implement the ci checks that would have prevented them. Prefer simple checks like using types and lint rules where possible. Make sure your fixes are robust and won’t quickly regress as the codebase evolves. Hill climb until you find the guardrails that would have prevented 90% of past breakages.`,
    },
  ] satisfies ConsolePrompt[],
} as const
