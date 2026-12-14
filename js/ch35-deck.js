// Interactive widgets for Chapter 24: Más allá del Transformer básico
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  function renderDynamicMath(el) {
    if (!el || !window.renderMathInElement) return;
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

  // ============ SLIDE 2, 5, 6, 8, 9, 10, 11, 15: Symbol linkers ============
  function initLinkers() {
    linkSymbols("#slide-2");
    linkSymbols("#slide-5");
    linkSymbols("#slide-6");
    linkSymbols("#slide-8");
    linkSymbols("#slide-9");
    linkSymbols("#slide-10");
    linkSymbols("#slide-11");
    linkSymbols("#slide-15");
  }

  // ============ SLIDE 3: Interactive O(T^2) vs O(T) Context Cost ============
  function initSlide3() {
    const cv = document.getElementById("c24-s3-canvas");
    if (!cv) return;
    const slider = document.getElementById("c24-s3-t");
    const tOut = document.getElementById("c24-s3-t-out");
    const out = document.getElementById("c24-s3-out");
    const ratioEl = document.getElementById("c24-s3-ratio");

    const p = new Plot(cv, {
      xmin: 9, xmax: 17.2, ymin: 0, ymax: 5.2,
      xlabel: "Contexto T (escala log₂)", ylabel: "log₁₀(Costo relativo)",
      aspect: 0.56, pad: { l: 48, r: 18, t: 18, b: 36 },
    });

    function fmtT(t) {
      if (t >= 1024) return Math.round(t / 1024) + "K";
      return Math.round(t).toString();
    }
    function fmtMult(v) {
      if (v >= 1000) return Math.round(v).toLocaleString("es-AR") + "×";
      return v.toFixed(1) + "×";
    }

    function draw() {
      const log2T = +slider.value;
      const T = Math.pow(2, log2T);
      tOut.textContent = Math.round(T).toLocaleString("es-AR");

      const relLin = T / 512;
      const relQuad = relLin * relLin;

      p.clear();
      const c = p.ctx;
      c.save();
      c.font = "11px 'JetBrains Mono', monospace";
      [9, 11, 13, 15, 17].forEach((lx) => {
        const px = p.X(lx);
        c.strokeStyle = C.grid; c.lineWidth = 1;
        c.beginPath(); c.moveTo(px, p.Y(p.ymin)); c.lineTo(px, p.Y(p.ymax)); c.stroke();
        c.fillStyle = C.text; c.textAlign = "center";
        c.fillText(fmtT(Math.pow(2, lx)), px, p.H - p.pad.b + 15);
      });
      [0, 1, 2, 3, 4, 5].forEach((ly) => {
        const py = p.Y(ly);
        c.strokeStyle = C.grid; c.lineWidth = 1;
        c.beginPath(); c.moveTo(p.X(p.xmin), py); c.lineTo(p.X(p.xmax), py); c.stroke();
        c.fillStyle = C.text; c.textAlign = "right";
        c.fillText("10^" + ly, p.pad.l - 6, py + 4);
      });
      c.strokeStyle = C.axis; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(p.X(p.xmin), p.Y(0)); c.lineTo(p.X(p.xmax), p.Y(0)); c.stroke();
      c.beginPath(); c.moveTo(p.X(p.xmin), p.Y(p.ymin)); c.lineTo(p.X(p.xmin), p.Y(p.ymax)); c.stroke();
      c.fillStyle = "#52525b"; c.font = "600 11.5px 'Plus Jakarta Sans', sans-serif";
      c.textAlign = "right"; c.fillText("Contexto T (tokens)", p.W - p.pad.r, p.H - 4);
      c.restore();

      const fQuad = (lx) => 2 * (lx - 9) * Math.LOG10E * Math.LN2;
      const fLin = (lx) => (lx - 9) * Math.LOG10E * Math.LN2;

      p.curve(fQuad, C.e, 3);
      p.curve(fLin, C.y, 3);

      const yQ = fQuad(log2T);
      const yL = fLin(log2T);

      p.segment(log2T, yL, log2T, yQ, "rgba(225,29,72,0.35)", 2.2, [4, 3]);
      p.dot(log2T, yQ, C.e, 7);
      p.dot(log2T, yL, C.y, 7);

      p.label("Atención O(T²)", p.X(12.2), p.Y(fQuad(12.2)) - 12, C.e, "left", 11.5);
      p.label("Lineal / SSM O(T)", p.X(12.6), p.Y(fLin(12.6)) + 16, C.y, "left", 11.5);

      out.innerHTML = `<span class="stat-chip warn">Atención O(T²): <b>${fmtMult(relQuad)}</b></span>
        <span class="stat-chip good">SSM / Lineal O(T): <b>${fmtMult(relLin)}</b></span>`;

      ratioEl.innerHTML = `A <b>${fmtT(T)}</b> tokens, la atención hace <b>${fmtMult(relLin)} más trabajo relativo</b> que una capa lineal!`;
    }

    slider.addEventListener("input", draw);
    document.querySelectorAll("#slide-3 [data-t]").forEach((btn) => {
      btn.onclick = () => {
        slider.value = btn.dataset.t;
        draw();
      };
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 4: Interactive Attention Mechanisms Comparison ============
  function initSlide4() {
    const cv = document.getElementById("c24-s4-canvas");
    if (!cv) return;
    const btns = document.querySelectorAll("#c24-s4-mech button");
    const descEl = document.getElementById("c24-s4-desc");
    const out = document.getElementById("c24-s4-out");

    const MECHS = {
      mha: {
        title: "MHA (Multi-Head Attention)",
        text: "Cada cabeza $h=1\\dots H$ tiene su propia proyección $\\mathbf{Q}_h, \\mathbf{K}_h, \\mathbf{V}_h$. Máxima expresividad, pero guarda $H$ cabezas de K/V en caché y materializa $T\\times T$ si no usa tiling.",
        scores: [0.35, 0.20, 0.25, 0.98],
        chip: "Cómputo $O(T^2)$ · KV $1\\times$",
      },
      mqa: {
        title: "MQA (Multi-Query Attention)",
        text: "Todas las $H$ queries comparten <b>1 sola cabeza</b> de $\\mathbf{K}$ y $\\mathbf{V}$ ($n_{\\text{kv}}=1$). Reduce el KV Cache $H\\times$, aunque puede perder algo de calidad.",
        scores: [0.35, 0.95, 0.45, 0.80],
        chip: "Cómputo $O(T^2)$ · KV $1/H\\times$",
      },
      gqa: {
        title: "GQA (Grouped-Query Attention)",
        text: "Punto dulce entre MHA y MQA: divide $H$ queries en $G$ grupos ($n_{\\text{kv}}=G$, ej. $8$ de $32$). Ahorra $4\\times$–$8\\times$ de KV Cache casi sin pérdida.",
        scores: [0.35, 0.78, 0.45, 0.95],
        chip: "Cómputo $O(T^2)$ · KV $G/H\\times$",
      },
      mla: {
        title: "MLA (Multi-Head Latent Attention)",
        text: "Proyecta $\\mathbf{h}_t$ a un latente comprimido $\\mathbf{c}_t^{KV}\\in\\mathbb{R}^{d_c}$ + clave RoPE $\\mathbf{k}_t^R$, absorbiendo $\\mathbf{W}_Q^\\top\\mathbf{W}^{UK}$ (Cap. 22). Logra calidad de MHA con ~14× menos KV Cache!",
        scores: [0.40, 0.92, 0.55, 0.97],
        chip: "Cómputo $O(T^2)$ · KV ~14× menor",
      },
      flash: {
        title: "FlashAttention (Tiling + Online Softmax)",
        text: "No cambia la matemática exacta de $\\operatorname{softmax}(\\mathbf{Q}\\mathbf{K}^\\top/\\sqrt{d_k})\\mathbf{V}$: procesa bloques $(B_r, B_c)$ en <b>SRAM rápida</b> sin escribir jamás la matriz $T\\times T$ en HBM lenta! Reduce memoria de activaciones de $O(T^2)$ a $O(T)$.",
        scores: [0.45, 0.55, 0.96, 1.00],
        chip: "HBM I/O mínimo · Memoria $O(T)$ · Exacta",
      },
      sparse: {
        title: "Sliding Window / Sparse (+ Sink)",
        text: "Cada token atiende solo una vecindad causal $[t-W+1, t]$, bloques espaciados (<i>strided</i>) o <b>Sink+Window</b> (primeros tokens ancla + ventana $W$). Baja cómputo a $O(T\\cdot W)$ y KV a $O(W)$.",
        scores: [0.88, 0.88, 0.80, 0.76],
        chip: "Cómputo $O(T\\cdot W)$ · KV fijo $W$",
      },
      linear: {
        title: "Linear Attention (Kernel ϕ)",
        text: "Sustituye $\\exp(\\mathbf{q}^\\top\\mathbf{k})$ por $\\phi(\\mathbf{q})^\\top\\phi(\\mathbf{k})$ y reasocia $\\phi(\\mathbf{Q})(\\phi(\\mathbf{K})^\\top\\mathbf{V})$. Entrena en $O(T d^2)$ y corre con matriz estado fija $\\mathbf{S}_t$ en $O(1)$ por token!",
        scores: [0.98, 0.98, 0.90, 0.62],
        chip: "Cómputo $O(T)$ · Estado fijo $O(1)$",
      },
    };

    let cur = "mha";
    const LABELS = ["Eficiencia\nTiempo", "Ahorro\nKV Cache", "Eficiencia\nHBM I/O", "Recuerdo\nExacto"];
    const COLS = [C.x, C.y, C.b, C.w];

    const p = new Plot(cv, {
      xmin: 0, xmax: 1, ymin: 0, ymax: 1,
      aspect: 0.56, pad: { l: 28, r: 16, t: 24, b: 44 },
    });

    function draw() {
      const m = MECHS[cur];
      const c = p.ctx;
      p.clear();
      const pad = p.pad;
      const plotW = p.W - pad.l - pad.r;
      const plotH = p.H - pad.t - pad.b;
      const bw = plotW / LABELS.length;

      c.strokeStyle = C.axis; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(pad.l, p.H - pad.b); c.lineTo(p.W - pad.r, p.H - pad.b); c.stroke();

      LABELS.forEach((lbl, i) => {
        const v = m.scores[i];
        const h = v * (plotH - 14);
        const x = pad.l + i * bw + bw * 0.2;
        const w = bw * 0.6;
        const y = p.H - pad.b - h;

        c.fillStyle = COLS[i];
        c.beginPath();
        c.roundRect ? c.roundRect(x, y, w, h, [6, 6, 0, 0]) : c.rect(x, y, w, h);
        c.fill();

        c.fillStyle = C.ink; c.font = "700 12px 'JetBrains Mono', monospace"; c.textAlign = "center";
        c.fillText(Math.round(v * 100) + "%", x + w / 2, y - 6);

        const parts = lbl.split("\n");
        c.fillStyle = "#52525b"; c.font = "600 11px 'Plus Jakarta Sans', sans-serif";
        c.fillText(parts[0], x + w / 2, p.H - pad.b + 15);
        c.fillText(parts[1], x + w / 2, p.H - pad.b + 29);
      });

      descEl.innerHTML = `<h4 style="margin-bottom:4px;color:var(--c-x)">${m.title}</h4><p style="margin:0;color:var(--ink)">${m.text}</p>`;
      out.innerHTML = `<span class="stat-chip good">${m.chip}</span>`;
      renderDynamicMath(descEl);
      renderDynamicMath(out);
    }

    btns.forEach((btn) => {
      btn.onclick = () => {
        cur = btn.dataset.mech;
        btns.forEach((b) => b.classList.toggle("primary", b === btn));
        draw();
      };
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 7: Interactive MoE Router + Aux-Loss-Free Demo ============
  function initSlide7() {
    const cv = document.getElementById("c24-s7-canvas");
    if (!cv) return;
    const tokBtns = document.querySelectorAll("#c24-s7-tokens button");
    const balBtns = document.querySelectorAll("#c24-s7-bal button");
    const out = document.getElementById("c24-s7-out");
    const saveEl = document.getElementById("c24-s7-save");

    const EXPERTS = [
      "E1\nCódigo", "E2\nMate", "E3\nSintaxis", "E4\nEspañol",
      "E5\nDatos", "E6\nLógica", "E7\nCiencia", "E8\nFormato",
    ];

    const PROFILES = {
      py:   { probs: [0.46, 0.04, 0.28, 0.02, 0.05, 0.09, 0.02, 0.04] },
      math: { probs: [0.05, 0.51, 0.04, 0.02, 0.03, 0.27, 0.06, 0.02] },
      es:   { probs: [0.02, 0.02, 0.29, 0.52, 0.03, 0.05, 0.03, 0.04] },
      sql:  { probs: [0.34, 0.03, 0.09, 0.02, 0.41, 0.05, 0.02, 0.04] },
      json: { probs: [0.11, 0.02, 0.06, 0.02, 0.31, 0.04, 0.02, 0.42] },
      bio:  { probs: [0.04, 0.07, 0.03, 0.02, 0.26, 0.05, 0.49, 0.04] },
    };

    let cur = "py";
    let balMode = "auxfree";
    const p = new Plot(cv, {
      xmin: 0, xmax: 1, ymin: 0, ymax: 1,
      aspect: 0.56, pad: { l: 24, r: 16, t: 24, b: 42 },
    });

    function draw() {
      const probs = balMode === "collapse"
        ? [0.76, 0.14, 0.02, 0.02, 0.02, 0.02, 0.01, 0.01]
        : PROFILES[cur].probs;

      const order = probs.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
      const top1 = order[0].i, top2 = order[1].i;
      const topSet = new Set([top1, top2]);

      const c = p.ctx;
      p.clear();
      const pad = p.pad;
      const plotW = p.W - pad.l - pad.r;
      const plotH = p.H - pad.t - pad.b;
      const bw = plotW / EXPERTS.length;
      const ymax = 0.82;

      c.strokeStyle = C.axis; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(pad.l, p.H - pad.b); c.lineTo(p.W - pad.r, p.H - pad.b); c.stroke();

      EXPERTS.forEach((lbl, i) => {
        const v = probs[i];
        const isTop = topSet.has(i);
        const h = (v / ymax) * (plotH - 12);
        const x = pad.l + i * bw + bw * 0.16;
        const w = bw * 0.68;
        const y = p.H - pad.b - h;

        c.fillStyle = balMode === "collapse" && isTop
          ? C.e
          : (i === top1 ? C.y : (i === top2 ? C.w : "rgba(113,113,122,0.22)"));
        c.beginPath();
        c.roundRect ? c.roundRect(x, y, w, h, [6, 6, 0, 0]) : c.rect(x, y, w, h);
        c.fill();

        if (isTop) {
          c.strokeStyle = balMode === "collapse" ? "#9f1239" : (i === top1 ? "#047857" : "#b45309");
          c.lineWidth = 2;
          c.stroke();
        }

        c.fillStyle = isTop ? C.ink : "#a1a1aa";
        c.font = isTop ? "700 11.5px 'JetBrains Mono', monospace" : "500 10px 'JetBrains Mono', monospace";
        c.textAlign = "center";
        c.fillText((v * 100).toFixed(0) + "%", x + w / 2, y - 6);

        const parts = lbl.split("\n");
        c.fillStyle = isTop ? C.ink : "#71717a";
        c.font = isTop ? "700 11px 'Plus Jakarta Sans', sans-serif" : "600 10.5px 'Plus Jakarta Sans', sans-serif";
        c.fillText(parts[0], x + w / 2, p.H - pad.b + 15);
        c.fillText(parts[1], x + w / 2, p.H - pad.b + 29);
      });

      const renorm1 = probs[top1] / (probs[top1] + probs[top2]);
      const renorm2 = probs[top2] / (probs[top1] + probs[top2]);
      const n1 = EXPERTS[top1].replace("\n", " ");
      const n2 = EXPERTS[top2].replace("\n", " ");

      out.innerHTML = `<span class="stat-chip ${balMode === "collapse" ? "warn" : "good"}">Top-1: <b>${n1}</b> (${(renorm1 * 100).toFixed(0)}%)</span>
        <span class="stat-chip">Top-2: <b>${n2}</b> (${(renorm2 * 100).toFixed(0)}%)</span>`;

      if (balMode === "collapse") {
        saveEl.className = "stat-chip warn";
        saveEl.innerHTML = `💥 <b>Router collapse:</b> casi todos los tokens van a E1 sin importar el contexto!`;
      } else {
        saveEl.className = "stat-chip good";
        saveEl.innerHTML = `⚖️ <b>Aux-Loss-Free:</b> $b_e$ mantiene $25\\%$ de carga promedio sin deformar $G_e(\\mathbf{x})$!`;
      }
      renderDynamicMath(saveEl);
    }

    tokBtns.forEach((btn) => {
      btn.onclick = () => {
        cur = btn.dataset.tok;
        tokBtns.forEach((b) => b.classList.toggle("primary", b === btn));
        draw();
      };
    });
    balBtns.forEach((btn) => {
      btn.onclick = () => {
        balMode = btn.dataset.bal;
        balBtns.forEach((b) => b.classList.toggle("primary", b === btn));
        draw();
      };
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 13: PonderNet ============
  function initSlide13() {
    const cv = document.getElementById("c24-s13-canvas");
    if (!cv) return;
    const sK = document.getElementById("c24-s13-k");
    const sP = document.getElementById("c24-s13-p");
    const oK = document.getElementById("c24-s13-k-out");
    const oP = document.getElementById("c24-s13-p-out");
    const out = document.getElementById("c24-s13-out");

    const p = new Plot(cv, {
      xmin: 0, xmax: 1, ymin: 0, ymax: 1,
      aspect: 0.56, pad: { l: 42, r: 16, t: 24, b: 36 },
    });

    function draw() {
      const K = +sK.value;
      const lp = +sP.value;
      oK.textContent = K;
      oP.textContent = lp.toFixed(2);

      const rawPrior = [];
      let sumP = 0;
      for (let k = 1; k <= K; k++) {
        const val = Math.pow(1 - lp, k - 1) * lp;
        rawPrior.push(val);
        sumP += val;
      }
      const prior = rawPrior.map((v) => v / sumP);

      const rawW = [];
      let rem = 1.0;
      for (let k = 1; k < K; k++) {
        const pk = Math.min(0.95, Math.max(0.05, lp * (0.7 + 0.6 * (k / K))));
        const wk = rem * pk;
        rawW.push(wk);
        rem -= wk;
      }
      rawW.push(rem);

      const expLoops = rawW.reduce((acc, w, i) => acc + w * (i + 1), 0);
      const kl = rawW.reduce((acc, w, i) => acc + (w > 1e-8 ? w * Math.log(w / Math.max(prior[i], 1e-8)) : 0), 0);
      const fixedScale = 1.0 / Math.sqrt(10);

      const c = p.ctx;
      p.clear();
      const pad = p.pad;
      const plotW = p.W - pad.l - pad.r;
      const plotH = p.H - pad.t - pad.b;
      const ymax = Math.max(0.55, ...prior, ...rawW) * 1.15;

      c.strokeStyle = C.axis; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(pad.l, p.H - pad.b); c.lineTo(p.W - pad.r, p.H - pad.b); c.stroke();

      const gw = plotW / K;
      for (let i = 0; i < K; i++) {
        const cx = pad.l + i * gw + gw * 0.5;
        const bw = gw * 0.34;

        const hW = (rawW[i] / ymax) * plotH;
        c.fillStyle = C.x;
        c.fillRect(cx - bw - 1, p.H - pad.b - hW, bw, hW);

        const hP = (prior[i] / ymax) * plotH;
        c.fillStyle = C.y;
        c.fillRect(cx + 1, p.H - pad.b - hP, bw, hP);

        c.fillStyle = C.ink; c.font = "600 10.5px 'JetBrains Mono', monospace"; c.textAlign = "center";
        c.fillText(`k=${i + 1}`, cx, p.H - pad.b + 16);
      }

      c.fillStyle = C.ink; c.font = "600 11px 'Plus Jakarta Sans', sans-serif"; c.textAlign = "left";
      c.fillText("Azul = pesos w_k · Verde = prior geométrico P_prior(k)", pad.l + 4, pad.t - 6);

      out.innerHTML = `<span class="stat-chip good">Escala fija $1/\\sqrt{K_{\\max}}$: <b>${fixedScale.toFixed(3)}</b></span>
        <span class="stat-chip">$\\mathbb{E}[k]=$ <b>${expLoops.toFixed(2)}</b> · $D_{\\text{KL}}=$ <b>${kl.toFixed(3)}</b></span>`;
      renderDynamicMath(out);
    }

    sK.addEventListener("input", draw);
    sP.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 15: Discrete & Block Diffusion Denoising ============
  function initSlide15() {
    const cv = document.getElementById("c24-s15-canvas");
    if (!cv) return;
    const slider = document.getElementById("c24-s15-t");
    const tOut = document.getElementById("c24-s15-t-out");
    const out = document.getElementById("c24-s15-out");

    const TOKENS = [
      { tok: "def", blk: 1, revealAt: 0.9 },
      { tok: "sumar", blk: 1, revealAt: 0.7 },
      { tok: "(a,", blk: 1, revealAt: 0.8 },
      { tok: "b):", blk: 1, revealAt: 0.6 },
      { tok: "return", blk: 2, revealAt: 0.5 },
      { tok: "a", blk: 2, revealAt: 0.3 },
      { tok: "+", blk: 2, revealAt: 0.4 },
      { tok: "b", blk: 2, revealAt: 0.1 },
    ];

    const p = new Plot(cv, {
      xmin: 0, xmax: 1, ymin: 0, ymax: 1,
      aspect: 0.56, pad: { l: 16, r: 16, t: 28, b: 28 },
    });

    function draw() {
      const t = +slider.value;
      tOut.textContent = t.toFixed(2);
      const alphaBar = 1.0 - t;

      const c = p.ctx;
      p.clear();
      const pad = p.pad;
      const plotW = p.W - pad.l - pad.r;
      const cw = plotW / 4;
      const boxH = 44;
      let revealed = 0;

      TOKENS.forEach((item, idx) => {
        const blkIdx = Math.floor(idx / 4);
        const colIdx = idx % 4;
        const x = pad.l + colIdx * cw + 4;
        const y = pad.t + 14 + blkIdx * (boxH + 34);
        const w = cw - 8;

        const isClean = alphaBar >= (1 - item.revealAt) - 0.05;
        if (isClean) revealed++;

        c.fillStyle = isClean ? "rgba(5,150,105,0.14)" : "rgba(124,58,237,0.14)";
        c.strokeStyle = isClean ? C.y : C.b;
        c.lineWidth = 1.8;
        c.beginPath();
        c.roundRect ? c.roundRect(x, y, w, boxH, 7) : c.rect(x, y, w, boxH);
        c.fill(); c.stroke();

        c.fillStyle = isClean ? C.ink : C.b;
        c.font = "700 12.5px 'JetBrains Mono', monospace";
        c.textAlign = "center";
        c.fillText(isClean ? item.tok : "[MASK]", x + w / 2, y + boxH / 2 + 4);
      });

      c.fillStyle = "#52525b"; c.font = "700 11px 'Plus Jakarta Sans', sans-serif"; c.textAlign = "left";
      c.fillText("Bloque 1 (causal → KV Cache fijo)", pad.l + 4, pad.t + 6);
      c.fillText("Bloque 2 (bidireccional por dentro → destape paralelo)", pad.l + 4, pad.t + boxH + 40);

      out.innerHTML = `<span class="stat-chip good">Supervivencia $\\bar{\\alpha}_t$: <b>${(alphaBar * 100).toFixed(0)}%</b></span>
        <span class="stat-chip">Visibles: <b>${revealed} / ${TOKENS.length}</b> tokens</span>`;
      renderDynamicMath(out);
    }

    slider.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  document.addEventListener("aim:ready", () => {
    initLinkers();
    initSlide3();
    initSlide4();
    initSlide7();
    initSlide13();
    initSlide15();
  });
})();
