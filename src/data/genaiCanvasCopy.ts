import type { PublishedCourseId } from './learningCourses'

// Per-course text tables for the live 60fps Canvas 2.5D engine.
// Emitted strictly on the matching /genai/curso-X/ subroute so each route only transfers its own copy.
export const genaiCanvasCopy: Partial<Record<PublishedCourseId, ReadonlyArray<readonly string[]>>> = {
  'curso-1': [
    // c01 · De "perro" a números -> 5 familias -> Transformer
    [
      'Una red no lee letras:', 'solo multiplica números.',
      '5 familias generativas:', 'los LLMs viven en el Transformer.',
      'TEXTO HUMANO', '"perro"', 'RED NEURONAL', '✗ NO ENTIENDE TEXTO', '✓ SÍ OPERA (× W + b)',
      'NÚMEROS', '[0.42, −0.18, 0.91]',
      'GAN', 'IMAGEN', 'Generador vs crítico',
      'VAE', 'IMAGEN', 'Comprime y reconstruye',
      'Difusión', 'IMAGEN / AUDIO', 'Quita ruido paso a paso',
      'RNN', 'TEXTO EN FILA', 'Lee 1 palabra tras otra',
      'Transformer', 'TEXTO EN PARALELO', 'Base de los LLMs',
      'AQUÍ VIVEN LOS MODELOS DE LENGUAJE (LLMs)',
    ],
    // c02 · FLAN-T5 inferencia congelada sin memoria
    [
      'Chatear es inferencia:', 'pesos congelados, sin memoria.',
      'TURNO 1', '«Me llamo Marc»', '«¡Hola Marc!»',
      'FLAN-T5', 'PESOS CONGELADOS', 'SOLO LECTURA',
      'MEMORIA BORRADA', 'TURNO 2 (SOLO)', '«¿Cómo me llamo?»', '«No lo sé» (?)',
      'TU CÓDIGO REENVÍA EL HISTORIAL', '✓ «Te llamas Marc»',
    ],
    // c03 · Extremos del tokenizador: palabras vs caracteres
    [
      'Dentro del tokenizador:', 'dos extremos que fallan.',
      'OPCIÓN 1 · POR PALABRA', 'correr', 'corriendo', 'corredor', 'correría', 'corrieno', '✗ ERRATA → <unk>',
      'VOCABULARIO', '100.000+ (EXPLOTA)',
      'OPCIÓN 2 · POR CARÁCTER', 'g,a,t,o,␣,d,u,e,r,m,e',
      'LONGITUD DE SECUENCIA', '11 tokens (2 palabras)',
    ],
    // c04 · Subpalabras = piezas de Lego
    [
      'El punto dulce:', 'subpalabras como piezas de Lego.',
      'PALABRAS COMUNES → QUEDAN ENTERAS', 'me', 'gusta', 'aprender', '✓ 3 TOKENS INTACTOS',
      'PALABRAS RARAS → SE ARMAN COMO LEGO', 'increíblemente', 'increíble', 'RAÍZ CONOCIDA', 'mente', 'SUFIJO REUTILIZABLE',
      '✓ VOCABULARIO COMPACTO   ·   ✓ SIN ERRATAS   ·   ✓ SECUENCIAS CORTAS',
    ],
    // c05 · Dorsal de taquilla, no magnitud
    [
      'Vocabulario e IDs:', 'un dorsal de taquilla, no una magnitud.',
      '"me"', 'ID 12', '"gusta"', 'ID 7', '"aprender"', 'ID 31',
      'TAQUILLA #100', '"mesa"', 'TAQUILLA #300', '"sol"',
      '300 ≠ 3 × 100', 'NO ES MAGNITUD',
      'EMBEDDING INTERIOR', '[ 0.42, −0.18, 0.91, … ]',
    ],
    // c06 · Matrimonio inseparable + congelar solo en train
    [
      'Tokenizador y modelo:', 'un matrimonio inseparable.',
      'TOKENIZADOR spaCy', '"mesa"', 'ID 402',
      'MODELO BERT', 'TAQUILLA 402 →', '«hospital»',
      '✓ Corre sin error', '✗ Resultado absurdo',
      'TRAIN', 'CONGELA AQUÍ TU VOCABULARIO PROPIO',
      'VAL / TEST', '✗ SOLO CONSULTA · SIN FUGA',
    ],
    // c07 · Trío PyTorch: Dataset -> DataLoader -> collate_fn
    [
      'Empaquetado PyTorch:', 'Dataset → DataLoader → collate_fn.',
      '01 · Dataset', '__len__ / __getitem__', '[0] Me gusta aprender', '[1] Hola mundo', '[2] El gato duerme',
      '02 · DataLoader', 'batch_size · shuffle=True', '✓ Baraja frases · ✗ Nunca palabras',
      '03 · collate_fn', 'pad_sequence(batch)', '[12, 7, 31]', '[18, 9]', '→ alinear longitudes',
    ],
    // c08 · Tensor rectangular [B, S]
    [
      'De frases desiguales a', 'tensor rectangular [B, S].',
      'FRASE 1', 'FRASE 2', '<pad>', 'RELLENO',
      'B = 2', 'frases', 'S = 3', 'tokens',
      'TENSOR RECTANGULAR [B, S] = [2, 3]   ·   PROCESAMIENTO EN PARALELO',
    ],
    // c09 · Trampa silenciosa <pad> == 0 en torchtext
    [
      'Fallo silencioso:', 'nunca asumas que <pad> vale 0.',
      'VOCABULARIO EN TORCHTEXT',
      '0', '<unk>', 'palabra desconocida real',
      '1', '<pad>', 'relleno del lote',
      '2', '"el"', 'token normal',
      '3', '"perro"', 'token normal',
      'SI PONES 0 A MANO', 'padding_value = 0', '✗ ¡SILENCIAS <unk> REALES!',
      'LECTURA SEGURA', 'PAD_IDX = vocab["<pad>"]', '✓ PAD_IDX = 1 (SEGURO)',
    ],
    // c10 · Entrega padded + pad_mask
    [
      'Entrega lista:', 'tensor padded + máscara pad_mask.',
      'padded = pad_sequence(..., padding_value=PAD_IDX)',
      'pad_mask = (padded == PAD_IDX)',
      'LEER ✓', 'IGNORAR',
      '✓ ENTREGABLE LIMPIO  →  CURSO 02 · EMBEDDINGS',
    ],
  ],
}
