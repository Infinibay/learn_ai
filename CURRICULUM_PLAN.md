# Plan de Expansión Pedagógica — AIMaths

> **Objetivo de este documento:** diseñar y revisar **antes de escribir una sola diapositiva** todos los capítulos nuevos que vamos a sumar a AIMaths, asegurándonos de que:
> 1. **Ningún capítulo mezcle más de 1 tema grande** (si un bloque tiene 2 temas pesados, ya viene partido en 2 capítulos acá).
> 2. **Cada dificultad posible esté identificada de antemano** con su metáfora cotidiana, su ejemplo de números chiquitos y su visual interactivo.
> 3. **Cumpla al 100% con `PERSONA.md`**: Problema-Primero, títulos en lenguaje humano (cero spoilers de jerga), español rioplatense natural, código PyTorch directo y sin ejercicios.

---

## Arquitectura en 3 niveles: `Curso → Secciones → Capítulos`

Para que 56–80 capítulos nunca abrumen en una sola lista infinita, organizamos **AIMaths** en **4 Cursos progresivos** (con selector de curso y barra de progreso por curso en la home):

### 🟢 Curso 1 — Fundamentos Matemáticos de la IA *(Nivel Inicial)*
*De ajustar 1 perilla de Uber a leer cualquier fórmula de paper sin trabarte.*
- **Sección 0 — La idea central:** Aprender = ajustar perillas.
- **Sección 1 — Cálculo para aprender:** Derivada, Gradiente 1D, Gradiente 2D, Jacobiano, Hessiano y sillas, Regla de la cadena, Autograd, VRAM/Checkpointing, *(+ Integrales, ODEs)*.
- **Sección 2 — Álgebra lineal paso a paso:** Vectores, Producto punto, Matrices (7 caps.), Tensores, Autovectores, Rango, SVD, LoRA, Condición $\kappa$, `FastPolar-4`, *(+ Fourier / Bochner RFF)*.
- **Sección 3 — Probabilidad e información:** Exponenciales y logaritmos, Probabilidad, Bayes/PonderNet, Softmax, Entropía/Cross-Entropy, Divergencia KL e InfoNCE.

### 🔵 Curso 2 — Deep Learning y Entrenamiento *(Nivel Intermedio)*
*Construir redes reales, elegir capas y entrenarlas sin que exploten.*
- **Sección 4 — Bloques y arquitecturas base:** La neurona, MLP, *(+ Convoluciones 1D/2D, Normalizaciones, Autopistas Residuales, GNNs)*.
- **Sección 5 — Entrenar y generalizar bien:** *(+ Punto flotante GPU)*, Inicialización Xavier/He, Optimizadores de 1er orden *(+ Lion/Adafactor/8-bit)*, *(+ Optimizadores matriciales Shampoo/SOAP/Muon)*, LR Schedules (Warmup/Cosine/WSD), *(+ Ingeniería del paso: Clipping/Accum/EMA, Catálogo de Losses)*, Generalización, Double Descent y Grokking.

### 🟣 Curso 3 — LLMs, Multimodalidad y Frontera 2026 *(Nivel Avanzado)*
*Cómo funcionan por adentro los modelos modernos de texto, imagen, audio y video.*
- **Sección 6 — El Transformer desde cero:** Tokenizadores (BPE/Bytes), Tablas de Embeddings, Modelos Autorregresivos, Atención (Q, K, V), FlashAttention y PKM, *(+ Posicionales: ALiBi, RoPE, YaRN)*, El Transformer completo.
- **Sección 7 — Escala, Post-Training y Agentes:** Pre-entrenar a escala, *(+ Datos sintéticos y Destilación)*, KV Cache / PagedAttention / Cuantización, *(+ RL desde cero: REINFORCE y PPO)*, Post-Training (SFT, DPO, GRPO, RLVR), Decoding y Test-Time Compute, *(+ Agentes, Tool Use y MCTS)*.
- **Sección 8 — Más allá del Transformer:** Atención eficiente y lineal, Mixture of Experts (MoE), SSMs (Mamba, DeltaNet, Titans), Loops y Diffusion, *(+ Taxonomía completa de Capas de Memoria)*, Límites e Interpretabilidad (Monofacts, ECE, SAEs).
- **Sección 9 — Visión, Video y Multimodalidad:** *(+ Autoencoders y VAEs, Flow Matching y Diffusion, ViT / CLIP / VLMs / Omni)*.

### 🟠 Curso 4 — Sistemas, Investigación y Nuestra Red *(Nivel Investigador)*
*Pensar como investigador, exprimir GPUs y diseñar arquitecturas propias como `red/`.*
- **Sección 10 — Ingeniería de GPU y Escala:** *(+ Cómo piensa una GPU: Tensor Cores/Roofline/Triton, Paralelismo 3D: DDP/FSDP/TP/PP/EP)*.
- **Sección 11 — Método de investigación:** Leer un paper de ML, Diagnosticar entrenamientos, *(+ Evaluación sin autoengaño: Pass@k/RULER, Control interno: Steering Vectors y Seguridad)*.
- **Sección 12 — Nuestra red real (`red/`):** Núcleo desacoplado y MultiLoop MoE, Memoria (PKM, Episodic L2 + Null-Sink, HyperCartridge) y entrenamiento dual.

---

## Mapa rápido de los capítulos propuestos (24 capítulos nuevos → total 80)

| # | Slug propuesto | Título en lenguaje humano | Parte destino | Dificultad | ¿Conviene partirlo más? |
|---|---|---|---|---|---|
| 1 | `integrales-area` | Integrales sin miedo: sumar barritas con un `for` | Parte 1 (tras Derivada/Gradiente) | 🟢 Baja | No (1 sola idea) |
| 2 | `odes-campos-flechas` | Ecuaciones diferenciales (ODEs): seguir un mapa de flechas | Parte 1 (tras Integrales) | 🟡 Media | No (ya separado de Integrales) |
| 3 | `fourier-frecuencias` | Frecuencias y Fourier: desarmar una señal en ondas | Parte 2 (final de Álgebra) | 🔴 Alta | Revisar si separar Bochner RFF |
| 4 | `punto-flotante-gpu` | Cómo guarda decimales una GPU (`FP32`, `BF16`, `FP8`, `FP4`) | Parte 3 (antes de Entrenar) | 🟢 Baja | No |
| 5 | `convoluciones` | Convoluciones (`Conv1D` y `Conv2D`): ventanas que deslizan | Parte 3 (tras MLP) | 🟡 Media | Revisar si separar 1D (audio/texto) de 2D (fotos) |
| 6 | `normalizaciones` | Normalizaciones (`BatchNorm`, `LayerNorm`, `RMSNorm`, `QK-Norm`) | Parte 3 (tras Convoluciones) | 🟡 Media | No (mismo problema, 4 variantes) |
| 7 | `residuales-compuertas` | Autopistas residuales (`ResNet`, `Pre-LN`, `DeepNorm`, `mHC`) | Parte 3 (tras Normalizaciones) | 🟢 Baja | No |
| 8 | `catalogo-losses` | Más allá de MSE y Cross-Entropy: catálogo de Losses | Parte 3 (o Parte 4) | 🟢 Baja | No |
| 9 | `optimizadores-1er-orden` | Optimizadores modernos de 1er orden (`AdamW`, `Lion`, `8-bit`) | Parte 3 (tras Optimizadores) | 🟡 Media | No |
| 10 | `optimizadores-matriciales` | Optimizadores matriciales (`Shampoo`, `SOAP`, `Muon`) | Parte 3 (tras 1er orden) | 🔴 Alta | Ya separado de 1er orden |
| 11 | `ingenieria-del-paso` | Trucos del paso real (`Clipping`, `Accumulation`, `EMA`) | Parte 3 (tras Schedules) | 🟢 Baja | No |
| 12 | `gnns-grafos` | Redes sobre Grafos (`GNNs`) y paso de mensajes | Parte 3 (final de Redes) | 🟡 Media | No |
| 13 | `posicionales-rope-yarn` | Cómo sabe el orden un Transformer (`ALiBi`, `RoPE`, `YaRN`) | Parte 5 (tras Atención) | 🔴 Alta | **Posible split:** RoPE por un lado, contexto 1M (`YaRN`) por otro |
| 14 | `taxonomia-memoria` | Mapa completo de Capas de Memoria (`PEER`, `PKM`, `RAG`, `Titans`) | Parte 5 (tras SSMs/Loops) | 🟡 Media | **Posible split:** Memoria en pesos/dispersa vs. Externa/RAG |
| 15 | `datos-destilacion` | Datos sintéticos, deduplicación y Destilación de Conocimiento | Parte 5 (tras Pre-entrenar) | 🟢 Baja | No |
| 16 | `rl-desde-cero` | Aprendizaje por Refuerzo (`RL`) desde cero (`REINFORCE` y `PPO`) | Parte 5 (antes de Post-Training) | 🔴 Alta | **Posible split:** Agente/Recompensa/Valor ($V, Q$) vs. Policy Gradient (`PPO`) |
| 17 | `agentes-herramientas-mcts` | Agentes, herramientas (`Tool Use`), Verificadores y `MCTS` | Parte 5 (tras Decoding) | 🟡 Media | No |
| 18 | `autoencoders-vaes` | Comprimir y generar: Autoencoders y `VAEs` | Nueva Parte o Parte 5B (Multimodal) | 🟡 Media | Ya separado de Flow Matching |
| 19 | `flow-matching-diffusion` | Cómo se generan imágenes y video: `Diffusion` y `Flow Matching` | Parte 5B (Multimodal/Generación) | 🔴 Alta | Ya separado de VAEs |
| 20 | `multimodal-vit-clip-omni` | Modelos Multimodales: `ViT`, `CLIP`, `VLMs` y `Omni` | Parte 5B (Multimodal/Generación) | 🟡 Media | No |
| 21 | `como-piensa-una-gpu` | Cómo piensa una GPU (`Tensor Cores`, `Roofline`, `Triton`) | Parte 6 (Sistemas/Investigador) | 🟡 Media | No |
| 22 | `paralelismo-3d` | Entrenar en 1.000 GPUs: `DDP`, `FSDP/ZeRO`, `TP`, `PP`, `EP` | Parte 6 (Sistemas/Investigador) | 🔴 Alta | **Posible split:** Datos (`DDP/FSDP`) vs. Modelo (`TP/PP/EP`) |
| 23 | `evaluacion-benchmarks` | Evaluar sin engañarte: contaminación, `Pass@k` y `RULER` | Parte 6 (Investigador) | 🟢 Baja | No |
| 24 | `steering-seguridad` | Control interno y seguridad: `Steering Vectors` y `Prompt Injection` | Parte 6 (Investigador) | 🟢 Baja | No |

---

## Detalle pedagógico capítulo por capítulo (para revisar, anotar y ajustar)

---

### BLOQUE A — Matemática que desbloquea papers modernos

#### 1. `integrales-area` — Integrales sin miedo: sumar barritas con un `for`
- **Dónde va:** Parte 1 (al final de Cálculo, antes de Parte 2) · **Dificultad:** 🟢 Baja
- **Por qué hace falta:** en Probabilidad continua (campana Gaussiana) y Flow Matching aparece el símbolo $\int$. Sin este capítulo, $\int$ asusta.
- **Qué puede costar entender:**
  - Confundir integral con "antiderivada con fórmulas de tabla" (en IA casi **nunca** resolvemos integrales analíticas a mano; siempre sumamos rectangulitos o muestreamos con Monte Carlo!).
- **Arco Problema-Primero:**
  - *Problema:* sabés la velocidad del Uber en cada segundo (`v(t)`), ¿cómo sacás los km totales recorridos?
  - *Metáfora + números chicos:* cortar el tiempo en barritas de `1 segundo` y sumar `ancho × alto` en un `for`.
  - *Visual interactivo:* slider del número de barritas `N = 4 → 100` mostrando cómo el área escalonada converge exacto al área suave bajo la curva.
- **Slides propuestas (6):**
  1. Portada
  2. Problema: tenés la velocidad del Uber en cada instante, ¿cuántos km recorrió?
  3. Sumar rectangulitos con un `for` (bautismo de $\int_a^b f(x)\,dx$)
  4. Laboratorio interactivo: achicar el ancho `dx` hasta que el área sea exacta
  5. Derivada vs. Integral = bajar vs. subir (son *Ctrl+Z* una de la otra)
  6. Cómo se calculan en IA real: `torch.trapz` y muestreo Monte Carlo
- **Notas / Ajustes del usuario:** *(escribí acá si querés cambiar algo)*

---

#### 2. `odes-campos-flechas` — Ecuaciones diferenciales (`ODEs`): seguir un mapa de flechas
- **Dónde va:** Parte 1 (justo después de `integrales-area`) · **Dificultad:** 🟡 Media
- **Por qué hace falta:** desbloquea **Flow Matching** (generación de imágenes/video), **Neural ODEs** y **Mamba / SSMs continuos**.
- **Qué puede costar entender:**
  - La notación $\frac{dx}{dt} = f(x, t)$ parece intimidante si nadie te dice *"es solo un mapa de corrientes de viento: en cada punto te dice hacia dónde dar el próximo pasito"*.
- **Arco Problema-Primero:**
  - *Problema:* tirás una hojita en un río donde cada punto tiene una flecha de corriente; ¿dónde termina la hojita tras 5 segundos?
  - *Metáfora + números chicos:* **Método de Euler** = un `for` de 10 pasos: `x = x + dt * velocidad(x)` (¡es igual a descenso de gradiente!).
  - *Visual interactivo:* campo de flechas 2D donde clickeás cualquier punto para soltar una partícula y verla seguir las flechas (con slider de tamaño de paso `dt` para ver Euler estable vs. inestable).
- **Slides propuestas (6):**
  1. Portada
  2. Problema: una hoja en un río con corrientes distintas en cada punto
  3. Bautismo: $\frac{dx}{dt} = v(x, t)$ es solo "la regla del próximo pasito"
  4. Método de Euler en 3 líneas de Python (`for`: `x += dt * v(x)`)
  5. Laboratorio interactivo: soltar partículas y comparar paso `dt` chico vs. grande
  6. Dónde aparece en IA moderna: Flow Matching (ruido → foto) y Mamba (SSMs)
- **Notas / Ajustes del usuario:**

---

#### 3. `fourier-frecuencias` — Frecuencias y Fourier: desarmar una señal en ondas
- **Dónde va:** Parte 2 (al final de Álgebra Lineal, tras `algebra-nuestra-red`) · **Dificultad:** 🔴 Alta *(ir muy lento!)*
- **Por qué hace falta:** explica **Spectral Bias** (por qué las redes aprenden primero lo suave), **FFT** para convoluciones rápidas $O(T \log T)$ (Hyena), y **Bochner Random Fourier Features** (usado en tu `HyperCartridgeModel` en `red/`).
- **Qué puede costar entender:**
  - Los números complejos $e^{i\omega t}$ asustan muchísimo! **Regla obligatoria:** explicar Fourier primero **solo con senos y cosenos** (ondas simples que suben y bajan) y presentar $e^{i\theta} = \cos\theta + i\sin\theta$ solo como un "empaquetado cómodo de un reloj girando".
  - **Posible subdivisión:** si queda denso, separar en **Cap. A: Ondas y Fourier (desarmar un acorde en notas)** y **Cap. B: Fourier en IA (`FFT`, Spectral Bias y Bochner RFF en `red/`)**.
- **Arco Problema-Primero:**
  - *Problema:* grabás un acorde de guitarra (1 sola onda compleja); ¿cómo sabe una app qué 3 notas exactas sonaron?
  - *Metáfora + números chicos:* sumar 2 ondas simples (`sin(x) + 0.5*sin(3x)`) y usar el **producto punto** (que ya dominás!) para medir cuánta energía hay en cada frecuencia.
  - *Visual interactivo:* 3 sliders de amplitud de frecuencias (grave, media, aguda) que construyen la onda resultante en vivo + espectro de barras.
- **Slides propuestas (8):**
  1. Portada
  2. Problema: una sola onda de audio esconde 3 notas mezcladas
  3. Construir una onda compleja sumando ondas simples (senos y cosenos)
  4. El truco del producto punto: medir cuánto "resuena" cada frecuencia
  5. Laboratorio interactivo: mezclar 3 frecuencias y ver el espectro
  6. La Transformada Rápida (`torch.fft.rfft`) en $O(T \log T)$
  7. Spectral Bias: por qué las redes aprenden primero lo suave y al final el detalle fino
  8. Puente directo a `red/`: Bochner Random Fourier Features ($\cos(\omega^\top x + b)$)
- **Notas / Ajustes del usuario:**

---

### BLOQUE B — Hardware numérico y más tipos de Capas (Parte 3)

#### 4. `punto-flotante-gpu` — Cómo guarda decimales una GPU (`FP32`, `BF16`, `FP8`, `FP4`)
- **Dónde va:** Parte 3 (antes de Inicialización / Optimizadores) · **Dificultad:** 🟢 Baja
- **Qué puede costar entender:**
  - La diferencia entre **rango** (exponente: cuán grande puede ser el número antes de `inf`) y **precisión** (mantisa: cuántos decimales distingue).
- **Arco Problema-Primero:**
  - *Problema:* querés entrenar el doble de rápido bajando de 32 bits a 16 bits (`FP16`)… ¡y de golpe todo tira `NaN`!
  - *Metáfora + números chicos:* notación científica (`± 1.25 × 10^8`): el exponente es el tamaño del balde; la mantisa es cuántos decimales caben. Comparativa visual de bits de `FP32` (1+8+23), `FP16` (1+5+10 — ¡se queda sin rango!), `BF16` (1+8+7 — ¡mismo rango que FP32!), `FP8` y `FP4`.
  - *Visual interactivo:* visualizador de bits clickeable mostrando qué pasa al guardar `0.00001` o `100000` en cada formato.
- **Slides propuestas (7):**
  1. Portada
  2. Problema: bajaste a `FP16` para ir 2× más rápido y explotó en `NaN`
  3. Anatomía de un float: 1 bit de signo + Exponente (rango) + Mantisa (decimales)
  4. La batalla `FP16` vs. `BF16`: por qué Google inventó `bfloat16`
  5. Mixed Precision (`torch.amp.autocast`): multiplicar en `BF16`, acumular en `FP32`
  6. La frontera `FP8` y `FP4` (escala por bloques en GPUs Hopper/Blackwell)
  7. Resumen y receta segura en PyTorch
- **Notas / Ajustes del usuario:**

---

#### 5. `convoluciones` — Convoluciones (`Conv1D` y `Conv2D`): ventanas que deslizan
- **Dónde va:** Parte 3 (justo después de `mlp`) · **Dificultad:** 🟡 Media
- **Qué puede costar entender:**
  - Confundir canales de entrada (`in_channels`), canales de salida (`out_channels`), `kernel_size`, `stride`, `padding` y `dilation`.
  - **Posible subdivisión:** `Conv1D` (audio, texto, bytes, Mamba, causal padding) es mucho más fácil de digerir primero que `Conv2D` (imágenes 3 canales RGB). Podemos hacer un solo capítulo bien escalonado (1D primero → 2D después) o partirlo en 2 si preferís.
- **Arco Problema-Primero:**
  - *Problema:* una foto `256×256` tiene 196.608 píxeles; una capa `nn.Linear` densa necesitaría **miles de millones de pesos** y no reconocería un gato si se corre 5 píxeles a la derecha!
  - *Metáfora + números chicos:* una **lupa chiquita (`kernel 3×3`)** que recorre la imagen buscando el mismo patrón (ej. un borde vertical) en todas partes con los **mismos pesos compartidos**.
  - *Visual interactivo:* animación de un filtro `3×3` deslizándose paso a paso sobre una matriz `5×5` de 0s y 1s mostrando el producto punto en cada posición.
- **Slides propuestas (8):**
  1. Portada
  2. Problema: por qué un `MLP` explota con fotos y no entiende "mover 5 píxeles"
  3. Primero en 1D: una ventana de 3 números deslizándose por una secuencia (`Conv1D`)
  4. **Conv1D Causal:** padding solo a la izquierda para no espiar el futuro (usado en Mamba y `red/`)
  5. Ahora en 2D: lupa `3×3` detectando bordes en una imagen (`Conv2D`)
  6. Animación interactiva: `kernel`, `stride`, `padding` y `dilation` en vivo
  7. Depthwise Separable Conv (truco para ser 8× más rápido)
  8. En PyTorch (`nn.Conv1d` / `nn.Conv2d`) y resumen
- **Notas / Ajustes del usuario:**

---

#### 6. `normalizaciones` — Normalizaciones (`BatchNorm`, `LayerNorm`, `RMSNorm`, `QK-Norm`, `DyT`)
- **Dónde va:** Parte 3 (tras `convoluciones`) · **Dificultad:** 🟡 Media
- **Qué puede costar entender:**
  - La diferencia de **sobre qué eje** se calcula la media y varianza: `BatchNorm` normaliza *entre ejemplos distintos del batch* (mala idea en texto de largos variables!), mientras `LayerNorm` y `RMSNorm` normalizan *adentro de cada token solo*.
- **Arco Problema-Primero:**
  - *Problema:* en una red profunda, las activaciones de una capa salen en `0.001` y las de la siguiente en `5000` → el gradiente se vuelve loco (mismo problema que $\kappa$ gigante!).
  - *Metáfora + números chicos:* re-centrar y re-escalar una lista `[10, 20, 30]` a `[-1, 0, +1]` (media 0, desviación 1), y luego dejarle perillas aprendibles $\gamma, \beta$.
  - *Visual interactivo:* bloque 3D `(B, T, D)` donde tocás `BatchNorm` vs `LayerNorm` vs `RMSNorm` y se ilumina exactamente qué rebanada del cubo se normaliza!
- **Slides propuestas (7):**
  1. Portada
  2. Problema: activaciones que se disparan o mueren entre capas
  3. Receta base: restar la media y dividir por la desviación estándar
  4. Visual interactivo: qué eje normaliza `BatchNorm` vs. `LayerNorm`
  5. Por qué los LLMs modernos usan `RMSNorm` (sin restar media = más rápido e igual de bueno)
  6. `QK-Norm` (frenar explosiones de logits en atención) y `DyT` (Dynamic Tanh 2025)
  7. Código en PyTorch (`nn.RMSNorm`, `nn.LayerNorm`) y resumen
- **Notas / Ajustes del usuario:**

---

#### 7. `residuales-compuertas` — Autopistas residuales (`ResNet`, `Pre-LN`, `DeepNorm`, `mHC`)
- **Dónde va:** Parte 3 (tras `normalizaciones`) · **Dificultad:** 🟢 Baja
- **Qué puede costar entender:**
  - Por qué en `y = x + F(x)` el gradiente tiene una "autopista directa" (`dy/dx = 1 + F'(x)`).
- **Arco Problema-Primero:**
  - *Problema:* en 2015, entrenar una red de 56 capas daba **peor** error (¡incluso en train!) que una de 20 capas — el gradiente se moría antes de llegar al inicio.
  - *Metáfora:* en vez de pedirle a la capa que reescriba todo el documento desde cero, le pasás el documento original intacto (`x`) y le pedís solo los **cambios/diff (`+ F(x)`)** (como un commit de Git!).
- **Slides propuestas (6):**
  1. Portada
  2. Problema: por qué apilar 50 capas sin atajos empeora el entrenamiento
  3. Existe esto: `y = x + F(x)` (un *diff* de Git + autopista de gradiente `1 + F'`)
  4. `Post-LN` vs. `Pre-LN`: dónde poner la normalización cambia todo (Warmup vs. estabilidad)
  5. Frontera 2025–2026: compuertas (`Highway`), `DeepNorm` y `Hyper-Connections (mHC)` (múltiples carriles residuales)
  6. Código PyTorch y resumen
- **Notas / Ajustes del usuario:**

---

#### 8. `catalogo-losses` — Más allá de MSE y Cross-Entropy: catálogo de Losses
- **Dónde va:** Parte 3 (o Parte 4) · **Dificultad:** 🟢 Baja
- **Arco Problema-Primero:** cada loss nace de un fallo concreto de MSE o Cross-Entropy:
  - *Outlier gigante rompe MSE* → **Huber / Smooth L1**
  - *99% ejemplos fáciles ahogan el 1% difícil* → **Focal Loss**
  - *Logits de un LLM se disparan a +500* → **Z-Loss** ($\lambda \log^2 Z$)
  - *Comparar distancias entre caras/embeddings* → **Triplet / Cosine Margin**
- **Slides propuestas (6):** Portada + 4 problemas/losses + tabla comparativa y PyTorch.
- **Notas / Ajustes del usuario:**

---

### BLOQUE C — Más tipos de Optimizadores y Trucos del Paso Real (Parte 3)

#### 9. `optimizadores-1er-orden` — Optimizadores modernos de 1er orden (`AdamW`, `Lion`, `Adafactor`, `8-bit`)
- **Dónde va:** Parte 3 (justo después del actual `entrenar-bien`) · **Dificultad:** 🟡 Media
- **Qué puede costar entender:**
  - Cuánta **VRAM extra** se come AdamW (2 estados por peso: `m` y `v` en FP32 = **8 bytes extra por parámetro** → ¡un modelo de 7B necesita 56 GB solo para los estados de AdamW!).
- **Arco Problema-Primero:**
  - *Problema:* AdamW funciona bárbaro, pero sus 2 estados `m` y `v` duplican/triplican la memoria necesaria en GPU!
  - *Soluciones paso a paso:*
    1. **Adam vs. AdamW:** por qué el Weight Decay debe ir *desacoplado* afuera de la división por $\sqrt{v}$.
    2. **Lion (Google):** solo guarda `m` y usa `sign(m)` → **50% menos VRAM** y pasos uniformes!
    3. **Adafactor:** factoriza la matriz de varianzas `v` en rango 1 (fila + columna!) → ahorra 95% de VRAM!
    4. **8-bit Adam (bitsandbytes):** cuantiza `m` y `v` a 8 bits por bloques → casi igual a AdamW en 1/4 de VRAM.
- **Slides propuestas (7):** Portada + problema de VRAM de AdamW + Adam vs AdamW + Lion + Adafactor + 8-bit Adam + tabla comparativa en PyTorch.
- **Notas / Ajustes del usuario:**

---

#### 10. `optimizadores-matriciales` — Optimizadores de 2do orden y matriciales (`K-FAC`, `Shampoo`, `SOAP`, `Muon`)
- **Dónde va:** Parte 3 (justo después de `optimizadores-1er-orden`) · **Dificultad:** 🔴 Alta *(ir muy despacio!)*
- **Qué puede costar entender:**
  - Por qué AdamW es "miope" (mira cada celda de una matriz `W` como si fuera una perilla independiente, ignorando que filas y columnas interactúan!).
- **Arco Problema-Primero:**
  - *Problema:* en un valle diagonal torcido a 45°, incluso AdamW (que solo escala ejes X e Y por separado) sigue haciendo zigzag! Necesitamos mirar las **correlaciones de la matriz entera**.
  - *Escalera progresiva:*
    1. **Newton exacto** ($\mathbf{H}^{-1}\nabla L$): baja en 1 paso, pero $\mathbf{H}$ no entra en RAM.
    2. **Shampoo / K-FAC:** en vez de una matriz gigante $(mn)\times(mn)$, aproxima la curvatura con **dos matrices chicas**: una de filas ($m\times m$) y una de columnas ($n\times n$)!
    3. **SOAP:** corre AdamW *adentro* de los ejes rotados de Shampoo.
    4. **Muon (`FastPolar-4`):** el atajo más simple y rápido de 2025–2026: ortogonalizar el gradiente con 4 multiplicaciones de matrices ($\kappa = 1$ al instante!).
- **Slides propuestas (7):** Portada + miopía de AdamW en valle a 45° + por qué Newton no escala + truco Shampoo (filas × columnas) + SOAP + Muon (`FastPolar-4`) + cuándo usar cuál (híbrido Muon + AdamW como en `red/`).
- **Notas / Ajustes del usuario:**

---

#### 11. `ingenieria-del-paso` — Trucos del paso real (`Gradient Clipping`, `Accumulation`, `EMA`)
- **Dónde va:** Parte 3 (tras `lr-schedules`) · **Dificultad:** 🟢 Baja
- **Arco Problema-Primero:** 3 problemas cotidianos de cualquiera que entrena un modelo en su casa:
  1. *Un batch corrupto trae un gradiente de `10.000` y arruina 5 horas de entrenamiento* → **`clip_grad_norm_(params, 1.0)`** (frenar el vector si mide más que 1 sin cambiar su dirección).
  2. *Tu modelo necesita `batch_size = 64` pero solo entra `8` en tu GPU* → **Gradient Accumulation** (acumular `loss / 8` por 8 micro-pasos y llamar a `optimizer.step()` una sola vez!).
  3. *Los pesos oscilan al final del entrenamiento* → **EMA / SWA** (promedio móvil exponencial de los pesos para bajar el ruido gratis).
- **Slides propuestas (6):** Portada + 3 problemas/soluciones con código PyTorch limpio + loop completo de entrenamiento profesional.
- **Notas / Ajustes del usuario:**

---

#### 12. `gnns-grafos` — Redes sobre Grafos (`GNNs`) y paso de mensajes
- **Dónde va:** Parte 3 (cierre de Redes Neuronales) · **Dificultad:** 🟡 Media
- **Arco Problema-Primero:**
  - *Problema:* una molécula, una red social o un grafo de código (como `ken`!) no es una grilla cuadrada ni una línea de texto — cada nodo tiene distinto número de vecinos.
  - *Metáfora:* **Paso de Mensajes (Message Passing)**: en cada ronda, cada nodo junta los mensajes de sus vecinos, los promedia/suma y actualiza su propio vector.
  - *El momento "¡Ah, claro!":* **La Atención de un Transformer es exactamente una GNN donde todos los nodos son vecinos de todos** (grafo completo con pesos aprendidos)!
- **Slides propuestas (6):** Portada + problema de grafos irregulares + 3 pasos de Message Passing (Mensaje → Agregar → Actualizar) + GCN vs GAT + puente a Transformers + PyTorch.
- **Notas / Ajustes del usuario:**

---

### BLOQUE D — Profundizar LLMs, RL, Memoria y Agentes (Parte 5)

#### 13. `posicionales-rope-yarn` — Cómo sabe el orden un Transformer (`ALiBi`, `RoPE`, `YaRN`)
- **Dónde va:** Parte 5 (tras `atencion`) · **Dificultad:** 🔴 Alta *(sugiero considerar partirlo en 2 si queda largo!)*
- **Qué puede costar entender:**
  - Por qué la Atención por sí sola es **ciega al orden** (*"el perro mordió al hombre"* = *"el hombre mordió al perro"*!).
  - Cómo **RoPE** codifica la posición **relativa** (`m − n`) rotando pares de números con las matrices ortogonales del Cap. 13!
- **Arco Problema-Primero:**
  - *Problema 1:* la atención es una bolsa de palabras sin orden.
  - *Evolución:* Sinusoidal sumado → **ALiBi** (restar distancia al puntaje) → **RoPE** (rotar relojes de distintas velocidades: rápidos para palabras vecinas, lentos para párrafos lejanos!).
  - *Problema 2:* entrenaste en `4k` tokens y le metés `128k` → los relojes rápidos dan demasiadas vueltas y se marean → **NTK / YaRN** (bajar la velocidad de los relojes para estirar la ventana a 1M tokens!).
  - *Visual interactivo:* 2 relojes (alta y baja frecuencia) rotando mientras arrastrás la distancia `m − n` mostrando que el producto punto depende *solo* de la diferencia de ángulo!
- **Slides propuestas (8):** Portada + ceguera al orden + Sinusoidal/ALiBi + intuición de RoPE (relojes girando) + por qué depende solo de `m − n` + laboratorio interactivo + estirar contexto con YaRN + float64 en `red/`.
- **Notas / Ajustes del usuario:**

---

#### 14. `taxonomia-memoria` — Mapa completo de Capas de Memoria en IA
- **Dónde va:** Parte 5 (tras `ssms-memoria-loops`) · **Dificultad:** 🟡 Media
- **Por qué es oro para tu proyecto `red/`:** ordena en un solo mapa mental todas las formas en que una IA puede recordar algo, con sus pros/contras de costo, capacidad y actualización:
  1. **Memoria implícita en pesos (FFN Key-Value):** gigante, pero congelada al terminar el training.
  2. **Memoria de trabajo en contexto (KV Cache + Ring Attention):** exacta, pero crece $O(T)$ y se borra al cerrar el chat.
  3. **Memoria paramétrica ultra-dispersa (`PKM` y `PEER` — 1 millón de mini-expertos de 1 neurona):** millones de slots consultados en $O(\sqrt{N})$.
  4. **Memoria episódica externa (`RAG`, índices vectoriales `HNSW/FAISS`, Episodic L2 + Null-Sink):** editable en vivo sin reentrenar.
  5. **Memoria viva (`Fast Weights`, `Titans`, `Hypernetworks / Cartridges`):** pesos rápidos que se escriben en tiempo de inferencia.
- **Slides propuestas (8):** Portada + problema (ninguna memoria sola sirve para todo) + 1 slide visual por cada uno de los 5 niveles + matriz comparativa final (velocidad vs. capacidad vs. editabilidad).
- **Notas / Ajustes del usuario:**

---

#### 15. `datos-destilacion` — Datos sintéticos, deduplicación y Destilación de Conocimiento
- **Dónde va:** Parte 5 (tras `entrenar-llm`) · **Dificultad:** 🟢 Baja
- **Arco Problema-Primero:**
  - *Problema 1:* entrenás en 10 trillones de tokens de internet llenos de spam y texto repetido → el modelo memoriza duplicados y aprende lento → **MinHash / Deduplicación** y filtrado por calidad.
  - *Problema 2:* tenés un modelo gigante (profesor de 400B) pero querés correr un modelo chiquito (alumno de 7B) en tu laptop → **Knowledge Distillation** (el alumno imita no solo la palabra ganadora, sino *toda la distribución suave de probabilidades* del profesor con KL, o aprende de sus trazas sintéticas de razonamiento!).
- **Slides propuestas (6):** Portada + calidad > cantidad + deduplicación (MinHash) + Knowledge Distillation (soft targets + temperatura) + Datos sintéticos (trazas de razonamiento) + código PyTorch.
- **Notas / Ajustes del usuario:**

---

#### 16. `rl-desde-cero` — Aprendizaje por Refuerzo (`RL`) desde cero (`REINFORCE` y `PPO`)
- **Dónde va:** Parte 5 (justo **antes** de `post-training-rl`) · **Dificultad:** 🔴 Alta *(posible split en 2 capítulos!)*
- **Qué puede costar entender:**
  - En aprendizaje supervisado te dicen la respuesta correcta en cada paso; en RL solo te dicen **"ganaste (+1)" o "perdiste (0)" al final del partido**!
  - **Posible subdivisión:**
    - *Cap. 16a:* El juego de RL (Agente, Estado, Acción, Política $\pi$, Recompensa, Retorno descontado $\gamma$, Función de Valor $V$ y Ventaja $A$).
    - *Cap. 16b:* Cómo entrenar la política (`REINFORCE` = subir probabilidad de acciones ganadoras, por qué tiene varianza loca, y `PPO` = recortar el paso con `clip` para no romper la política).
- **Arco Problema-Primero:**
  - *Problema:* querés entrenar un bot de ajedrez o un LLM que resuelva problemas sin tener la solución paso a paso, solo sabiendo al final si ganó.
  - *Metáfora:* entrenar un perro con premios al final del truco; la **Ventaja $A$** es *"¿te fue mejor o peor de lo que esperábamos normalmente?"*.
- **Slides propuestas (8 — o 5+5 si lo partimos en 2):** Portada + por qué supervisado no alcanza + Agente/Política/Recompensa + Valor $V$ y Ventaja $A$ + Policy Gradient (`REINFORCE`) + el peligro de un paso muy grande + `PPO` (el recorte `clip`) + puente directo a `GRPO/RLVR`.
- **Notas / Ajustes del usuario:**

---

#### 17. `agentes-herramientas-mcts` — Agentes, herramientas (`Tool Use`), Verificadores y `MCTS`
- **Dónde va:** Parte 5 (tras `generar`) · **Dificultad:** 🟡 Media
- **Arco Problema-Primero:**
  - *Problema:* un LLM solo en una caja no puede multiplicar números de 12 dígitos ni ver el clima de hoy ni correr tests reales.
  - *Piezas:*
    1. **Tool Use / Function Calling / MCP:** el LLM emite un JSON estructurado → tu código corre la herramienta → el resultado vuelve como texto al prompt.
    2. **Bucle `ReAct`:** Pensar → Actuar → Observar → Repetir.
    3. **Verificadores (`ORM` vs. `PRM`) + `Best-of-N`:** generar `N` caminos y elegir el que mejor puntúa un verificador paso a paso.
    4. **Búsqueda en Árbol (`MCTS`):** explorar ramas prometedoras sin perder tiempo en callejones sin salida (como AlphaGo + modelos razonadores).
- **Slides propuestas (7):** Portada + problema + Function Calling + bucle ReAct + ORM vs PRM + MCTS intuitivo + cierre.
- **Notas / Ajustes del usuario:**

---

### BLOQUE E — Generación más allá del texto (Imágenes, Video y Multimodal)

#### 18. `autoencoders-vaes` — Comprimir y generar: Autoencoders y `VAEs`
- **Dónde va:** Nueva **Parte 5B — Visión, Video y Multimodalidad** (o dentro de Parte 5) · **Dificultad:** 🟡 Media
- **Qué puede costar entender:**
  - Por qué un Autoencoder normal comprime bien pero **no sirve para inventar fotos nuevas** (su espacio latente tiene "agujeros" vacíos), y cómo un **VAE** arregla eso obligando a los códigos a formar una **nube Gaussiana continua** (usando la divergencia KL que ya viste + el truco de reparametrización `z = μ + σ * ε` para que pase el gradiente!).
- **Arco Problema-Primero:**
  - *Problema:* querés comprimir una foto de `512×512` a un vector chiquito (cuello de botella) y luego inventar fotos nuevas eligiendo un punto al azar en ese espacio.
  - *Por qué importa hoy:* ¡todos los modelos modernos de imagen y video (Stable Diffusion, Flux, Veo) corren adentro del espacio latente de un **VAE** para ser 64× más baratos!
- **Slides propuestas (7):** Portada + cuello de botella (Autoencoder) + el problema de los agujeros + VAE (espacio latente continuo con KL) + el truco de reparametrización para `backward()` + Latent Space en Flux/Veo + PyTorch.
- **Notas / Ajustes del usuario:**

---

#### 19. `flow-matching-diffusion` — Cómo se generan imágenes y video: `Diffusion` y `Flow Matching`
- **Dónde va:** Parte 5B (tras `autoencoders-vaes`) · **Dificultad:** 🔴 Alta *(ir súper lento, usando `odes-campos-flechas`!)*
- **Qué puede costar entender:**
  - Los papers viejos de DDPM (2020) llenan 10 páginas de cadenas de Markov horribles. **Truco pedagógico:** enseñar primero **Flow Matching (Rectified Flows)**, que es el método moderno (Flux, SD3, Veo, MovieGen) y **se entiende en 3 líneas**:
    - Tenés ruido puro $x_0$ y una foto real $x_1$.
    - Trazás una línea recta entre ambos: $x_t = (1-t)x_0 + t x_1$.
    - La velocidad exacta que lleva de $x_0$ a $x_1$ es constante: $v = x_1 - x_0$!
    - Entrenás una red para predecir esa velocidad $v_\theta(x_t, t)$ con **MSE** (¡la misma pérdida del Cap. 01!).
    - Para generar una foto nueva: arrancás en ruido $x_0$ y seguís las flechas con el Método de Euler (del Cap. `odes-campos-flechas`)!
- **Visual interactivo:** slider de tiempo `t = 0.0 → 1.0` viendo puntos de ruido viajar por líneas rectas hasta formar una figura limpia (y cómo *Classifier-Free Guidance* empuja hacia el prompt de texto!).
- **Slides propuestas (8):** Portada + problema (generar de golpe da imágenes borrosas) + intuición de esculpir ruido paso a paso + Flow Matching en 3 líneas (`x_t` y `v = x_1 - x_0`) + generar con Euler + guiar con texto (CFG) + Diffusion clásico vs Flow Matching + PyTorch en 10 líneas.
- **Notas / Ajustes del usuario:**

---

#### 20. `multimodal-vit-clip-omni` — Modelos Multimodales: `ViT`, `CLIP`, `VLMs` y `Omni`
- **Dónde va:** Parte 5B (tras `flow-matching-diffusion`) · **Dificultad:** 🟡 Media
- **Arco Problema-Primero:**
  - *Problema:* un Transformer solo entiende listas de tokens `(B, T, D)`. ¿Cómo le metés una foto, un audio o un video?
  - *Escalera:*
    1. **ViT (Vision Transformer):** cortás la foto en cuadritos de `16×16` píxeles ("parches") → cada parche es 1 token!
    2. **CLIP:** dos encoders (foto + texto) entrenados con **InfoNCE** para que `"foto de perro"` y el texto `"perro"` caigan en el mismo punto del espacio!
    3. **VLMs y Modelos Omni (Gemini, GPT-4o):** proyectan parches de imagen, espectrogramas de audio y frames de video al **mismo espacio de embeddings** del Transformer → ¡una sola red razona sobre todo junto!
- **Slides propuestas (7):** Portada + parches en ViT + CLIP con InfoNCE + conector visual (VLM) + arquitecturas Omni nativas + PyTorch `patchify` + resumen.
- **Notas / Ajustes del usuario:**

---

### BLOQUE F — Sistemas de GPU, Evaluación y Control (Parte 6)

#### 21. `como-piensa-una-gpu` — Cómo piensa una GPU (`Tensor Cores`, `Roofline`, `torch.compile`, `Triton`)
- **Dónde va:** Parte 6 (Sistemas e Investigación) · **Dificultad:** 🟡 Media
- **Qué puede costar entender:**
  - **Compute-bound vs. Memory-bound** (el modelo Roofline): por qué una operación "simple" como `ReLU` o `RMSNorm` puede ser más lenta que una multiplicación de matrices gigante — ¡porque la GPU pasa el 95% del tiempo esperando que los datos viajen desde la VRAM!
- **Arco Problema-Primero:**
  - *Metáfora:* un chef súper veloz (**Tensor Cores**) con una cocina enorme (**HBM**) pero una mesada chiquita (**SRAM**). Si va a la heladera por cada grano de sal (Memory-bound), pierde todo el día caminando. **Fusión de kernels (`torch.compile` / Triton)** = traer todos los ingredientes de una sola vez a la mesada!
- **Slides propuestas (7):** Portada + CPU vs GPU (4 chefs vs 10.000 ayudantes) + HBM vs SRAM + Compute-bound vs Memory-bound (Roofline) + Fusión de kernels (`torch.compile`) + mini kernel Triton + perfilar en PyTorch.
- **Notas / Ajustes del usuario:**

---

#### 22. `paralelismo-3d` — Entrenar en 1.000 GPUs (`DDP`, `FSDP/ZeRO`, `TP`, `PP`, `EP`)
- **Dónde va:** Parte 6 (tras `como-piensa-una-gpu`) · **Dificultad:** 🔴 Alta *(posible split en 2 capítulos: Datos vs. Modelo!)*
- **Qué puede costar entender:**
  - Mezclar las 5 siglas (`DDP`, `FSDP`, `TP`, `PP`, `EP`) y qué comunica cada una (`AllReduce`, `AllGather`, `ReduceScatter`, `AllToAll`).
- **Arco Problema-Primero:**
  - *Escalera de 4 paredes reales:*
    1. **Cabe en 1 GPU, pero es lento:** **DDP** (copiás el modelo en cada GPU, cada una lee distintos datos y promedian gradientes con `AllReduce`).
    2. **Los pesos + AdamW ya NO caben en 1 GPU:** **FSDP / ZeRO** (partís pesos, gradientes y estados entre GPUs y los juntás al vuelo capa por capa).
    3. **Ni siquiera 1 capa cabe en 1 GPU:** **Tensor Parallelism (TP)** (partís cada matriz por columnas/filas entre GPUs del mismo nodo NVLink) + **Pipeline Parallelism (PP)** (capas 1–20 en GPU 0, capas 21–40 en GPU 1).
    4. **Contexto de 1M tokens / 64 expertos MoE:** **Context Parallelism (Ring Attention)** y **Expert Parallelism (EP)**.
- **Slides propuestas (8 — o 4+5 si lo partimos en 2):** Portada + escalera de las 4 paredes + DDP + FSDP/ZeRO + TP + PP + CP/EP + tabla de decisiones prácticas (ej. tus 2× RTX A5000).
- **Notas / Ajustes del usuario:**

---

#### 23. `evaluacion-benchmarks` — Evaluar sin engañarte: contaminación, `Pass@k` y `RULER`
- **Dónde va:** Parte 6 (tras `diagnosticar`) · **Dificultad:** 🟢 Baja
- **Arco Problema-Primero:**
  - *Problema:* tu modelo sacó 95% en un benchmark famoso… ¡pero al probarlo en producción falla en cosas básicas!
  - *Causas y herramientas:* contaminación del dataset, `Pass@k` (código: probabilidad de que al menos 1 de `k` intentos pase los tests), *Needle-in-a-Haystack* y *RULER* (contexto largo real), *LLM-as-a-Judge* (y sus sesgos: longitud y posición) y pruebas A/B ciegas (Arena / Elo).
- **Slides propuestas (6):** Portada + por qué los benchmarks mienten + contaminación + `Pass@k` + contexto largo (`RULER`) + `LLM-as-a-Judge` y Elo.
- **Notas / Ajustes del usuario:**

---

#### 24. `steering-seguridad` — Control interno y seguridad: `Steering Vectors` y `Prompt Injection`
- **Dónde va:** Parte 6 (cierre de investigación) · **Dificultad:** 🟢 Baja
- **Arco Problema-Primero:**
  - *Parte A (Control geométrico):* si ya sabes que las ideas son direcciones en el espacio de activaciones (Cap. de Vectores + SAEs), ¿qué pasa si en la capa 15 le **sumás a mano un vector** `h = h + alpha * v_honestidad`? ¡Podés cambiar el estilo o comportamiento del modelo **en inferencia sin reentrenar** (*Activation Steering*)!
  - *Parte B (Seguridad real):* por qué existe el **Prompt Injection** (en un Transformer, las instrucciones del sistema y los datos del usuario entran mezclados en el mismo flujo de tokens!) y defensas actuales (jerarquía de instrucciones, sandboxing, guardrails).
- **Slides propuestas (6):** Portada + Steering Vectors (ejemplo famoso "Golden Gate Claude") + cómo se extrae un vector de dirección (diferencia de medias) + por qué ocurre el Prompt Injection + defensas arquitectónicas + código PyTorch hook en 8 líneas.
- **Notas / Ajustes del usuario:**

---

## Preguntas abiertas para decidir antes de construir
1. **¿Partimos en 2 alguno de los 4 capítulos marcados como 🔴 Alta con posible split?**
   - `fourier-frecuencias` → ¿1 capítulo o 2 (Ondas/Fourier + Bochner RFF)?
   - `posicionales-rope-yarn` → ¿1 capítulo o 2 (RoPE + Extender contexto a 1M con YaRN)?
   - `rl-desde-cero` → ¿1 capítulo o 2 (Juego/Valor $V, Q$ + Policy Gradient `REINFORCE/PPO`)?
   - `paralelismo-3d` → ¿1 capítulo o 2 (Paralelismo de Datos `DDP/FSDP` + de Modelo `TP/PP/EP`)?
2. **¿Creamos una nueva "Parte 5B — Visión, Video y Multimodalidad"** para `autoencoders-vaes`, `flow-matching-diffusion` y `multimodal-vit-clip-omni`, o los dejamos al final de Parte 5?
3. **¿Hay algún tema más que quieras agregar o alguno que prefieras tachar o simplificar?**
