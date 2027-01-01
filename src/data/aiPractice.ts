export const AI_PRACTICE_REV = 'REV 2026-Q4' as const
export const IA_ROUTE = '/ia/' as const

export type TopologyNodeId = 't3code' | 'marc' | 'grok-bot' | 'gcp' | 't3os' | 'local'
export type TopologyLayer = 'input' | 'engine' | 'environment'

export type HeroSpec = {
  label: string
  value: string
  detail: string
}

export type HarnessOption = {
  id: 'antigravity' | 'codex' | 'opencode' | 'claude'
  harness: string
  model: string
  role: string
  summary: string
}

export type TopologyNode = {
  id: TopologyNodeId
  layer: TopologyLayer
  step: string
  badge: string
  name: string
  alias?: string
  shortRole: string
  transport?: string
  linkMeta?: string
  online?: boolean
  inputs?: string[]
  headline: string
  summary: string
  flowNote: string
  connectivityNote: string
  tags: string[]
}

export type RealThesis = {
  number: string
  tag: string
  title: string
  body: string
  footnote?: string
}

export type BlenderStep = {
  id: 'mesh' | 'sculpt' | 'materials' | 'lighting'
  index: string
  time: number
  label: string
  viewportMode: string
  command: string
  output: string
  description: string
}

export type PipelineShowcaseStep = {
  id: 'transcript' | 'elevenlabs' | 'slides' | 'published'
  index: string
  time: number
  label: string
  stageMode: string
  command: string
  output: string
  description: string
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
    'Uso la IA de forma práctica en todo el ciclo de producto y desarrollo, desde la especificación y el prototipado hasta código, pruebas y automatización, manteniendo siempre el criterio de producto, la seguridad y la revisión humana en el centro.',
  separationNote:
    'Setup personal y opiniones propias sobre mi forma de construir; no corresponde a la infraestructura ni a la operativa de ninguna de mis experiencias profesionales.',
  heroSpecs: [
    {
      label: 'Desarrollo asistido',
      value: 'SDD / ODD · Especificación, código y QA',
      detail: 'Uso diario en definición de producto, prototipado rápido, implementación, tests, revisión de PRs y automatización.',
    },
    {
      label: 'Harnesses y agentes',
      value: 'Antigravity · Codex · OpenCode · Claude Code',
      detail: 'Agentes en IDE/CLI y servidores MCP orquestados con T3 Code sin atarme a un único proveedor.',
    },
    {
      label: 'Modelos en uso',
      value: 'Gemini Neon · Astra 6.3 · Opus 5.6',
      detail: 'Selección por tarea: iteración de producto y diseño, revisión técnica crítica y segunda opinión.',
    },
    {
      label: 'Calidad y seguridad',
      value: 'Entornos aislados y revisión humana',
      detail: 'Ejecución remota con permisos acotados, guardrails en CI y validación humana en cambios sensibles.',
    },
  ] satisfies HeroSpec[],
  topologyNodes: [
    {
      id: 't3code',
      layer: 'engine',
      step: '02 · BACKEND / ENGINE',
      badge: 'ENGINE PRINCIPAL',
      name: 'T3 Code',
      alias: 'Plano de control y ejecución',
      shortRole: 'Backend único que recibe tareas manuales y autónomas y las enruta a los entornos',
      transport: 'Tailscale · T3 Connect · Local',
      online: true,
      headline: 'El engine sobre el que pivota todo el setup de agentes',
      summary:
        'En vez de tener chats sueltos y scripts aislados, T3 Code funciona como el backend central de mi entorno: recibe tanto mis encargos directos desde la app como las tareas que despacha Grok Bot, gestiona todas mis suscripciones y harnesses sobre los entornos conectados y me deja decidir por tarea qué entorno, qué harness y qué modelo usar.',
      flowNote:
        'Entrada dual: sesiones interactivas desde mi dispositivo + encargos autónomos de Grok Bot (PRs, correos, tareas periódicas, feedback de usuarios). Salida hacia coding-vps, t3os-agents y local-dev eligiendo harness y modelo por hilo.',
      connectivityNote:
        'Conecta cada entorno sobre red privada Tailscale, mantiene T3 Connect como canal alternativo en la nube, centraliza las suscripciones/harnesses en los entornos enlazados y expone enlaces Full access hacia t3os-agents.',
      tags: ['Backend de agentes', 'Suscripciones y harnesses', 'Entrada dual', 'Entorno × Modelo por hilo'],
    },
    {
      id: 'marc',
      layer: 'input',
      step: '01A · ENTRADA MANUAL',
      badge: 'INTERACTIVO',
      name: 'Sesión directa (Marc)',
      alias: 'This app · Trabajo interactivo',
      shortRole: 'Especificación, diseño, revisión de producto y exploración en primera persona',
      inputs: ['Specs', 'Diseño', 'Revisiones', 'Decisiones'],
      headline: 'Donde defino el problema, el criterio y los límites',
      summary:
        'Desde la app de T3 Code abro hilos directamente cuando trabajo en proyectos poco definidos, itero especificaciones, reviso cambios visuales o decido tradeoffs de producto que no quiero delegar en automático.',
      flowNote:
        'Lanza hilos interactivos hacia el engine T3 Code y supervisa resultados, vistas previas y ramas antes de integrar cualquier cambio.',
      connectivityNote:
        'Opera desde local-dev (This device) pero despacha la ejecución pesada y los harnesses hacia los entornos remotos conectados vía Tailscale.',
      tags: ['Criterio de producto', 'Iteración rápida', 'Control de aprobaciones'],
    },
    {
      id: 'grok-bot',
      layer: 'input',
      step: '01B · ENTRADA AUTÓNOMA',
      badge: 'EVENTOS → ENGINE',
      name: 'Grok Bot',
      alias: 'Ingesta autónoma de inputs',
      shortRole: 'Recibe PRs, correos, tareas periódicas y feedback y los manda como tareas a T3 Code',
      inputs: ['PRs', 'Correos', 'Tareas periódicas', 'Feedback de usuarios'],
      headline: 'La capa autónoma que convierte señales externas en encargos',
      summary:
        'Mi setup de Grok Bot escucha y recibe inputs de forma autónoma —PRs, correos, tareas periódicas, feedback de usuarios y otras entradas operativas— y los canaliza al mismo backend de T3 Code en lugar de ejecutar código fuera del sistema.',
      flowNote:
        'Transforma eventos asíncronos en tareas concretas para T3 Code; el engine las aísla en entornos remotos con las mismas reglas que una sesión manual.',
      connectivityNote:
        'Unificar Grok Bot con T3 Code evita duplicar permisos o harnesses: la ejecución sigue ocurriendo en remoto, con límites claros y revisión antes de acciones sensibles.',
      tags: ['PRs y triaje', 'Correos y feedback', 'Tareas periódicas', 'Mismo engine T3 Code'],
    },
    {
      id: 'gcp',
      layer: 'environment',
      step: '03A · ENTORNO CLOUD',
      badge: 'VM EN GCP',
      name: 'coding-vps',
      alias: 'VM en GCP · Cloud remoto',
      shortRole: 'Entorno Linux cloud aislado bajo demanda con salida Full access hacia t3os-agents',
      transport: 'Tailscale · fallback T3 Connect',
      linkMeta: '1 link out → t3os-agents (Full access)',
      online: true,
      headline: 'Rapidez y aislamiento en GCP con permisos deterministas',
      summary:
        'VM Linux remota en GCP conectada al engine T3 Code para ejecutar harnesses con autonomía real y guardrails deterministas, sin exponer el portátil ni depender de aprobaciones constantes en local.',
      flowNote:
        'Recibe tareas manuales y autónomas desde T3 Code y dispone de un enlace saliente (Full access) hacia t3os-agents para delegar o coordinar trabajo entre entornos.',
      connectivityNote:
        'Ruta principal sobre Tailscale y canal secundario mediante T3 Connect para mantener disponibilidad incluso si cambia la red.',
      tags: ['VM en GCP', 'Tailscale + T3 Connect', 'Permisos deterministas', '1 link out → t3os-agents'],
    },
    {
      id: 't3os',
      layer: 'environment',
      step: '03B · HARDWARE DEDICADO',
      badge: 'EQUIPO CON T3OS',
      name: 't3os-agents',
      alias: 'Equipo con t3os · Hardware reciclado',
      shortRole: 'Nodo dedicado de agentes que recibe delegación Full access desde coding-vps y local-dev',
      transport: 'Tailscale',
      linkMeta: 'Sin enlaces salientes · Recibe Full access de coding-vps y local-dev',
      online: true,
      headline: 'Una máquina vieja convertida en nodo dedicado de agentes',
      summary:
        'Hardware propio reciclado con t3os actuando como entorno remoto dedicado para tareas largas, compilaciones y ejecución aislada de agentes. Es el nodo destino al que enlazan tanto coding-vps como local-dev.',
      flowNote:
        'Ejecuta cargas delegadas desde la app vía Tailscale o directamente a través de los enlaces Full access entrantes desde coding-vps y local-dev, sin enlaces salientes propios.',
      connectivityNote:
        'Mismo aislamiento de seguridad que la nube pero sobre hardware ya amortizado, accesible por red privada Tailscale y sin exponer mi equipo personal.',
      tags: ['Equipo con t3os', 'Hardware reciclado', 'Destino Full access', 'Tailscale'],
    },
    {
      id: 'local',
      layer: 'environment',
      step: '03C · EQUIPO LOCAL',
      badge: 'THIS DEVICE',
      name: 'local-dev',
      alias: 'Equipo local · Punto de control',
      shortRole: 'Máquina desde la que opero T3 Code y delego trabajo pesado hacia t3os-agents',
      transport: 'This device (local)',
      linkMeta: '1 link out → t3os-agents (Full access)',
      online: true,
      headline: 'Control local en la mano; ejecución arriesgada fuera del portátil',
      summary:
        'Mi equipo personal actúa como cliente de la app de T3 Code y entorno local ligero para inspección inmediata, pero mantiene un enlace saliente Full access hacia t3os-agents para sacar fuera del portátil el trabajo pesado o autónomo.',
      flowNote:
        'Sirve como interfaz directa (This device) para abrir hilos, revisar diffs o vistas previas y despachar ejecución aislada hacia t3os-agents o coding-vps.',
      connectivityNote:
        'Evita convertir el portátil en un cuello de botella de aprobaciones o en una superficie expuesta cuando un agente necesita autonomía real.',
      tags: ['This device', 'Interfaz T3 Code', '1 link out → t3os-agents', 'Sin riesgo local'],
    },
  ] satisfies TopologyNode[],
  harnessPool: [
    {
      id: 'antigravity',
      harness: 'Antigravity',
      model: 'Gemini Neon',
      role: 'Principal',
      summary: 'Especificación, diseño, iteración diaria y dirección general de tareas sin irse por las ramas.',
    },
    {
      id: 'codex',
      harness: 'Codex',
      model: 'Astra 6.3',
      role: 'Delegación',
      summary: 'Revisión crítica, detección de bordes y optimización técnica delegada desde el mismo plano T3 Code.',
    },
    {
      id: 'opencode',
      harness: 'OpenCode',
      model: 'Astra 6.3',
      role: 'Suscripción',
      summary: 'Harness alternativo conectado a suscripciones que ya tengo: desacopla qué harness ejecuto del modelo o suscripción.',
    },
    {
      id: 'claude',
      harness: 'Claude Code',
      model: 'Opus 5.6',
      role: 'Ocasional',
      summary: 'Segunda opinión puntual y contraste en decisiones o refactors delicados cuando conviene cambiar de modelo.',
    },
  ] satisfies HarnessOption[],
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
        'Correr agentes en tu máquina te obliga a vigilar cada aprobación y expone tu equipo local a riesgos de lectura o ejecución. Llevarlos a un entorno remoto con permisos y guardrails deterministas ofrece el mejor equilibrio entre rapidez y seguridad. Para proyectos largos, una software factory con metodologías, revisión/simulación y flujos compartidos entre devs aporta valor; en mi día a día, T3 Code como engine remoto alimentado por mí y por Grok Bot es el sweet spot.',
    },
    {
      number: '03',
      tag: 'MODELO PRINCIPAL · REV 2026-Q4',
      title: 'Gemini Neon es hoy el mejor modelo para trabajar día a día.',
      body:
        'Puede haber alternativas más inteligentes en benchmarks, pero en mi experiencia es el modelo con el que resulta más fácil comunicarse, el que mejor ataca un problema sin distraerse ni irse por las ramas y con mejor capacidad de optimización. Lo uso en Antigravity como agente principal para explicar tareas e iterar especificaciones y diseño, y delego principalmente en Codex con Astra 6.3 (también ejecutable vía OpenCode con la misma suscripción y, ocasionalmente, Claude Code con Opus 5.6) para revisar y optimizar.',
      footnote: 'Stack actual (REV 2026-Q4): Antigravity + Gemini Neon · Codex / OpenCode + Astra 6.3 · ocasionalmente Claude Code + Opus 5.6.',
    },
    {
      number: '04',
      tag: 'TASTE · INICIATIVA · ZONA DE CONFORT',
      title: 'Sin «taste» ni iniciativa acabas haciendo lo mismo que el 95 %.',
      body:
        'Cada mes los límites de lo que parecía imposible se desplazan un poco más y cuesta seguir el rastro. La única forma de no quedarse atrás es probar, experimentar, crear y salir de la zona de confort para intentar cosas que antes ni te planteabas. Sin criterio estético y de producto —ese «taste»— es muy fácil acabar entregando resultados genéricos sin diferenciarte. «my brawlio» nace justo de ahí.',
    },
  ] satisfies RealThesis[],
  blenderShowcase: {
    title: 'Crear assets 3D reales desde el agente con el MCP de Blender',
    summary:
      'Conectar un agente al MCP de Blender permite dirigir la escena real desde el mismo hilo: levantar la malla base en wireframe, esculpir volúmenes con MatCap, asignar materiales Principled BSDF e iluminar en EEVEE. Esta grabación captura una sesión real en Blender 5.0.1 construyendo paso a paso mi retrato 3D de la portada.',
    footnote:
      'Sesión grabada en Blender 5.0.1 dirigido vía socket MCP JSON-RPC (28 s a ritmo 10×). En la portada de mteixido.dev el retrato corre como busto procedural ligero en WebGL (sin Three.js ni archivos 3D pesados); este flujo con Blender MCP es el que utilizo para prototipar assets 3D en experimentos como «my brawlio».',
    video: '/media/ia/blender-mcp-demo.webm',
    poster: '/media/ia/blender-mcp-poster.webp',
    durationSeconds: 28,
    videoSummary:
      'Grabación real en Blender 5.0.1 controlado mediante MCP construyendo el busto 3D de Marc en cuatro fases: malla base en wireframe, esculpido en arcilla con MatCap, materiales Principled BSDF en EEVEE e iluminación de estudio.',
    steps: [
      {
        id: 'mesh',
        index: '01',
        time: 0,
        label: 'Malla base',
        viewportMode: 'WIREFRAME · EDIT MODE',
        command: 'mcp.blender.execute_code(\'create_base_mesh("Head_Base", mode="EDIT", shading="WIREFRAME")\')',
        output: 'Cubo borrado · malla quad base en cráneo, cuello y camisa (22K quads)',
        description:
          'El agente limpia la escena por defecto, levanta el bloque craneal y el torso en topología quad limpia y entra en Edit Mode para validar silueta y densidad de malla.',
      },
      {
        id: 'sculpt',
        index: '02',
        time: 3.5,
        label: 'Esculpido',
        viewportMode: 'SCULPT · CLAY MATCAP',
        command: 'mcp.blender.execute_code(\'sculpt_portrait(matcap="clay_warm.exr", locks=13, beard=True)\')',
        output: 'Anatomía facial esculpida · ojos, labios, 13 mechones y barba en el Outliner',
        description:
          'Cambia a arcilla MatCap en Sculpt Mode para modelar pómulos, nariz, orejas y mandíbula en tiempo real, y añade progresivamente ojos, labios, mechones y barba recortada.',
      },
      {
        id: 'materials',
        index: '03',
        time: 17,
        label: 'Materiales',
        viewportMode: 'MATERIAL PREVIEW · EEVEE',
        command: 'mcp.blender.execute_code(\'assign_principled_bsdf(["M_Skin_SSS", "M_Eye_Cornea", "M_Hair_Aniso", "M_Shirt_Oxford"])\')',
        output: '5 shaders Principled BSDF enlazados · piel SSS, iris avellana, pelo y tejido',
        description:
          'Pasa a Material Preview en EEVEE y conecta nodos Principled BSDF pieza a pieza: piel con subsuperficie, córnea con iris avellana, pelo anisotrópico, barba y camisa.',
      },
      {
        id: 'lighting',
        index: '04',
        time: 23.5,
        label: 'Luz y salida',
        viewportMode: 'RENDERED · EEVEE STUDIO',
        command: 'mcp.blender.execute_code(\'setup_eevee_studio(key="4200K", rim="cool", shading="RENDERED")\')',
        output: '3 luces Area activas · encuadre 3/4 listo para referencia o exportación web',
        description:
          'Coloca luces Area de estudio (key cálida 4200K, rim fría y relleno suave), cambia a vista Rendered en EEVEE y encuadra el retrato 3/4 final.',
      },
    ] satisfies BlenderStep[],
  },
  genaiPipelineShowcase: {
    title: 'Generar animaciones Canvas 2.5D narradas desde texto técnico',
    summary:
      'Flujo local para convertir apuntes técnicos en animaciones narradas sin editar vídeo a mano: un LLM separa notación visible y fonética en español, la API de ElevenLabs sintetiza la voz con timestamps por carácter + envolvente RMS de 15 Hz y el audio dirige un motor Canvas 2.5D a 60 fps en vivo. Como caso real, ya genera las 5 subrutas publicadas de /genai/.',
    footnote:
      'Pulsa Play para reproducir la demostración con voz (40 s, Canvas 2.5D → VP9 + Opus). La propia API de ElevenLabs (eleven_multilingual_v2, Ricky; voz sintética declarada) narra el enfoque general (nacido en la primera versión con diapositivas SVG) y su aplicación en /genai/, ahora evolucionada a Canvas 2.5D en vivo en los Cursos 01–05.',
    video: '/media/ia/genai-pipeline-demo.webm',
    poster: '/media/ia/genai-pipeline-poster.webp',
    durationSeconds: 40,
    videoSummary:
      'Demostración animada y narrada en cuatro fases: explica de forma genérica cómo transformar documentación técnica en guion doble, voz en español con timestamps mediante la API de ElevenLabs y animaciones sincronizadas, y muestra su aplicación real al cuaderno técnico /genai/.',
    steps: [
      {
        id: 'transcript',
        index: '01',
        time: 0,
        label: 'Contenido → Guion',
        stageMode: 'ENFOQUE GENÉRICO · DOBLE PISTA',
        command: 'generate-script --source <texto-tecnico> --dual-track display,spoken-es',
        output: 'Escenas estructuradas separando notación visual (fórmulas/código) y fonética ES',
        description:
          'Parte de cualquier texto técnico o apunte y pide al LLM un guion en dos pistas: lo que se lee en pantalla (símbolos exactos) y lo que se locuta en español natural sin tropiezos de siglas.',
      },
      {
        id: 'elevenlabs',
        index: '02',
        time: 10.93,
        label: 'API ElevenLabs',
        stageMode: 'TTS + TIMESTAMPS · ES',
        command: 'POST /v1/text-to-speech/{voice_id}/with-timestamps (eleven_multilingual_v2)',
        output: 'Voz en español (Ricky) + tiempos por carácter → FFmpeg CBR + RMS 15 Hz',
        description:
          'Una sola llamada local a la API de ElevenLabs sintetiza la pista fonética en voz natural en español y devuelve el segundo exacto de cada carácter, junto con la envolvente de voz RMS para mover la escena sin cuadrar tiempos a mano.',
      },
      {
        id: 'slides',
        index: '03',
        time: 19.76,
        label: 'Animación 2.5D',
        stageMode: 'SYNC · AUDIO.CURRENTTIME',
        command: 'renderCanvas25D(audio.currentTime, rmsEnvelope, scenes[], cues[]) // preload="none"',
        output: '0 bytes de vídeo por temario · Canvas 2.5D HiDPI a 60 fps + fallback sin JS',
        description:
          'En lugar de exportar vídeos pesados, las marcas temporales y la envolvente RMS dirigen escenas Canvas 2.5D en vivo (60 fps HiDPI), actualizan subtítulos sincronizados y mantienen guion + audio nativo accesibles sin JavaScript.',
      },
      {
        id: 'published',
        index: '04',
        time: 29.81,
        label: 'Aplicado a /genai/',
        stageMode: 'CASO REAL · /GENAI/',
        command: 'node scripts/generate-genai-audio-explainer.mjs curso-1 curso-2 curso-3 curso-4 curso-5',
        output: '5 cursos narrados (MP3 CBR ligeros) · 25 escenas Canvas 2.5D en /genai/curso-1..5/',
        description:
          'Aplicado como caso real a mis apuntes de IA Generativa: el mismo pipeline ya alimenta las 5 subrutas de /genai/ (Cursos 01 a 05) con velocidad ajustable, salto por escenas y respeto a prefers-reduced-motion.',
      },
    ] satisfies PipelineShowcaseStep[],
  },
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
