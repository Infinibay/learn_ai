// Interactive widgets for Chapter 28: Nuestra red, pieza por pieza
(function () {
  const { Plot, C } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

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

  // ============ SLIDE 3: Interactive Clickable Architecture Inspector ============
  const MODULES = {
    codec_in: {
      title: "1. StreamingByteEncoder",
      file: "src/decoupled/byte_codec.py",
      shapes: "Entrada: [B, L_bytes] (257 IDs: 0..255 + PAD=256)\n3 bloques locales (W=256, d_byte=512) → StreamingWordSegmenter (S=47 DFA)\nPrefix-doubling O(log L_c) → [B, L_words, d_word=1024] (~5× compresión)",
      math: "Aplica <b>RoPE en <code>float64</code> modular</b> (<code>torch.remainder(..., 2π)</code>) + <code>LocalCausalWindowAttention</code> (<code>.unfold</code> + KV ring cache de <code>W-1=255</code>) y agrupa bytes en palabras causales mediante un autómata DFA de $S=47$ estados sin mirar el futuro.",
      why: "Elimina la fragilidad de BPE con costo lineal en bytes $O(L \\cdot W)$ y compresión ~5× antes del tronco.",
      chaps: ["Cap. 09 · Tensores", "Cap. 19 · DFA S=47", "Cap. 21 · Ventana W=256", "Cap. 22 · RoPE f64"],
    },
    core: {
      title: "2. MultiLoopReasoningCore (Sparse MoE)",
      file: "src/decoupled/reasoning_core.py",
      shapes: "Entrada/Salida: [B, L_words, 1024]\n4 × SparseReasoningMoEBlock (3 en base) · 32 expertos SwiGLU (Top-2)\n1..10 vueltas · depth_scale fijo = 1/sqrt(max_loops) = 1/sqrt(10) ≈ 0.316",
      math: "Reutiliza los bloques en bucle con <code>loop_step_emb[lp]</code>, anclaje <code>h0_anchor_scale * w0</code> (<code>0.15</code>), <code>F.grouped_mm</code>, <b><code>depth_scale = 1/sqrt(max_loops)</code></b> fijo, backprop truncado <code>loop_bptt_k=4</code>, <code>grad_checkpoint_loops</code> ($K \\ge 6$) y parada <b>PonderNet</b> (<code>ponder_prior_p=0.25</code>).",
      why: "Aumenta la profundidad de cómputo en tokens difíciles manteniendo fijo el residual por vuelta en todo el currículum.",
      chaps: ["Cap. 05 · BPTT truncado", "Cap. 16 · PonderNet", "Cap. 24 · Sparse MoE"],
    },
    pkm: {
      title: "3A. FactorizedPKMBank (Paramétrica)",
      file: "src/decoupled/knowledge_pkm.py",
      shapes: "Query: [B, L_words, 1024] → 8 cabezas × 2 sub-claves (dim=32)\nTabla factorizada: 512 × 512 = 262,144 slots (256²=65,536 en base)\nHipérbola de Dirichlet (i+1)(j+1)<=8 (20 pares) → Top-8 embedding_bag",
      math: "Puntúa dos ejes de tamaño 512 con <code>torch.bmm</code>, filtra con la <b>hipérbola de Dirichlet</b>, suma valores vía <code>F.embedding_bag(..., mode='sum')</code> + compuerta <code>SiLU</code> y regulariza con ortogonalidad de <b>Welch</b> + balance marginal.",
      why: "Almacena conocimiento factual masivo en $O(\\sqrt{N})$ con 100% de cobertura de slots sin inflar los bloques MoE.",
      chaps: ["Cap. 07 · Welch", "Cap. 08 · bmm", "Cap. 21 · PKM & Dirichlet"],
    },
    l2: {
      title: "3B. EpisodicL2Bank vs. HyperCartridgeBank",
      file: "src/decoupled/episodic_l2.py & p3_hypercartridge.py",
      shapes: "DecoupledByteModel: EpisodicL2 (subpage_words=8, int8/fp8, .cart MSB=1+CRC32+blake2b)\nHyperCartridgeModel (584,358,670): átomos rango-2 int8 (V, U) + k-means (128, probe=48)",
      math: "<code>EpisodicL2Reader</code> usa coseno Top-8 + <b><code>Null-Sink</code></b> (<code>sim_threshold=0.50</code>, <code>temp_inv=12.0</code>) + <code>InfoNCE</code> (<code>tau=0.08</code>). <code>HyperCartridgeModel</code> agrega blanqueo <b>Bochner RFF</b> <code>[cos(z), sin(z)]</code> y disparo <code>ReLU²</code> (<code>F.relu(sc - theta_eff).pow(2)</code>).",
      why: "Memoria externa editable al instante (<code>swap_l2_tokens</code> / compilación sin re-entrenar) que cierra a 0 ante un <code>WRONG-BANK</code>.",
      chaps: ["Cap. 10 · Átomos rango-2", "Cap. 17 · Null-Sink", "Cap. 18 · InfoNCE τ=0.08", "Cap. 28 · Bochner RFF"],
    },
    codec_out: {
      title: "4. StreamingByteDecoder + Cabezal 257",
      file: "src/decoupled/byte_codec.py",
      shapes: "Entrada: [B, L_words, 1024] + residual byte [B, L_bytes, 512]\nword_to_byte + bridge_gate + 3 dec_blocks → RMSNorm + lm_head\nSalida: logits [B, L_bytes, 257] (0..255 + PAD)",
      math: "Combina la representación de nivel palabra modulada por <code>bridge_gate</code> con el flujo local de bytes, normaliza con <code>RMSNorm</code> y proyecta con pesos atados a <code>byte_emb</code> hacia <b>257 logits</b> por byte.",
      why: "Mantiene precisión byte-a-byte exacta en streaming y evita la deriva intra-bloque observada en v3.",
      chaps: ["Cap. 17 · Softmax", "Cap. 19 · Weight Tying", "Cap. 25 · Muestreo"],
    },
    train: {
      title: "5. HybridMuonAdamW + Entrenamiento",
      file: "src/optim/muon.py & train_decoupled_large.py",
      shapes: "Matrices 2D/3D → Muon (FastPolar-4) · PKM → Adam 8-bit · 1D → AdamW\nLOOP_SCHEDULE = \"0:2,5000:4,15000:6,30000:8,50000:10\"\nFase 1 + Fase 2 (16 KB banco + Amnesia programada + WRONG-BANK)",
      math: "<code>FastPolar-4</code> ortogonaliza el momentum en 4 pasos quínticos (<code>0.2*sqrt(max(m,n))</code> + máscara cauta), mientras el redondeo estocástico en <code>pkm_bank.values</code> evita swamping en cooldown y Fase 2 fuerza <code>gate_on/gate_wr = 21.4×</code>.",
      why: "Acelera la convergencia de matrices pesadas y evita que la compuerta de memoria colapse en entrenamiento.",
      chaps: ["Cap. 10 · FastPolar-4", "Cap. 13 · Muon y WSD", "Cap. 27 · Ablaciones"],
    },
  };

  function initSlide3() {
    const flow = document.getElementById("c28-arch-flow");
    const insp = document.getElementById("c28-inspector");
    if (!flow || !insp) return;

    function show(key) {
      const m = MODULES[key];
      flow.querySelectorAll(".arch-node").forEach((n) => n.classList.toggle("active", n.dataset.mod === key));
      insp.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:3px">
          <h3 style="margin:0;font-size:17.2px">${m.title}</h3>
        </div>
        <div style="font-family:var(--mono);font-size:11.6px;color:var(--accent);font-weight:600;margin-bottom:6px">📄 ${m.file}</div>
        <div class="shape-box">${m.shapes.replace(/\n/g, "<br>")}</div>
        <p style="font-size:13.4px;margin-bottom:7px"><b>Matemática adentro:</b> ${m.math}</p>
        <p style="font-size:13px;color:var(--muted);margin-bottom:7px"><b>Por qué está ahí:</b> ${m.why}</p>
        <div class="chap-pills">${m.chaps.map((c) => `<span class="chap-pill">${c}</span>`).join("")}</div>`;
      typeset(insp);
    }

    flow.querySelectorAll(".arch-node").forEach((btn) => {
      btn.addEventListener("click", () => show(btn.dataset.mod));
    });
    show("codec_in");
  }

  // ============ SLIDE 6: PonderNet + FIXED depth_scale = 1/sqrt(max_loops) ============
  function initSlide6() {
    const cv = document.getElementById("c28-s6-canvas");
    const sk = document.getElementById("c28-s6-k");
    const sp = document.getElementById("c28-s6-p");
    const ok = document.getElementById("c28-s6-k-out");
    const op = document.getElementById("c28-s6-p-out");
    const out = document.getElementById("c28-s6-out");
    const slide6 = document.getElementById("slide-6");
    if (!cv || !sk || !sp) return;

    const MAX_LOOPS = 10;
    const p = new Plot(cv, { aspect: 0.45, pad: { l: 38, r: 14, t: 18, b: 30 } });

    function draw() {
      const activeLoops = +sk.value;
      const prob = +sp.value;
      ok.textContent = activeLoops;
      op.textContent = prob.toFixed(2);

      const labels = [];
      const vals = [];
      const cols = [];
      let rem = 1.0;
      let expectedK = 0;
      for (let k = 1; k <= activeLoops; k++) {
        labels.push("L" + k);
        const pk = k < activeLoops ? rem * prob : rem;
        rem -= pk;
        vals.push(pk);
        expectedK += k * pk;
        cols.push(k === activeLoops ? C.w : C.b);
      }

      p.bars(labels, vals, cols, Math.max(0.45, Math.max(...vals) * 1.2));
      const depthScale = 1 / Math.sqrt(MAX_LOOPS);
      out.innerHTML = `
        <span class="stat-chip"><code>depth_scale</code> fijo $1/\\sqrt{10}$ = <b class="c-b">${depthScale.toFixed(4)}</b></span>
        <span class="stat-chip good">Vueltas esperadas $\\mathbb{E}[k]$ = <b>${expectedK.toFixed(2)}</b></span>`;
      typeset(out);
    }

    sk.addEventListener("input", draw);
    sp.addEventListener("input", draw);
    const redraw = () => { p.resize(); draw(); };
    resizers.push(redraw);
    if (slide6) slide6.addEventListener("slide:enter", redraw);
    draw();
  }

  // ============ SLIDE 8: Episodic L2 Null-Sink Softmax Simulator ============
  function initSlide8() {
    const cv = document.getElementById("c28-s8-canvas");
    const btns = document.querySelectorAll("#c28-s8-btns button[data-mode]");
    const out = document.getElementById("c28-s8-out");
    const slide8 = document.getElementById("slide-8");
    if (!cv) return;

    const p = new Plot(cv, { aspect: 0.54, pad: { l: 40, r: 16, t: 22, b: 36 } });
    let mode = "same";

    function softmax(arr) {
      const mx = Math.max(...arr);
      const ex = arr.map((v) => Math.exp(v - mx));
      const sum = ex.reduce((a, b) => a + b, 0);
      return ex.map((v) => v / sum);
    }

    function draw() {
      // Null-Sink logit = sim_threshold (0.50) * temp_inv (12.0) = 6.0
      // Page logits = cos_sim * 12.0
      const nullLogit = 0.50 * 12.0;
      const sims = mode === "same"
        ? [0.85, 0.69, 0.59, 0.53, 0.51, 0.48]
        : [0.34, 0.31, 0.28, 0.25, 0.22, 0.19];
      const logits = sims.map((s) => s * 12.0).concat([nullLogit]);
      const probs = softmax(logits);
      const labels = ["P1", "P2", "P3", "P4", "P5", "P6", "Null-Sink"];
      const cols = probs.map((_, i) => (i === 6 ? C.e : (mode === "same" && i === 0 ? C.y : C.x)));

      p.bars(labels, probs, cols, 0.96);

      const sinkProb = probs[6] * 100;
      const evidence = (1 - probs[6]) * 100;
      if (mode === "same") {
        out.innerHTML = `<span class="stat-chip good">✅ Evidencia real: <b>${evidence.toFixed(1)}%</b> · Null-Sink: <b>${sinkProb.toFixed(1)}%</b> → Compuerta ABIERTA (inyecta el hecho).</span>`;
      } else {
        out.innerHTML = `<span class="stat-chip warn">🛡️ Null-Sink absorbe <b>${sinkProb.toFixed(1)}%</b> → Compuerta CERRADA (<code>wr_delta ≈ 0</code> ante banco ajeno!).</span>`;
      }
    }

    btns.forEach((b) => {
      b.addEventListener("click", () => {
        mode = b.dataset.mode;
        btns.forEach((x) => x.classList.toggle("primary", x.dataset.mode === mode));
        draw();
      });
    });

    const redraw = () => { p.resize(); draw(); };
    resizers.push(redraw);
    if (slide8) slide8.addEventListener("slide:enter", redraw);
    draw();
  }

  // ============ SLIDE 10: Bochner RFF Whitening + ReLU^2 Simulator ============
  function initSlide10() {
    const cv = document.getElementById("c28-s10-canvas");
    const slider = document.getElementById("c28-s10-cos");
    const cosOut = document.getElementById("c28-s10-cos-out");
    const out = document.getElementById("c28-s10-out");
    const slide10 = document.getElementById("slide-10");
    if (!cv || !slider) return;

    const p = new Plot(cv, {
      xmin: 0.2, xmax: 1.0, ymin: 0, ymax: 1.05,
      xlabel: "Coseno crudo cos(x, y)", ylabel: "Similitud / Disparo", aspect: 0.50,
    });

    // Bochner RBF kernel with std=2.5 on unit sphere: ||x-y||^2 = 2*(1 - cos)
    const rffSim = (c) => Math.exp(-0.5 * (2.5 * 2.5) * 2.0 * (1.0 - c));
    const relu2Fire = (c) => {
      const sc = rffSim(c);
      const d = Math.max(0, sc - 0.45);
      return d * d;
    };

    function draw() {
      const rawCos = +slider.value;
      cosOut.textContent = rawCos.toFixed(2);

      p.clear();
      p.axes(0.2, 0.25);

      p.curve((c) => c, "rgba(24,24,27,0.3)", 1.8, [4, 4]);
      p.curve(rffSim, C.b, 2.8);
      p.curve(relu2Fire, C.y, 2.6);

      // Threshold theta_act = 0.45
      p.segment(0.2, 0.45, 1.0, 0.45, C.e, 1.5, [5, 4]);
      p.label("umbral ReLU² θ=0.45", p.X(0.22), p.Y(0.45) - 6, C.e, "left", 10.5);
      p.label("sin blanquear", p.X(0.55), p.Y(0.55) - 10, "#52525b", "left", 10.5);
      p.label("Bochner RFF", p.X(0.84), p.Y(rffSim(0.84)) + 15, C.b, "right", 11);

      const sc = rffSim(rawCos);
      const fire = relu2Fire(rawCos);
      p.dot(rawCos, rawCos, "#71717a", 5);
      p.dot(rawCos, sc, C.b, 6.5);
      p.dot(rawCos, fire, C.y, 5.5);

      if (fire <= 0) {
        out.innerHTML = `<span class="stat-chip warn">🛡️ Crudo=${rawCos.toFixed(2)} → RFF=<b>${sc.toFixed(2)}</b> (&lt; 0.45) → <b>ReLU² = 0.000</b> (silencio total!)</span>`;
      } else {
        out.innerHTML = `<span class="stat-chip good">⚡ Crudo=${rawCos.toFixed(2)} → RFF=<b>${sc.toFixed(2)}</b> → <b>ReLU² = ${fire.toFixed(3)}</b> (átomo dispara!)</span>`;
      }
    }

    slider.addEventListener("input", draw);
    const redraw = () => { p.resize(); draw(); };
    resizers.push(redraw);
    if (slide10) slide10.addEventListener("slide:enter", redraw);
    draw();
  }

  document.addEventListener("aim:ready", () => {
    initSlide3();
    initSlide6();
    initSlide8();
    initSlide10();
  });
})();
