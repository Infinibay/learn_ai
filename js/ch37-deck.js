// Interactive widgets for Chapter 26: Leer un paper de ML
(function () {
  const { C, linkSymbols } = window.AIMPlot || {
    C: { w: "#d97706", b: "#7c3aed", x: "#2563eb", y: "#059669", yh: "#0d9488", e: "#e11d48", accent: "#e05a47", ink: "#18181b", text: "#71717a" },
    linkSymbols: () => {},
  };

  function typeset(el) {
    if (window.renderMathInElement && el) {
      window.renderMathInElement(el, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\(", right: "\\)", display: false },
          { left: "$", right: "$", display: false },
        ],
        trust: true,
        strict: false,
        throwOnError: false,
        macros: {
          "\\cw": "{\\color{#d97706}w}",
          "\\cb": "{\\color{#7c3aed}b}",
          "\\cx": "{\\color{#2563eb}x}",
          "\\cy": "{\\color{#059669}y}",
          "\\cyh": "{\\color{#0d9488}\\hat{y}}",
          "\\cerr": "{\\color{#e11d48}e}",
        },
      });
    }
  }

  function paintPyBlock(codeEl) {
    if (!codeEl) return;
    const KW = /\b(def|return|for|in|if|else|elif|import|from|as|while|range|lambda|None|True|False|print|len|min|max|sum|abs)\b/g;
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const paintLine = (line) => {
      const hash = line.indexOf("#");
      const code = hash >= 0 ? line.slice(0, hash) : line;
      const com = hash >= 0 ? line.slice(hash) : "";
      const painted = esc(code)
        .replace(/(".*?"|'.*?')/g, '<span class="tok-s">$1</span>')
        .replace(KW, '<span class="tok-k">$1</span>')
        .replace(/\b(\d+\.?\d*)\b/g, '<span class="tok-n">$1</span>');
      return painted + (com ? `<span class="tok-c">${esc(com)}</span>` : "");
    };
    const lines = codeEl.querySelectorAll(".code-line");
    if (lines.length) {
      lines.forEach((el) => { el.innerHTML = paintLine(el.textContent); });
    } else {
      codeEl.innerHTML = codeEl.textContent.split("\n").map(paintLine).join("\n");
    }
  }

  // ============ SLIDE 3: Anatomy of a Paper ============
  const SECTIONS = {
    abstract: {
      title: "Abstract + Figura 1",
      badge: "Pasada 1 (Obligatoria)",
      when: "Siempre en los primeros 3 minutos. La Figura 1 suele resumir toda la arquitectura en un solo dibujo.",
      lookFor: "Qué problema concreto atacan, cuál es la idea central en 1 frase y el número principal de mejora.",
      trap: "Los abstracts siempre suenan revolucionarios (\"state-of-the-art!\"). Confirmá siempre en la Tabla 1 contra qué baseline compiten.",
    },
    intro: {
      title: "Introduction & Related Work",
      badge: "Opcional / Saltear en Pasada 1",
      when: "Leé solo los últimos 2 párrafos de la Intro (donde listan sus contribuciones). Salteá Related Work salvo que quieras bibliografía.",
      lookFor: "La lista numerada de aportes (\"Our contributions are: 1... 2... 3...\") y las limitaciones que admiten.",
      trap: "Perder 20 minutos leyendo citas de papers antiguos antes de saber siquiera si el método te sirve.",
    },
    method: {
      title: "Method (Arquitectura y Ecuaciones)",
      badge: "Pasada 2 y 3",
      when: "Solo si el paper pasó el filtro de Pasada 1. Leelo con papel o un editor abierto para anotar shapes.",
      lookFor: "El shape de entrada y salida de cada bloque, las funciones de pérdida (loss) y cualquier normalización o compuerta.",
      trap: "Quedarte trabado en un subíndice. Si un símbolo no está claro, buscalo hacia atrás donde lo definen como $x \\in \\mathbb{R}^{...}$.",
    },
    ablations: {
      title: "Ablation Study (La tabla más honesta)",
      badge: "Pasada 2 ⭐",
      when: "Inmediatamente después de mirar la idea del Método. Es la sección más valiosa de cualquier paper de ML.",
      lookFor: "Qué pasa cuando apagás cada pieza del método (\"w/o X\", \"w/o Y\"). Ahí descubrís qué aporta 0.30 y qué aporta 0.002.",
      trap: "Papers sin ablations o que cambian 5 hiperparámetros a la vez: imposible saber qué funcionó de verdad.",
    },
    proofs: {
      title: "Teoremas y Demostraciones",
      badge: "Saltear sin culpa",
      when: "Solo si estás haciendo teoría pura o necesitás una cota matemática específica. Para implementar, casi nunca hacen falta.",
      lookFor: "Si te da curiosidad, leé únicamente el enunciado del teorema (\"bajo X supuesto, converge\") y seguí de largo.",
      trap: "Creer que no entendés el paper porque no seguiste una demostración de 3 páginas en el apéndice.",
    },
    appendix: {
      title: "Appendix (Hiperparámetros y Detalles)",
      badge: "Pasada 3 (Oro para implementar)",
      when: "Cuando vas a reproducir el paper en código. Los detalles que hacen que el modelo realmente entrene suelen vivir acá.",
      lookFor: "Learning rate, warmup, weight decay, inicialización de pesos, batch size, epsilon de LayerNorm/RMSNorm y seeds.",
      trap: "Implementar las ecuaciones del cuerpo principal pero con el LR o la inicialización equivocada y pensar que el método no anda.",
    },
  };

  function initSlide3() {
    const grid = document.getElementById("c26-sec-grid");
    const detail = document.getElementById("c26-sec-detail");
    if (!grid || !detail) return;

    function show(key) {
      const s = SECTIONS[key];
      grid.querySelectorAll(".paper-sec-btn").forEach((b) => b.classList.toggle("active", b.dataset.sec === key));
      detail.innerHTML = `
        <div class="sym-detail-head">
          <h3>${s.title}</h3>
          <span class="ch-badge">${s.badge}</span>
        </div>
        <p style="font-size:14.5px;margin-bottom:10px"><b>⏱ Cuándo leerlo:</b> ${s.when}</p>
        <p style="font-size:14.5px;margin-bottom:10px"><b>🔍 Qué buscar ahí:</b> ${s.lookFor}</p>
        <div class="aha-pill" style="margin-top:12px">
          <div class="tag">⚠️ Trampa típica</div>
          ${s.trap}
        </div>`;
      typeset(detail);
    }

    grid.querySelectorAll(".paper-sec-btn").forEach((btn) => {
      btn.addEventListener("click", () => show(btn.dataset.sec));
    });
    show("abstract");
  }

  // ============ SLIDE 4: Interactive Paper-Notation Dictionary ============
  const SYMBOLS = {
    R: {
      sym: "$\\mathbb{R}^{B \\times T \\times D}$",
      name: "Espacio de tensores reales",
      read: "\"Un tensor de floats de shape (B, T, D)\"",
      code: "x = torch.randn(B, T, D)  # floats de shape (batch, seq, dim)",
      example: "Si un paper dice $H \\in \\mathbb{R}^{B \\times T \\times D}$, te está declarando el tipo y las dimensiones de la variable <code>H</code>.",
      chap: "Cap. 09 · Tensores y shapes",
    },
    theta: {
      sym: "$\\theta$",
      name: "Parámetros del modelo (pesos)",
      read: "\"Theta: todas las perillas entrenables de la red\"",
      code: "theta = list(model.parameters())  # todos los weights y biases",
      example: "En vez de escribir $W_1, b_1, W_2, b_2, \\dots$, los papers meten los millones de pesos adentro de una sola letra $\\theta$.",
      chap: "Cap. 01 · Aprender = perillas",
    },
    grad: {
      sym: "$\\nabla_\\theta \\mathcal{L}$",
      name: "Gradiente de la loss respecto a los pesos",
      read: "\"Nabla-theta de L: cuánto cambia el error al mover cada peso\"",
      code: "loss.backward()  # llena p.grad para cada p en model.parameters()",
      example: "Es el vector con la derivada parcial para cada peso. <code>optimizer.step()</code> usa exactamente este vector para bajar el error.",
      chap: "Caps. 04–05 · Gradiente y Backprop",
    },
    loss: {
      sym: "$\\mathcal{L}(\\theta)$",
      name: "Función de pérdida (Loss)",
      read: "\"L caligráfica: el número escalar que queremos achicar\"",
      code: "loss = F.cross_entropy(logits, targets)",
      example: "Mayúscula caligráfica $\\mathcal{L}$ suele ser el promedio sobre el batch entero; minúscula $\\ell$ suele ser el error de un solo ejemplo.",
      chap: "Cap. 01 y 18 · Loss",
    },
    sum: {
      sym: "$\\sum_{i=1}^{N} x_i$",
      name: "Sumatoria",
      read: "\"Sumá todos los elementos desde i=1 hasta N\"",
      code: "total = x.sum(dim=-1)  # un simple for acumulando +=",
      example: "Si ves $\\frac{1}{N}\\sum_{i=1}^N$, es literalmente <code>x.mean()</code>. Nada más misterioso que un promedio.",
      chap: "Cap. 01 · Medir el error",
    },
    prod: {
      sym: "$\\prod_{t=1}^{T} p_t$",
      name: "Productoria",
      read: "\"Multiplicá todos los elementos desde t=1 hasta T\"",
      code: "prob_seq = probs.prod(dim=-1)  # o en log: probs.log().sum(dim=-1)",
      example: "En LLMs aparece para probabilidad conjunta de una frase. En código siempre aplicamos $\\log$ para convertir $\\prod$ en $\\sum$ y evitar underflow.",
      chap: "Caps. 15–16 · Logs y Probabilidad",
    },
    argmin: {
      sym: "$\\arg\\min_\\theta \\mathcal{L}(\\theta)$",
      name: "Argumento que minimiza",
      read: "\"El valor de theta (no el error) donde L es más chico\"",
      code: "best_idx = scores.argmin(dim=-1)  # índice/peso ganador, no el mínimo",
      example: "Cuidado: $\\min$ devuelve el valor más chico (ej. loss = 0.3); $\\arg\\min$ devuelve <b>qué peso o índice</b> logró ese mínimo.",
      chap: "Cap. 03 · Descenso de gradiente",
    },
    exp: {
      sym: "$\\mathbb{E}_{x \\sim p}[f(x)]$",
      name: "Esperanza (valor esperado)",
      read: "\"El promedio de f(x) muestreando datos x del dataset p\"",
      code: "loss = f(batch_x).mean()  # promedio empírico sobre el mini-batch",
      example: "En papers se escribe $\\mathbb{E}_{x \\sim \\mathcal{D}}[\\mathcal{L}(x)]$. En la práctica es sacar un batch del DataLoader y hacer <code>.mean()</code>.",
      chap: "Cap. 16 · Probabilidad",
    },
    hadamard: {
      sym: "$a \\odot b$",
      name: "Producto de Hadamard (elementwise)",
      read: "\"Multiplicación elemento a elemento\"",
      code: "c = a * b  # ¡NO @ ! Mismo shape, multiplica posición por posición",
      example: "Súper común en compuertas (SwiGLU, LSTM, gating): cada número de <code>a</code> se multiplica por el número correspondiente de <code>b</code>.",
      chap: "Cap. 09 · Tensores / Cap. 11",
    },
    oplus: {
      sym: "$a \\oplus b$",
      name: "Concatenación (o suma directa)",
      read: "\"Pegar dos vectores uno al lado del otro (o sumarlos según el paper)\"",
      code: "c = torch.cat([a, b], dim=-1)  # a veces suma directa: a + b",
      example: "El 70% de los papers de DL usa $\\oplus$ para <code>torch.cat</code> (también $[a; b]$ o $[a \\| b]$), y el 30% para suma residual. Mirá los shapes.",
      chap: "Cap. 09 · Tensores y shapes",
    },
    norm: {
      sym: "$\\|x\\|_2$",
      name: "Norma L2 (longitud euclidiana)",
      read: "\"El largo de la flecha x: raíz de la suma de cuadrados\"",
      code: "length = x.norm(p=2, dim=-1)  # torch.sqrt((x**2).sum(-1))",
      example: "Aparece en similitud coseno ($\\frac{q\\cdot k}{\\|q\\|_2 \\|k\\|_2}$), en <code>grad_norm</code> y en regularización L2 ($\\|\\theta\\|_2^2$).",
      chap: "Caps. 06–07 · Vectores y Coseno",
    },
    transpose: {
      sym: "$X^\\top$",
      name: "Matriz transpuesta",
      read: "\"X transpuesta: dar vuelta filas por columnas\"",
      code: "X_T = X.transpose(-2, -1)  # si X es (B, T, D) -> (B, D, T)",
      example: "En atención $Q K^\\top$ transpone las últimas dos dimensiones de $K$ de <code>(B, T, d)</code> a <code>(B, d, T)</code> para que el producto matricial dé <code>(B, T, T)</code>.",
      chap: "Cap. 08 · Matrices / Cap. 21",
    },
    kl: {
      sym: "$D_{\\text{KL}}(p \\| q)$",
      name: "Divergencia KL",
      read: "\"Cuántos nats extra pagás si usás q para codificar p\"",
      code: "kl = F.kl_div(q.log(), p, reduction='batchmean')",
      example: "Aparece en RLHF/GRPO (anclar la política a $\\pi_{\\text{ref}}$) y en <code>PonderNet</code> (anclar la parada a la geométrica $p=0.25$).",
      chap: "Cap. 18 y 23 · Entropía y KL",
    },
    tau: {
      sym: "$\\tau$",
      name: "Temperatura (o umbral)",
      read: "\"Tau: escala de nitidez en Softmax / InfoNCE o umbral\"",
      code: "probs = (logits / tau).softmax(dim=-1)",
      example: "Con $\\tau = 0.08$ en <code>InfoNCE</code> amplificás los puntajes $12.5\\times$ para separar el positivo de los distractores.",
      chap: "Caps. 17, 18 y 25",
    },
    kappa: {
      sym: "$\\kappa$",
      name: "Número de condición o Kernel",
      read: "\"Kappa: cuán estirado es un valle o qué tan parecidos son q y k\"",
      code: "cond = s_max / s_min  # o kernel(q, k) = exp(q @ k / sqrt(d))",
      example: "En álgebra lineal mide $\\sigma_{\\max}/\\sigma_{\\min}$ (Cap. 10); en Linear Attention mide la similitud del kernel $\\kappa(\\mathbf{q}, \\mathbf{k}) = \\phi(\\mathbf{q})^\\top \\phi(\\mathbf{k})$ (Cap. 24).",
      chap: "Cap. 10 y 21",
    },
    rmsnorm: {
      sym: "$\\operatorname{RMSNorm}(\\mathbf{x})$",
      name: "Normalización por media cuadrática",
      read: "\"Dividí cada vector por su RMS y multiplicá por gamma\"",
      code: "x * torch.rsqrt(x.pow(2).mean(-1, keepdim=True) + 1e-6) * gamma",
      example: "Reemplazó a <code>LayerNorm</code> en Llama y en todo <code>red/</code> porque no resta la media y corre ~15% más rápido.",
      chap: "Cap. 06 y 22 · RMSNorm",
    },
  };

  function initSlide4() {
    const picker = document.getElementById("c26-sym-picker");
    const detail = document.getElementById("c26-sym-detail");
    if (!picker || !detail) return;

    function show(key) {
      const s = SYMBOLS[key];
      picker.querySelectorAll(".sym-btn").forEach((b) => b.classList.toggle("active", b.dataset.sym === key));
      detail.innerHTML = `
        <div class="sym-detail-head">
          <h3>${s.sym} &nbsp; ${s.name}</h3>
          <span class="ch-badge">${s.chap}</span>
        </div>
        <p style="font-size:14.2px;color:var(--muted);margin-bottom:8px"><b>🗣️ Se lee:</b> ${s.read}</p>
        <div style="font-size:11.2px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--c-y);margin-bottom:4px">Traducción en 1 línea de PyTorch</div>
        <pre style="margin:0 0 10px;font-size:12.6px"><code class="py">${s.code}</code></pre>
        <p style="font-size:14px;margin:0">${s.example}</p>`;
      paintPyBlock(detail.querySelector("code.py"));
      typeset(detail);
    }

    picker.querySelectorAll(".sym-btn").forEach((btn) => {
      btn.addEventListener("click", () => show(btn.dataset.sym));
    });
    show("R");
  }

  // ============ SLIDE 5: Overloaded-Symbol Survival Guide ============
  const OVERLOADED = {
    sigma: {
      sym: "$\\sigma$",
      name: "4 vidas de la letra sigma",
      chaps: "Caps. 10, 11, 16, 27",
      meanings: [
        "<b>1. Activación Sigmoid:</b> $\\sigma(z) = 1/(1+e^{-z})$ (compuerta entre 0 y 1).",
        "<b>2. Valor singular (SVD):</b> $\\sigma_1 \\ge \\sigma_2 \\ge \\dots$ de una matriz $\\mathbf{W}$.",
        "<b>3. Desviación estándar / ruido:</b> $\\sigma$ en $\\mathcal{N}(\\mu, \\sigma^2)$ o ruido SGD.",
        "<b>4. Signo aleatorio (Rademacher):</b> $\\sigma_i \\in \\{-1, +1\\}$ en cotas de generalización.",
      ],
      clue: "Si lleva paréntesis $\\sigma(z)$ es función; si lleva subíndice en SVD es valor singular; si está al cuadrado $\\sigma^2$ es varianza.",
    },
    ell: {
      sym: "$\\ell$",
      name: "3 vidas de la letra elle",
      chaps: "Caps. 06, 12, 18",
      meanings: [
        "<b>1. Índice de capa:</b> $\\mathbf{h}^{(\\ell)}$ es la activación tras el bloque $\\ell$.",
        "<b>2. Loss por ejemplo:</b> $\\ell(\\hat{y}_i, y_i)$ frente al promedio global $\\mathcal{L}$.",
        "<b>3. Familia de normas:</b> $\\ell_1, \\ell_2, \\ell_\\infty$ (forma de medir el largo de un vector).",
      ],
      clue: "Como superíndice $(\\ell)$ es capa; con dos argumentos $\\ell(\\hat{y}, y)$ es error; como $\\ell_p$ es norma.",
    },
    mu: {
      sym: "$\\mu$",
      name: "3 vidas de la letra mu",
      chaps: "Caps. 16, 27",
      meanings: [
        "<b>1. Media de una distribución:</b> $\\mu = \\mathbb{E}[x]$ en Gaussiana $\\mathcal{N}(\\mu, \\sigma^2)$.",
        "<b>2. Curvatura mínima del valle:</b> constante de fuerte convexidad $\\mu$ en optimización.",
        "<b>3. Medida o peso de mezcla:</b> medida de probabilidad o momento en física/ML.",
      ],
      clue: "Si acompaña a $\\sigma$ es media; si aparece con $L$ (suavidad) o pasos $\\eta$ es curvatura del valle.",
    },
    delta: {
      sym: "$\\Delta$",
      name: "3 vidas de delta mayúscula",
      chaps: "Caps. 02, 24",
      meanings: [
        "<b>1. Cambio finito:</b> $\\Delta w = w_{t+1} - w_t$ (cuánto moviste una perilla).",
        "<b>2. Paso de discretización (Mamba/SSM):</b> $\\Delta_t$ regula cuánto retiene el estado.",
        "<b>3. Operador Laplaciano:</b> suma de segundas derivadas puras $\\sum \\partial^2 f / \\partial x_i^2$.",
      ],
      clue: "Con subíndice temporal $\\Delta_t$ en SSMs es paso selectivo; delante de una variable $\\Delta x$ es diferencia.",
    },
    tau: {
      sym: "$\\tau$",
      name: "3 vidas de tau",
      chaps: "Caps. 17, 18, 25, 28",
      meanings: [
        "<b>1. Temperatura de Softmax / muestreo:</b> $\\operatorname{softmax}(\\mathbf{z}/\\tau)$.",
        "<b>2. Temperatura contrastiva (InfoNCE):</b> $\\tau = 0.08$ en <code>EpisodicL2Reader</code>.",
        "<b>3. Umbral de abstención / constante temporal:</b> corte de confianza $\\tau$ (Cap. 25).",
      ],
      clue: "Si divide logits es temperatura; si compara contra una confianza o probabilidad es umbral.",
    },
    kappa: {
      sym: "$\\kappa$",
      name: "3 vidas de kappa",
      chaps: "Caps. 10, 21",
      meanings: [
        "<b>1. Número de condición:</b> $\\kappa(\\mathbf{A}) = \\sigma_{\\max}/\\sigma_{\\min}$ (estiramiento del valle).",
        "<b>2. Similitud de Kernel:</b> $\\kappa(\\mathbf{q}, \\mathbf{k}) = \\phi(\\mathbf{q})^\\top \\phi(\\mathbf{k})$ en Linear Attention (Cap. 24).",
        "<b>3. Factor de contracción:</b> $\\kappa &lt; 1$ cuando un operador encoge errores.",
      ],
      clue: "Con un argumento matricial $\\kappa(\\mathbf{A})$ es condición; con dos vectores $\\kappa(\\mathbf{x}, \\mathbf{y})$ es kernel.",
    },
    H: {
      sym: "$H / \\mathbf{H}$",
      name: "4 vidas de H",
      chaps: "Caps. 04, 18, 22, 27",
      meanings: [
        "<b>1. Entropía de Shannon / política:</b> $H(p)$ o $H(\\pi_\\theta)$ en nats o bits.",
        "<b>2. Cantidad de cabezas de atención:</b> $H$ (ej. $H = 16$, $d_k = D/H$).",
        "<b>3. Matriz Hessiana:</b> $\\mathbf{H} = \\nabla^2 \\mathcal{L}$ (segundas derivadas / curvatura).",
        "<b>4. Matriz de estados ocultos:</b> $\\mathbf{H} = [\\mathbf{h}_1, \\dots, \\mathbf{h}_T] \\in \\mathbb{R}^{T \\times D}$.",
      ],
      clue: "Sin negrita: escalar (entropía $H(p)$ o #cabezas $H$). Con negrita $\\mathbf{H}$: matriz (Hessiana o activaciones).",
    },
    Q: {
      sym: "$\\mathbf{Q}$",
      name: "2 vidas de Q negrita",
      chaps: "Caps. 08, 21",
      meanings: [
        "<b>1. Matriz ortogonal:</b> $\\mathbf{Q}^\\top \\mathbf{Q} = \\mathbf{I}$ (rotaciones puras, factorización QR).",
        "<b>2. Matriz de Queries en Atención:</b> $\\mathbf{Q} = \\mathbf{X}\\mathbf{W}_Q \\in \\mathbb{R}^{T \\times d_k}$.",
      ],
      clue: "Si viene acompañada de $\\mathbf{K}$ y $\\mathbf{V}$ es Query de Atención; si aparece con $\\mathbf{Q}^\\top\\mathbf{Q}=\\mathbf{I}$ es ortogonal.",
    },
    Hcal: {
      sym: "$\\mathcal{H}$",
      name: "2 vidas de H caligráfica",
      chaps: "Caps. 12, 14, 22",
      meanings: [
        "<b>1. Clase de hipótesis:</b> conjunto de funciones posibles $f_\\theta \\in \\mathcal{H}$ que puede expresar una arquitectura (Cap. 14).",
        "<b>2. Espacio de estados ocultos / cabezas:</b> conjunto de vectores ocultos $\\mathbf{h} \\in \\mathcal{H}$ o conjunto de cabezas de atención $[H]$ (Caps. 12 y 22).",
      ],
      clue: "La letra caligráfica indica un <b>espacio o conjunto</b> (de funciones o estados), nunca un peso escalar suelto.",
    },
    Tcal: {
      sym: "$\\mathcal{T}$",
      name: "2 vidas de T caligráfica",
      chaps: "Caps. 09, 26",
      meanings: [
        "<b>1. Tensor multidimensional:</b> arreglo de orden $k \\ge 3$, $\\mathcal{T} \\in \\mathbb{R}^{d_1 \\times \\dots \\times d_k}$.",
        "<b>2. Distribución de tareas:</b> conjunto de tareas $t \\sim \\mathcal{T}$ en meta-aprendizaje o evaluación.",
      ],
      clue: "Si tiene índices $\\mathcal{T}_{i,j,k}$ es tensor; si ves $t \\sim \\mathcal{T}$ es una tarea muestreada.",
    },
  };

  function initSlide5() {
    const grid = document.getElementById("c26-ovl-grid");
    const detail = document.getElementById("c26-ovl-detail");
    if (!grid || !detail) return;

    function show(key) {
      const o = OVERLOADED[key];
      grid.querySelectorAll(".ovl-btn").forEach((b) => b.classList.toggle("active", b.dataset.ovl === key));
      detail.innerHTML = `
        <div class="sym-detail-head">
          <h3>${o.sym} &nbsp; ${o.name}</h3>
          <span class="ch-badge">${o.chaps}</span>
        </div>
        <div style="font-size:13.4px;line-height:1.5;display:grid;gap:5px;margin-bottom:10px">
          ${o.meanings.map((m) => `<div>${m}</div>`).join("")}
        </div>
        <div class="llm-pill" style="padding:9px 12px;font-size:13px">
          <div class="tag">🧭 Cómo desambiguar en 2 segundos</div>
          ${o.clue}
        </div>`;
      typeset(detail);
    }

    grid.querySelectorAll(".ovl-btn").forEach((b) => b.addEventListener("click", () => show(b.dataset.ovl)));
    show("sigma");
  }

  // ============ SLIDE 7: Real red/ Equations Part 1 ============
  const RED1 = {
    rmsnorm: {
      formula: "$$\\operatorname{RMSNorm}(\\mathbf{x}) = \\frac{\\mathbf{x}}{\\sqrt{\\frac{1}{D}\\sum_{i=1}^{D} x_i^2 + \\varepsilon}} \\odot \\boldsymbol{\\gamma}$$",
      code: [
        { id: "c26-r1", txt: "xf = x.float()                                # evita overflow en bf16" },
        { id: "c26-r2", txt: "ms = xf.pow(2).mean(-1, keepdim=True) + eps   # media cuadratica + eps" },
        { id: "c26-r3", txt: "inv_rms = torch.rsqrt(ms)                     # 1 / sqrt(ms)" },
        { id: "c26-r4", txt: "out = (xf * inv_rms * gamma).to(x.dtype)      # reescala con gamma" },
      ],
      what: "<b>Problema → Solución:</b> Sin normalizar las activaciones explotan, pero <code>LayerNorm</code> gasta extra restando la media. <b><code>RMSNorm</code></b> solo divide por la raíz cuadrática (Cap. 22).",
      cards: [
        { lines: "c26-r1", sym: "$\\mathbf{x} \\in \\mathbb{R}^D$", desc: "Vector del token en <code>float32</code> al elevar al cuadrado." },
        { lines: "c26-r2", sym: "$\\frac{1}{D}\\sum x_i^2 + \\varepsilon$", desc: "Media cuadrática más <code>eps=1e-6</code> para no dividir por 0." },
        { lines: "c26-r3", sym: "$1/\\sqrt{\\cdot}$", desc: "<code>torch.rsqrt</code> divide todo el vector por su RMS." },
        { lines: "c26-r4", sym: "$\\odot\\,\\boldsymbol{\\gamma}$", desc: "Ganancia aprendible por canal (<code>self.weight</code>)." },
      ],
      numTag: "🔢 Ejemplo chiquito ($\\mathbf{x}=[3, 4], \\boldsymbol{\\gamma}=[1, 1]$)",
      numText: "$\\text{RMS} = \\sqrt{(9+16)/2} = \\sqrt{12.5} \\approx 3.536 \\implies \\mathbf{x}/\\text{RMS} \\approx [0.849, 1.131]$ (su media cuadrática ahora vale $1.0$).",
    },
    rope: {
      formula: "$$\\alpha_{t,j} = (t \\cdot \\omega_j) \\bmod 2\\pi, \\qquad \\mathbf{R}(\\alpha)\\begin{bmatrix}q_0\\\\q_1\\end{bmatrix} = \\begin{bmatrix}q_0\\cos\\alpha - q_1\\sin\\alpha\\\\q_0\\sin\\alpha + q_1\\cos\\alpha\\end{bmatrix}$$",
      code: [
        { id: "c26-r1", txt: "pos_f64 = pos.to(torch.float64)                     # precision 1-5 MB" },
        { id: "c26-r2", txt: "ang = torch.remainder(pos_f64 * inv_freq, 2*math.pi)# fase modular" },
        { id: "c26-r3", txt: "c, s = ang.cos().to(q), ang.sin().to(q)             # relojes cos/sin" },
        { id: "c26-r4", txt: "q_rot = torch.stack([q0*c - q1*s, q0*s + q1*c], -1)# rotacion 2D" },
      ],
      what: "<b>Problema → Solución:</b> A 1 millón de bytes, <code>float32</code> cuantiza los ángulos de posición. <b><code>RoPE float64</code></b> reduce primero mod $2\\pi$ en <code>float64</code> manteniendo 15 dígitos exactos.",
      cards: [
        { lines: "c26-r1", sym: "$t \\in \\mathbb{N}$", desc: "Índice de posición en <code>float64</code> (53 bits de mantisa)." },
        { lines: "c26-r2", sym: "$\\bmod\\,2\\pi$", desc: "<code>torch.remainder</code> descarta vueltas enteras antes de hacer <code>cos/sin</code>." },
        { lines: "c26-r3", sym: "$\\omega_j$", desc: "Frecuencia de cada par de dimensiones ($10000^{-2j/d_k}$)." },
        { lines: "c26-r4", sym: "$\\mathbf{R}(\\alpha)$", desc: "Matriz de rotación 2D que preserva la norma $\\|\\mathbf{q}\\|_2$." },
      ],
      numTag: "🔢 Ejemplo chiquito ($t=10^6, \\omega=1.0$)",
      numText: "En <code>float32</code>, $10^6 \\cdot 1.0$ ya pierde decimales finos; en <code>float64</code>, <code>remainder(1e6, 2π) = 5.925621...</code> conserva 15 dígitos exactos!",
    },
    swiglu: {
      formula: "$$\\operatorname{SwiGLU}(\\mathbf{x}) = \\big(\\operatorname{SiLU}(\\mathbf{x}\\mathbf{W}_1) \\odot (\\mathbf{x}\\mathbf{W}_3)\\big)\\mathbf{W}_2$$",
      code: [
        { id: "c26-r1", txt: "gate = F.silu(x @ W1)        # puerta suave z * sigmoid(z)" },
        { id: "c26-r2", txt: "val  = x @ W3                # proyeccion paralela de contenido" },
        { id: "c26-r3", txt: "hid  = gate * val            # Hadamard: solo pasa lo activado" },
        { id: "c26-r4", txt: "out  = hid @ W2              # vuelve a d_model" },
      ],
      what: "<b>Problema → Solución:</b> Un MLP clásico deja pasar toda la señal sin filtro. <b><code>SwiGLU</code></b> abre dos ramas y usa una como compuerta suave para apagar rasgos irrelevantes (Caps. 11 y 22).",
      cards: [
        { lines: "c26-r1", sym: "$\\operatorname{SiLU}(\\mathbf{x}\\mathbf{W}_1)$", desc: "Rama compuerta: $z \\cdot \\sigma(z)$ deja pasar valores positivos y apaga negativos." },
        { lines: "c26-r2", sym: "$\\mathbf{x}\\mathbf{W}_3$", desc: "Rama lineal que lleva el contenido candidato." },
        { lines: "c26-r3", sym: "$\\odot$", desc: "Producto elementwise (<code>*</code>) que selecciona rasgos útiles." },
        { lines: "c26-r4", sym: "$\\mathbf{W}_2$", desc: "Proyección de salida que devuelve el vector a $D$." },
      ],
      numTag: "🔢 Ejemplo chiquito (1 neurona: $z_1=2.0, z_3=3.0$)",
      numText: "$\\operatorname{SiLU}(2) = 2 \\cdot \\sigma(2) \\approx 1.762 \\implies \\text{hid} = 1.762 \\times 3.0 = 5.285$ (si $z_1=-2$, $\\operatorname{SiLU}(-2)\\approx -0.238$, casi apagada).",
    },
  };

  function initSlide7() {
    const btns = document.querySelectorAll("#c26-red1-btns button[data-red1]");
    const fEl = document.getElementById("c26-red1-formula");
    const cEl = document.getElementById("c26-red1-code");
    const wEl = document.getElementById("c26-red1-what");
    const cardsEl = document.getElementById("c26-red1-cards");
    const numEl = document.getElementById("c26-red1-num");
    if (!btns.length || !fEl || !cEl) return;

    function show(key) {
      const d = RED1[key];
      btns.forEach((b) => b.classList.toggle("primary", b.dataset.red1 === key));
      fEl.innerHTML = d.formula;
      cEl.innerHTML = d.code.map((ln) => `<span class="code-line" id="${ln.id}">${ln.txt}</span>`).join("");
      wEl.innerHTML = d.what;
      cardsEl.innerHTML = d.cards.map((c) => `<div class="sym-card" data-lines="${c.lines}"><div class="sym">${c.sym}</div><div class="desc">${c.desc}</div></div>`).join("");
      numEl.innerHTML = `<div class="tag">${d.numTag}</div>${d.numText}`;
      paintPyBlock(cEl);
      typeset(document.getElementById("slide-8"));
      linkSymbols("#slide-8");
    }

    btns.forEach((b) => b.addEventListener("click", () => show(b.dataset.red1)));
    linkSymbols("#slide-8");
  }

  // ============ SLIDE 8: Real red/ Equations Part 2 ============
  const RED2 = {
    pkm: {
      formula: "$$s(i, j) = s_1[i] + s_2[j], \\qquad (i+1)(j+1) \\le K$$",
      code: [
        { id: "c26-m1", txt: "s1, idx1 = scores1.topk(top_k, dim=-1)    # top-8 filas" },
        { id: "c26-m2", txt: "s2, idx2 = scores2.topk(top_k, dim=-1)    # top-8 columnas" },
        { id: "c26-m3", txt: "# Hipérbola (i+1)*(j+1) <= 8: solo 20 pares candidatos" },
        { id: "c26-m4", txt: "best_s, pick = (s1_h + s2_h).topk(top_k)  # Top-8 final en O(sqrt(N))" },
      ],
      what: "<b>Problema → Solución:</b> Buscar el Top-8 entre $262{,}144$ slots a fuerza bruta es lentísimo ($O(N)$). <b><code>PKM</code></b> factoriza en $512 \\times 512$ y la hipérbola deja solo 20 pares exactos (Cap. 21).",
      cards: [
        { lines: "c26-m1", sym: "$s_1[i]$", desc: "Puntaje de fila $i$ ordenada de mayor a menor (0-index)." },
        { lines: "c26-m2", sym: "$s_2[j]$", desc: "Puntaje de columna $j$ ordenada de mayor a menor." },
        { lines: "c26-m3", sym: "$(i+1)(j+1)\\le K$", desc: "Poda geométrica exacta: ningún par fuera de la hipérbola entra al Top-$K$." },
        { lines: "c26-m4", sym: "$s(i,j)$", desc: "Suma final de ambos puntajes antes de <code>embedding_bag</code>." },
      ],
      numTag: "🔢 Ejemplo chiquito ($K=8$)",
      numText: "En vez de probar $8 \\times 8 = 64$ cruces, $(i+1)(j+1) \\le 8$ deja exactos $8 + 4 + 2 + 2 + 1 + 1 + 1 + 1 = \\mathbf{20}$ pares garantizando el Top-8 exacto!",
    },
    ponder: {
      formula: "$$w_k = p_k \\prod_{j=1}^{k-1}(1 - p_j), \\qquad \\mathbf{w}_{\\text{mix}} = \\sum_{k=1}^{K} w_k \\operatorname{Norm}(\\mathbf{h}^{(k)})$$",
      code: [
        { id: "c26-m1", txt: "p_h = torch.sigmoid(halt_head(h)).clamp(0.02, 0.98)" },
        { id: "c26-m2", txt: "wk = rem if lp == K - 1 else rem * p_h    # peso acumulado" },
        { id: "c26-m3", txt: "rem = rem - wk                            # masa restante" },
        { id: "c26-m4", txt: "w_mix = w_mix + wk * word_out_norm(h)     # salida ponderada" },
      ],
      what: "<b>Problema → Solución:</b> Gastar siempre 10 vueltas en palabras fáciles desperdicia cómputo, pero un <code>if</code> duro rompe el gradiente. <b><code>PonderNet</code></b> frena de forma diferenciable (Cap. 24).",
      cards: [
        { lines: "c26-m1", sym: "$p_k$", desc: "Probabilidad condicional de frenar en la vuelta $k$." },
        { lines: "c26-m2", sym: "$w_k$", desc: "Probabilidad exacta de parar en $k$ (llega y frena acá)." },
        { lines: "c26-m3", sym: "$\\prod(1-p_j)$", desc: "Masa <code>rem</code> que todavía no frenó en las vueltas previas." },
        { lines: "c26-m4", sym: "$\\mathbf{w}_{\\text{mix}}$", desc: "Mezcla suave de las respuestas de cada vuelta." },
      ],
      numTag: "🔢 Ejemplo chiquito ($K=3, p=0.25$)",
      numText: "$w_1 = 0.25$, $w_2 = 0.75 \\cdot 0.25 = 0.1875$, y en el tope $k=3$ absorbe lo restante $w_3 = 0.5625$ ($\\sum w_k = 1.0$).",
    },
    infonce: {
      formula: "$$\\mathcal{L}_{\\text{InfoNCE}} = -\\ln \\frac{\\exp(\\operatorname{sim}(\\mathbf{q}, \\mathbf{k}^+)/\\tau)}{\\exp(\\operatorname{sim}(\\mathbf{q}, \\mathbf{k}^+)/\\tau) + \\sum_{j} \\exp(\\operatorname{sim}(\\mathbf{q}, \\mathbf{k}_j^-)/\\tau)}$$",
      code: [
        { id: "c26-m1", txt: "pos = (q * k_pos).sum(-1, keepdim=True) / 0.08  # tau=0.08" },
        { id: "c26-m2", txt: "neg = (q @ k_neg.T) / 0.08                      # distractores" },
        { id: "c26-m3", txt: "logits = torch.cat([pos, neg], dim=-1)          # col 0 es pos" },
        { id: "c26-m4", txt: "loss = F.cross_entropy(logits, zeros)           # -ln p(pos)" },
      ],
      what: "<b>Problema → Solución:</b> Sin empujar distractores abajo, el coseno confunde páginas ajenas. <b><code>InfoNCE</code></b> ($\\tau=0.08$) empuja $\\mathbf{k}^+$ arriba y manda distractores $\\mathbf{k}_j^-$ al denominador (Cap. 18).",
      cards: [
        { lines: "c26-m1", sym: "$\\operatorname{sim}(\\mathbf{q},\\mathbf{k}^+)$", desc: "Coseno entre query y página positiva." },
        { lines: "c26-m2", sym: "$\\mathbf{k}_j^-$", desc: "Claves negativas que van <b>solo al denominador</b>." },
        { lines: "c26-m3", sym: "$\\tau = 0.08$", desc: "Multiplica puntajes por $12.5$ para agudizar el contraste." },
        { lines: "c26-m4", sym: "$-\\ln(\\cdot)$", desc: "Cross-Entropy con etiqueta <code>0</code> (la columna del positivo)." },
      ],
      numTag: "🔢 Ejemplo chiquito ($s^+=0.8, s^-=0.2, \\tau=0.08$)",
      numText: "Logits: $0.8/0.08 = \\mathbf{10.0}$ vs. $0.2/0.08 = \\mathbf{2.5} \\implies$ diferencia de $7.5$, probabilidad $e^{10}/(e^{10}+e^{2.5}) = \\mathbf{99.94\\%}$!",
    },
    muon: {
      formula: "$$\\mathbf{X}_{t+1} = a_t \\mathbf{X}_t + b_t (\\mathbf{X}_t \\mathbf{X}_t^\\top)\\mathbf{X}_t + c_t (\\mathbf{X}_t \\mathbf{X}_t^\\top)^2 \\mathbf{X}_t$$",
      code: [
        { id: "c26-m1", txt: "X = G / (G.norm() + 1e-7)                  # normaliza gradiente" },
        { id: "c26-m2", txt: "for a, b, c in FASTPOLAR4_COEFFS:          # 4 pasos quínticos" },
        { id: "c26-m3", txt: "    A = X @ X.T; B = b*A + c*(A @ A)       # polinomio espectral" },
        { id: "c26-m4", txt: "    X = a*X + B @ X                        # aproxima U @ V^T" },
      ],
      what: "<b>Problema → Solución:</b> Un SVD exacto del gradiente es carísimo, pero sin ortogonalizar una dirección domina todo. <b><code>FastPolar-4</code></b> lleva los valores singulares hacia $1$ en 4 pasos (Caps. 10 y 13).",
      cards: [
        { lines: "c26-m1", sym: "$\\mathbf{X}_0$", desc: "Momentum normalizado para que los valores singulares estén en $(0,1]$." },
        { lines: "c26-m2", sym: "$(a_t, b_t, c_t)$", desc: "Coeficientes óptimos de <code>FastPolar-4</code> (4 iteraciones)." },
        { lines: "c26-m3", sym: "$\\mathbf{X}\\mathbf{X}^\\top$", desc: "Matriz de Gram que eleva cada valor singular al cubo y quinta potencia." },
        { lines: "c26-m4", sym: "$\\mathbf{U}\\mathbf{V}^\\top$", desc: "Resultado casi ortogonal escalado por $0.2\\sqrt{\\max(m,n)}$." },
      ],
      numTag: "🔢 Ejemplo chiquito (paso 1 con $\\sigma=0.3$)",
      numText: "Con $(a,b,c)=(4.2162, -12.4120, 9.1908)$: $4.2162(0.3) - 12.4120(0.3^3) + 9.1908(0.3^5) \\approx \\mathbf{0.952}$ — en 1 solo paso salta de $0.3 \\to 0.95$!",
    },
  };

  function initSlide8() {
    const btns = document.querySelectorAll("#c26-red2-btns button[data-red2]");
    const fEl = document.getElementById("c26-red2-formula");
    const cEl = document.getElementById("c26-red2-code");
    const wEl = document.getElementById("c26-red2-what");
    const cardsEl = document.getElementById("c26-red2-cards");
    const numEl = document.getElementById("c26-red2-num");
    if (!btns.length || !fEl || !cEl) return;

    function show(key) {
      const d = RED2[key];
      btns.forEach((b) => b.classList.toggle("primary", b.dataset.red2 === key));
      fEl.innerHTML = d.formula;
      cEl.innerHTML = d.code.map((ln) => `<span class="code-line" id="${ln.id}">${ln.txt}</span>`).join("");
      wEl.innerHTML = d.what;
      cardsEl.innerHTML = d.cards.map((c) => `<div class="sym-card" data-lines="${c.lines}"><div class="sym">${c.sym}</div><div class="desc">${c.desc}</div></div>`).join("");
      numEl.innerHTML = `<div class="tag">${d.numTag}</div>${d.numText}`;
      paintPyBlock(cEl);
      typeset(document.getElementById("slide-9"));
      linkSymbols("#slide-9");
    }

    btns.forEach((b) => b.addEventListener("click", () => show(b.dataset.red2)));
    linkSymbols("#slide-9");
  }

  // ============ SLIDE 9: 5-line PyTorch Smoke Test + Shape Flow Canvas ============
  const EQUATIONS = {
    attn: {
      code: `import torch, math
B, T, D = 2, 16, 64
Q = torch.randn(B, T, D)
K = torch.randn(B, T, D)
V = torch.randn(B, T, D)
scores = (Q @ K.transpose(-2, -1)) / math.sqrt(D)  # (2, 16, 16)
out = scores.softmax(dim=-1) @ V                   # (2, 16, 64)`,
      nodes: [
        { label: "Q, K, V", shape: "(2, 16, 64)", col: C.x, sub: "entrada" },
        { label: "Q @ Kᵀ / √D", shape: "(2, 16, 16)", col: C.w, sub: "matriz de puntajes" },
        { label: "softmax(·)", shape: "(2, 16, 16)", col: C.b, sub: "pesos suman 1" },
        { label: "· @ V", shape: "(2, 16, 64)", col: C.y, sub: "salida mezclada" },
      ],
      summary: "Si el último eje de Q (64) coincide con el penúltimo de Kᵀ (64), el shape cierra exacto en (2, 16, 64).",
    },
    swiglu: {
      code: `import torch, torch.nn.functional as F
B, T, D, H = 2, 16, 64, 172
x  = torch.randn(B, T, D)
W1 = torch.randn(D, H); W2 = torch.randn(D, H); W3 = torch.randn(H, D)
gate = F.silu(x @ W2)            # (2, 16, 172)
out  = ((x @ W1) * gate) @ W3    # Hadamard ⊙ -> (2, 16, 64)`,
      nodes: [
        { label: "x", shape: "(2, 16, 64)", col: C.x, sub: "token hidden" },
        { label: "xW₁  &  SiLU(xW₂)", shape: "(2, 16, 172)", col: C.b, sub: "dos ramas" },
        { label: "rama1 ⊙ gate", shape: "(2, 16, 172)", col: C.w, sub: "Hadamard (*)" },
        { label: "· @ W₃", shape: "(2, 16, 64)", col: C.y, sub: "vuelve a D=64" },
      ],
      summary: "SwiGLU (usado en los expertos MoE de red/) expande a H=172, aplica compuerta ⊙ y vuelve a D=64.",
    },
    infonce: {
      code: `import torch, torch.nn.functional as F
B, N, D, tau = 2, 32, 64, 0.08
q = F.normalize(torch.randn(B, 1, D), dim=-1)  # ||q||_2 = 1
k = F.normalize(torch.randn(B, N, D), dim=-1)  # ||k||_2 = 1
logits = (q @ k.transpose(-2, -1)).squeeze(1) / tau  # (2, 32)
loss = F.cross_entropy(logits, torch.zeros(B, dtype=torch.long))`,
      nodes: [
        { label: "q, k normaliz.", shape: "(2,1,64) (2,32,64)", col: C.x, sub: "norma L2 = 1" },
        { label: "(q · kᵀ) / τ", shape: "(2, 32)", col: C.w, sub: "coseno escalado (τ=0.08)" },
        { label: "cross_entropy", shape: "escalar ()", col: C.y, sub: "empuja positivo ↑" },
      ],
      summary: "InfoNCE (usado en nuestra memoria episódica L2 con τ=0.08) compara 1 query contra N claves y premia la correcta.",
    },
  };

  function initSlide9() {
    const cv = document.getElementById("c26-s9-canvas");
    const codeEl = document.getElementById("c26-eq-code");
    const outEl = document.getElementById("c26-s9-out");
    const btns = document.querySelectorAll("#c26-eq-btns button[data-eq]");
    const slide10 = document.getElementById("slide-10");
    if (!cv || !codeEl) return;

    let current = "attn";
    const ctx = cv.getContext("2d");

    function draw() {
      const eq = EQUATIONS[current];
      const dpr = window.devicePixelRatio || 1;
      const w = cv.clientWidth || 480;
      const h = Math.round(w * 0.64);
      cv.style.height = h + "px";
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const nodes = eq.nodes;
      const n = nodes.length;
      const padX = 28;
      const boxW = w - padX * 2;
      const gap = 20;
      const boxH = Math.min(56, (h - 24 - gap * (n - 1)) / n);
      const totalH = n * boxH + (n - 1) * gap;
      const startY = (h - totalH) / 2;

      nodes.forEach((nd, i) => {
        const y = startY + i * (boxH + gap);
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = nd.col;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(padX, y, boxW, boxH, 12);
        else ctx.rect(padX, y, boxW, boxH);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = nd.col;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(padX, y, 8, boxH, [12, 0, 0, 12]);
        else ctx.rect(padX, y, 8, boxH);
        ctx.fill();

        ctx.fillStyle = C.ink;
        ctx.font = "700 13.5px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(nd.label, padX + 20, y + boxH * 0.42);

        ctx.fillStyle = C.text;
        ctx.font = "500 11.5px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(nd.sub, padX + 20, y + boxH * 0.78);

        ctx.font = "600 12px 'JetBrains Mono', monospace";
        const tw = ctx.measureText(nd.shape).width + 16;
        const px = padX + boxW - tw - 12;
        const py = y + (boxH - 24) / 2;
        ctx.fillStyle = "rgba(24,24,27,0.06)";
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(px, py, tw, 24, 8);
        else ctx.rect(px, py, tw, 24);
        ctx.fill();
        ctx.fillStyle = nd.col;
        ctx.textAlign = "center";
        ctx.fillText(nd.shape, px + tw / 2, py + 16);

        if (i < n - 1) {
          const ax = w / 2;
          const ay1 = y + boxH + 3;
          const ay2 = y + boxH + gap - 4;
          ctx.strokeStyle = "rgba(24,24,27,0.35)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ax, ay1);
          ctx.lineTo(ax, ay2);
          ctx.stroke();
          ctx.fillStyle = "rgba(24,24,27,0.45)";
          ctx.beginPath();
          ctx.moveTo(ax, ay2 + 2);
          ctx.lineTo(ax - 5, ay2 - 5);
          ctx.lineTo(ax + 5, ay2 - 5);
          ctx.closePath();
          ctx.fill();
        }
      });
    }

    function select(key) {
      current = key;
      btns.forEach((b) => b.classList.toggle("primary", b.dataset.eq === key));
      codeEl.textContent = EQUATIONS[key].code;
      paintPyBlock(codeEl);
      outEl.innerHTML = `<span class="stat-chip good">✅ ${EQUATIONS[key].summary}</span>`;
      draw();
    }

    btns.forEach((b) => b.addEventListener("click", () => select(b.dataset.eq)));
    window.addEventListener("resize", draw);
    if (slide10) slide10.addEventListener("slide:enter", draw);
    select("attn");
  }

  document.addEventListener("aim:ready", () => {
    initSlide3();
    initSlide4();
    initSlide5();
    linkSymbols("#slide-7");
    initSlide7();
    initSlide8();
    initSlide9();
  });
})();
