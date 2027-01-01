export const specializationUrl = 'https://www.coursera.org/specializations/generative-ai-engineering-with-llms'
export const GENAI_ROUTE = '/genai/' as const

export type CourseId = 'curso-1' | 'curso-2' | 'curso-3' | 'curso-4' | 'curso-5' | 'curso-6' | 'curso-7'
export type PublishedCourseId = 'curso-1' | 'curso-2' | 'curso-3' | 'curso-4' | 'curso-5'
export type CourseStatus = 'covered' | 'in-progress' | 'upcoming'

export type CourseSectionAnchor = {
  id: string
  label: string
}

export type LearningCourse = {
  id: CourseId
  number: string
  href: string
  shortTitle: string
  title: string
  status: CourseStatus
  statusLabel: string
  available: boolean
  officialTitle: string
  url: string
  question: string
  narrativeHook: string
  hubSummary: string
  readingPattern: string
  highlights: readonly string[]
  sections: readonly CourseSectionAnchor[]
  quiz: ReadonlyArray<readonly [string, string]>
  nextNote?: string
  concepts: readonly string[]
  crossGlossaryLinks?: ReadonlyArray<{ label: string; href: string }>
}

export type TrainingCheck = {
  id: number
  courseId: PublishedCourseId
  courseIds: readonly PublishedCourseId[]
  stage: string
  pitfall: string
  why: string
  rule: string
  crossCourse?: PublishedCourseId
}

export type GlossaryCategory = 'datos' | 'nlp' | 'entrenamiento' | 'transformers' | 'peft'

export type GlossaryEntry = {
  term: string
  category: GlossaryCategory
  categoryLabel: string
  courseId: PublishedCourseId
  definition: string
  analogy: string
  note?: string
}

// Course order and syllabus verified against IBM's public Coursera specialization.
// Availability reflects published personal notes (Cursos 1–4 completos + Curso 5 Módulo 1).
export const learningCourses: readonly LearningCourse[] = [
  {
    id: 'curso-1',
    number: '01',
    href: '/genai/curso-1/',
    shortTitle: 'De texto a números',
    title: 'Cómo lee una máquina: arquitecturas y preparación de datos',
    status: 'covered',
    statusLabel: 'Cubierto',
    available: true,
    officialTitle: 'Generative AI and LLMs: Architecture and Data Preparation',
    url: 'https://www.coursera.org/learn/generative-ai-llm-architecture-data-preparation',
    question: '¿Cómo viaja una frase humana desde el teclado hasta un tensor rectangular [B, S] limpio en PyTorch?',
    narrativeHook: 'Una red neuronal no sabe qué es «perro»; solo multiplica números. Seguimos una frase real desde el espejismo del chat con FLAN-T5 hasta el empaquetado por lotes sin caer en la trampa silenciosa de <pad>.',
    hubSummary: 'Cinco familias generativas, inferencia congelada con FLAN-T5, subpalabras frente a palabras y caracteres, IDs como dorsales de taquilla, Dataset/DataLoader/collate_fn y fallos reales de entorno.',
    readingPattern: 'Línea de montaje · 7 bloques',
    highlights: ['5 familias generativas + mito de parámetros', 'FLAN-T5: inferencia sin memoria propia', 'Subwords, IDs y matrimonio tokenizador↔modelo', 'Dataset, DataLoader, collate_fn y PAD_IDX'],
    sections: [
      { id: 'animacion', label: 'Animación 2.5D' },
      { id: 'mapa-familias', label: '5 familias y parámetros' },
      { id: 'espejismo-chat', label: 'Inferencia FLAN-T5' },
      { id: 'tokenizacion', label: 'Cortar sin romper' },
      { id: 'vocabulario-ids', label: 'Vocabulario y dorsales' },
      { id: 'empaquetado-pytorch', label: 'Empaquetado PyTorch' },
      { id: 'campo-entorno', label: 'Entorno de labs' },
      { id: 'ponte-a-prueba', label: 'Ponte a prueba' },
      { id: 'glosario-curso', label: 'Glosario del curso' },
      { id: 'fallos-curso', label: 'Fallos silenciosos' },
    ],
    quiz: [
      [
        'Si le digo al chatbot de FLAN-T5 «recuerda que me llamo Marc» y en la siguiente pregunta le pregunto «¿cómo me llamo?», ¿por qué no lo sabe?',
        'Porque hacer inferencia no actualiza los pesos del modelo, y en un bucle simple solo le envías el mensaje actual. Para que lo «recuerde», tu código tiene que incluir el historial previo dentro del nuevo prompt.',
      ],
      [
        '¿Por qué no podemos usar simplemente el ID de cada palabra (12, 7, 31) directamente como entrada numérica a una capa lineal?',
        'Porque los IDs son etiquetas arbitrarias (como dorsales). Una capa matemática interpretaría que el ID 300 es el triple que el ID 100, lo cual es absurdo. Por eso convertimos cada ID en un embedding.',
      ],
      [
        '¿Qué diferencia hay entre Dataset, DataLoader y collate_fn en PyTorch?',
        'Dataset expone los ejemplos individuales (__len__ y __getitem__); DataLoader decide qué ejemplos van juntos en cada lote (y baraja frases, nunca sus palabras); collate_fn transforma ese lote en tensores listos para el modelo (tokenizar, pasar a IDs y aplicar pad_sequence).',
      ],
    ],
    concepts: ['tokenizacion-y-vocabulario', 'datos-y-clasificacion'],
  },
  {
    id: 'curso-2',
    number: '02',
    href: '/genai/curso-2/',
    shortTitle: 'Embeddings, RNN y métricas',
    title: 'De letras a significado, memoria secuencial y evaluación',
    status: 'covered',
    statusLabel: 'Cubierto',
    available: false,
    officialTitle: 'Gen AI Foundational Models for NLP & Language Understanding',
    url: 'https://www.coursera.org/learn/gen-ai-foundational-models-for-nlp-and-language-understanding',
    question: '¿Cómo aprende una red significado, orden y memoria — y cómo juzgas un texto libre cuando no hay una única respuesta?',
    narrativeHook: 'Cuatro peldaños evolutivos (One-Hot → Embeddings → N-gramas → Word2Vec/GloVe → RNN/LSTM/Seq2Seq) cruzados con dos salas de máquinas transversales: el motor de entrenamiento en PyTorch y el tribunal de las métricas.',
    hubSummary: 'AG News con EmbeddingBag y offsets, ciclo completo PyTorch + 6 hiperparámetros, N-gramas neuronales y 4 bugs reales de lab, Word2Vec/GloVe y el límite de «banco», puertas GRU/LSTM, Seq2Seq Multi30K y Perplexity/BLEU/ROUGE/METEOR.',
    readingPattern: 'Dos ejes · 6 estaciones',
    highlights: ['One-Hot vs Embeddings + EmbeddingBag (AG News)', 'Motor PyTorch, 6 hiperparámetros y Train/Val/Test', 'N-gramas + 4 bugs reales · Word2Vec/GloVe', 'GRU/LSTM, Seq2Seq y la trampa de negación'],
    sections: [
      { id: 'animacion', label: 'Animación 2.5D' },
      { id: 'estacion-embeddings', label: '01 · Embeddings y AG News' },
      { id: 'estacion-motor', label: '02 · Motor PyTorch' },
      { id: 'estacion-ngramas', label: '03 · N-gramas y 4 bugs' },
      { id: 'estacion-word2vec', label: '04 · Word2Vec y GloVe' },
      { id: 'estacion-secuencias', label: '05 · RNN, LSTM y Seq2Seq' },
      { id: 'estacion-metricas', label: '06 · Tribunal de métricas' },
      { id: 'ponte-a-prueba', label: 'Ponte a prueba' },
      { id: 'glosario-curso', label: 'Glosario del curso' },
      { id: 'fallos-curso', label: 'Fallos silenciosos' },
    ],
    quiz: [
      [
        '¿Cuándo usarías EmbeddingBag y cuándo concatenarías embeddings normales?',
        'EmbeddingBag cuando quieres resumir un documento de longitud variable en un solo vector sin padding y no te importa perder el orden (clasificación simple de temas). Embeddings concatenados cuando el orden importa, como predecir la siguiente palabra en un modelo n-grama.',
      ],
      [
        '¿Por qué CrossEntropyLoss puede dar valores distintos en dos modelos que aciertan exactamente el 80 % de las noticias?',
        'Porque la accuracy solo mira si acertaste o no, mientras que la entropía cruzada mira las probabilidades que repartiste. Un modelo que acierta con 95 % de confianza tiene mucha menor pérdida que uno que acierta por los pelos con 30 % frente a 28 %.',
      ],
      [
        '¿Cuál es la gran limitación de un modelo de lenguaje N-grama aunque sea neuronal?',
        'Su ventana fija. Si solo mira las 4 palabras anteriores, es físicamente incapaz de recordar de quién hablábamos al principio del párrafo, y ampliar mucho la ventana dispara el tamaño de la primera capa.',
      ],
      [
        '¿Cuál es la diferencia esencial entre cómo aprenden Word2Vec y GloVe?',
        'Word2Vec entrena una red pequeña con tareas locales de predicción en ventanas (CBOW predice el centro desde vecinos; Skip-gram predice vecinos desde el centro). GloVe aprovecha estadísticas globales de cuántas veces co-ocurren las palabras en todo el corpus.',
      ],
      [
        '¿Por qué una LSTM resuelve mejor frases largas que una RNN simple?',
        'Porque incorpora un estado de celda (una cinta transportadora para llevar información crítica a lo largo del tiempo) y tres puertas (olvido, entrada, salida) que deciden qué mantener y qué descartar, mitigando el desvanecimiento del gradiente.',
      ],
      [
        '¿Qué hace Teacher Forcing y por qué no puedes usarlo en producción?',
        'Durante el entrenamiento entrega al decoder el token real anterior de la traducción esperada en lugar de su propia predicción, evitando que un error temprano descarrile toda la frase. En producción no conoces la traducción correcta de antemano y el modelo genera autorregresivamente sobre sus propias salidas.',
      ],
      [
        'Si un modelo saca BLEU alto y Perplejidad baja, ¿ya podemos lanzarlo a producción sin mirarlo?',
        'No. Una perplejidad baja solo mide que el texto resulta estadísticamente probable (no verdadero ni útil), y BLEU solo mide solapamiento superficial de n-gramas («tiene fiebre» vs «no tiene fiebre» puntúan altísimo diciendo lo contrario). Siempre hay que inspeccionar ejemplos reales.',
      ],
    ],
    concepts: ['embeddings', 'modelos-de-lenguaje', 'evaluacion-de-modelos'],
  },
  {
    id: 'curso-3',
    number: '03',
    href: '/genai/curso-3/',
    shortTitle: 'Transformers y familias',
    title: 'El corazón del Transformer y las tres grandes familias',
    status: 'covered',
    statusLabel: 'Cubierto',
    available: false,
    officialTitle: 'Generative AI Language Modeling with Transformers',
    url: 'https://www.coursera.org/learn/generative-ai-language-modeling-with-transformers',
    question: '¿Cómo logra un único bloque leer toda la frase en paralelo y dar origen a GPT, BERT y la traducción solo cambiando una máscara?',
    narrativeHook: 'Un solo motor. Tres personalidades. Desarmamos el Transformer pieza a pieza —Posición, Q·K·V con √d_k, bloque residual [B, S, D]— y giramos el interruptor de máscara que separa a GPT, BERT y los modelos Encoder-Decoder.',
    hubSummary: 'Vectores contextuales de «banco», Positional Encoding sin longitud infinita, los 4 pasos de atención y O(S²), bloque apilable, máscaras en AG News, expedientes de GPT/BERT/Multi30K, Decoding y supervivencia PyTorch a escala.',
    readingPattern: 'Despiece industrial · 6 capítulos',
    highlights: ['Positional Encoding + Q·K·V en 4 pasos y √d_k', 'Bloque apilable [B, S, D] + doble máscara <pad>', 'GPT, BERT (MLM 80/10/10 + NSP) y Multi30K', 'Decoding + [B,S,D] vs [S,B,D] y escala en GPU'],
    sections: [
      { id: 'animacion', label: 'Animación 2.5D' },
      { id: 'posicion', label: '01 · Positional Encoding' },
      { id: 'atencion-qkv', label: '02 · Atención Q·K·V' },
      { id: 'bloque-transformer', label: '03 · Bloque apilable' },
      { id: 'mascaras-agnews', label: '04 · Máscaras y AG News' },
      { id: 'tres-familias', label: '05 · GPT, BERT y Traductor' },
      { id: 'decoding-pytorch', label: '06 · Decoding y PyTorch' },
      { id: 'ponte-a-prueba', label: 'Ponte a prueba' },
      { id: 'glosario-curso', label: 'Glosario del curso' },
      { id: 'fallos-curso', label: 'Fallos silenciosos' },
    ],
    quiz: [
      [
        '¿Por qué dividimos Q @ Kᵀ por √d_k antes de aplicar softmax?',
        'Porque al crecer la dimensión d_k, los productos escalares toman valores grandes (como 40 frente a 2) que saturan softmax hacia 1 y 0, dejando gradientes diminutos que estancan el entrenamiento.',
      ],
      [
        '¿Cuál es el coste computacional de la self-attention respecto a la longitud de la frase S?',
        'Cuadrático: O(S²) en memoria y cálculo, porque cada token se compara con todos los demás (matriz S × S por cabeza). Duplicar el tamaño del texto multiplica el coste aproximadamente por 4.',
      ],
      [
        '¿Para qué sirven las conexiones residuales en un bloque Transformer?',
        'Suman la entrada original a la salida de cada subcapa (x + f(x)), creando una autopista directa para conservar información y permitir que los gradientes fluyan hacia atrás al apilar 12 o 96 bloques.',
      ],
      [
        '¿Por qué BERT enmascara con la regla 80 % [MASK], 10 % palabra aleatoria y 10 % intacta en vez de poner [MASK] en el 100 %?',
        'Porque en inferencia real el token [MASK] nunca aparece. Mantener un 20 % sin [MASK] obliga al encoder a comprobar el contexto de todas las palabras y aprender buenas representaciones para tokens visibles.',
      ],
      [
        'En un modelo tipo GPT, ¿por qué podemos entrenar toda una frase en paralelo pero al generar texto tenemos que ir token por token?',
        'Al entrenar ya conocemos la frase entera, así que la máscara causal permite calcular todas las predicciones desplazadas a la vez. Al generar, el token t+1 no existe hasta decidir el token t: cada paso depende del anterior.',
      ],
      [
        'En traducción con Encoder-Decoder, ¿cuántas máscaras distintas suelen intervenir?',
        'Hasta cuatro: máscara de padding en la self-attention del encoder, máscara causal y máscara de padding en la self-attention del decoder, y máscara de padding de la memoria fuente (memory_key_padding_mask) en la cross-attention.',
      ],
    ],
    concepts: ['transformers-y-atencion'],
  },
  {
    id: 'curso-4',
    number: '04',
    href: '/genai/curso-4/',
    shortTitle: 'Fine-Tuning, LoRA y QLoRA',
    title: 'Fine-Tuning inteligente: PyTorch, Hugging Face, PEFT, LoRA y QLoRA',
    status: 'covered',
    statusLabel: 'Cubierto',
    available: false,
    officialTitle: 'Generative AI Engineering and Fine-Tuning Transformers',
    url: 'https://www.coursera.org/learn/generative-ai-engineering-and-fine-tuning-transformers',
    question: '¿Cómo especializas un modelo ya entrenado a tu problema sin romper la GPU ni destruir lo que ya sabía?',
    narrativeHook: 'Desmontamos siete confusiones reales de ingeniería —de PyTorch + Hugging Face y la cirugía de cabeza hasta los dos ejes ortogonales, Adapters, Soft Prompts, LoRA (12.800 → 456 pesos) y QLoRA en 4 bits.',
    hubSummary: 'Ciclo de vida y 4 librerías HF, cirugía de cabeza (AG News→IMDB, BERT→Yelp) y puente SFT (OPT-350m), Adapters 100→50→100, Soft Prompts (3 variantes), LoRA con B=0 y fusión sin latencia, QLoRA NF4 + bfloat16, 6 labs reales y matriz de decisión.',
    readingPattern: 'Playbook de ingeniería · 6 bloques',
    highlights: ['PyTorch + 4 librerías HF · from_config vs from_pretrained', 'Cirugía de cabeza + dos ejes ortogonales (Tarea × Pesos)', 'Adapters, Soft Prompts y LoRA (12.800 → 456 pesos)', 'QLoRA (7B: 14 → 3,5 GB pesos) + matriz de decisión'],
    sections: [
      { id: 'animacion', label: 'Animación 2.5D' },
      { id: 'ciclo-stack', label: '01 · Ciclo y stack HF' },
      { id: 'cirugia-ejes', label: '02 · Cirugía y dos ejes' },
      { id: 'familia-peft', label: '03 · Adapters, Prompts y LoRA' },
      { id: 'qlora-cuantizacion', label: '04 · Cuantización y QLoRA' },
      { id: 'labs-recetas', label: '05 · 6 labs y 2 recetas' },
      { id: 'guia-decision', label: '06 · Matriz de decisión' },
      { id: 'ponte-a-prueba', label: 'Ponte a prueba' },
      { id: 'glosario-curso', label: 'Glosario del curso' },
      { id: 'fallos-curso', label: 'Fallos silenciosos' },
    ],
    quiz: [
      [
        '¿Qué diferencia real hay entre BertForMaskedLM(config) y BertForMaskedLM.from_pretrained("bert-base-uncased")?',
        'El primero crea la arquitectura vacía con pesos aleatorios (no sabe lenguaje todavía); el segundo descarga la arquitectura con los pesos ya preentrenados sobre millones de textos.',
      ],
      [
        '¿Qué ocurre exactamente en PyTorch cuando pones param.requires_grad = False en el cuerpo de un modelo?',
        'Los pesos quedan congelados: siguen participando en el paso hacia delante (forward) para producir representaciones, pero PyTorch no calcula gradientes para ellos ni los actualiza en optimizer.step(), ahorrando memoria y tiempo.',
      ],
      [
        '¿Qué es el olvido catastrófico (catastrophic forgetting)?',
        'El fenómeno por el que, al hacer fine-tuning agresivo de un modelo en una tarea muy concreta, sus pesos cambian tanto que empeora drásticamente en capacidades generales que antes dominaba.',
      ],
      [
        '¿Cuál es la diferencia clave entre Prompt Tuning y Prefix Tuning?',
        'Prompt Tuning añade vectores virtuales aprendibles únicamente en los embeddings de entrada. Prefix Tuning inyecta prefijos aprendibles en las capas de atención (K y V) a lo largo de todas las capas del Transformer.',
      ],
      [
        '¿Por qué en LoRA inicializamos A con ruido aleatorio y B = 0, y no ambas matrices a cero?',
        'B = 0 garantiza que en el paso 0 A · B = 0 y el modelo arranque igual que la base preentrenada. Si ambas empezaran en cero, los gradientes morirían por simetría y no aprenderían nada.',
      ],
      [
        'Si aplicas QLoRA a un modelo 7B, ¿significa que los cálculos y gradientes se hacen en 4 bits?',
        'No. Solo el almacenamiento de los pesos base congelados está en 4 bits (NF4, bajando de ~14 GB a ~3,5 GB). Al operar se descuantizan al vuelo a bfloat16 (16 bits) y las matrices LoRA y sus gradientes viven en mayor precisión.',
      ],
      [
        '¿Tener pocos parámetros entrenables con PEFT garantiza que no habrá overfitting ni olvido catastrófico?',
        'Ayuda mucho a reducirlos, pero no los elimina mágicamente. Datos malos, repetitivos o demasiadas épocas sobreajustan igual; siempre hay que evaluar con datos nuevos.',
      ],
    ],
    concepts: [],
  },
  {
    id: 'curso-5',
    number: '05',
    href: '/genai/curso-5/',
    shortTitle: 'SFT y Reward Modeling',
    title: 'Enseñar a obedecer y a juzgar: Instruction Tuning y Reward Modeling',
    status: 'in-progress',
    statusLabel: 'Módulo 1 cubierto · M2 en curso',
    available: false,
    officialTitle: 'Generative AI Advanced Fine-Tuning for LLMs',
    url: 'https://www.coursera.org/learn/generative-ai-advanced-fine-tuning-for-llms',
    question: '¿Cómo deja un modelo de autocompletar sin rumbo para seguir instrucciones y aprender qué prefieren las personas?',
    narrativeHook: 'Un relato en dos actos: primero enseñamos al modelo a obedecer una plantilla sin castigarlo por no adivinar tu pregunta (SFT + Instruction Masking); después construimos un juez escalar sobre preferencias por pares con Bradley-Terry.',
    hubSummary: 'Contraste real del océano, plantillas \\n y </s>, Instruction Masking + NLL numérico, experimento CodeAlpaca-20k (0,4 → 14,7), 5 reglas de oficio SFT, juez num_labels=1 (Antártida 0,89 vs 0,03), tabla Bradley-Terry y puente honesto hacia M2 (PPO y DPO).',
    readingPattern: 'Dos actos + epílogo M2',
    highlights: ['Acto 1: SFT, Instruction Masking y NLL en números', 'Lab CodeAlpaca-20k + OPT-350M (0,4 → 14,7) y 5 reglas', 'Acto 2: pares vs 1–10, juez GPT-2 y tabla Bradley-Terry', 'Alerta 100 % sintético vs 60–70 % real + epílogo PPO/DPO'],
    sections: [
      { id: 'animacion', label: 'Animación 2.5D' },
      { id: 'acto-sft', label: 'Acto 1 · Instruction Tuning' },
      { id: 'lab-codealpaca', label: 'Lab CodeAlpaca + 5 reglas' },
      { id: 'acto-reward', label: 'Acto 2 · Reward Modeling' },
      { id: 'bradley-terry', label: 'Bradley-Terry y Lab 2' },
      { id: 'epilogo-m2', label: 'Siguiente: Módulo 2' },
      { id: 'ponte-a-prueba', label: 'Ponte a prueba' },
      { id: 'glosario-curso', label: 'Glosario del curso' },
      { id: 'fallos-curso', label: 'Fallos silenciosos' },
    ],
    quiz: [
      [
        '¿Por qué aplicamos Instruction Masking durante SFT en vez de calcular cross-entropy sobre toda la secuencia?',
        'Porque la instrucción la escribe el usuario, no el modelo. Enmascararla en la pérdida hace que el modelo la lea como contexto, pero invierta el 100 % de sus gradientes en generar respuestas precisas en vez de memorizar preguntas repetitivas.',
      ],
      [
        '¿Por qué entrenamos el Reward Model con comparaciones por pares (chosen vs rejected) en lugar de pedir a humanos notas del 1 al 10?',
        'Porque los humanos somos muy inconsistentes poniendo números absolutos (82 un día frente a 65 otro evaluador por lo mismo), pero mucho más rápidos y consistentes decidiendo entre dos respuestas lado a lado cuál es mejor.',
      ],
      [
        'En la pérdida Bradley-Terry L = -log σ(r_chosen - r_rejected), ¿qué pasa si el modelo puntúa peor la respuesta buena que la mala?',
        'La brecha Δ se vuelve negativa, σ(Δ) cae por debajo de 0,5 y -log σ(Δ) supera 0,693, generando un gradiente fuerte que empuja a subir la nota de la buena y bajar la de la mala.',
      ],
      [
        'Con el Reward Model ya entrenado, ¿cuál es el siguiente paso lógico en el Curso 5 (Módulo 2)?',
        'Usarlo como señal de refuerzo para actualizar el LLM generativo mediante RLHF + PPO (con penalización KL para que no pierda el idioma ni hackee al juez), y ver cómo DPO optimiza preferencias directamente sin entrenar un Reward Model aparte.',
      ],
    ],
    nextNote: 'Siguiente parada en curso (Curso 5 · Módulo 2): el LLM como distribución y política (π_θ), RLHF con PPO y penalización KL, y Direct Preference Optimization (DPO) sin Reward Model separado.',
    concepts: [],
    crossGlossaryLinks: [
      { label: 'Cross-Entropy / NLL y BLEU → Curso 02', href: '/genai/curso-2/#glosario-curso' },
      { label: 'Gradient Accumulation → Curso 03', href: '/genai/curso-3/#decoding-pytorch' },
      { label: 'LoRA y Olvido catastrófico → Curso 04', href: '/genai/curso-4/#glosario-curso' },
    ],
  },
  {
    id: 'curso-6',
    number: '06',
    href: '/genai/#curso-6',
    shortTitle: 'Agentes, RAG y LangChain',
    title: 'Agentes de IA, RAG y LangChain',
    status: 'upcoming',
    statusLabel: 'Pendiente',
    available: false,
    officialTitle: 'Fundamentals of AI Agents Using RAG and LangChain',
    url: 'https://www.coursera.org/learn/fundamentals-of-ai-agents-using-rag-and-langchain',
    question: '¿Cómo se conecta un modelo con información externa y herramientas?',
    narrativeHook: 'Del modelo aislado al sistema: tool calling, búsqueda semántica con índices vectoriales (FAISS) y orquestación con LangChain.',
    hubSummary: 'Tool calling, arquitectura RAG con embeddings e índices vectoriales FAISS, in-context learning (zero-shot / few-shot) y componentes principales de LangChain.',
    readingPattern: 'Pendiente de cursar',
    highlights: [],
    sections: [],
    quiz: [],
    concepts: [],
  },
  {
    id: 'curso-7',
    number: '07',
    href: '/genai/#curso-7',
    shortTitle: 'Proyecto final QA + RAG',
    title: 'Proyecto final: aplicación QA con RAG y LangChain',
    status: 'upcoming',
    statusLabel: 'Pendiente',
    available: false,
    officialTitle: 'Project: Generative AI Applications with RAG and LangChain',
    url: 'https://www.coursera.org/learn/project-generative-ai-applications-with-rag-and-langchain',
    question: '¿Cómo se unen carga de documentos, chunking, base vectorial e interfaz?',
    narrativeHook: 'Integración end-to-end de document loaders, text splitters, base vectorial y una interfaz QA en Gradio.',
    hubSummary: 'Proyecto integrador de la especialización sobre documentos reales (independiente de mi producto personal Ainkii).',
    readingPattern: 'Pendiente de cursar',
    highlights: [],
    sections: [],
    quiz: [],
    concepts: [],
  },
] as const

export const publishedCourses = learningCourses.filter(course => course.available)

// Master 11-trap museum (from 11 Chuleta de Labs) shown on /genai/ hub
export const trainingChecks: readonly TrainingCheck[] = [
  {
    id: 1,
    courseId: 'curso-1',
    courseIds: ['curso-1', 'curso-3'],
    stage: 'Tokens y datos · C1–C3',
    pitfall: 'Asumir que <pad> siempre es 0',
    why: 'En torchtext suele ser 1 (y 0 es <unk>): acabas ignorando palabras desconocidas reales y tratando el relleno como señal.',
    rule: 'Leer siempre PAD_IDX = vocab["<pad>"] y propagarlo a pad_sequence, pad_mask y loss.',
  },
  {
    id: 2,
    courseId: 'curso-1',
    courseIds: ['curso-1', 'curso-3', 'curso-4'],
    stage: 'Vocabulario · C1, C3, C4',
    pitfall: 'Mezclar tokenizadores y modelos (o filtrar test en el vocabulario)',
    why: 'El mismo ID apunta a palabras distintas en cada vocabulario (p. ej. 402 en spaCy vs BERT): ejecuta sin error pero entrega ruido.',
    rule: 'Emparejar cada modelo con su tokenizador oficial y construir vocabularios propios solo sobre train.',
  },
  {
    id: 3,
    courseId: 'curso-3',
    courseIds: ['curso-3', 'curso-4'],
    stage: 'Transformers · C3, C4',
    pitfall: 'Olvidar batch_first=True en nn.Transformer*',
    why: 'PyTorch espera [S, B, D] por defecto; pasar [B, S, D] sin el flag cruza la atención entre palabras de frases distintas del lote.',
    rule: 'Fijar batch_first=True de forma explícita y verificar las formas de entrada y salida.',
  },
  {
    id: 4,
    courseId: 'curso-3',
    courseIds: ['curso-3', 'curso-4'],
    stage: 'Máscaras · C3, C4',
    pitfall: 'Ignorar <pad> solo en la función de pérdida',
    why: 'Excluir <pad> en CrossEntropyLoss no impide que self-attention, cross-attention ni mean pooling absorban ruido del relleno.',
    rule: 'Bloquear <pad> en atención, memory_key_padding_mask, mean pooling y loss (ignore_index=PAD_IDX).',
  },
  {
    id: 5,
    courseId: 'curso-3',
    courseIds: ['curso-3'],
    stage: 'Atención · C3',
    pitfall: 'Aplicar softmax(..., dim=0) o omitir / √d_k',
    why: 'Normalizar fuera de dim=-1 reparte los pesos sobre queries en vez de keys, y omitir / √d_k satura softmax matando gradientes.',
    rule: 'Escalar Q·Kᵀ / √d_k, aplicar −∞ antes del softmax y normalizar siempre en dim=-1.',
  },
  {
    id: 6,
    courseId: 'curso-3',
    courseIds: ['curso-3'],
    stage: 'Decoder GPT · C3',
    pitfall: 'Conectar lm_head a los embeddings en vez de al Transformer',
    why: 'Un cableado descuidado deja todos los bloques de atención fuera del grafo de predicción sin lanzar ninguna excepción.',
    rule: 'Verificar explícitamente que el flujo completo sea embeddings → transformer → lm_head.',
  },
  {
    id: 7,
    courseId: 'curso-4',
    courseIds: ['curso-4'],
    stage: 'Hugging Face · C4',
    pitfall: 'Confundir from_config con from_pretrained',
    why: 'BertForMaskedLM(config) crea una arquitectura vacía con pesos aleatorios (cerebro en blanco), no un modelo preentrenado.',
    rule: 'Usar from_pretrained(...) para especializar y comprobar una inferencia base antes de entrenar.',
  },
  {
    id: 8,
    courseId: 'curso-4',
    courseIds: ['curso-4'],
    stage: 'Fine-Tuning · C4',
    pitfall: 'Creer que un «full fine-tuning» descongela todo sin mirar',
    why: 'En el lab de PyTorch del Curso 4, el supuesto full fine-tuning deja congelados los embeddings GloVe sin avisar.',
    rule: 'Imprimir siempre el conteo de parámetros con requires_grad=True al arrancar cada entrenamiento.',
  },
  {
    id: 9,
    courseId: 'curso-4',
    courseIds: ['curso-4'],
    stage: 'PEFT / LoRA · C4',
    pitfall: 'Guardar solo A y B de LoRA tras cambiar la cabeza clasificadora',
    why: 'Si reemplazaste la capa final (p. ej. fc2 para 2 clases) y persistes únicamente las matrices LoRA, pierdes el clasificador al recargar.',
    rule: 'Guardar juntos modelo base, pesos LoRA y cualquier nueva cabeza entrenada.',
  },
  {
    id: 10,
    courseId: 'curso-5',
    courseIds: ['curso-4', 'curso-5'],
    stage: 'Labs IBM · C4, C5',
    pitfall: 'Creer que una notebook con outputs ya se entrenó',
    why: 'Varias notebooks dejan #trainer.train() comentado y descargan checkpoints o salidas precomputadas (.zip/.pkl) para no esperar en CPU.',
    rule: 'Comprobar siempre si el bucle de entrenamiento corrió de verdad o cargó resultados pre-guardados.',
  },
  {
    id: 11,
    courseId: 'curso-5',
    courseIds: ['curso-5'],
    stage: 'Reward Modeling · C5',
    pitfall: 'Fiarse del 100 % win rate en RewardTrainer',
    why: 'El lab evalúa pares del propio conjunto de entrenamiento en un dataset sintético limpio, no preferencias humanas reales.',
    rule: 'Evaluar siempre sobre test no visto: en preferencias humanas ambiguas, un 60–70 % ya es un buen juez.',
  },
] as const

// Course-specific curated silent pitfalls & lab controls (agreed in the 5 Neon debates)
export const courseChecks: Readonly<Record<PublishedCourseId, readonly TrainingCheck[]>> = {
  'curso-1': [
    {
      id: 1,
      courseId: 'curso-1',
      courseIds: ['curso-1'],
      stage: 'Vocabulario y padding',
      pitfall: 'Asumir que <pad> vale 0',
      why: 'En librerías como torchtext, 0 suele ser <unk> y 1 es <pad>. Fijar 0 a mano corrompe palabras desconocidas reales y trata el relleno como contenido.',
      rule: 'Consultar siempre PAD_IDX = vocab["<pad>"], pasarlo a pad_sequence y conservar pad_mask = (padded == PAD_IDX).',
    },
    {
      id: 2,
      courseId: 'curso-1',
      courseIds: ['curso-1'],
      stage: 'Tokenizador y splits',
      pitfall: 'Mezclar tokenizadores y modelos (o crear el vocabulario con test)',
      why: 'El ID 402 puede ser «mesa» en spaCy y «hospital» en BERT: el código corre sin lanzar error, pero el modelo lee un sinsentido.',
      rule: 'Usar siempre el tokenizador emparejado al modelo preentrenado; si creas vocabulario propio, ajustarlo solo sobre train y congelarlo.',
    },
    {
      id: 3,
      courseId: 'curso-1',
      courseIds: ['curso-1'],
      stage: 'DataLoader y pad_sequence',
      pitfall: 'Barajar palabras internas o pasar listas sueltas a pad_sequence',
      why: 'pad_sequence solo acepta tensores de PyTorch, y rellenar hasta la frase más larga de todo el dataset desperdicia memoria frente a rellenar por lote.',
      rule: 'Dejar que DataLoader(shuffle=True) baraje frases completas (nunca sus palabras) y aplicar pad_sequence por lote dentro de collate_fn.',
    },
    {
      id: 4,
      courseId: 'curso-1',
      courseIds: ['curso-1'],
      stage: 'Inferencia en chat',
      pitfall: 'Creer que el chatbot aprende o recuerda tu conversación',
      why: 'Hacer inferencia sobre un modelo como FLAN-T5 solo lee pesos congelados y cada llamada simple solo recibe el prompt actual.',
      rule: 'Reenviar explícitamente el historial en tu código cuando necesites memoria conversacional y no confundir inferencia con entrenamiento.',
    },
  ],
  'curso-2': [
    {
      id: 1,
      courseId: 'curso-2',
      courseIds: ['curso-2'],
      stage: 'Pérdida en PyTorch',
      pitfall: 'Pasar probabilidades ya pasadas por softmax a nn.CrossEntropyLoss()',
      why: 'CrossEntropyLoss aplica softmax internamente; volver a aplicarlo antes distorsiona los gradientes sin lanzar ningún error.',
      rule: 'Entregar siempre los logits crudos directamente desde la capa lineal a CrossEntropyLoss.',
    },
    {
      id: 2,
      courseId: 'curso-2',
      courseIds: ['curso-2'],
      stage: 'Bucle de entrenamiento',
      pitfall: 'Olvidar optimizer.zero_grad() o scheduler.step()',
      why: 'Sin zero_grad() los gradientes se acumulan entre lotes; olvidar scheduler.step() (bug real de los labs de N-gramas) deja el learning rate fijo.',
      rule: 'Seguir el trío zero_grad() → backward() → step(), aplicar clip_grad_norm_ y llamar a scheduler.step() en cada época.',
    },
    {
      id: 3,
      courseId: 'curso-2',
      courseIds: ['curso-2'],
      stage: 'Modo evaluación',
      pitfall: 'Usar solo model.eval() o solo torch.no_grad() al validar',
      why: 'Hacen cosas distintas: eval() cambia Dropout/BatchNorm y no_grad() apaga el grafo de gradientes; además hay que volver a model.train().',
      rule: 'Combinar siempre model.eval() con with torch.no_grad(): al evaluar y restaurar model.train() al reanudar.',
    },
    {
      id: 4,
      courseId: 'curso-2',
      courseIds: ['curso-2'],
      stage: 'Transferencia GloVe',
      pitfall: 'Desfase de IDs al cargar embeddings preentrenados de GloVe',
      why: 'Si añades <unk> o <pad> al inicio del vocabulario sin realinear filas, cada palabra recibe el vector de otra sin ningún aviso.',
      rule: 'Verificar que cada índice de la matriz GloVe coincida exactamente con el ID de su palabra en el vocabulario.',
    },
    {
      id: 5,
      courseId: 'curso-2',
      courseIds: ['curso-2'],
      stage: 'Labs de N-gramas',
      pitfall: 'Generación rota y relleno circular en ejemplos de N-gramas',
      why: 'En el código del curso se seguía leyendo tokens originales en vez de inyectar palabras generadas, y el relleno circular pegaba el principio del texto inventando continuaciones falsas.',
      rule: 'Añadir cada token generado a la ventana deslizante y nunca completar lotes copiando el inicio del documento.',
    },
    {
      id: 6,
      courseId: 'curso-2',
      courseIds: ['curso-2'],
      stage: 'Splits y checkpoints',
      pitfall: 'Quedarse con la última época o filtrar datos en el vocabulario',
      why: 'La última época suele estar ya en overfitting y construir el vocabulario fuera de train introduce fuga de información.',
      rule: 'Construir el vocabulario solo con train y guardar el mejor checkpoint según validación, dejando test intacto para el final.',
    },
    {
      id: 7,
      courseId: 'curso-2',
      courseIds: ['curso-2'],
      stage: 'Perplejidad',
      pitfall: 'Comparar Perplexity entre tokenizadores distintos o incluyendo <pad>',
      why: 'Cambiar el tokenizador o incluir posiciones de relleno en la pérdida media altera la cifra y vuelve inválida la comparación.',
      rule: 'Comparar Perplexity solo con el mismo dataset, mismo tokenizador y excluyendo <pad> (ignore_index=PAD_IDX).',
    },
    {
      id: 8,
      courseId: 'curso-2',
      courseIds: ['curso-2'],
      stage: 'Métricas de generación',
      pitfall: 'Validar un modelo solo porque BLEU/ROUGE sean altos o Perplexity baja',
      why: '«El paciente tiene fiebre» y «El paciente no tiene fiebre» comparten casi todos los n-gramas diciendo lo opuesto; la perplejidad no mide veracidad.',
      rule: 'Usar las métricas como brújula comparativa entre experimentos e inspeccionar siempre salidas reales.',
    },
  ],
  'curso-3': [
    {
      id: 1,
      courseId: 'curso-3',
      courseIds: ['curso-3'],
      stage: 'Tensores en PyTorch',
      pitfall: 'Olvidar batch_first=True en nn.Transformer*',
      why: 'Hugging Face usa [B, S, D], pero nn.Transformer espera [S, B, D] por defecto: omitir el flag mezcla la atención entre frases distintas del lote.',
      rule: 'Fijar batch_first=True explícitamente en capas/módulos Transformer y comprobar dimensiones con un ejemplo pequeño.',
    },
    {
      id: 2,
      courseId: 'curso-3',
      courseIds: ['curso-3'],
      stage: 'Padding en atención y pooling',
      pitfall: 'Ignorar <pad> solo en un sitio (o olvidar memory_key_padding_mask)',
      why: 'Ocultar <pad> solo en la loss o en el encoder no impide que la cross-attention o el mean pooling (10 palabras + 50 relleno) diluyan toda la señal.',
      rule: 'Enmascarar <pad> en self-attention, en memory_key_padding_mask del decoder, en mean pooling y en CrossEntropyLoss.',
    },
    {
      id: 3,
      courseId: 'curso-3',
      courseIds: ['curso-3'],
      stage: 'Scaled Dot-Product (Lab 1)',
      pitfall: 'Aplicar softmax(..., dim=0) u omitir / √d_k',
      why: 'En las celdas translate del lab aparece dim=0 (normaliza por columnas en vez de filas de query) y falta escalar, saturando softmax.',
      rule: 'Dividir siempre por math.sqrt(d_k), aplicar −∞ antes del softmax y normalizar en dim=-1.',
    },
    {
      id: 4,
      courseId: 'curso-3',
      courseIds: ['curso-3'],
      stage: 'Lab Decoder GPT',
      pitfall: 'Conectar lm_head a los embeddings en lugar de al Transformer',
      why: 'El modelo entrena sin lanzar excepción dejando todas las capas de atención sin participar en la predicción final.',
      rule: 'Confirmar que la proyección de salida recibe la salida del bloque Transformer: embeddings → transformer → lm_head.',
    },
    {
      id: 5,
      courseId: 'curso-3',
      courseIds: ['curso-3'],
      stage: 'Labs BERT y Multi30K',
      pitfall: 'Mezclar vocabularios de idioma o corromper entradas antes de guardar targets',
      why: 'En Multi30K, el ID 45 en spaCy alemán no coincide con el ID 45 en inglés; en BERT, si enmascaras in-place antes de copiar la respuesta pierdes el target real.',
      rule: 'Mantener vocabularios separados por idioma sobre train y guardar las etiquetas limpias antes de aplicar el 80/10/10 de MLM.',
    },
    {
      id: 6,
      courseId: 'curso-3',
      courseIds: ['curso-3'],
      stage: 'Generación autorregresiva',
      pitfall: 'Recortar ventanas en GPT sin insertar <|endoftext|> antes',
      why: 'Si recortas secuencias de IMDB antes de añadir el marcador de cierre al final de cada reseña, el modelo casi nunca aprende cuándo parar.',
      rule: 'Añadir <|endoftext|> al final de cada documento antes de trocear en ventanas de entrenamiento.',
    },
  ],
  'curso-4': [
    {
      id: 1,
      courseId: 'curso-4',
      courseIds: ['curso-4'],
      stage: 'Carga en Hugging Face',
      pitfall: 'Confundir from_config con from_pretrained (o romper tokenizador↔embeddings)',
      why: 'BertForMaskedLM(config) instancia pesos aleatorios vacíos; entrenar un tokenizador nuevo desde cero ya no encaja con pesos preentrenados.',
      rule: 'Usar siempre from_pretrained(...) al especializar y validar una inferencia base antes de lanzar el entrenamiento.',
    },
    {
      id: 2,
      courseId: 'curso-4',
      courseIds: ['curso-4'],
      stage: 'Auditoría de parámetros',
      pitfall: 'Creer que el «full fine-tuning» descongela todo sin comprobar requires_grad',
      why: 'En el lab de PyTorch del Curso 4, el supuesto full fine-tuning deja congelados los embeddings GloVe en silencio.',
      rule: 'Imprimir siempre cuántos parámetros tienen requires_grad=True antes de dar por buena la configuración.',
    },
    {
      id: 3,
      courseId: 'curso-4',
      courseIds: ['curso-4'],
      stage: 'Persistencia LoRA',
      pitfall: 'Guardar solo A y B de LoRA tras sustituir la cabeza clasificadora (fc2)',
      why: 'Al reemplazar la capa final para 2 o 5 clases y guardar únicamente los adaptadores, pierdes el clasificador entrenado al recargar.',
      rule: 'Persistir juntos el modelo base, los pesos LoRA y cualquier nueva cabeza entrenada.',
    },
    {
      id: 4,
      courseId: 'curso-4',
      courseIds: ['curso-4'],
      stage: 'Notebooks en CPU',
      pitfall: 'Dar por entrenada una notebook que tiene #trainer.train() comentado',
      why: 'En el lab de preentrenamiento (WikiText) se comenta el entrenamiento y se cargan pesos pre-guardados de IBM para no esperar horas en CPU.',
      rule: 'Comprobar siempre que el bucle de entrenamiento se ejecutó de verdad y no solo imprimió predicciones de un checkpoint precargado.',
    },
    {
      id: 5,
      courseId: 'curso-4',
      courseIds: ['curso-4'],
      stage: 'Criterio de evaluación',
      pitfall: 'Confundir confianza softmax con validez de tarea o creer que PEFT elimina el overfitting',
      why: 'Pasar spam a un modelo de sentimiento devuelve una probabilidad alta que no responde si es spam; y PEFT con datos malos o demasiadas épocas sobreajusta igual.',
      rule: 'Alinear siempre el modelo con la pregunta de negocio, evitar fuga train/val/test y evaluar en datos nuevos.',
    },
    {
      id: 6,
      courseId: 'curso-4',
      courseIds: ['curso-4', 'curso-3'],
      stage: 'Regresión lab PyTorch · ver C3',
      pitfall: 'Olvidar batch_first=True en nn.TransformerEncoderLayer manual',
      why: 'El lab manual del Curso 4 pasa [B, S, D] sin batch_first=True, mezclando frases distintas del lote en la atención.',
      rule: 'Añadir batch_first=True al instanciar capas Transformer manuales en PyTorch.',
      crossCourse: 'curso-3',
    },
    {
      id: 7,
      courseId: 'curso-4',
      courseIds: ['curso-4', 'curso-3'],
      stage: 'Regresión lab PyTorch · ver C3',
      pitfall: 'Omitir la máscara de <pad> en atención y mean pooling en el lab manual',
      why: 'El ejemplo manual de clasificación deja visible el relleno al atender y al promediar tokens.',
      rule: 'Propagar pad_mask tanto a la atención como al promedio final de tokens reales.',
      crossCourse: 'curso-3',
    },
  ],
  'curso-5': [
    {
      id: 1,
      courseId: 'curso-5',
      courseIds: ['curso-5'],
      stage: 'Evaluación Reward Model',
      pitfall: 'Fiarse del 100 % win rate en RewardTrainer',
      why: 'El lab evalúa sobre muestras del propio conjunto de entrenamiento de un dataset sintético limpio; en datos humanos ambiguos, los evaluadores discrepamos un 25–30 %.',
      rule: 'Evaluar siempre en un split de test independiente: un 60–70 % de acuerdo con preferencias humanas reales ya indica un buen juez.',
    },
    {
      id: 2,
      courseId: 'curso-5',
      courseIds: ['curso-5'],
      stage: 'Notebooks IBM en CPU',
      pitfall: 'Asumir que SFTTrainer o RewardTrainer entrenaron desde cero en el lab',
      why: 'Ambos labs descargan salidas precomputadas o el checkpoint RetriverTrainerModel.zip cuando se ejecutan sin GPU.',
      rule: 'Verificar explícitamente si el entrenamiento corrió sobre tus datos o si se cargó un artefacto precalculado.',
    },
    {
      id: 3,
      courseId: 'curso-5',
      courseIds: ['curso-5'],
      stage: 'Plantillas SFT',
      pitfall: 'Desajuste de delimitadores, saltos de línea (\\n) o </s> entre train e inferencia',
      why: 'El LLM solo ve texto plano: quitar \\n rompe código Python y cambiar ### Response: en inferencia hace que no reconozca cuándo responder ni cuándo callarse.',
      rule: 'Reutilizar exactamente la misma función de formato en entrenamiento, evaluación e inferencia.',
    },
    {
      id: 4,
      courseId: 'curso-5',
      courseIds: ['curso-5'],
      stage: 'Tokenizador GPT-2 y OPT',
      pitfall: 'Fijar pad_token solo en el tokenizer (u olvidar padding_side="left" al generar)',
      why: 'GPT-2 no tiene pad_token por defecto: omitir model.config.pad_token_id rompe el batching de RewardTrainer; generar en lotes con padding a la derecha corrompe continuaciones.',
      rule: 'Fijar tokenizer.pad_token = tokenizer.eos_token y model.config.pad_token_id = model.config.eos_token_id, y usar padding_side="left" al generar.',
    },
    {
      id: 5,
      courseId: 'curso-5',
      courseIds: ['curso-5'],
      stage: 'Sesgo del juez',
      pitfall: 'Confundir la nota del Reward Model con «verdad objetiva»',
      why: 'El juez solo refleja el criterio de sus pares de entrenamiento: si sus datos premiaran chistes absurdos, puntuaría mejor a los pingüinos que al Tratado Antártico.',
      rule: 'Auditar la calidad de los pares chosen/rejected y revisar salidas reales con ojos humanos.',
    },
  ],
} as const

export const glossaryCategories: ReadonlyArray<{ id: 'all' | GlossaryCategory; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'datos', label: 'Tokens y datos' },
  { id: 'nlp', label: 'Embeddings y RNN' },
  { id: 'entrenamiento', label: 'Entreno y métricas' },
  { id: 'transformers', label: 'Transformers' },
  { id: 'peft', label: 'PEFT y alineamiento' },
]

// Complete 52-term Human Glossary from 10 Glosario Humano (Cursos 01 a 05·M1)
export const humanGlossary: readonly GlossaryEntry[] = [
  // 1. Texto, Tokens y Datos (8 términos · Curso 01)
  { term: 'Token', category: 'datos', categoryLabel: 'Tokens y datos', courseId: 'curso-1', definition: 'Pieza mínima de texto (palabra, subpalabra o signo) con la que trabaja el modelo.', analogy: 'Las piezas de Lego de una frase.' },
  { term: 'Tokenización', category: 'datos', categoryLabel: 'Tokens y datos', courseId: 'curso-1', definition: 'Dividir texto en tokens (por palabra, carácter o subwords).', analogy: 'Cortar una verdura antes de cocinarla.' },
  { term: 'Vocabulario e ID', category: 'datos', categoryLabel: 'Tokens y datos', courseId: 'curso-1', definition: 'Tabla que asigna un número entero único a cada token para localizar su embedding.', analogy: 'El número de dorsal: identifica, no ordena.' },
  { term: 'Tokens especiales', category: 'datos', categoryLabel: 'Tokens y datos', courseId: 'curso-1', definition: 'Marcas estructurales: <unk> (desconocido), <pad> (relleno), <bos>/<sos> (inicio), <eos> (fin); en BERT se suman [CLS], [SEP] y [MASK].', analogy: 'Señales de tráfico dentro del texto.' },
  { term: 'Tensor', category: 'datos', categoryLabel: 'Tokens y datos', courseId: 'curso-1', definition: 'Contenedor multidimensional de números (vector 1D, matriz 2D, cubo 3D…).', analogy: 'Una hoja de cálculo que puede tener varias dimensiones.' },
  { term: 'Batch (lote)', category: 'datos', categoryLabel: 'Tokens y datos', courseId: 'curso-1', definition: 'Grupo de ejemplos procesados juntos en paralelo.', analogy: 'Llevar varios ladrillos en carretilla en vez de uno a uno.' },
  { term: 'Padding y Truncation', category: 'datos', categoryLabel: 'Tokens y datos', courseId: 'curso-1', definition: 'Rellenar secuencias cortas con <pad> o recortar las largas para formar un tensor rectangular.', analogy: 'Cortar o añadir folios en blanco para que todos los dosieres midan igual.' },
  { term: 'Dataset / DataLoader / collate_fn', category: 'datos', categoryLabel: 'Tokens y datos', courseId: 'curso-1', definition: 'Almacén de ejemplos, repartidor por lotes que baraja frases y función que empaqueta y aplica padding al lote.', analogy: 'Almacén → repartidor → caja empaquetada.' },

  // 2. Embeddings y Redes Clásicas (12 términos · Curso 02)
  { term: 'One-Hot Encoding', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Vector gigante lleno de ceros y un solo 1 en la posición de la palabra, ciego al parecido semántico.', analogy: 'Una lista con 50.000 casillas donde solo marcas una con X.' },
  { term: 'Bag of Words (BoW)', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Representar un texto contando qué palabras aparecen, ignorando por completo su orden.', analogy: 'Meter todas las palabras de una frase en una bolsa y agitar.' },
  { term: 'Embedding', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Vector denso y corto de números decimales aprendidos que capturan rasgos de uso de un token.', analogy: 'Coordenadas GPS de una palabra en un mapa de significado.' },
  { term: 'EmbeddingBag y offsets', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Promedia o suma los embeddings de cada documento usando offsets que marcan dónde empieza cada uno sin padding.', analogy: 'Licuadora que saca un solo batido por noticia.' },
  { term: 'N-grama', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Modelo de lenguaje que predice el siguiente token mirando una ventana fija de n−1 tokens anteriores.', analogy: 'Leer por un agujero que solo deja ver las 2 últimas palabras.' },
  { term: 'Word2Vec (CBOW / Skip-gram)', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Aprende embeddings sin etiquetas adivinando la palabra central desde sus vecinos (CBOW) o los vecinos desde el centro (Skip-gram).', analogy: '«Dime con quién andas y te diré quién eres».' },
  { term: 'GloVe', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Aprende embeddings a partir de estadísticas globales de co-ocurrencia en todo el corpus.', analogy: 'Un censo completo de qué palabras salen juntas en la biblioteca.' },
  { term: 'Similitud coseno', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Mide si dos vectores apuntan en la misma dirección (1 = igual dirección, 0 = perpendiculares).', analogy: 'Comparar hacia dónde apuntan dos brújulas.' },
  { term: 'RNN / GRU / LSTM', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Redes que leen paso a paso actualizando un estado oculto; GRU y LSTM añaden puertas (y cell state en LSTM) contra el olvido.', analogy: 'Leer con una libreta mental (LSTM lleva además una cinta transportadora para notas críticas).' },
  { term: 'Seq2Seq (Encoder-Decoder)', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Una red lee toda la entrada y otra genera la salida paso a paso admitiendo longitudes distintas.', analogy: 'Un intérprete que escucha toda tu frase antes de empezar a traducir.' },
  { term: 'Teacher Forcing', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'En entrenamiento, darle al decoder el token real anterior en vez de su propia predicción.', analogy: 'Rueditas de bici para que un tropiezo no descarrille toda la frase.' },
  { term: 'Generación autorregresiva', category: 'nlp', categoryLabel: 'Embeddings y RNN', courseId: 'curso-2', definition: 'Generar un token, añadirlo a la entrada y repetir paso a paso para predecir el siguiente.', analogy: 'Escribir una historia frase a frase leyendo lo que acabas de poner.' },

  // 3. Entrenamiento y Evaluación (9 términos · Curso 02)
  { term: 'Logits y Softmax', category: 'entrenamiento', categoryLabel: 'Entreno y métricas', courseId: 'curso-2', definition: 'Logits son puntuaciones en crudo; Softmax las convierte en probabilidades positivas que suman 1.', analogy: 'Notas sin normalizar → porcentajes de apuesta.' },
  { term: 'Cross-Entropy / NLL', category: 'entrenamiento', categoryLabel: 'Entreno y métricas', courseId: 'curso-2', definition: 'Función de error (−log P_correcto) que castiga con dureza estar muy seguro de una respuesta equivocada.', analogy: 'Un profesor que penaliza mucho apostar fuerte por la respuesta falsa.' },
  { term: 'Gradiente y Backpropagation', category: 'entrenamiento', categoryLabel: 'Entreno y métricas', courseId: 'curso-2', definition: 'Dirección y fuerza con la que cada peso influyó en el error; permite saber hacia dónde ajustarlo.', analogy: 'La pendiente de la montaña que te dice hacia dónde bajar.' },
  { term: 'Optimizador (SGD, AdamW)', category: 'entrenamiento', categoryLabel: 'Entreno y métricas', courseId: 'curso-2', definition: 'Algoritmo que actualiza los pesos usando los gradientes calculados en backward().', analogy: 'La forma de dar los pasos cuesta abajo.' },
  { term: 'Hiperparámetros', category: 'entrenamiento', categoryLabel: 'Entreno y métricas', courseId: 'curso-2', definition: 'Decisiones previas al entrenamiento: learning rate, batch size, épocas, gradient clipping, scheduler o rango r.', analogy: 'Los ajustes del horno; los parámetros son la receta que aprende el modelo.' },
  { term: 'Overfitting / Underfitting', category: 'entrenamiento', categoryLabel: 'Entreno y métricas', courseId: 'curso-2', definition: 'Memorizar train y fallar en textos nuevos frente a aprender demasiado poco incluso en train.', analogy: 'Empollarse el examen del año pasado vs no estudiar casi nada.' },
  { term: 'Perplejidad (Perplexity)', category: 'entrenamiento', categoryLabel: 'Entreno y métricas', courseId: 'curso-2', definition: 'exp(cross-entropy media por token): mide cuánto sorprende el texto real al modelo (menor = mejor).', analogy: 'Entre cuántas opciones duda el modelo en cada palabra.' },
  { term: 'Precisión / Recall / F1', category: 'entrenamiento', categoryLabel: 'Entreno y métricas', courseId: 'curso-2', definition: 'Precisión = de lo que dije, cuánto acerté; Recall = de lo esperado, cuánto cubrí; F1 = equilibrio entre ambos.', analogy: 'Tirar pocos tiros sin fallar vs darle a todas las dianas.' },
  { term: 'BLEU / ROUGE / METEOR', category: 'entrenamiento', categoryLabel: 'Entreno y métricas', courseId: 'curso-2', definition: 'Métricas contra referencia humana: precisión n-gramas (BLEU), cobertura 1/2/L/S (ROUGE) y alineación con sinónimos/raíces (METEOR).', analogy: 'Brújulas rápidas para experimentos, ciegas a negaciones sutiles.' },

  // 4. Transformers (10 términos · Curso 03)
  { term: 'Positional Encoding', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Vector sumado al embedding para indicar el orden (fórmula sinusoidal fija o tabla aprendida).', analogy: 'Pegarle un número de asiento a cada palabra.' },
  { term: 'Query, Key, Value (Q, K, V)', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Q expresa qué busca un token, K la etiqueta que ofrece cada candidato y V el contenido que recoge si encaja.', analogy: 'Buscar en biblioteca: consulta, etiqueta del lomo y contenido real del libro.' },
  { term: 'Scaled Dot-Product Attention', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'softmax(Q·Kᵀ / √d_k) V; dividir por √d_k evita saturar softmax y matar gradientes.', analogy: 'Mezcla ponderada de contenido calibrada según afinidad.' },
  { term: 'Self-Attention vs Cross-Attention', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Self saca Q, K, V de la misma frase; Cross usa Q del decoder consultando K y V de la memoria del encoder.', analogy: 'Hablar entre compañeros de clase vs preguntarle a otra sala.' },
  { term: 'Multi-Head Attention', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Varias atenciones en paralelo en subespacios distintos (d_model / num_heads), luego concatenadas.', analogy: 'Leer la misma frase con varios pares de gafas a la vez.' },
  { term: 'Conexión residual y LayerNorm', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Sumar la entrada a la salida (x + f(x)) y estabilizar escalas por token para apilar bloques profundos.', analogy: 'Autopista de seguridad + regulador de volumen.' },
  { term: 'Máscara causal vs de padding', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Causal bloquea el futuro con −∞ (triangular, GPT); padding bloquea huecos <pad> por ejemplo.', analogy: 'Tapar la página siguiente vs ignorar hojas en blanco.' },
  { term: 'GPT (Decoder-only)', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Solo mira hacia atrás con máscara causal; preentrenado prediciendo el siguiente token desplazado una posición.', analogy: 'Escritor que continúa cualquier inicio de texto.' },
  { term: 'BERT (Encoder-only)', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Bidireccional; preentrenado con MLM (15 % → 80 % [MASK] / 10 % azar / 10 % igual) y NSP ([CLS] A [SEP] B [SEP]).', analogy: 'Detective que lee izquierda y derecha para rellenar huecos o clasificar.' },
  { term: 'Decoding (Greedy, Beam, Temp, Top-k, Top-p)', category: 'transformers', categoryLabel: 'Transformers', courseId: 'curso-3', definition: 'Reglas para elegir el siguiente token a partir de probabilidades sin modificar los pesos del modelo.', analogy: 'Elegir siempre lo seguro vs darle más o menos creatividad al sorteo.' },

  // 5. Fine-Tuning, PEFT y Alineamiento (13 términos · Cursos 04 y 05)
  { term: 'Preentrenamiento / Fine-Tuning / Inferencia', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-4', definition: 'Formación general autosupervisada (más preentrenamiento continuo opcional), especialización en tarea y uso sin modificar pesos.', analogy: 'Carrera universitaria → máster → trabajar.' },
  { term: 'Freezing (requires_grad=False)', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-4', definition: 'Dejar fijos los pesos de unas capas (participan en forward, sin gradientes ni step) para entrenar solo otras.', analogy: 'Congelar los cimientos y reformar solo el ático.' },
  { term: 'Olvido catastrófico', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-4', definition: 'Perder capacidades generales previas al sobre-adaptar un modelo a una tarea muy concreta.', analogy: 'Aprender italiano a tope y olvidarte de hablar francés.' },
  { term: 'PEFT', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-4', definition: 'Familia de técnicas que congelan el modelo base y entrenan muy pocos parámetros extra (a veces < 1 %).', analogy: 'Poner notas adhesivas en una enciclopedia en vez de reimprimirla.' },
  { term: 'Adapters', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-4', definition: 'Mini-redes con cuello de botella (p. ej. 100 → 50 → 100) y residual insertadas dentro de las capas del Transformer.', analogy: 'Pequeños módulos enchufados entre pisos del edificio.' },
  { term: 'Soft Prompts (Prompt / Prefix / P-Tuning)', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-4', definition: 'Vectores virtuales entrenados por gradiente: solo entrada (Prompt), capas K/V de todo el modelo (Prefix) o mini-red auxiliar (P-Tuning).', analogy: 'Pistas numéricas invisibles entrenadas por backpropagation.' },
  { term: 'LoRA (Low-Rank Adaptation)', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-4', definition: 'Congela W y aprende ΔW ≈ A·B de rango r (A aleatoria, B = 0 al inicio), fusionable con cero latencia extra.', analogy: 'Editar una foto con 8 deslizadores en vez de píxel a píxel.' },
  { term: 'Cuantización y QLoRA (NF4 + bfloat16)', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-4', definition: 'Guarda la base congelada en 4 bits (NF4 + doble cuantización + paged optimizers) y descuantiza a bfloat16 al operar entrenando LoRA en 16 bits.', analogy: 'Guardar el libro en edición de bolsillo y usar lupa de alta resolución al leerlo.' },
  { term: 'Instruction Tuning (SFT)', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-5', definition: 'Fine-tuning supervisado con pares (instruction, input opcional, output) en plantilla fija mediante SFTTrainer.', analogy: 'Enseñarle a un autocompletador a contestar órdenes como asistente.' },
  { term: 'Instruction Masking', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-5', definition: 'Leer la instrucción como contexto pero excluirla de la pérdida (DataCollatorForCompletionOnlyLM) para entrenar solo sobre la respuesta.', analogy: 'No ponerte nota por copiar el enunciado del examen, solo por tu respuesta.' },
  { term: 'Reward Model', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-5', definition: 'Transformer con una sola neurona de salida (num_labels=1) que puntúa (pregunta + respuesta) según preferencias humanas.', analogy: 'El juez automático que puntúa respuestas.' },
  { term: 'Bradley-Terry Loss', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-5', definition: 'L = −log σ(r_chosen − r_rejected): amplía la brecha entre la respuesta preferida y la descartada.', analogy: 'Muelle que empuja fuerte en empate y se relaja cuando la ventaja ya es holgada.' },
  { term: 'RLHF (PPO) y DPO', category: 'peft', categoryLabel: 'PEFT y alineamiento', courseId: 'curso-5', definition: 'Métodos para alinear el LLM con preferencias: RLHF usa Reward Model + refuerzo (PPO con penalización KL); DPO optimiza directamente sobre pares sin Reward Model.', analogy: 'Entrenar con un juez (RLHF) vs aprender comparando buenas y malas directamente (DPO).', note: 'Módulo 2 · En curso' },
] as const

// Curated per-course glossary helper (adds focused bridge/lab cards agreed in the debates without duplicating hub entries)
export function getCourseGlossary(courseId: PublishedCourseId): readonly GlossaryEntry[] {
  if (courseId === 'curso-1') {
    const native = humanGlossary
      .filter(entry => entry.courseId === 'curso-1')
      .map(entry =>
        entry.term === 'Tokens especiales'
          ? {
              ...entry,
              definition: 'Marcas estructurales de secuencia: <unk> (desconocido), <pad> (relleno), <bos>/<sos> (inicio) y <eos> (fin).',
            }
          : entry,
      )
    return [
      ...native,
      {
        term: 'Inferencia',
        category: 'datos',
        categoryLabel: 'Puente · Curso 01',
        courseId: 'curso-1',
        definition: 'Usar un modelo ya entrenado (como FLAN-T5) con pesos congelados para responder sin aprender ni conservar memoria propia.',
        analogy: 'Consultar una enciclopedia impresa: te responde, pero no recuerda tus preguntas anteriores.',
      },
      {
        term: 'Embedding',
        category: 'nlp',
        categoryLabel: 'Puente → Curso 02',
        courseId: 'curso-2',
        definition: 'La lista de números decimales que vive dentro de la taquilla señalada por cada ID del vocabulario.',
        analogy: 'El contenido útil guardado dentro de la taquilla; lo abrimos a fondo en Curso 02.',
        note: 'Profundiza en Curso 02',
      },
    ]
  }
  if (courseId === 'curso-4') {
    return [
      ...humanGlossary.filter(entry => entry.courseId === 'curso-4'),
      {
        term: 'SFT, RLHF y DPO',
        category: 'peft',
        categoryLabel: 'Puente → Curso 05',
        courseId: 'curso-5',
        definition: 'Enseñar a responder conversaciones con SFTTrainer enmascarando la pregunta; después alinear preferencias con juez (RLHF) o por pares directos (DPO).',
        analogy: 'Dos ejes ortogonales: qué tarea enseñas frente a qué pesos mueves.',
        note: 'Profundiza en Curso 05',
      },
    ]
  }
  if (courseId === 'curso-5') {
    return [
      ...humanGlossary.filter(entry => entry.courseId === 'curso-5'),
      {
        term: 'Win Rate (Preference Accuracy)',
        category: 'peft',
        categoryLabel: 'Evaluación · Curso 05',
        courseId: 'curso-5',
        definition: 'Porcentaje de pares (chosen, rejected) en los que el Reward Model puntúa más alto a la respuesta preferida.',
        analogy: 'Con datos humanos reales y ambiguos, acertar un 60–70 % en test ya es un buen juez.',
      },
    ]
  }
  return humanGlossary.filter(entry => entry.courseId === courseId)
}

export const conceptCourseHref = (id: string) => {
  const course = learningCourses.find(course => course.concepts.includes(id))
  if (!course) throw new Error(`Concept has no course: ${id}`)
  return course.href
}
