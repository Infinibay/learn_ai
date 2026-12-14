// Mapa completo del curso (39 capítulos).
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
    blurb: "Vectores, matrices y tensores paso a paso, sin apuro: 1 solo tema grande por capítulo.",
    pdf: "pdfs/parte-02-algebra.pdf",
    chapters: [
      { id: "06", title: "Vectores: listas de números con geometría", subtitle: "Flechas, suma, escala, longitud (norma). Embeddings como puntos en un espacio.", file: "chapters/06-vectores.html", sources: "[MML] caps. 1–2 · [D] cap. 1 · [K] cap. 1" },
      { id: "07", title: "Producto punto y similitud", subtitle: "La operación más importante de la IA. Similitud coseno, cota de Welch y direccionamiento de memoria. Por qué 'rey − hombre + mujer ≈ reina'.", file: "chapters/07-producto-punto.html", sources: "[MML] cap. 2 · [K] cap. 1" },
      { id: "08", title: "¿Qué es una matriz?", subtitle: "Apilar listas en una tabla, leer shapes (filas, columnas), W @ x paso a paso con 3 choferes de Uber, mezcla de columnas y nn.Linear.", file: "chapters/08-que-es-una-matriz.html", sources: "[MML] cap. 3 · [D] cap. 1" },
      { id: "09", title: "Multiplicar dos matrices", subtitle: "Varios viajes a la vez (W @ X), fila × columna celda por celda, shapes (m, k) @ (k, n), fusionar capas, medias y zapatillas (AB ≠ BA) y @ vs. *.", file: "chapters/09-multiplicar-matrices.html", sources: "[MML] cap. 3 · [D] cap. 1" },
      { id: "10", title: "Matrices como movimiento del espacio", subtitle: "Estirar, rotar e inclinar la grilla entera; leer las columnas como destino de las flechas guía; determinante como factor de área y cuándo colapsa a 0.", file: "chapters/10-matrices-espacio.html", sources: "[MML] caps. 3–4 · [D] cap. 1" },
      { id: "11", title: "Transpuesta e Identidad", subtitle: "Dar vuelta filas y columnas (W.T), por qué los papers escriben aᵀb, (AB)ᵀ = BᵀAᵀ, la matriz Identidad (I) y conexiones residuales.", file: "chapters/11-transpuesta-identidad.html", sources: "[MML] cap. 3 · [D] cap. 1" },
      { id: "12", title: "La Inversa: el Ctrl+Z de una matriz", subtitle: "Deshacer una transformación paso a paso (W⁻¹W = I), cuándo no existe Ctrl+Z (det = 0), orden inverso (BA)⁻¹ y torch.linalg.solve.", file: "chapters/12-inversa.html", sources: "[MML] cap. 4 · [D] cap. 1" },
      { id: "13", title: "Matrices ortogonales: rotaciones sin deformar", subtitle: "Columnas de largo 1 a 90° (QᵀQ = I), largos y ángulos intactos en 100 capas, Ctrl+Z gratis (Q⁻¹ = Qᵀ), RoPE y Muon.", file: "chapters/13-ortogonales.html", sources: "[MML] cap. 4 · [K] cap. 1" },
      { id: "14", title: "Proyecciones ortogonales: la sombra", subtitle: "La metáfora de la linterna, P = ûûᵀ, idempotencia (P² = P) y cómo borrar una dirección o sesgo con x − Px.", file: "chapters/14-proyecciones.html", sources: "[MML] cap. 4 · [K] cap. 1" },
      { id: "15", title: "Tensores, shapes y batches", subtitle: "Cómo piensa PyTorch: dimensiones, broadcasting, tensores de expertos (E, D, H), einsum y por qué todo es (batch, seq, dim).", file: "chapters/15-tensores.html", sources: "[MML] cap. 3 · [K] cap. 1" },
      { id: "16", title: "Direcciones que no giran: autovectores y autovalores", subtitle: "Ejes que solo se estiran (Wv = λv), por qué W^10 explota o desaparece, matrices simétricas y conexión con el Hessiano.", file: "chapters/16-autovectores.html", sources: "[MML] cap. 6 · [D] cap. 1" },
      { id: "17", title: "Rango y redundancia", subtitle: "Columnas repetidas, rango completo vs. bajo rango, producto externo (uvᵀ) y cómo una matriz de rango r cabe en dos tablas flaquitas.", file: "chapters/17-rango.html", sources: "[MML] cap. 6 · [D] cap. 1" },
      { id: "18", title: "SVD: la radiografía en 3 pasos", subtitle: "Cualquier matriz (incluso rectangular) = Rotar (Vᵀ) → Estirar (Σ) → Rotar (U), valores singulares, capas de rango 1 y pseudoinversa.", file: "chapters/18-svd.html", sources: "[MML] cap. 7 · [D] cap. 1" },
      { id: "19", title: "Compresión y LoRA", subtitle: "Teorema de Eckart-Young, comprimir tirando σ chicos, fine-tuning con LoRA (W₀ + BA), inicialización B=0 y fusión sin latencia.", file: "chapters/19-compresion-lora.html", sources: "[MML] cap. 7 · [K] cap. 1" },
      { id: "20", title: "Número de condición κ y estabilidad", subtitle: "κ = σ_max / σ_min conectado al zigzag del Cap. 04, por qué sufre bfloat16 y las 4 vacunas del Deep Learning moderno.", file: "chapters/20-condicion-estabilidad.html", sources: "[MML] cap. 7 · [K] cap. 1" },
      { id: "21", title: "Álgebra en nuestra red: FastPolar-4 y Rank-2", subtitle: "Newton-Schulz (FastPolar-4) para ortogonalizar sin SVD, átomos Rank-2 en HyperCartridgeModel y cota de Welch en 512D.", file: "chapters/21-algebra-nuestra-red.html", sources: "red/ · [K] cap. 1" },
    ],
  },
  {
    part: "Parte 3 — Redes neuronales",
    blurb: "Juntamos cálculo + álgebra lineal y construimos una red desde cero.",
    pdf: "pdfs/parte-03-redes.pdf",
    chapters: [
      { id: "22", title: "La neurona y por qué hace falta la no-linealidad", subtitle: "Perceptrón, Hadamard, ReLU, LeakyReLU, Sigmoid, GELU, SwiGLU, ReLU². Por qué apilar capas lineales no sirve de nada.", file: "chapters/22-neurona.html", sources: "[D] cap. 7 · [K] cap. 2" },
      { id: "23", title: "Una red completa: forward y backprop", subtitle: "MLP en NumPy (22 líneas) y PyTorch (nn.Module). Aproximación universal y FFN como memoria clave-valor.", file: "chapters/23-mlp.html", sources: "[D] cap. 7 · [K] caps. 2–3" },
      { id: "24", title: "Entrenar bien", subtitle: "Inicialización Xavier/He, SGD, Momentum, RMSProp, AdamW, Muon y LR schedules (Warmup, Cosine, WSD).", file: "chapters/24-entrenar-bien.html", sources: "[D] caps. 4, 7 · [K] cap. 3" },
      { id: "25", title: "Generalizar y no memorizar", subtitle: "Bias-Variance, Double Descent, Weight Decay vs. L2, Dropout, Implicit Bias, Grokking y Held-Out.", file: "chapters/25-generalizar.html", sources: "[D] cap. 8 · [K] cap. 4" },
    ],
  },
  {
    part: "Parte 4 — Probabilidad e información",
    blurb: "Un LLM no da respuestas: da probabilidades. Acá aprendemos a leerlas.",
    pdf: "pdfs/parte-04-probabilidad.pdf",
    chapters: [
      { id: "26", title: "Exponenciales y logaritmos sin miedo", subtitle: "Qué hacen, por qué aparecen en todos lados, LogSumExp, nats vs. bits, fase modular % 2π y escala 1/√K.", file: "chapters/26-exp-log.html", sources: "[MML] cap. 12 · [D] cap. 2" },
      { id: "27", title: "Probabilidad para programadores", subtitle: "Distribuciones, probabilidad condicional, esperanza, varianza, Bayes, incertidumbre, PonderNet y reponderación N^α.", file: "chapters/27-probabilidad.html", sources: "[MML] caps. 18–20 · [D] cap. 3" },
      { id: "28", title: "Softmax: de puntajes a probabilidades", subtitle: "Logits, temperatura τ, estabilidad numérica, Gumbel-Softmax, Attention Sink y Null-Sink.", file: "chapters/28-softmax.html", sources: "[D] cap. 7 · [K] cap. 8" },
      { id: "29", title: "Entropía, cross-entropy y bits", subtitle: "Cross-Entropy, Perplexity, BPB, KL asimétrica e InfoNCE.", file: "chapters/29-entropia.html", sources: "[D] cap. 7 · [K] caps. 1, 17" },
    ],
  },
  {
    part: "Parte 5 — Modelos de lenguaje",
    blurb: "Todo lo anterior aplicado a texto, hasta llegar al Transformer moderno.",
    pdf: "pdfs/parte-05-llms.pdf",
    chapters: [
      { id: "30", title: "Texto como números: bytes, tokens y embeddings", subtitle: "Tokenizadores, BPE, fertilidad φ, segmentación DFA Pure-Byte, modelos a nivel byte y tablas de embeddings.", file: "chapters/30-tokens-embeddings.html", sources: "[K] caps. 1, 8" },
      { id: "31", title: "Predecir el siguiente token", subtitle: "Modelos autorregresivos, de n-gramas a RNNs/LSTM/GRU, Vanishing Gradient y MTP.", file: "chapters/31-autorregresivo.html", sources: "[K] cap. 7" },
      { id: "32", title: "Atención desde cero", subtitle: "Query, Key, Value, FlashAttention, Hopfield, ventana deslizante O(T·W) y Product-Key Memory (PKM).", file: "chapters/32-atencion.html", sources: "[K] cap. 8" },
      { id: "33", title: "El Transformer completo", subtitle: "Multi-head, residuales, Pre-LN/RMSNorm, SwiGLU, GQA/MLA y RoPE en float64.", file: "chapters/33-transformer.html", sources: "[K] cap. 8" },
      { id: "34", title: "Entrenar un LLM", subtitle: "Scaling laws, Chinchilla, BF16/FP8, KV cache y PagedAttention, cuantización, DDP/TP y SFT/RLHF/DPO/GRPO/RLVR.", file: "chapters/34-entrenar-llm.html", sources: "[K] caps. 3, 16" },
      { id: "35", title: "Más allá del Transformer básico", subtitle: "Mecanismos de atención (MHA/GQA/MLA/Flash/Sparse/Linear), MoE, SSMs (Mamba/DeltaNet/Titans), memoria, loops, PonderNet, TTT y Diffusion.", file: "chapters/35-mas-alla.html", sources: "[K] caps. 7, 8" },
      { id: "36", title: "Generar texto y sus límites", subtitle: "Beam, Temperatura, Top-p, Min-P, Speculative, Test-Time Compute, ICL, Monofacts, ECE/Conformal y SAEs.", file: "chapters/36-generar.html", sources: "[K] caps. 16–17" },
    ],
  },
  {
    part: "Parte 6 — Pensar como investigador",
    blurb: "Leer papers, diagnosticar entrenamientos y aplicar todo a nuestra red.",
    pdf: "pdfs/parte-06-investigador.pdf",
    chapters: [
      { id: "37", title: "Leer un paper de ML", subtitle: "Método de 3 pasadas, Step Ladder, símbolos sobrecargados, ecuaciones de red/, smoke tests con torch.randn y ablations.", file: "chapters/37-leer-papers.html", sources: "[K] Notación" },
      { id: "38", title: "Diagnosticar un entrenamiento", subtitle: "Curvas de loss, grad_norm, NaNs reales, WSD cooldown, PKM/MoE, RLVR y ablaciones causales MEM-ON/OFF/WRONG-BANK.", file: "chapters/38-diagnosticar.html", sources: "[K] caps. 3–4, 16" },
      { id: "39", title: "Nuestra red, pieza por pieza", subtitle: "DecoupledByteModel, StreamingByteCodec, MultiLoop MoE, PKM, Episodic L2 + Null-Sink, HyperCartridge Bochner RFF, Muon y v3→v4.", file: "chapters/39-nuestra-red.html", sources: "red/" },
    ],
  },
];
