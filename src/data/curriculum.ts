export interface ChapterDef {
  slug: string;
  title: string;
  subtitle: string;
  sources: string;
  cover?: string;
  native?: boolean;
}

export interface SectionDef {
  slug: string;
  title: string;
  blurb: string;
  pdf?: string;
  chapters: ChapterDef[];
}

export interface CourseDef {
  slug: string;
  number: number;
  level: string;
  title: string;
  shortTitle: string;
  blurb: string;
  cover: string;
  accent: string;
  sections: SectionDef[];
}

export interface NumberedChapter extends ChapterDef {
  cover: string;
  index: number;
  id: string;
  courseSlug: string;
  courseTitle: string;
  courseShortTitle: string;
  sectionSlug: string;
  sectionTitle: string;
  sectionPdf?: string;
  prevSlug: string | null;
  nextSlug: string | null;
}

export interface NumberedSection extends Omit<SectionDef, "chapters"> {
  index: number;
  courseSlug: string;
  chapters: NumberedChapter[];
}

export interface NumberedCourse extends Omit<CourseDef, "sections"> {
  sections: NumberedSection[];
  totalChapters: number;
  firstChapterSlug: string;
}

export const CHAPTER_COVERS: Record<string, string> = {
  "adafactor-8bit": "/img/ch-opt-vram.jpg",
  "adam-adamw": "/img/ch-t2-opt1.jpg",
  "agentes-herramientas-mcts": "/img/ch-t4-agentes.jpg",
  "algebra-nuestra-red": "/img/ch10f-cover.jpg",
  aprender: "/img/ch01-machine.jpg",
  atencion: "/img/part5-attn.jpg",
  "autoencoders-vaes": "/img/ch-t3-vae.jpg",
  autorregresivo: "/img/ch20-autorregresivo.jpg",
  autovectores: "/img/ch10a-cover.jpg",
  "bayes-incertidumbre": "/img/ch-p4-bayes.jpg",
  "cadena-autograd": "/img/ch05-cadena.jpg",
  "catalogo-losses": "/img/ch-t2-losses.jpg",
  "como-piensa-una-gpu": "/img/ch-t4-gpu.jpg",
  "compresion-lora": "/img/ch10d-cover.jpg",
  "condicion-estabilidad": "/img/ch10e-cover.jpg",
  convoluciones: "/img/ch-t1-conv.jpg",
  "datos-destilacion": "/img/ch-t3-datos.jpg",
  derivada: "/img/ch02-hero.jpg",
  diagnosticar: "/img/ch27-diagnosticar.jpg",
  "divergencia-kl-infonce": "/img/ch-p4-kl-infonce.jpg",
  "entrenar-llm": "/img/ch01-scale.jpg",
  entropia: "/img/ch18-entropia.jpg",
  "evaluacion-benchmarks": "/img/ch-t4-eval.jpg",
  "exp-log": "/img/ch15-explog.jpg",
  "fenomenos-llms": "/img/ch-p3-fenomenos.jpg",
  "flash-attention-memoria": "/img/ch-p5-flash.jpg",
  "flow-matching-diffusion": "/img/ch-t3-flow.jpg",
  "fourier-frecuencias": "/img/ch-t1-fourier.jpg",
  generalizar: "/img/ch14-generalizar.jpg",
  generar: "/img/ch25-generar.jpg",
  "gnns-grafos": "/img/ch-t2-gnns.jpg",
  "gradiente-1d": "/img/ch03-hero.jpg",
  gradiente: "/img/ch03-finale.jpg",
  "grafo-autograd": "/img/ch-p1-autograd.jpg",
  "hessiano-silla": "/img/ch-p1-hessiano.jpg",
  "ingenieria-del-paso": "/img/ch-t2-paso.jpg",
  inicializacion: "/img/ch-p3-init.jpg",
  "integrales-area": "/img/ch-t1-integrales.jpg",
  inversa: "/img/ch08e-cover.jpg",
  jacobiano: "/img/ch-p1-jacobiano.jpg",
  "kv-cache-cuantizacion": "/img/ch-p5-kvcache.jpg",
  "leer-papers": "/img/part6-lab.jpg",
  "limites-interpretabilidad": "/img/ch-p5-limites.jpg",
  "lion-optimizador": "/img/ch-opt-lion.jpg",
  "lr-schedules": "/img/ch-p3-schedules.jpg",
  "mas-alla": "/img/ch24-masalla.jpg",
  "matrices-espacio": "/img/ch08-matrices.jpg",
  "memoria-red-entrenamiento": "/img/ch-p6-memoria.jpg",
  mlp: "/img/ch12-mlp.jpg",
  "moe-expertos": "/img/ch-p5-moe.jpg",
  "multimodal-vit-clip-omni": "/img/ch-t3-multi.jpg",
  "multiplicar-matrices": "/img/ch08b-cover.jpg",
  "muon-fastpolar": "/img/ch-t2-optmat.jpg",
  neurona: "/img/part3-nn.jpg",
  normalizaciones: "/img/ch-t1-norms.jpg",
  "nuestra-red": "/img/ch28-nuestrared.jpg",
  "odes-campos-flechas": "/img/ch-t1-odes.jpg",
  ortogonales: "/img/ch08f-cover.jpg",
  "paralelismo-3d": "/img/ch-t4-par3d.jpg",
  "posicionales-rope-yarn": "/img/ch-t3-rope.jpg",
  "post-training-rl": "/img/ch-p5-posttrain.jpg",
  probabilidad: "/img/part4-prob.jpg",
  "producto-punto": "/img/ch07-dot.jpg",
  proyecciones: "/img/ch08g-cover.jpg",
  "punto-flotante-gpu": "/img/ch-t1-floats.jpg",
  "que-es-una-matriz": "/img/ch08a-cover.jpg",
  rango: "/img/ch10b-cover.jpg",
  "residuales-compuertas": "/img/ch-t2-residuales.jpg",
  "rl-desde-cero": "/img/ch-t4-rl.jpg",
  "rmsprop-adaptativo": "/img/ch-opt-rmsprop.jpg",
  "sgd-momentum": "/img/ch13-entrenar.jpg",
  "shampoo-soap": "/img/ch-opt-soap.jpg",
  softmax: "/img/ch17-softmax.jpg",
  "ssms-memoria-loops": "/img/ch-p5-ssms.jpg",
  "steering-seguridad": "/img/ch-t4-steer.jpg",
  svd: "/img/ch10-svd.jpg",
  "tablas-embeddings": "/img/ch-p5-embeddings.jpg",
  "taxonomia-memoria": "/img/ch-t3-memoria.jpg",
  tensores: "/img/ch09-tensores.jpg",
  "tokens-embeddings": "/img/ch19-tokens.jpg",
  transformer: "/img/ch22-transformer.jpg",
  "transpuesta-identidad": "/img/ch08d-cover.jpg",
  vectores: "/img/part2-linalg.jpg",
  "vram-checkpointing": "/img/ch-p1-vram.jpg",
};

/**
 * ÚNICA FUENTE DE VERDAD DEL CURSO (Cursos -> Secciones -> Capítulos).
 * Todos los números (01..N), rutas, breadcrumbs y referencias cruzadas
 * se auto-enumeran automáticamente desde esta estructura.
 */
export const COURSES: CourseDef[] = [
  {
    slug: "fundamentos",
    number: 1,
    level: "INICIAL",
    title: "Fundamentos Matemáticos de la IA",
    shortTitle: "Curso 1",
    blurb: "Cálculo, álgebra lineal paso a paso y probabilidad sin fórmulas caídas del cielo. De cero a leer cualquier paper.",
    cover: "/img/curso-1-fundamentos.jpg",
    accent: "#0d9488",
    sections: [
      {
        slug: "parte-0-idea-central",
        title: "Sección 0 — La idea central",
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
        title: "Sección 1 — Cálculo para aprender",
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
            subtitle: "Derivadas parciales, el vector gradiente ∇L, mapa de calor del Uber y zigzag.",
            sources: "[MML] caps. 15–16",
          },
          {
            slug: "jacobiano",
            title: "El Jacobiano: muchas entradas y muchas salidas",
            subtitle: "Cómo armar y leer la tabla m × n (y por qué nunca es n × m), J @ dx ≈ dy y jacrev.",
            sources: "[MML] cap. 16",
          },
          {
            slug: "hessiano-silla",
            title: "El Hessiano y los puntos de silla",
            subtitle: "Tabla de curvaturas H en 2×2 y 3×3, diagonal, sillas de montar en 3D y límite en RAM.",
            sources: "[MML] cap. 17",
          },
          {
            slug: "cadena-autograd",
            title: "La regla de la cadena: monedas y efecto dominó",
            subtitle: "Cadena de monedas (Bitcoin → Pesos), hacia adelante vs. hacia atrás y motor del backprop.",
            sources: "[MML] cap. 12.2.5, 16 · [D] cap. 7 · [K] cap. 3",
          },
          {
            slug: "grafo-autograd",
            title: "El grafo de cómputo y tu propio Autograd",
            subtitle: "Las 4 mini-reglas locales (+, −, ×, ²), clase Value en 25 líneas y puente a loss.backward().",
            sources: "[D] cap. 7 · [K] cap. 3",
          },
          {
            slug: "vram-checkpointing",
            title: "Sobrevivir a la VRAM: .detach() y Checkpointing",
            subtitle: "Por qué backward() llena 100 GB, tijeretazo .detach() y savegames con checkpoint().",
            sources: "[K] cap. 3",
          },
          {
            slug: "integrales-area",
            title: "Integrales: sumar rebanadas finitas",
            subtitle: "El área bajo la curva como un for-loop de rectángulos, esperanza continua y torch.trapezoid.",
            sources: "[MML] cap. 14 · [D] cap. 2",
          },
          {
            slug: "odes-campos-flechas",
            title: "Campos de flechas y ecuaciones diferenciales (ODEs)",
            subtitle: "Pintar la velocidad en cada punto del plano, el método de Euler y el motor de Flow Matching y Mamba.",
            sources: "[D] cap. 2 · Flow Matching",
          },
        ],
      },
      {
        slug: "parte-2-algebra",
        title: "Sección 2 — Álgebra lineal paso a paso",
        blurb: "Vectores, matrices y tensores sin apuro: 1 solo tema grande por capítulo.",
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
            subtitle: "Similitud coseno, cota de Welch y direccionamiento de memoria ('rey − hombre + mujer ≈ reina').",
            sources: "[MML] cap. 2 · [K] cap. 1",
          },
          {
            slug: "que-es-una-matriz",
            title: "¿Qué es una matriz?",
            subtitle: "Apilar listas en una tabla, leer shapes (filas, cols), W @ x con 3 choferes de Uber y nn.Linear.",
            sources: "[MML] cap. 3 · [D] cap. 1",
          },
          {
            slug: "multiplicar-matrices",
            title: "Multiplicar dos matrices",
            subtitle: "Varios viajes a la vez (W @ X), fila × col, shapes (m, k) @ (k, n), medias y zapatillas (AB ≠ BA).",
            sources: "[MML] cap. 3 · [D] cap. 1",
          },
          {
            slug: "matrices-espacio",
            title: "Matrices como movimiento del espacio",
            subtitle: "Estirar, rotar e inclinar la grilla entera; columnas como destino de flechas guía y determinante.",
            sources: "[MML] caps. 3–4 · [D] cap. 1",
          },
          {
            slug: "transpuesta-identidad",
            title: "Transpuesta e Identidad",
            subtitle: "Dar vuelta filas y columnas (W.T), por qué escriben aᵀb, (AB)ᵀ = BᵀAᵀ e Identidad (I).",
            sources: "[MML] cap. 3 · [D] cap. 1",
          },
          {
            slug: "inversa",
            title: "La Inversa: el Ctrl+Z de una matriz",
            subtitle: "Deshacer una transformación (W⁻¹W = I), cuándo no existe (det = 0) y torch.linalg.solve.",
            sources: "[MML] cap. 4 · [D] cap. 1",
          },
          {
            slug: "ortogonales",
            title: "Matrices ortogonales: rotaciones sin deformar",
            subtitle: "Columnas de largo 1 a 90° (QᵀQ = I), largos intactos en 100 capas y Ctrl+Z gratis (Q⁻¹ = Qᵀ).",
            sources: "[MML] cap. 4 · [K] cap. 1",
          },
          {
            slug: "proyecciones",
            title: "Proyecciones ortogonales: la sombra",
            subtitle: "La metáfora de la linterna a 90°, P = ûûᵀ, idempotencia (P² = P) y borrar sesgos con x − Px.",
            sources: "[MML] cap. 4 · [K] cap. 1",
          },
          {
            slug: "tensores",
            title: "Tensores, shapes y batches",
            subtitle: "Cómo piensa PyTorch: dimensiones, broadcasting, @ vs. bmm, einsum y (batch, seq, dim).",
            sources: "[MML] cap. 3 · [K] cap. 1",
          },
          {
            slug: "autovectores",
            title: "Direcciones que no giran: autovectores y autovalores",
            subtitle: "Ejes que solo se estiran (Wv = λv), por qué W^10 explota o desaparece y conexión con el Hessiano.",
            sources: "[MML] cap. 6 · [D] cap. 1",
          },
          {
            slug: "rango",
            title: "Rango y redundancia",
            subtitle: "Columnas repetidas, rango completo vs. bajo rango y producto externo (uvᵀ).",
            sources: "[MML] cap. 6 · [D] cap. 1",
          },
          {
            slug: "svd",
            title: "SVD: la radiografía en 3 pasos",
            subtitle: "Cualquier matriz = Rotar (Vᵀ) → Estirar (Σ) → Rotar (U), valores singulares y pseudoinversa.",
            sources: "[MML] cap. 7 · [D] cap. 1",
          },
          {
            slug: "compresion-lora",
            title: "Compresión y LoRA",
            subtitle: "Eckart-Young, comprimir tirando σ chicos, LoRA (W₀ + BA), B=0 y fusión sin latencia.",
            sources: "[MML] cap. 7 · [K] cap. 1",
          },
          {
            slug: "condicion-estabilidad",
            title: "Número de condición κ y estabilidad",
            subtitle: "κ = σ_max / σ_min conectado al zigzag, por qué sufre bfloat16 y las 4 vacunas modernas.",
            sources: "[MML] cap. 7 · [K] cap. 1",
          },
          {
            slug: "algebra-nuestra-red",
            title: "Álgebra en nuestra red: FastPolar-4 y Rank-2",
            subtitle: "Newton-Schulz (FastPolar-4) para ortogonalizar sin SVD, átomos Rank-2 y cota de Welch.",
            sources: "red/ · [K] cap. 1",
          },
          {
            slug: "fourier-frecuencias",
            title: "Descomponer en ondas: Fourier y frecuencias",
            subtitle: "Cualquier señal como suma de senos y cosenos, espectro, torch.fft y Bochner RFF en red/.",
            sources: "[D] cap. 5 · red/",
          },
        ],
      },
      {
        slug: "parte-4-probabilidad",
        title: "Sección 3 — Probabilidad e información",
        blurb: "Un LLM no da respuestas seguras: da probabilidades. Acá aprendemos a leerlas.",
        pdf: "/pdfs/parte-04-probabilidad.pdf",
        chapters: [
          {
            slug: "exp-log",
            title: "Exponenciales y logaritmos sin miedo",
            subtitle: "Qué hacen, LogSumExp, nats vs. bits, fase modular % 2π y escala 1/√K.",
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
            subtitle: "Actualizar creencias con evidencia, incertidumbre epistémica vs. aleatoria y cómputo adaptativo.",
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
            subtitle: "Sorpresa en bits, Entropía de Shannon, Cross-Entropy, Perplexity y BPB.",
            sources: "[D] cap. 7 · [K] caps. 1, 17",
          },
          {
            slug: "divergencia-kl-infonce",
            title: "Divergencia KL e InfoNCE",
            subtitle: "Comparar dos distribuciones completas (KL asimétrica) y aprendizaje contrastivo InfoNCE.",
            sources: "[K] caps. 1, 17 · red/",
          },
        ],
      },
    ],
  },
  {
    slug: "deep-learning",
    number: 2,
    level: "INTERMEDIO",
    title: "Deep Learning y Entrenamiento",
    shortTitle: "Curso 2",
    blurb: "Juntamos cálculo y álgebra lineal para construir redes reales, inicializarlas bien, elegir optimizadores y generalizar.",
    cover: "/img/curso-2-deep-learning.jpg",
    accent: "#2563eb",
    sections: [
      {
        slug: "parte-3a-arquitecturas",
        title: "Sección 4 — Arquitecturas y bloques base",
        blurb: "De una neurona y un MLP hasta convoluciones, normalizaciones, residuales, grafos, FP16/BF16, inicialización y losses.",
        pdf: "/pdfs/parte-03-redes.pdf",
        chapters: [
          {
            slug: "neurona",
            title: "La neurona y por qué hace falta la no-linealidad",
            subtitle: "Perceptrón, ReLU, LeakyReLU, Sigmoid, GELU, SwiGLU y por qué apilar matrices no alcanza.",
            sources: "[D] cap. 7 · [K] cap. 2",
          },
          {
            slug: "mlp",
            title: "Una red completa: forward y backprop",
            subtitle: "MLP en NumPy (22 líneas) y PyTorch (nn.Module). Aproximación universal y FFN clave-valor.",
            sources: "[D] cap. 7 · [K] caps. 2–3",
          },
          {
            slug: "convoluciones",
            title: "Ventanas deslizantes: Convoluciones (1D y 2D)",
            subtitle: "Un filtro pequeño recorriendo toda la grilla, compartir pesos, Conv2d en visión y Conv1d causal en Mamba.",
            sources: "[D] cap. 7 · [K] cap. 7",
          },
          {
            slug: "normalizaciones",
            title: "Mantener los números en rango: BatchNorm, LayerNorm y RMSNorm",
            subtitle: "Por qué las señales explotan en 50 capas, comparar qué eje se promedia, RMSNorm y QK-Norm.",
            sources: "[K] caps. 3, 8",
          },
          {
            slug: "residuales-compuertas",
            title: "Autopistas para que la señal no muera: Residuales",
            subtitle: "Por qué mueren las redes profundas, ResNet (x + F(x)), Pre-LN vs. Post-LN, DeepNorm y mHC.",
            sources: "[K] cap. 8 · ResNet · DeepSeek mHC",
          },
          {
            slug: "gnns-grafos",
            title: "Datos conectados: Redes sobre Grafos (GNNs)",
            subtitle: "Message Passing en 3 pasos, matriz de adyacencia, GCN vs. GAT y Atención como GNN en grafo completo.",
            sources: "GCN · GAT · Geometric DL",
          },
          {
            slug: "punto-flotante-gpu",
            title: "Cómo guarda números una GPU: FP32, BF16 y FP8",
            subtitle: "Signo, exponente y mantisa como notación científica en bits, por qué BF16 salvó a los LLMs y Mixed Precision.",
            sources: "[K] cap. 16",
          },
          {
            slug: "inicializacion",
            title: "Inicialización de pesos: Xavier y He",
            subtitle: "Por qué nunca arrancar en cero, varianza constante en 10 capas y escala 1/√(2L) en LLMs.",
            sources: "[D] cap. 7 · [K] cap. 3",
          },
          {
            slug: "catalogo-losses",
            title: "Elegir la regla del error: Catálogo de Losses",
            subtitle: "Huber/Smooth L1 contra outliers, Focal Loss para desbalance, Triplet Margin y Z-Loss en LLMs.",
            sources: "[K] cap. 3 · PaLM Z-Loss",
          },
        ],
      },
      {
        slug: "parte-3b-optimizadores",
        title: "Sección 5 — Optimizadores y entrenamiento",
        blurb: "Un capítulo por cada salto conceptual: de SGD y Momentum hasta AdamW, Lion, SOAP, Muon y generalización.",
        chapters: [
          {
            slug: "sgd-momentum",
            title: "SGD y Momentum: la bola con inercia",
            subtitle: "Por qué SGD zigzaguea en valles angostos y cómo la velocidad acumulada m_t cancela rebotes.",
            sources: "[D] cap. 4 · [K] cap. 3",
          },
          {
            slug: "rmsprop-adaptativo",
            title: "RMSProp: una velocidad distinta para cada perilla",
            subtitle: "Ecualizar gradientes gigantes y diminutos dividiendo por √v_t sin morir como AdaGrad.",
            sources: "[D] cap. 7 · Hinton",
          },
          {
            slug: "adam-adamw",
            title: "Adam y AdamW: el motor estándar de la IA",
            subtitle: "Juntar Momentum + RMSProp, el bug histórico de L2 acoplado vs. Weight Decay desacoplado y costo VRAM.",
            sources: "[K] cap. 3 · AdamW",
          },
          {
            slug: "lion-optimizador",
            title: "Lion: entrenar usando solo el signo del momentum",
            subtitle: "Eliminar v_t usando sign(c) para cortar la VRAM a la mitad y cómo ajustar lr y weight decay.",
            sources: "Google Brain Lion",
          },
          {
            slug: "adafactor-8bit",
            title: "Ahorrar VRAM: Adafactor y 8-bit Adam",
            subtitle: "Factorizar v en filas + columnas (Adafactor) y cuantizar m, v por bloques a 1 byte (bitsandbytes).",
            sources: "Adafactor · bitsandbytes",
          },
          {
            slug: "shampoo-soap",
            title: "Precondicionar matrices: K-FAC, Shampoo y SOAP",
            subtitle: "Des-rotar valles inclinados con precondicionamiento izquierda/derecha (L, R) y AdamW en base propia.",
            sources: "K-FAC · Shampoo · SOAP",
          },
          {
            slug: "muon-fastpolar",
            title: "Muon y FastPolar-4: ortogonalizar el paso",
            subtitle: "Reemplazar SVD por 4–5 multiplicaciones Newton-Schulz en BF16 y HybridMuonAdamW en red/.",
            sources: "Muon · red/",
          },
          {
            slug: "ingenieria-del-paso",
            title: "Ingeniería del paso: Clipping, Accumulation y EMA",
            subtitle: "Los 3 cinturones de seguridad del bucle: Gradient Clipping contra spikes, Accumulation y pesos EMA/SWA.",
            sources: "[K] caps. 3, 16",
          },
          {
            slug: "lr-schedules",
            title: "Learning Rate Schedules: Warmup, Cosine y WSD",
            subtitle: "Calentamiento inicial, meseta estable y cooldown final con LambdaLR en PyTorch.",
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
            subtitle: "Por qué los LLMs gigantes generalizan mejor, Implicit Bias y Grokking con Weight Decay.",
            sources: "[K] cap. 4",
          },
        ],
      },
    ],
  },
  {
    slug: "llms-frontera",
    number: 3,
    level: "AVANZADO",
    title: "LLMs y Frontera 2026",
    shortTitle: "Curso 3",
    blurb: "Del tokenizador al Transformer moderno, FlashAttention, KV Cache, Post-Training (RLVR), MoE, Mamba, DeltaNet y SAEs.",
    cover: "/img/curso-3-llms-frontera.jpg",
    accent: "#7c3aed",
    sections: [
      {
        slug: "parte-5a-transformer",
        title: "Sección 6 — El Transformer desde cero",
        blurb: "Cómo entra el texto, cómo atiende una palabra a otra y cómo armar el bloque completo.",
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
            subtitle: "Por qué los enteros no sirven directo, nn.Embedding, Weight Tying y modelos a nivel byte.",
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
            subtitle: "Online Softmax en SRAM sin materializar T×T, ventana deslizante y Product-Key Memory.",
            sources: "[K] cap. 8 · red/",
          },
          {
            slug: "transformer",
            title: "El Transformer completo",
            subtitle: "Multi-head, residuales, Pre-LN/RMSNorm, SwiGLU, GQA/MLA y RoPE en float64.",
            sources: "[K] cap. 8",
          },
          {
            slug: "posicionales-rope-yarn",
            title: "Cómo sabe un LLM el orden: RoPE y YaRN",
            subtitle: "De Sinusoidal y ALiBi a relojes rotatorios (RoPE) y extensión a 1M tokens con YaRN.",
            sources: "[K] cap. 8 · RoFormer · YaRN",
          },
        ],
      },
      {
        slug: "parte-5b-escala-frontera",
        title: "Sección 7 — Escala, Datos, Memoria y Post-Training",
        blurb: "Curar datos, destilar, servir con KV Cache, organizar la memoria y romper la pared O(T²).",
        chapters: [
          {
            slug: "datos-destilacion",
            title: "Datos, Filtrado y Destilación",
            subtitle: "Deduplicación MinHash, Knowledge Distillation con temperatura T y trazas sintéticas verificadas.",
            sources: "FineWeb · Hinton Distillation",
          },
          {
            slug: "taxonomia-memoria",
            title: "Taxonomía completa de la Memoria en IA",
            subtitle: "Los 5 pisos: FFN clave-valor, KV Cache, PKM/PEER, RAG+HNSW y Fast Weights / Titans / red/.",
            sources: "PKM · Titans · red/",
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
            subtitle: "De modelo base a asistente razonador: imitación (SFT), preferencias (DPO) y verificadores.",
            sources: "[K] cap. 16",
          },
          {
            slug: "rl-desde-cero",
            title: "Aprender por prueba y error: RL desde cero",
            subtitle: "Agente, Política π, Reward, Advantage A, REINFORCE, recorte de PPO y GRPO en PyTorch.",
            sources: "Sutton & Barto · PPO · GRPO",
          },
          {
            slug: "agentes-herramientas-mcts",
            title: "Agentes, Herramientas y Búsqueda (MCTS)",
            subtitle: "Function Calling, bucle ReAct, Best-of-N, ORM vs. PRM y Monte Carlo Tree Search.",
            sources: "ReAct · PRM · Test-Time Search",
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
            subtitle: "Router Top-K animado, balanceo de carga, expertos compartidos y F.grouped_mm en GPU.",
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
            subtitle: "Greedy, Beam, Temperatura, Top-k, Top-p, Min-P, Speculative Decoding y pensar antes de hablar.",
            sources: "[K] caps. 16–17",
          },
          {
            slug: "limites-interpretabilidad",
            title: "Límites e Interpretabilidad: Alucinaciones y SAEs",
            subtitle: "In-Context Learning, Monofacts, calibración ECE, Predicción Conformal y Sparse Autoencoders.",
            sources: "[K] cap. 17",
          },
        ],
      },
      {
        slug: "parte-5c-multimodal",
        title: "Sección 8 — Visión, Video y Multimodalidad",
        blurb: "De comprimir imágenes con VAEs y esculpir con Flow Matching hasta ViT, CLIP y modelos Omni nativos.",
        chapters: [
          {
            slug: "autoencoders-vaes",
            title: "Comprimir el mundo: Autoencoders y VAEs",
            subtitle: "Cuello de botella, agujeros latentes, nubes Gaussianas con KL y el truco de reparametrización.",
            sources: "Kingma & Welling · Latent Diffusion",
          },
          {
            slug: "flow-matching-diffusion",
            title: "De ruido a imagen y video: Flow Matching y Diffusion",
            subtitle: "Caminos rectos x_t, velocidad v = x₁ − x₀, muestreo de Euler, CFG y relación con DDPM.",
            sources: "Lipman Flow Matching · Flux · Veo",
          },
          {
            slug: "multimodal-vit-clip-omni",
            title: "Ojos, oídos y modelos Omni: ViT, CLIP y VLMs",
            subtitle: "Patchify con Conv2d, alineación InfoNCE en CLIP/SigLIP, VLMs y Transformers Omni nativos.",
            sources: "ViT · CLIP · Gemini Omni",
          },
        ],
      },
    ],
  },
  {
    slug: "sistemas-investigacion",
    number: 4,
    level: "INVESTIGADOR",
    title: "Investigación y Nuestra Red (red/)",
    shortTitle: "Curso 4",
    blurb: "Leer papers en 3 pasadas, diagnosticar entrenamientos reales y abrir el capó entero de tu arquitectura desacoplada.",
    cover: "/img/curso-4-sistemas-investigacion.jpg",
    accent: "#d97706",
    sections: [
      {
        slug: "parte-6-investigador",
        title: "Sección 9 — Sistemas, Investigación y Nuestra Red",
        blurb: "De leer ecuaciones de frontera a diseñar, diagnosticar y entrenar tu propia arquitectura.",
        pdf: "/pdfs/parte-06-investigador.pdf",
        chapters: [
          {
            slug: "como-piensa-una-gpu",
            title: "Cómo piensa una GPU: Roofline, SRAM y Triton",
            subtitle: "Tensor Cores, HBM vs. SRAM, Compute vs. Memory-bound, Kernel Fusion con torch.compile y Triton.",
            sources: "NVIDIA · Roofline · Triton",
          },
          {
            slug: "paralelismo-3d",
            title: "Entrenar en miles de GPUs: Paralelismo 3D",
            subtitle: "DDP, FSDP/ZeRO-3, Tensor Parallel, Pipeline Parallel, Context/Ring y Expert Parallel (MoE).",
            sources: "Megatron-LM · ZeRO · Ring Attention",
          },
          {
            slug: "evaluacion-benchmarks",
            title: "Evaluación y Benchmarks sin engañarte",
            subtitle: "Contaminación, Pass@k, Needle-in-a-Haystack / RULER, LLM-as-a-Judge y rankings Elo.",
            sources: "RULER · Arena · SWE-bench",
          },
          {
            slug: "steering-seguridad",
            title: "Seguridad y Activation Steering",
            subtitle: "Sumar vectores de concepto en el flujo residual, Prompt Injection indirecta y defensa en profundidad.",
            sources: "Anthropic Steering · OWASP LLM",
          },
          {
            slug: "leer-papers",
            title: "Leer un paper de ML",
            subtitle: "Método de 3 pasadas, Step Ladder, símbolos sobrecargados, smoke tests con torch.randn y ablations.",
            sources: "[K] Notación",
          },
          {
            slug: "diagnosticar",
            title: "Diagnosticar un entrenamiento",
            subtitle: "Curvas de loss, grad_norm, NaNs reales, WSD cooldown, PKM/MoE y ablaciones causales.",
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
            subtitle: "PKM 262k slots, Episodic L2 + Null-Sink, HyperCartridge Bochner RFF y entrenamiento dual.",
            sources: "red/",
          },
        ],
      },
    ],
  },
];

// Auto-compute numbered hierarchy once at module load
const flatChapters: NumberedChapter[] = [];
const numberedCourses: NumberedCourse[] = [];
const numberedSections: NumberedSection[] = [];

let runningIndex = 0;
let runningSecIndex = 0;

for (const course of COURSES) {
  const secs: NumberedSection[] = [];
  let courseTotal = 0;
  let firstSlug = "";

  for (const sec of course.sections) {
    const chs: NumberedChapter[] = sec.chapters.map((ch) => {
      runningIndex += 1;
      courseTotal += 1;
      if (!firstSlug) firstSlug = ch.slug;
      const item: NumberedChapter = {
        ...ch,
        cover: ch.cover || CHAPTER_COVERS[ch.slug] || "/img/ch01-machine.jpg",
        index: runningIndex,
        id: String(runningIndex).padStart(2, "0"),
        courseSlug: course.slug,
        courseTitle: course.title,
        courseShortTitle: course.shortTitle,
        sectionSlug: sec.slug,
        sectionTitle: sec.title,
        sectionPdf: sec.pdf,
        prevSlug: null,
        nextSlug: null,
      };
      flatChapters.push(item);
      return item;
    });

    const ns: NumberedSection = {
      slug: sec.slug,
      title: sec.title,
      blurb: sec.blurb,
      pdf: sec.pdf,
      index: runningSecIndex++,
      courseSlug: course.slug,
      chapters: chs,
    };
    secs.push(ns);
    numberedSections.push(ns);
  }

  numberedCourses.push({
    slug: course.slug,
    number: course.number,
    level: course.level,
    title: course.title,
    shortTitle: course.shortTitle,
    blurb: course.blurb,
    cover: course.cover,
    accent: course.accent,
    sections: secs,
    totalChapters: courseTotal,
    firstChapterSlug: firstSlug,
  });
}

for (let i = 0; i < flatChapters.length; i++) {
  flatChapters[i].prevSlug = i > 0 ? flatChapters[i - 1].slug : null;
  flatChapters[i].nextSlug = i < flatChapters.length - 1 ? flatChapters[i + 1].slug : null;
}

const bySlug = new Map<string, NumberedChapter>(flatChapters.map((c) => [c.slug, c]));
const courseBySlug = new Map<string, NumberedCourse>(numberedCourses.map((c) => [c.slug, c]));

export function getCourses(): NumberedCourse[] {
  return numberedCourses;
}

export function getCourseBySlug(slug: string): NumberedCourse | undefined {
  return courseBySlug.get(slug);
}

export function getAllChapters(): NumberedChapter[] {
  return flatChapters;
}

export function getChapterBySlug(slug: string): NumberedChapter | undefined {
  return bySlug.get(slug);
}

export function courseUrl(slug: string): string {
  return `/curso/${slug}`;
}

export function chapterUrl(slug: string, slide?: number): string {
  return slide && slide > 1 ? `/c/${slug}#s=${slide}` : `/c/${slug}`;
}
