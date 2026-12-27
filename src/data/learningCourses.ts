export const specializationUrl = 'https://www.coursera.org/specializations/generative-ai-engineering-with-llms'
export const GENAI_ROUTE = '/genai/' as const

export type CourseWalkthrough = {
  id: 'transformer-flow' | 'peft-lora-qlora' | 'alignment-sft-rm'
  title: string
  summary: string
  steps: ReadonlyArray<{ id: string; label: string }>
}

export type CourseStatus = 'covered' | 'in-progress' | 'upcoming'

export type LearningCourse = {
  id: 'curso-1' | 'curso-2' | 'curso-3' | 'curso-4' | 'curso-5' | 'curso-6' | 'curso-7'
  shortTitle: string
  title: string
  status: CourseStatus
  statusLabel: string
  available: boolean
  officialTitle: string
  url: string
  question: string
  oneLiner: string
  description: string
  ideas: ReadonlyArray<readonly [string, string]>
  walkthrough?: CourseWalkthrough
  quiz?: ReadonlyArray<readonly [string, string]>
  nextNote?: string
  concepts: readonly string[]
}

export type TrainingCheck = {
  id: number
  stage: string
  pitfall: string
  why: string
  rule: string
}

export type GlossaryCategory = 'datos' | 'nlp' | 'entrenamiento' | 'transformers' | 'peft'

export type GlossaryEntry = {
  term: string
  category: GlossaryCategory
  categoryLabel: string
  courseId: LearningCourse['id']
  definition: string
  analogy: string
}

// Course order and syllabus verified against IBM's public Coursera specialization.
// Availability reflects published personal notes (Cursos 1-4 completos + Curso 5 Módulo 1).
export const learningCourses: readonly LearningCourse[] = [
  {
    id: 'curso-1',
    shortTitle: 'De texto a números',
    title: 'Cómo lee una máquina: arquitecturas y preparación de datos',
    status: 'covered',
    statusLabel: 'Cubierto',
    available: true,
    officialTitle: 'Generative AI and LLMs: Architecture and Data Preparation',
    url: 'https://www.coursera.org/learn/generative-ai-llm-architecture-data-preparation',
    question: '¿Cómo empaquetamos texto humano en cajas de números limpias para PyTorch?',
    oneLiner: 'Una red neuronal no sabe qué es «perro»: solo multiplica números. Este curso mapea las cinco familias generativas y convierte frases variables en tensores rectangulares listos para entrenar.',
    description: 'Recorre las cinco arquitecturas base de la IA generativa (RNN, Transformer, GAN, VAE y Difusión), aclara qué hace realmente la inferencia frente al entrenamiento y construye el pipeline completo de datos en PyTorch: tokenización por subpalabras, vocabulario e IDs, tokens especiales y lotes con padding.',
    ideas: [
      ['Inferencia ≠ entrenamiento', 'Pedir una respuesta a un modelo (como FLAN-T5) solo lee sus pesos congelados; no aprende en el chat ni guarda memoria si tu código no reenvía el historial.'],
      ['Subwords: el punto dulce', 'Trocear por palabras dispara el vocabulario y por caracteres alarga demasiado las frases. Los subwords reutilizan piezas frecuentes para cualquier palabra nueva.'],
      ['ID = número de taquilla', 'El vocabulario asigna un entero único a cada token. Un ID mayor no implica mayor importancia ni cercanía: solo localiza la fila del embedding.'],
      ['Dataset, DataLoader y collate_fn', 'El almacén expone ejemplos, el repartidor forma lotes y baraja frases (nunca sus palabras) y collate_fn aplica pad_sequence usando el PAD_IDX real.'],
    ],
    quiz: [
      ['Si le digo a un chatbot básico «me llamo Marc» y en la siguiente llamada pregunto «¿cómo me llamo?», ¿por qué no lo sabe?', 'Porque la inferencia no modifica los pesos del modelo y cada llamada independiente solo ve el texto que envías en ese prompt. Para mantener contexto hay que reenviar el historial.'],
      ['¿Por qué no pasamos directamente los IDs enteros ([12, 7, 31]) a una capa lineal?', 'Porque son identificadores arbitrarios como dorsales: una operación matemática interpretaría que el ID 300 vale el triple que el 100. Por eso cada ID busca su embedding.'],
      ['¿Por qué nunca debes asumir que <pad> vale 0?', 'En varias utilidades como torchtext, <unk> es 0 y <pad> es 1. Consultar siempre vocab["<pad>"] evita ignorar palabras desconocidas y atender relleno por error.'],
    ],
    concepts: ['tokenizacion-y-vocabulario', 'datos-y-clasificacion'],
  },
  {
    id: 'curso-2',
    shortTitle: 'Embeddings, RNN y métricas',
    title: 'De letras a significado, memoria secuencial y evaluación',
    status: 'covered',
    statusLabel: 'Cubierto',
    available: true,
    officialTitle: 'Gen AI Foundational Models for NLP & Language Understanding',
    url: 'https://www.coursera.org/learn/gen-ai-foundational-models-for-nlp-and-language-understanding',
    question: '¿Cómo aprende una red significado, orden y memoria — y cómo medimos texto generado?',
    oneLiner: 'Pasamos de vectores ciegos (One-Hot y Bag of Words) a coordenadas aprendidas (Embeddings, Word2Vec y GloVe), redes recurrentes con puertas (GRU/LSTM), Seq2Seq y métricas de generación.',
    description: 'Construye el motor completo de entrenamiento en PyTorch (Forward → Cross-Entropy → Backward → Step), contrasta nn.Embedding con EmbeddingBag y offsets, entrena modelos de lenguaje N-grama y Seq2Seq con Teacher Forcing, y analiza con criterio qué miden —y qué no ven— Perplexity, BLEU, ROUGE y METEOR.',
    ideas: [
      ['Embeddings: GPS del significado', 'En vez de vectores gigantes de ceros (One-Hot), cada token recibe un vector denso entrenable. Palabras con contextos similares acaban viviendo cerca en el espacio vectorial.'],
      ['Word2Vec vs GloVe y su límite', 'Word2Vec aprende prediciendo ventanas locales (CBOW / Skip-gram) y GloVe usa co-ocurrencia global. Ambos asignan un único vector fijo por palabra («banco» no distingue parque de hipoteca).'],
      ['RNN, GRU, LSTM y cuello de botella Seq2Seq', 'Las puertas y el estado de celda mitigan el olvido en frases largas, pero comprimir toda una frase origen en un único vector final de tamaño fijo motivó la llegada de la Atención.'],
      ['Perplexity, BLEU, ROUGE y METEOR', 'Perplexity mide cuánto sorprende un texto al modelo (exp de la pérdida media). BLEU/ROUGE miden solapamiento superficial: pueden fallar ante una negación, así que nunca sustituyen leer ejemplos.'],
    ],
    quiz: [
      ['¿Cuándo elegirías EmbeddingBag frente a concatenar embeddings normales?', 'EmbeddingBag resume un documento de longitud variable en un solo vector sin padding (ideal para clasificación simple de temas). Concatenar conserva el orden, imprescindible en modelos de lenguaje N-grama.'],
      ['¿Qué hace Teacher Forcing en Seq2Seq y por qué no existe en producción?', 'Durante el entrenamiento entrega al decoder la palabra real anterior para que un error temprano no descarrille toda la traducción. En producción no existe chuleta y genera autorregresivamente sobre sus propias salidas.'],
      ['¿Por qué una Perplexity baja o un BLEU alto no bastan para validar un modelo?', 'Perplexity solo mide probabilidad estadística (no veracidad) y BLEU/ROUGE solo comparan coincidencias de n-gramas: «tiene fiebre» y «no tiene fiebre» puntúan altísimo diciendo lo contrario.'],
    ],
    concepts: ['embeddings', 'modelos-de-lenguaje', 'evaluacion-de-modelos'],
  },
  {
    id: 'curso-3',
    shortTitle: 'Transformers y familias',
    title: 'El corazón del Transformer y las tres grandes familias',
    status: 'covered',
    statusLabel: 'Cubierto',
    available: true,
    officialTitle: 'Generative AI Language Modeling with Transformers',
    url: 'https://www.coursera.org/learn/generative-ai-language-modeling-with-transformers',
    question: '¿Cómo logra el Transformer leer en paralelo y cambiar de personalidad solo con una máscara?',
    oneLiner: 'Rompe el cuello de botella secuencial de las RNN: suma Positional Encoding, conecta cualquier par de tokens mediante Q·K·V y da origen a GPT, BERT y los modelos Encoder-Decoder.',
    description: 'Desmonta Scaled Dot-Product Attention (y por qué dividir por √d_k evita saturar softmax), Multi-Head Attention, conexiones residuales, LayerNorm y las máscaras causal y de padding. Compara las tres familias —Decoder-only (GPT), Encoder-only (BERT con MLM 80/10/10 y NSP) y Encoder-Decoder con Cross-Attention— junto a las estrategias de decoding.',
    ideas: [
      ['Positional Encoding', 'Como la atención ve toda la frase a la vez, se suma un vector de posición (sinusoidal o aprendido) al embedding para distinguir «perro persigue gato» de «gato persigue perro».'],
      ['Q, K, V y escala √d_k', 'Query busca, Key etiqueta lo ofrecido y Value aporta contenido. Dividir Q·Kᵀ por √d_k mantiene softmax en una zona con gradientes sanos; su coste crece como O(S²).'],
      ['Tres familias con los mismos bloques', 'Decoder-only (GPT) tapa el futuro para generar; Encoder-only (BERT) mira en ambos sentidos para entender y clasificar; Encoder-Decoder (T5/BART) conecta fuente y salida con Cross-Attention.'],
      ['Decoding: sin tocar los pesos', 'Greedy, Beam Search, Temperatura, Top-k y Top-p (Nucleus) controlan equilibrio entre precisión y creatividad leyendo las mismas probabilidades del modelo.'],
    ],
    walkthrough: {
      id: 'transformer-flow',
      title: 'Recorrido visual: de texto a atención Q·K·V y las tres familias',
      summary: 'Explicación paso a paso del flujo dentro de un Transformer: tokenización con posición, atención Q·K·V conectando «no» con «buena», máscaras causal frente a bidireccional y las tres familias GPT, BERT y Encoder-Decoder.',
      steps: [
        { id: 'tensores', label: '01 · Texto a tensores' },
        { id: 'atencion', label: '02 · Atención Q·K·V' },
        { id: 'mascaras', label: '03 · Máscaras' },
        { id: 'familias', label: '04 · Tres familias' },
      ],
    },
    quiz: [
      ['¿Por qué dividimos Q·Kᵀ por √d_k antes del softmax?', 'Al aumentar la dimensión d_k, los productos escalares toman valores muy grandes que saturan softmax hacia 1 y 0, haciendo desaparecer los gradientes durante el entrenamiento.'],
      ['¿Por qué BERT usa la regla 80% [MASK], 10% palabra aleatoria y 10% intacta en MLM?', 'Porque [MASK] nunca aparece en inferencia real. Mantener un 20% sin [MASK] obliga al encoder a generar buenas representaciones para cualquier palabra visible y a verificar siempre el contexto.'],
      ['¿Por qué en un Transformer Encoder de clasificación hay que ignorar <pad> dos veces?', 'Primero en la máscara de atención (para no absorber ruido del relleno) y segundo al hacer mean pooling final (dividiendo solo entre tokens reales para no diluir la representación).'],
    ],
    concepts: ['transformers-y-atencion'],
  },
  {
    id: 'curso-4',
    shortTitle: 'Fine-Tuning, LoRA y QLoRA',
    title: 'Fine-Tuning inteligente: PyTorch, Hugging Face, PEFT, LoRA y QLoRA',
    status: 'covered',
    statusLabel: 'Cubierto',
    available: true,
    officialTitle: 'Generative AI Engineering and Fine-Tuning Transformers',
    url: 'https://www.coursera.org/learn/generative-ai-engineering-and-fine-tuning-transformers',
    question: '¿Cómo especializas un modelo de miles de millones de parámetros sin romper la GPU?',
    oneLiner: 'En producción casi nadie entrena desde cero: se parte de un modelo preentrenado y se congela la base para adaptar menos del 1% de los parámetros con Adapters, Soft Prompts, LoRA o QLoRA.',
    description: 'Conecta PyTorch (motor) con el ecosistema Hugging Face (transformers, datasets, peft, trl), compara Full Fine-Tuning vs Freezing y el riesgo de olvido catastrófico, y entra a fondo en PEFT: Adapters con cuello de botella, las 3 variantes de Soft Prompts, descomposición de bajo rango LoRA (A·B con B=0) y cuantización NF4 en QLoRA.',
    ideas: [
      ['PyTorch + Hugging Face juntos', 'PyTorch gestiona tensores, gradientes y GPUs; Hugging Face aporta modelos, tokenizadores, Trainer, PEFT y TRL encima de PyTorch. Clave: from_config crea pesos aleatorios, from_pretrained carga pesos entrenados.'],
      ['Adapters y Soft Prompts', 'Los Adapters insertan mini-redes de cuello de botella con residual. Los Soft Prompts entrenan vectores virtuales por gradiente: Prompt Tuning (solo entrada), Prefix Tuning (en todas las capas de atención) y P-Tuning (red auxiliar).'],
      ['LoRA: dos matrices flacas (A · B)', 'Congela W y entrena ΔW ≈ A·B con rango r (p. ej. 12.800 → 456 pesos en una capa 100×128, 28× menos). B empieza en 0 para arrancar igual que la base y al terminar se fusiona con 0 latencia extra.'],
      ['QLoRA: 4-bit en memoria, 16-bit en cálculo', 'Guarda la base congelada en NF4 4-bit con doble cuantización y optimizadores paginados (~4× menos VRAM: 7B pasa de 14 GB a 3,5 GB), pero descuantiza a bfloat16 al operar y entrena LoRA en 16 bits.'],
    ],
    walkthrough: {
      id: 'peft-lora-qlora',
      title: 'Recorrido visual: del muro de VRAM a LoRA y QLoRA',
      summary: 'Explicación paso a paso de PEFT: memoria VRAM en Full Fine-Tuning frente a LoRA, descomposición A·B con rango r=2 e inicialización B=0, compresión NF4 4-bit en QLoRA con cómputo bfloat16 y guía de decisión.',
      steps: [
        { id: 'vram', label: '01 · Muro de VRAM' },
        { id: 'lora', label: '02 · LoRA (A·B)' },
        { id: 'qlora', label: '03 · QLoRA NF4' },
        { id: 'decision', label: '04 · Guía decisión' },
      ],
    },
    quiz: [
      ['¿Por qué en LoRA se inicializa A con ruido aleatorio y B llena de ceros (y no ambas a cero)?', 'B=0 asegura que A·B=0 en el paso 0, arrancando sin estropear el modelo preentrenado. Si ambas fueran cero, los gradientes quedarían muertos por simetría y no aprenderían nada.'],
      ['¿QLoRA entrena y calcula los gradientes en 4 bits?', 'No: solo almacena la base congelada en NF4 4-bit para ahorrar ~4× VRAM. Al calcular descuantiza al vuelo a bfloat16 y las matrices LoRA y sus gradientes viven en 16 bits.'],
      ['¿Qué diferencia real hay entre Prompt Tuning y Prefix Tuning?', 'Prompt Tuning solo inyecta vectores entrenables en los embeddings de entrada; Prefix Tuning inserta prefijos aprendibles en las capas de atención (K y V) a lo largo de todas las capas del modelo.'],
    ],
    concepts: [],
  },
  {
    id: 'curso-5',
    shortTitle: 'SFT y Reward Modeling',
    title: 'Enseñar a obedecer y a juzgar: Instruction Tuning y Reward Modeling',
    status: 'in-progress',
    statusLabel: 'Módulo 1 cubierto · M2 en curso',
    available: true,
    officialTitle: 'Generative AI Advanced Fine-Tuning for LLMs',
    url: 'https://www.coursera.org/learn/generative-ai-advanced-fine-tuning-for-llms',
    question: '¿Cómo pasa un autocompletador de texto a seguir instrucciones y alinear respuestas?',
    oneLiner: 'Módulo 1 cubierto: convierte un modelo base en asistente con SFT + Instruction Masking y entrena un juez automático (Reward Model) sobre preferencias por pares con pérdida Bradley-Terry.',
    description: 'Abarca la primera mitad del alineamiento de LLMs: estructuración de datasets de instrucciones (CodeAlpaca-20k con OPT-350m + LoRA pasando de 0.4 a 14.7 en SacreBLEU), enmascaramiento de la instrucción en la pérdida con DataCollatorForCompletionOnlyLM, y entrenamiento de un Reward Model (num_labels=1) con pares chosen/rejected y Bradley-Terry Loss.',
    ideas: [
      ['Plantillas consistentes y formatos', 'Un LLM solo ve texto plano: delimitadores claros (### Instruction / ### Response), saltos de línea y token de fin (</s>) son críticos y deben ser idénticos en entrenamiento e inferencia.'],
      ['Instruction Masking', 'El modelo lee la orden como contexto, pero la pérdida Cross-Entropy se calcula únicamente sobre la respuesta (DataCollatorForCompletionOnlyLM) para no gastar capacidad memorizando preguntas.'],
      ['Pares chosen vs rejected', 'Los humanos somos inconsistentes poniendo notas absolutas del 1 al 10, pero muy fiables comparando dos respuestas lado a lado para entrenar un Reward Model con num_labels=1.'],
      ['Bradley-Terry Loss y expectativas reales', 'L = -log σ(r_chosen - r_rejected) empuja con fuerza cuando el juez duda y se calma cuando la brecha supera Δ ≥ 3. En datos humanos reales, un 60–70% de win rate ya es excelente (frente al 100% engañoso en datasets sintéticos).'],
    ],
    walkthrough: {
      id: 'alignment-sft-rm',
      title: 'Recorrido visual: Instruction Masking, Reward Modeling y Bradley-Terry',
      summary: 'Explicación paso a paso del Módulo 1 del Curso 5: contraste entre modelo base y SFT, Instruction Masking sobre la respuesta, puntuación de pares chosen vs rejected en un Reward Model y curva de pérdida Bradley-Terry.',
      steps: [
        { id: 'sft', label: '01 · Base vs SFT' },
        { id: 'masking', label: '02 · Masking' },
        { id: 'reward', label: '03 · Reward Model' },
        { id: 'bt', label: '04 · Bradley-Terry' },
      ],
    },
    quiz: [
      ['¿Por qué enmascaramos la instrucción durante SFT?', 'Para que el modelo la lea como contexto pero concentre el 100% de sus gradientes en aprender a responder bien, evitando sobreajustarse a plantillas repetitivas de preguntas.'],
      ['¿Qué ocurre en Bradley-Terry Loss si el Reward Model puntúa peor la respuesta buena que la mala?', 'La brecha Δ = r_chosen - r_rejected se vuelve negativa, σ(Δ) cae por debajo de 0.5 y -ln σ(Δ) crece por encima de 0.693, generando un gradiente fuerte que separa ambas notas.'],
      ['¿Por qué un 100% de win rate en un Reward Model suele ser señal de alerta?', 'Suele indicar pares sintéticos demasiado obvios o fuga del conjunto de entrenamiento. Con preferencias humanas reales existe ambigüedad inherente y un 60–70% de acuerdo en validación ya es un buen juez.'],
    ],
    nextNote: 'Siguiente paso en curso (Curso 5 · Módulo 2): LLMs como políticas, RLHF con PPO (penalización KL) y Direct Preference Optimization (DPO) sin Reward Model separado.',
    concepts: [],
  },
  {
    id: 'curso-6',
    shortTitle: 'Agentes, RAG y LangChain',
    title: 'Agentes de IA, RAG y LangChain',
    status: 'upcoming',
    statusLabel: 'Pendiente',
    available: false,
    officialTitle: 'Fundamentals of AI Agents Using RAG and LangChain',
    url: 'https://www.coursera.org/learn/fundamentals-of-ai-agents-using-rag-and-langchain',
    question: '¿Cómo se conecta un modelo con información externa y herramientas?',
    oneLiner: 'Del modelo aislado al sistema: tool calling, búsqueda semántica con índices vectoriales (FAISS) y orquestación con LangChain.',
    description: 'Tool calling, arquitectura RAG con embeddings e índices vectoriales FAISS, in-context learning (zero-shot / few-shot) y componentes principales de LangChain.',
    ideas: [],
    concepts: [],
  },
  {
    id: 'curso-7',
    shortTitle: 'Proyecto final QA + RAG',
    title: 'Proyecto final: aplicación QA con RAG y LangChain',
    status: 'upcoming',
    statusLabel: 'Pendiente',
    available: false,
    officialTitle: 'Project: Generative AI Applications with RAG and LangChain',
    url: 'https://www.coursera.org/learn/project-generative-ai-applications-with-rag-and-langchain',
    question: '¿Cómo se unen carga de documentos, chunking, base vectorial e interfaz?',
    oneLiner: 'Integración end-to-end de document loaders, text splitters, base vectorial y una interfaz QA en Gradio.',
    description: 'Proyecto integrador de la especialización sobre documentos reales (independiente de mi producto personal Ainkii).',
    ideas: [],
    concepts: [],
  },
] as const

export const trainingChecks: readonly TrainingCheck[] = [
  {
    id: 1,
    stage: 'Tokens y datos',
    pitfall: 'Asumir que <pad> siempre es 0',
    why: 'En muchos vocabularios (como torchtext) 0 es <unk> y <pad> es 1: acabas ignorando palabras desconocidas y entrenando sobre relleno.',
    rule: 'Leer siempre PAD_IDX = vocab["<pad>"] y propagarlo a pad_sequence, máscaras y CrossEntropyLoss(ignore_index=...).',
  },
  {
    id: 2,
    stage: 'Tokens y datos',
    pitfall: 'Mezclar tokenizadores y modelos',
    why: 'El mismo ID apunta a palabras distintas en cada vocabulario: el código ejecuta sin lanzar errores pero el modelo recibe ruido.',
    rule: 'Emparejar siempre cada modelo con su tokenizador oficial y construir vocabularios propios solo sobre el split de entrenamiento.',
  },
  {
    id: 3,
    stage: 'Arquitectura y máscaras',
    pitfall: 'Olvidar batch_first=True en nn.Transformer*',
    why: 'Por defecto PyTorch espera [S, B, D]; pasar [B, S, D] sin el flag mezcla la atención entre frases distintas del mismo lote.',
    rule: 'Fijar batch_first=True de forma explícita y validar dimensiones de entrada/salida con un test de forma.',
  },
  {
    id: 4,
    stage: 'Arquitectura y máscaras',
    pitfall: 'Enmascarar <pad> solo en la función de pérdida',
    why: 'Excluir <pad> en CrossEntropyLoss no impide que la atención, la cross-attention o el mean pooling incorporen relleno a la representación.',
    rule: 'Aplicar la máscara de padding en atención, memoria del encoder, pooling final e ignore_index de la pérdida.',
  },
  {
    id: 5,
    stage: 'Arquitectura y máscaras',
    pitfall: 'Normalizar softmax en el eje equivocado o sin √d_k',
    why: 'Aplicar softmax fuera de dim=-1 normaliza sobre queries en vez de keys, y omitir / √d_k satura softmax y mata gradientes.',
    rule: 'Escalar siempre Q·Kᵀ / √d_k, aplicar -inf antes del softmax y normalizar en la última dimensión (dim=-1).',
  },
  {
    id: 6,
    stage: 'Fine-tuning y PEFT',
    pitfall: 'Confundir from_config con from_pretrained',
    why: 'from_config instancia una arquitectura vacía con pesos aleatorios; el entrenamiento corre normal pero pierdes el conocimiento previo.',
    rule: 'Usar from_pretrained(...) al adaptar modelos existentes y comprobar una inferencia base antes de entrenar.',
  },
  {
    id: 7,
    stage: 'Fine-tuning y PEFT',
    pitfall: 'Asumir qué capas entrenan sin auditar requires_grad',
    why: 'Embeddings o bloques congelados por defecto pueden dejar un supuesto full fine-tuning entrenando solo la cabeza final sin ningún aviso.',
    rule: 'Imprimir el conteo y porcentaje real de parámetros con requires_grad=True al arrancar cada experimento.',
  },
  {
    id: 8,
    stage: 'Fine-tuning y PEFT',
    pitfall: 'Guardar solo el adaptador LoRA tras cambiar la cabeza final',
    why: 'Si sustituyes la capa clasificadora para una tarea nueva y guardas únicamente A y B, al recargar pierdes el clasificador entrenado.',
    rule: 'Persistir juntos el identificador del modelo base, los pesos LoRA y cualquier cabeza adicional (modules_to_save).',
  },
  {
    id: 9,
    stage: 'SFT y alineamiento',
    pitfall: 'Evaluar un Reward Model sin split independiente',
    why: 'Un win rate cercano al 100% suele reflejar pares sintéticos triviales o fuga del conjunto de entrenamiento, no calidad real.',
    rule: 'Evaluar siempre sobre validación independiente: con preferencias humanas reales y ambiguas, un 60–70% ya es un buen juez.',
  },
] as const

export const glossaryCategories: ReadonlyArray<{ id: 'all' | GlossaryCategory; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'datos', label: 'Tokens y datos' },
  { id: 'nlp', label: 'Embeddings y RNN' },
  { id: 'entrenamiento', label: 'Entreno y métricas' },
  { id: 'transformers', label: 'Transformers' },
  { id: 'peft', label: 'PEFT y alineamiento' },
]

export const humanGlossary: readonly GlossaryEntry[] = [
  { term: 'Token y Tokenización', category: 'datos', categoryLabel: 'Tokens y datos', courseId: 'curso-1', definition: 'Unidad mínima de texto (palabra, subpalabra o signo) en que se divide una entrada.', analogy: 'Las piezas de Lego con las que se arma cualquier frase.' },
  { term: 'Vocabulario e ID', category: 'datos', categoryLabel: 'Tokens y datos', courseId: 'curso-1', definition: 'Tabla que asigna un entero único a cada token; sirve para localizar su embedding.', analogy: 'Número de dorsal: identifica al jugador, no lo ordena ni lo valora.' },
  { term: 'Tokens especiales', category: 'datos', categoryLabel: 'Tokens y datos', courseId: 'curso-1', definition: 'Marcas estructurales como <unk>, <pad>, <bos>, <eos>, [CLS], [SEP] o [MASK].', analogy: 'Señales de tráfico incrustadas dentro del texto.' },
  { term: 'Batch, Padding y collate_fn', category: 'datos', categoryLabel: 'Tokens y datos', courseId: 'curso-1', definition: 'Agrupar frases en paralelo completando las cortas con <pad> para formar tensores rectangulares.', analogy: 'Llevar ladrillos en carretilla con folios en blanco para igualar expedientes.' },

  { term: 'Embedding', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Vector denso entrenable de decimales que captura relaciones de uso de un token.', analogy: 'Coordenadas GPS de una palabra en un mapa de significado.' },
  { term: 'EmbeddingBag y offsets', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Promedia o suma embeddings por documento usando índices de inicio sin necesitar padding.', analogy: 'Licuadora que resume una noticia entera en un solo vector.' },
  { term: 'Word2Vec (CBOW / Skip-gram)', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Aprende embeddings sin etiquetas prediciendo el centro desde sus vecinos o viceversa.', analogy: '«Dime con quién andas y te diré qué significas».' },
  { term: 'GloVe y similitud coseno', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Aprovecha estadísticas globales de co-ocurrencia; el coseno mide si dos vectores apuntan igual.', analogy: 'Un censo global de palabras vecinas comparado con dos brújulas.' },
  { term: 'RNN / GRU / LSTM', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Redes secuenciales con estado oculto; GRU y LSTM añaden puertas (y cell state) contra el olvido.', analogy: 'Leer palabra a palabra con una libreta y una cinta transportadora para notas críticas.' },
  { term: 'Seq2Seq y Teacher Forcing', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Encoder lee la entrada y Decoder genera la salida; Teacher Forcing le da el token real previo al entrenar.', analogy: 'Rueditas de bici para que un tropiezo temprano no descarrille la frase.' },

  { term: 'Logits y Softmax', category: 'entrenamiento', categoryLabel: 'Entreno y métricas', courseId: 'curso-2', definition: 'Logits son puntuaciones en crudo; softmax las convierte en probabilidades positivas que suman 1.', analogy: 'Notas brutas transformadas en porcentajes de apuesta.' },
  { term: 'Cross-Entropy / NLL', category: 'entrenamiento', categoryLabel: 'Entreno y métricas', courseId: 'curso-2', definition: 'Función de pérdida (-log P_correcto) que penaliza con dureza fallar con alta confianza.', analogy: 'Un examen que castiga mucho apostar fuerte por una respuesta falsa.' },
  { term: 'Overfitting y model.eval()', category: 'entrenamiento', categoryLabel: 'Entreno y métricas', courseId: 'curso-2', definition: 'Memorizar train y fallar en datos nuevos; al evaluar combina model.eval() con torch.no_grad().', analogy: 'Empollarse un examen pasado sin saber resolver ejercicios nuevos.' },
  { term: 'Perplejidad (Perplexity)', category: 'entrenamiento', categoryLabel: 'Entreno y métricas', courseId: 'curso-2', definition: 'exp(pérdida media por token): mide cuánto sorprende el texto al modelo (menor = mejor).', analogy: 'Entre cuántas palabras igual de probables duda el modelo en cada paso.' },
  { term: 'BLEU / ROUGE / METEOR', category: 'entrenamiento', categoryLabel: 'Entreno y métricas', courseId: 'curso-2', definition: 'Métricas contra referencia humana: precisión n-gramas (BLEU), cobertura (ROUGE), sinónimos/raíces (METEOR).', analogy: 'Brújulas rápidas para experimentos, ciegas a negaciones sutiles.' },

  { term: 'Positional Encoding', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Vector sumado al embedding (sinusoidal o aprendido) para codificar el orden de cada token.', analogy: 'Pegar un número de asiento a cada palabra en una mesa redonda.' },
  { term: 'Query, Key y Value (Q, K, V)', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Q expresa qué busca un token, K qué ofrece cada candidato y V el contenido que aporta.', analogy: 'Consulta, etiqueta del lomo y contenido real del libro en una biblioteca.' },
  { term: 'Scaled Dot-Product Attention', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'softmax(QKᵀ / √d_k) V; escalar por √d_k evita saturar softmax y perder gradientes.', analogy: 'Mezcla ponderada de contexto calibrada para aprender sin saturarse.' },
  { term: 'Multi-Head y Cross-Attention', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Multi-Head ejecuta varias atenciones en paralelo; Cross-Attention consulta una secuencia distinta.', analogy: 'Varios pares de gafas simultáneos o preguntar a otra sala (traducción).' },
  { term: 'Conexión residual y LayerNorm', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Suma x + f(x) para preservar gradiente y normaliza escalas por token en bloques profundos.', analogy: 'Autopista de seguridad y regulador de volumen entre pisos.' },
  { term: 'Máscara causal vs padding', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Causal bloquea tokens futuros con -inf (GPT); padding bloquea huecos vacíos por ejemplo.', analogy: 'Tapar la página siguiente del libro frente a ignorar hojas en blanco.' },
  { term: 'Decoder-only (GPT) vs Encoder-only (BERT)', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'GPT predice siguiente token con máscara causal; BERT es bidireccional (MLM 80/10/10 + NSP).', analogy: 'Escritor que continúa frases frente a detective que lee izquierda y derecha.' },
  { term: 'Decoding (Greedy, Beam, Temp, Top-p)', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Reglas para muestrear el siguiente token sin modificar los pesos del modelo.', analogy: 'Elegir siempre la opción más conservadora o abrir margen controlado a alternativas.' },

  { term: 'PEFT y Freezing', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-4', definition: 'Congelar la base preentrenada (requires_grad=False) y entrenar solo una fracción mínima de parámetros.', analogy: 'Añadir notas adhesivas a una enciclopedia en lugar de reimprimirla.' },
  { term: 'Adapters y Soft Prompts', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-4', definition: 'Mini-redes residuales internas o vectores virtuales entrenables (Prompt, Prefix y P-Tuning).', analogy: 'Módulos enchufables o pistas numéricas invisibles ajustadas por gradiente.' },
  { term: 'LoRA (Low-Rank Adaptation)', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-4', definition: 'Congela W y entrena ΔW ≈ A·B de rango r (B=0 inicial), fusionable con 0 latencia extra.', analogy: 'Editar una foto con 8 deslizadores en vez de cambiar píxel a píxel.' },
  { term: 'QLoRA (NF4 + bfloat16)', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-4', definition: 'Almacena la base congelada en 4 bits (NF4 + doble cuantización + paged optimizers) y opera en 16 bits.', analogy: 'Guardar el libro en edición de bolsillo y leerlo con lupa de alta resolución.' },
  { term: 'Instruction Tuning (SFT)', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-5', definition: 'Fine-tuning supervisado con pares instrucción → respuesta en plantilla fija para crear un asistente.', analogy: 'Enseñar a un autocompletador a contestar órdenes reales.' },
  { term: 'Instruction Masking', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-5', definition: 'Leer la instrucción como contexto pero excluirla de la pérdida (DataCollatorForCompletionOnlyLM).', analogy: 'Puntuar solo tu respuesta del examen, no que copies el enunciado.' },
  { term: 'Reward Model', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-5', definition: 'Transformer con salida escalar única (num_labels=1) entrenado con pares chosen vs rejected.', analogy: 'Juez automático entrenado con preferencias comparativas humanas.' },
  { term: 'Bradley-Terry Loss', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-5', definition: 'L = -log σ(r_chosen - r_rejected): amplía la brecha entre la respuesta preferida y la descartada.', analogy: 'Muelle que empuja fuerte en empate y se relaja cuando la ventaja ya es holgada.' },
] as const

export const conceptCourseHref = (id: string) => {
  const course = learningCourses.find(course => course.concepts.includes(id))
  if (!course) throw new Error(`Concept has no course: ${id}`)
  return `${GENAI_ROUTE}#${course.id}`
}
