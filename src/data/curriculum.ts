export interface ChapterDef {
  slug: string;
  title: string;
  subtitle: string;
  sources: string;
  /** Set true if this chapter is implemented as a native TSX component in src/chapters/ */
  native?: boolean;
}

export interface PartDef {
  slug: string;
  title: string;
  blurb: string;
  pdf?: string;
  chapters: ChapterDef[];
}

export interface NumberedChapter extends ChapterDef {
  /** 1-based auto-computed chapter index (1..N) */
  index: number;
  /** Zero-padded auto-computed chapter number ("01".."39") */
  id: string;
  partSlug: string;
  partTitle: string;
  partPdf?: string;
  prevSlug: string | null;
  nextSlug: string | null;
}

export interface NumberedPart extends Omit<PartDef, "chapters"> {
  index: number;
  chapters: NumberedChapter[];
}

/**
 * ÚNICA FUENTE DE VERDAD DEL CURSO.
 * Para agregar, mover o subdividir capítulos, solo editá esta lista.
 * Todos los números (01..N), títulos, breadcrumbs, links Anterior/Siguiente
 * y referencias cruzadas entre capítulos se auto-enumeran solos.
 */
export const COURSE_PARTS: PartDef[] = [
  {
    slug: "parte-0-idea-central",
    title: "Parte 0 — La idea central",
    blurb: 'Antes de cualquier fórmula: qué significa que una máquina "aprenda".',
    chapters: [
      {
        slug: "aprender",
        title: "Aprender = ajustar perillas",
        subtitle: "Funciones, parámetros, datos y error. Toda la IA en un solo ejemplo.",
        sources: "[MML] cap. 9 · [D] cap. 6 · [K] cap. 1",
      },
    ],
  },
  {
    slug: "parte-1-calculo",
    title: "Parte 1 — Cálculo para aprender",
    blurb: "Solo el cálculo que una red usa: cómo saber hacia dónde mover cada perilla.",
    pdf: "/pdfs/parte-01-calculo.pdf",
    chapters: [
      {
        slug: "derivada",
        title: "La derivada: hacia dónde es cuesta abajo",
        subtitle: "Pendiente, cambio pequeño, derivada como 'sensibilidad'. Derivadas numéricas en código.",
        sources: "[MML] caps. 11–12 · [D] cap. 2",
      },
      {
        slug: "gradiente-1d",
        title: "Descenso de gradiente en 1D",
        subtitle: "Bajar la montaña paso a paso. Learning rate, convergencia, divergencia.",
        sources: "[MML] cap. 13 · [D] cap. 4",
      },
      {
        slug: "gradiente",
        title: "Muchas perillas: derivadas parciales y gradiente 2D",
        subtitle: "Derivadas parciales (congelá una, mové la otra), el vector gradiente ∇L, mapa de calor del Uber, zigzag y actualizar todas juntas.",
        sources: "[MML] caps. 15–16",
      },
      {
        slug: "jacobiano",
        title: "El Jacobiano: muchas entradas y muchas salidas",
        subtitle: "Cómo armar y leer la tabla m × n (y por qué nunca es n × m), J @ dx ≈ dy con 3 choferes de Uber y torch.func.jacrev.",
        sources: "[MML] cap. 16",
      },
      {
        slug: "hessiano-silla",
        title: "El Hessiano y los puntos de silla",
        subtitle: "Tabla de curvaturas H en 2×2 y 3×3, por qué importa la diagonal, por qué en LLMs casi todo son sillas de montar y por qué H no entra en RAM.",
        sources: "[MML] cap. 17",
      },
      {
        slug: "cadena-autograd",
        title: "La regla de la cadena: monedas y efecto dominó",
        subtitle: "Por qué sacudir perillas no escala, cadena de monedas (Bitcoin → Pesos), hacia adelante vs. hacia atrás y el motor del backprop.",
        sources: "[MML] cap. 12.2.5, 16 · [D] cap. 7 · [K] cap. 3",
      },
      {
        slug: "grafo-autograd",
        title: "El grafo de cómputo y tu propio Autograd",
        subtitle: "Las 4 mini-reglas locales (+, −, ×, ²), Forward y Backward en vivo, clase Value en 25 líneas de Python y puente a loss.backward().",
        sources: "[D] cap. 7 · [K] cap. 3",
      },
      {
        slug: "vram-checkpointing",
        title: "Sobrevivir a la VRAM: .detach() y Checkpointing",
        subtitle: "Por qué backward() llena 100 GB de GPU, tijeretazo .detach() (Truncated BPTT) y savegames con torch.utils.checkpoint (100 GB → 20 GB).",
        sources: "[K] cap. 3",
      },
    ],
  },
  {
    slug: "parte-2-algebra",
    title: "Parte 2 — Álgebra lineal: el idioma de los datos",
    blurb: "Vectores, matrices y tensores paso a paso, sin apuro: 1 solo tema grande por capítulo.",
    pdf: "/pdfs/parte-02-algebra.pdf",
    chapters: [
      {
        slug: "vectores",
        title: "Vectores: listas de números con geometría",
        subtitle: "Flechas, suma, escala, longitud (norma). Embeddings como puntos en un espacio.",
        sources: "[MML] caps. 1–2 · [D] cap. 1 · [K] cap. 1",
      },
      {
        slug: "producto-punto",
        title: "Producto punto y similitud",
        subtitle: "La operación más importante de la IA. Similitud coseno, cota de Welch y direccionamiento de memoria. Por qué 'rey − hombre + mujer ≈ reina'.",
        sources: "[MML] cap. 2 · [K] cap. 1",
      },
      {
        slug: "que-es-una-matriz",
        title: "¿Qué es una matriz?",
        subtitle: "Apilar listas en una tabla, leer shapes (filas, columnas), W @ x paso a paso con 3 choferes de Uber, mezcla de columnas y nn.Linear.",
        sources: "[MML] cap. 3 · [D] cap. 1",
      },
      {
        slug: "multiplicar-matrices",
        title: "Multiplicar dos matrices",
        subtitle: "Varios viajes a la vez (W @ X), fila × columna celda por celda, shapes (m, k) @ (k, n), fusionar capas, medias y zapatillas (AB ≠ BA) y @ vs. *.",
        sources: "[MML] cap. 3 · [D] cap. 1",
      },
      {
        slug: "matrices-espacio",
        title: "Matrices como movimiento del espacio",
        subtitle: "Estirar, rotar e inclinar la grilla entera; leer las columnas como destino de las flechas guía; determinante como factor de área y cuándo colapsa a 0.",
        sources: "[MML] caps. 3–4 · [D] cap. 1",
      },
      {
        slug: "transpuesta-identidad",
        title: "Transpuesta e Identidad",
        subtitle: "Dar vuelta filas y columnas (W.T), por qué los papers escriben aᵀb, (AB)ᵀ = BᵀAᵀ, la matriz Identidad (I) y conexiones residuales.",
        sources: "[MML] cap. 3 · [D] cap. 1",
      },
      {
        slug: "inversa",
        title: "La Inversa: el Ctrl+Z de una matriz",
        subtitle: "Deshacer una transformación paso a paso (W⁻¹W = I), cuándo no existe Ctrl+Z (det = 0), orden inverso (BA)⁻¹ y torch.linalg.solve.",
        sources: "[MML] cap. 4 · [D] cap. 1",
      },
      {
        slug: "ortogonales",
        title: "Matrices ortogonales: rotaciones sin deformar",
        subtitle: "Columnas de largo 1 a 90° (QᵀQ = I), largos y ángulos intactos en 100 capas, Ctrl+Z gratis (Q⁻¹ = Qᵀ), RoPE y Muon.",
        sources: "[MML] cap. 4 · [K] cap. 1",
      },
      {
        slug: "proyecciones",
        title: "Proyecciones ortogonales: la sombra",
        subtitle: "La metáfora de la linterna, P = ûûᵀ, idempotencia (P² = P) y cómo borrar una dirección o sesgo con x − Px.",
        sources: "[MML] cap. 4 · [K] cap. 1",
      },
      {
        slug: "tensores",
        title: "Tensores, shapes y batches",
        subtitle: "Cómo piensa PyTorch: dimensiones, broadcasting, tensores de expertos (E, D, H), einsum y por qué todo es (batch, seq, dim).",
        sources: "[MML] cap. 3 · [K] cap. 1",
      },
      {
        slug: "autovectores",
        title: "Direcciones que no giran: autovectores y autovalores",
        subtitle: "Ejes que solo se estiran (Wv = λv), por qué W^10 explota o desaparece, matrices simétricas y conexión con el Hessiano.",
        sources: "[MML] cap. 6 · [D] cap. 1",
      },
      {
        slug: "rango",
        title: "Rango y redundancia",
        subtitle: "Columnas repetidas, rango completo vs. bajo rango, producto externo (uvᵀ) y cómo una matriz de rango r cabe en dos tablas flaquitas.",
        sources: "[MML] cap. 6 · [D] cap. 1",
      },
      {
        slug: "svd",
        title: "SVD: la radiografía en 3 pasos",
        subtitle: "Cualquier matriz (incluso rectangular) = Rotar (Vᵀ) → Estirar (Σ) → Rotar (U), valores singulares, capas de rango 1 y pseudoinversa.",
        sources: "[MML] cap. 7 · [D] cap. 1",
      },
      {
        slug: "compresion-lora",
        title: "Compresión y LoRA",
        subtitle: "Teorema de Eckart-Young, comprimir tirando σ chicos, fine-tuning con LoRA (W₀ + BA), inicialización B=0 y fusión sin latencia.",
        sources: "[MML] cap. 7 · [K] cap. 1",
      },
      {
        slug: "condicion-estabilidad",
        title: "Número de condición κ y estabilidad",
        subtitle: "κ = σ_max / σ_min conectado al zigzag del cálculo, por qué sufre bfloat16 y las 4 vacunas del Deep Learning moderno.",
        sources: "[MML] cap. 7 · [K] cap. 1",
      },
      {
        slug: "algebra-nuestra-red",
        title: "Álgebra en nuestra red: FastPolar-4 y Rank-2",
        subtitle: "Newton-Schulz (FastPolar-4) para ortogonalizar sin SVD, átomos Rank-2 en HyperCartridgeModel y cota de Welch en 512D.",
        sources: "red/ · [K] cap. 1",
      },
    ],
  },
  {
    slug: "parte-3-redes",
    title: "Parte 3 — Redes neuronales",
    blurb: "Juntamos cálculo + álgebra lineal y construimos una red desde cero.",
    pdf: "/pdfs/parte-03-redes.pdf",
    chapters: [
      {
        slug: "neurona",
        title: "La neurona y por qué hace falta la no-linealidad",
        subtitle: "Perceptrón, Hadamard, ReLU, LeakyReLU, Sigmoid, GELU, SwiGLU, ReLU². Por qué apilar capas lineales no sirve de nada.",
        sources: "[D] cap. 7 · [K] cap. 2",
      },
      {
        slug: "mlp",
        title: "Una red completa: forward y backprop",
        subtitle: "MLP en NumPy (22 líneas) y PyTorch (nn.Module). Aproximación universal y FFN como memoria clave-valor.",
        sources: "[D] cap. 7 · [K] caps. 2–3",
      },
      {
        slug: "inicializacion",
        title: "Inicialización de pesos: Xavier y He",
        subtitle: "Por qué nunca arrancar en cero, varianza constante en 10 capas, Xavier/He y escala 1/√(2L) en LLMs.",
        sources: "[D] cap. 7 · [K] cap. 3",
      },
      {
        slug: "entrenar-bien",
        title: "Optimizadores: de SGD a AdamW y Muon",
        subtitle: "Por qué SGD rebota en valles estrechos, Momentum, RMSProp, AdamW y Muon paso a paso.",
        sources: "[D] caps. 4, 7 · [K] cap. 3",
      },
      {
        slug: "lr-schedules",
        title: "Learning Rate Schedules: Warmup, Cosine y WSD",
        subtitle: "Por qué el learning rate no puede quedar fijo: calentamiento inicial, meseta estable y cooldown final.",
        sources: "[K] cap. 3 · red/",
      },
      {
        slug: "generalizar",
        title: "Generalizar y no memorizar",
        subtitle: "Bias-Variance, train/val/test, Weight Decay vs. L2, Dropout y Early Stopping.",
        sources: "[D] cap. 8 · [K] cap. 4",
      },
      {
        slug: "fenomenos-llms",
        title: "Fenómenos modernos: Double Descent y Grokking",
        subtitle: "Por qué los LLMs gigantes generalizan mejor, Implicit Bias del optimizador y Grokking con Weight Decay.",
        sources: "[K] cap. 4",
      },
    ],
  },
  {
    slug: "parte-4-probabilidad",
    title: "Parte 4 — Probabilidad e información",
    blurb: "Un LLM no da respuestas: da probabilidades. Acá aprendemos a leerlas.",
    pdf: "/pdfs/parte-04-probabilidad.pdf",
    chapters: [
      {
        slug: "exp-log",
        title: "Exponenciales y logaritmos sin miedo",
        subtitle: "Qué hacen, por qué aparecen en todos lados, LogSumExp, nats vs. bits, fase modular % 2π y escala 1/√K.",
        sources: "[MML] cap. 12 · [D] cap. 2",
      },
      {
        slug: "probabilidad",
        title: "Probabilidad para programadores",
        subtitle: "Distribuciones, probabilidad condicional, esperanza, varianza y teorema del límite central.",
        sources: "[MML] caps. 18–19 · [D] cap. 3",
      },
      {
        slug: "bayes-incertidumbre",
        title: "Bayes, incertidumbre y PonderNet",
        subtitle: "Actualizar creencias con evidencia, incertidumbre epistémica vs. aleatoria, reponderación N^α y cómputo adaptativo.",
        sources: "[MML] cap. 20 · [D] cap. 3 · red/",
      },
      {
        slug: "softmax",
        title: "Softmax: de puntajes a probabilidades",
        subtitle: "Logits, temperatura τ, estabilidad numérica, Gumbel-Softmax, Attention Sink y Null-Sink.",
        sources: "[D] cap. 7 · [K] cap. 8",
      },
      {
        slug: "entropia",
        title: "Entropía, cross-entropy y bits",
        subtitle: "Sorpresa en bits, Entropía de Shannon, Cross-Entropy, Perplexity y BPB para comparar tokenizadores.",
        sources: "[D] cap. 7 · [K] caps. 1, 17",
      },
      {
        slug: "divergencia-kl-infonce",
        title: "Divergencia KL e InfoNCE",
        subtitle: "Comparar dos distribuciones completas (KL asimétrica) y aprendizaje contrastivo InfoNCE para elegir recuerdos.",
        sources: "[K] caps. 1, 17 · red/",
      },
    ],
  },
  {
    slug: "parte-5-llms",
    title: "Parte 5 — Modelos de lenguaje",
    blurb: "Todo lo anterior aplicado a texto, hasta llegar al Transformer moderno y la frontera 2026.",
    pdf: "/pdfs/parte-05-llms.pdf",
    chapters: [
      {
        slug: "tokens-embeddings",
        title: "Texto como números: bytes y tokenizadores (BPE)",
        subtitle: "Bytes (0..255) vs. Subwords (BPE), fertilidad φ y segmentación DFA Pure-Byte.",
        sources: "[K] caps. 1, 8",
      },
      {
        slug: "tablas-embeddings",
        title: "Tablas de Embeddings: de IDs a significado",
        subtitle: "Por qué los enteros no sirven directo, nn.Embedding, Weight Tying y embeddings a nivel byte.",
        sources: "[K] caps. 1, 8 · red/",
      },
      {
        slug: "autorregresivo",
        title: "Predecir el siguiente token",
        subtitle: "Modelos autorregresivos, de n-gramas a RNNs/LSTM/GRU, Vanishing Gradient y MTP.",
        sources: "[K] cap. 7",
      },
      {
        slug: "atencion",
        title: "Atención desde cero (Q, K, V)",
        subtitle: "Query, Key, Value, escala 1/√d_k, máscara causal, arcos de atención y costo O(T²).",
        sources: "[K] cap. 8",
      },
      {
        slug: "flash-attention-memoria",
        title: "FlashAttention y Memoria Rápida (PKM)",
        subtitle: "Online Softmax en SRAM sin materializar T×T, ventana deslizante O(T·W) y Product-Key Memory (PKM).",
        sources: "[K] cap. 8 · red/",
      },
      {
        slug: "transformer",
        title: "El Transformer completo",
        subtitle: "Multi-head, residuales, Pre-LN/RMSNorm, SwiGLU, GQA/MLA y RoPE en float64.",
        sources: "[K] cap. 8",
      },
      {
        slug: "entrenar-llm",
        title: "Pre-entrenar un LLM a escala",
        subtitle: "Scaling laws, Chinchilla, precisión mixta BF16/FP8 y paralelismo DDP / Tensor Parallelism.",
        sources: "[K] caps. 3, 16",
      },
      {
        slug: "kv-cache-cuantizacion",
        title: "KV Cache, PagedAttention y Cuantización",
        subtitle: "Generar sin recalcular el pasado, páginas de memoria tipo vLLM y compresión INT8/INT4.",
        sources: "[K] cap. 16",
      },
      {
        slug: "post-training-rl",
        title: "Post-Training: SFT, DPO, GRPO y RLVR",
        subtitle: "De modelo base a asistente razonador: imitación (SFT), preferencias (DPO) y verificadores (GRPO/RLVR).",
        sources: "[K] cap. 16",
      },
      {
        slug: "mas-alla",
        title: "Atención eficiente y lineal",
        subtitle: "MHA vs. GQA vs. MLA, atención dispersa y atención lineal O(T) cambiando paréntesis.",
        sources: "[K] caps. 7, 8",
      },
      {
        slug: "moe-expertos",
        title: "Mixture of Experts (MoE)",
        subtitle: "Router Top-K, balanceo de carga, expertos compartidos y F.grouped_mm en GPU.",
        sources: "[K] cap. 8 · red/",
      },
      {
        slug: "ssms-memoria-loops",
        title: "SSMs, Memoria, Loops y Diffusion",
        subtitle: "Mamba, DeltaNet (regla delta), Titans / TTT, Looped Transformers y Diffusion de texto.",
        sources: "[K] caps. 7, 8 · red/",
      },
      {
        slug: "generar",
        title: "Generar texto: Decoding y Test-Time Compute",
        subtitle: "Greedy, Beam, Temperatura, Top-k, Top-p, Min-P, Speculative Decoding y pensar antes de responder.",
        sources: "[K] caps. 16–17",
      },
      {
        slug: "limites-interpretabilidad",
        title: "Límites e Interpretabilidad: Alucinaciones y SAEs",
        subtitle: "In-Context Learning, Monofacts, calibración ECE, Predicción Conformal y Sparse Autoencoders (SAEs).",
        sources: "[K] cap. 17",
      },
    ],
  },
  {
    slug: "parte-6-investigador",
    title: "Parte 6 — Pensar como investigador",
    blurb: "Leer papers, diagnosticar entrenamientos y aplicar todo a nuestra red.",
    pdf: "/pdfs/parte-06-investigador.pdf",
    chapters: [
      {
        slug: "leer-papers",
        title: "Leer un paper de ML",
        subtitle: "Método de 3 pasadas, Step Ladder, símbolos sobrecargados, ecuaciones de red/, smoke tests con torch.randn y ablations.",
        sources: "[K] Notación",
      },
      {
        slug: "diagnosticar",
        title: "Diagnosticar un entrenamiento",
        subtitle: "Curvas de loss, grad_norm, NaNs reales, WSD cooldown, PKM/MoE, RLVR y ablaciones causales MEM-ON/OFF/WRONG-BANK.",
        sources: "[K] caps. 3–4, 16",
      },
      {
        slug: "nuestra-red",
        title: "Nuestra red: núcleo desacoplado y MultiLoop MoE",
        subtitle: "DecoupledByteModel, StreamingByteCodec, segmentación DFA y MultiLoop MoE.",
        sources: "red/",
      },
      {
        slug: "memoria-red-entrenamiento",
        title: "Memoria y entrenamiento en nuestra red (red/)",
        subtitle: "PKM 262k slots, Episodic L2 + Null-Sink, HyperCartridge Bochner RFF, Muon y entrenamiento en 2× RTX A5000.",
        sources: "red/",
      },
    ],
  },
];

// Auto-compute numbered course once at module load
const flatChapters: NumberedChapter[] = [];
const numberedParts: NumberedPart[] = [];

let runningIndex = 0;
COURSE_PARTS.forEach((part, pIdx) => {
  const chs: NumberedChapter[] = part.chapters.map((ch) => {
    runningIndex += 1;
    const item: NumberedChapter = {
      ...ch,
      index: runningIndex,
      id: String(runningIndex).padStart(2, "0"),
      partSlug: part.slug,
      partTitle: part.title,
      partPdf: part.pdf,
      prevSlug: null,
      nextSlug: null,
    };
    flatChapters.push(item);
    return item;
  });
  numberedParts.push({
    slug: part.slug,
    title: part.title,
    blurb: part.blurb,
    pdf: part.pdf,
    index: pIdx,
    chapters: chs,
  });
});

for (let i = 0; i < flatChapters.length; i++) {
  flatChapters[i].prevSlug = i > 0 ? flatChapters[i - 1].slug : null;
  flatChapters[i].nextSlug = i < flatChapters.length - 1 ? flatChapters[i + 1].slug : null;
}

const bySlug = new Map<string, NumberedChapter>(flatChapters.map((c) => [c.slug, c]));

export function getNumberedParts(): NumberedPart[] {
  return numberedParts;
}

export function getAllChapters(): NumberedChapter[] {
  return flatChapters;
}

export function getChapterBySlug(slug: string): NumberedChapter | undefined {
  return bySlug.get(slug);
}

export function chapterUrl(slug: string, slide?: number): string {
  return slide && slide > 1 ? `/c/${slug}#s=${slide}` : `/c/${slug}`;
}
