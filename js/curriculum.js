// Mapa completo del curso (28 capítulos).
// Fuentes:
//   [D]   Dawani — Hands-On Mathematics for Deep Learning (Primero.pdf)
//   [MML] Danka — Mathematics of Machine Learning
//   [K]   Karpeles — The Mathematics of Large Language Models
window.CURRICULUM = [
  {
    part: "Parte 0 — La idea central",
    blurb: "Antes de cualquier fórmula: qué significa que una máquina \"aprenda\".",
    chapters: [
      { id: "01", title: "Aprender = ajustar perillas", subtitle: "Funciones, parámetros, datos y error. Toda la IA en un solo ejemplo.", file: "chapters/01-aprender.html", sources: "[MML] cap. 9 · [D] cap. 6 · [K] cap. 1" },
    ],
  },
  {
    part: "Parte 1 — Cálculo para aprender",
    blurb: "Solo el cálculo que una red usa: cómo saber hacia dónde mover cada perilla.",
    pdf: "pdfs/parte-01-calculo.pdf",
    chapters: [
      { id: "02", title: "La derivada: hacia dónde es cuesta abajo", subtitle: "Pendiente, cambio pequeño, derivada como 'sensibilidad'. Derivadas numéricas en código.", file: "chapters/02-derivada.html", sources: "[MML] caps. 11–12 · [D] cap. 2" },
      { id: "03", title: "Descenso de gradiente en 1D", subtitle: "Bajar la montaña paso a paso. Learning rate, convergencia, divergencia.", file: "chapters/03-gradiente-1d.html", sources: "[MML] cap. 13 · [D] cap. 4" },
      { id: "04", title: "Muchas perillas: el gradiente", subtitle: "Derivadas parciales, la lista de derivadas parciales (futuro vector gradiente), Jacobiano y Hessiano en 2D y millones de dimensiones.", file: "chapters/04-gradiente.html", sources: "[MML] caps. 15–17" },
      { id: "05", title: "La regla de la cadena y el grafo de cómputo", subtitle: "Cómo se propaga la culpa hacia atrás. Construimos un mini-autograd (como PyTorch).", file: "chapters/05-cadena-autograd.html", sources: "[MML] cap. 12.2.5, 16 · [D] cap. 7 · [K] cap. 3" },
    ],
  },
  {
    part: "Parte 2 — Álgebra lineal: el idioma de los datos",
    blurb: "Vectores y matrices: cómo una red procesa miles de números a la vez.",
    pdf: "pdfs/parte-02-algebra.pdf",
    chapters: [
      { id: "06", title: "Vectores: listas de números con geometría", subtitle: "Flechas, suma, escala, longitud (norma). Embeddings como puntos en un espacio.", file: "chapters/06-vectores.html", sources: "[MML] caps. 1–2 · [D] cap. 1 · [K] cap. 1" },
      { id: "07", title: "Producto punto y similitud", subtitle: "La operación más importante de la IA. Similitud coseno, cota de Welch y direccionamiento de memoria. Por qué 'rey − hombre + mujer ≈ reina'.", file: "chapters/07-producto-punto.html", sources: "[MML] cap. 2 · [K] cap. 1" },
      { id: "08", title: "Matrices: transformaciones del espacio", subtitle: "Multiplicar matriz × vector = una capa lineal. Rotar, estirar, proyecciones ortogonales y torch.bmm.", file: "chapters/08-matrices.html", sources: "[MML] caps. 3–4 · [D] cap. 1" },
      { id: "09", title: "Tensores, shapes y batches", subtitle: "Cómo piensa PyTorch: dimensiones, broadcasting, tensores de expertos (E, D, H), einsum y por qué todo es (batch, seq, dim).", file: "chapters/09-tensores.html", sources: "[MML] cap. 3 · [K] cap. 1" },
      { id: "10", title: "Lo que hay dentro de una matriz", subtitle: "Autovalores, SVD, rango, número de condición κ, FastPolar-4 y átomos rango-2: LoRA, compresión y estabilidad.", file: "chapters/10-svd-lora.html", sources: "[MML] caps. 6–7 · [D] cap. 1 · [K] cap. 1" },
    ],
  },
  {
    part: "Parte 3 — Redes neuronales",
    blurb: "Juntamos cálculo + álgebra lineal y construimos una red desde cero.",
    pdf: "pdfs/parte-03-redes.pdf",
    chapters: [
      { id: "11", title: "La neurona y por qué hace falta la no-linealidad", subtitle: "Perceptrón, Hadamard, ReLU, LeakyReLU, Sigmoid, GELU, SwiGLU, ReLU². Por qué apilar capas lineales no sirve de nada.", file: "chapters/11-neurona.html", sources: "[D] cap. 7 · [K] cap. 2" },
      { id: "12", title: "Una red completa: forward y backprop", subtitle: "MLP en NumPy (22 líneas) y PyTorch (nn.Module). Aproximación universal y FFN como memoria clave-valor.", file: "chapters/12-mlp.html", sources: "[D] cap. 7 · [K] caps. 2–3" },
      { id: "13", title: "Entrenar bien", subtitle: "Inicialización Xavier/He, SGD, Momentum, RMSProp, AdamW, Muon y LR schedules (Warmup, Cosine, WSD).", file: "chapters/13-entrenar-bien.html", sources: "[D] caps. 4, 7 · [K] cap. 3" },
      { id: "14", title: "Generalizar y no memorizar", subtitle: "Bias-Variance, Double Descent, Weight Decay vs. L2, Dropout, Implicit Bias, Grokking y Held-Out.", file: "chapters/14-generalizar.html", sources: "[D] cap. 8 · [K] cap. 4" },
    ],
  },
  {
    part: "Parte 4 — Probabilidad e información",
    blurb: "Un LLM no da respuestas: da probabilidades. Acá aprendemos a leerlas.",
    pdf: "pdfs/parte-04-probabilidad.pdf",
    chapters: [
      { id: "15", title: "Exponenciales y logaritmos sin miedo", subtitle: "Qué hacen, por qué aparecen en todos lados, LogSumExp, nats vs. bits, fase modular % 2π y escala 1/√K.", file: "chapters/15-exp-log.html", sources: "[MML] cap. 12 · [D] cap. 2" },
      { id: "16", title: "Probabilidad para programadores", subtitle: "Distribuciones, probabilidad condicional, esperanza, varianza, Bayes, incertidumbre, PonderNet y reponderación N^α.", file: "chapters/16-probabilidad.html", sources: "[MML] caps. 18–20 · [D] cap. 3" },
      { id: "17", title: "Softmax: de puntajes a probabilidades", subtitle: "Logits, temperatura τ, estabilidad numérica, Gumbel-Softmax, Attention Sink y Null-Sink.", file: "chapters/17-softmax.html", sources: "[D] cap. 7 · [K] cap. 8" },
      { id: "18", title: "Entropía, cross-entropy y bits", subtitle: "Cross-Entropy, Perplexity, BPB, KL asimétrica e InfoNCE.", file: "chapters/18-entropia.html", sources: "[D] cap. 7 · [K] caps. 1, 17" },
    ],
  },
  {
    part: "Parte 5 — Modelos de lenguaje",
    blurb: "Todo lo anterior aplicado a texto, hasta llegar al Transformer moderno.",
    pdf: "pdfs/parte-05-llms.pdf",
    chapters: [
      { id: "19", title: "Texto como números: bytes, tokens y embeddings", subtitle: "Tokenizadores, BPE, fertilidad φ, segmentación DFA Pure-Byte, modelos a nivel byte y tablas de embeddings.", file: "chapters/19-tokens-embeddings.html", sources: "[K] caps. 1, 8" },
      { id: "20", title: "Predecir el siguiente token", subtitle: "Modelos autorregresivos, de n-gramas a RNNs/LSTM/GRU, Vanishing Gradient y MTP.", file: "chapters/20-autorregresivo.html", sources: "[K] cap. 7" },
      { id: "21", title: "Atención desde cero", subtitle: "Query, Key, Value, FlashAttention, Hopfield, ventana deslizante O(T·W) y Product-Key Memory (PKM).", file: "chapters/21-atencion.html", sources: "[K] cap. 8" },
      { id: "22", title: "El Transformer completo", subtitle: "Multi-head, residuales, Pre-LN/RMSNorm, SwiGLU, GQA/MLA y RoPE en float64.", file: "chapters/22-transformer.html", sources: "[K] cap. 8" },
      { id: "23", title: "Entrenar un LLM", subtitle: "Scaling laws, Chinchilla, BF16/FP8, KV cache y PagedAttention, cuantización, DDP/TP y SFT/RLHF/DPO/GRPO/RLVR.", file: "chapters/23-entrenar-llm.html", sources: "[K] caps. 3, 16" },
      { id: "24", title: "Más allá del Transformer básico", subtitle: "Mecanismos de atención (MHA/GQA/MLA/Flash/Sparse/Linear), MoE, SSMs (Mamba/DeltaNet/Titans), memoria, loops, PonderNet, TTT y Diffusion.", file: "chapters/24-mas-alla.html", sources: "[K] caps. 7, 8" },
      { id: "25", title: "Generar texto y sus límites", subtitle: "Beam, Temperatura, Top-p, Min-P, Speculative, Test-Time Compute, ICL, Monofacts, ECE/Conformal y SAEs.", file: "chapters/25-generar.html", sources: "[K] caps. 16–17" },
    ],
  },
  {
    part: "Parte 6 — Pensar como investigador",
    blurb: "Leer papers, diagnosticar entrenamientos y aplicar todo a nuestra red.",
    pdf: "pdfs/parte-06-investigador.pdf",
    chapters: [
      { id: "26", title: "Leer un paper de ML", subtitle: "Método de 3 pasadas, Step Ladder, símbolos sobrecargados, ecuaciones de red/, smoke tests con torch.randn y ablations.", file: "chapters/26-leer-papers.html", sources: "[K] Notación" },
      { id: "27", title: "Diagnosticar un entrenamiento", subtitle: "Curvas de loss, grad_norm, NaNs reales, WSD cooldown, PKM/MoE, RLVR y ablaciones causales MEM-ON/OFF/WRONG-BANK.", file: "chapters/27-diagnosticar.html", sources: "[K] caps. 3–4, 16" },
      { id: "28", title: "Nuestra red, pieza por pieza", subtitle: "DecoupledByteModel, StreamingByteCodec, MultiLoop MoE, PKM, Episodic L2 + Null-Sink, HyperCartridge Bochner RFF, Muon y v3→v4.", file: "chapters/28-nuestra-red.html", sources: "red/" },
    ],
  },
];
