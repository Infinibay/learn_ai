// Interactive widgets for Chapter 21: Atención desde cero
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

  function softmax(arr) {
    const mx = Math.max(...arr);
    const exps = arr.map((v) => (v === -Infinity ? 0 : Math.exp(v - mx)));
    const sum = exps.reduce((a, b) => a + b, 0) || 1;
    return exps.map((e) => e / sum);
  }

  // ============ SLIDE 4: Why divide by sqrt(d_k)? ============
  function initSlide4() {
    const cRaw = document.getElementById("c21-s4-raw");
    const cSca = document.getElementById("c21-s4-scaled");
    const slider = document.getElementById("c21-s4-dk");
    const dkOut = document.getElementById("c21-s4-dk-out");
    const status = document.getElementById("c21-s4-out");
    if (!cRaw || !cSca || !slider) return;

    const pRaw = new Plot(cRaw, { aspect: 0.85, pad: { l: 16, r: 12, t: 24, b: 30 } });
    const pSca = new Plot(cSca, { aspect: 0.85, pad: { l: 16, r: 12, t: 24, b: 30 } });

    // Unit-variance base logits for 4 keys
    const BASE = [1.15, 0.35, -0.40, -0.95];
    const LABELS = ["k₁", "k₂", "k₃", "k₄"];

    function draw() {
      const dk = +slider.value;
      dkOut.textContent = dk;
      const scale = Math.sqrt(dk);
      const rawLogits = BASE.map((z) => z * scale);
      const p1 = softmax(rawLogits);
      const p2 = softmax(BASE); // divided by sqrt(dk) -> always unit variance!

      pRaw.bars(LABELS, p1, [C.e, "#fb7185", "#fda4af", "#fecdd3"], 1.08);
      pSca.bars(LABELS, p2, [C.y, "#34d399", "#6ee7b7", "#a7f3d0"], 1.08);

      const maxRaw = (p1[0] * 100);
      if (dk >= 32) {
        status.className = "stat-chip warn";
        status.innerHTML = `Con $d_k=${dk}$, sin escalar el máximo logit vale <b>${rawLogits[0].toFixed(1)}</b> y k₁ acapara <b>${maxRaw.toFixed(1)}%</b> → softmax saturado!`;
      } else {
        status.className = "stat-chip good";
        status.innerHTML = `Con $d_k=${dk}$, ambos todavía están suaves (k₁ = <b>${maxRaw.toFixed(1)}%</b> vs. <b>${(p2[0] * 100).toFixed(1)}%</b>). Subí $d_k$ a 64 o 128!`;
      }
      renderDynamicMath(status);
    }

    slider.addEventListener("input", draw);
    resizers.push(() => { pRaw.resize(); pSca.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 6: Interactive Attention Playground ============
  function initSlide6() {
    const cv = document.getElementById("c21-s6-canvas");
    const wordBar = document.getElementById("c21-s6-words");
    const btnMask = document.getElementById("c21-s6-mask");
    const out = document.getElementById("c21-s6-out");
    if (!cv || !wordBar) return;

    const WORDS = ["El", "gato", "cansado", "se", "durmió", "porque", "él", "tenía", "sueño"];
    const SCORES = [
      // El   gato  cans  se    durm  porq  él    tení  sueñ
      [ 2.2,  1.4,  0.2,  0.1,  0.0, -0.2,  0.1,  0.0,  0.0], // El
      [ 1.6,  2.4,  1.5,  0.3,  1.1, -0.1,  1.2,  0.2,  0.4], // gato
      [ 0.4,  2.9,  1.5,  0.2,  1.3,  0.0,  0.5,  0.3,  1.9], // cansado
      [ 0.2,  1.5,  0.4,  1.6,  2.5,  0.1,  0.4,  0.2,  0.3], // se
      [ 0.3,  2.6,  1.8,  1.7,  1.4,  0.4,  0.6,  0.5,  2.2], // durmió
      [ 0.1,  0.6,  0.9,  0.3,  2.5,  1.3,  0.8,  1.4,  1.8], // porque
      [ 0.4,  3.6,  1.6,  0.3,  1.2,  0.7,  0.9,  1.7,  1.1], // él  (!! strongly attends to gato)
      [ 0.2,  1.9,  1.0,  0.2,  1.3,  0.8,  2.8,  1.2,  2.4], // tenía
      [ 0.1,  1.2,  2.4,  0.2,  2.6,  0.7,  1.1,  2.3,  1.4], // sueño
    ];

    const EXPLANATIONS = [
      `"El" es el primer token: solo puede mirarse a sí mismo.`,
      `"gato" se ancla en su artículo "El" y en sí mismo.`,
      `"cansado" es un adjetivo: atiende fuerte a su sustantivo "gato".`,
      `"se" es un pronombre reflexivo ligado a "gato" (y al verbo "durmió" si sacás la máscara).`,
      `"durmió" conecta con quién hizo la acción ("gato") y su estado ("cansado").`,
      `"porque" introduce la causa: atiende al evento principal ("durmió").`,
      `¡Mirá "él"! Resuelve la referencia mirando directo a "gato" a 5 palabras de distancia!`,
      `"tenía" busca a su sujeto inmediato ("él") y al referente real ("gato").`,
      `"sueño" conecta con "durmió", "cansado" y "tenía" cerrando el sentido de la frase.`,
    ];

    let sel = 6; // default: "él"
    let causal = true;

    const ctx = cv.getContext("2d");
    let W = 700, H = 290;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      W = cv.clientWidth || 700;
      H = Math.max(255, Math.min(320, Math.round(W * 0.36)));
      cv.style.height = H + "px";
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function renderButtons() {
      wordBar.innerHTML = WORDS.map((w, i) => `
        <button class="word-pill ${i === sel ? "active" : ""}" data-idx="${i}">${w}</button>
      `).join("");
      wordBar.querySelectorAll(".word-pill").forEach((b) => {
        b.onclick = () => { sel = +b.dataset.idx; renderAll(); };
      });
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      const n = WORDS.length;
      const padX = 44;
      const stepX = (W - padX * 2) / (n - 1);
      const xs = WORDS.map((_, i) => padX + i * stepX);
      const tokenY = Math.round(H * 0.62);
      const barBaseY = H - 22;
      const maxBarH = Math.round(H * 0.22);

      const rawRow = SCORES[sel].map((s, j) => (causal && j > sel ? -Infinity : s));
      const weights = softmax(rawRow);

      const xFrom = xs[sel];
      weights.forEach((w, j) => {
        if (w < 0.015) return;
        const xTo = xs[j];
        const dist = Math.abs(xTo - xFrom);
        const arcH = j === sel ? 42 : Math.min(tokenY - 26, 44 + dist * 0.34);

        ctx.save();
        const alpha = Math.min(0.95, 0.14 + w * 1.45);
        const lw = Math.max(1.4, w * 13);
        ctx.strokeStyle = j === sel
          ? `rgba(37, 99, 235, ${alpha})`
          : `rgba(224, 90, 71, ${alpha})`;
        ctx.lineWidth = lw;
        ctx.lineCap = "round";
        if (w > 0.25) {
          ctx.shadowColor = "rgba(224, 90, 71, 0.35)";
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        if (j === sel) {
          ctx.arc(xFrom, tokenY - 22, 16, Math.PI * 0.15, Math.PI * 0.85, true);
        } else {
          const midX = (xFrom + xTo) / 2;
          ctx.moveTo(xFrom, tokenY - 16);
          ctx.quadraticCurveTo(midX, tokenY - 16 - arcH, xTo, tokenY - 16);
        }
        ctx.stroke();
        ctx.restore();
      });

      WORDS.forEach((word, j) => {
        const x = xs[j];
        const blocked = causal && j > sel;
        const w = weights[j];
        const isSel = j === sel;

        ctx.save();
        ctx.font = `${isSel ? "800" : "600"} 13px 'JetBrains Mono', monospace`;
        const tw = ctx.measureText(word).width + 16;
        const th = 26;
        const rx = x - tw / 2, ry = tokenY - th / 2;

        ctx.fillStyle = isSel ? C.accent : (blocked ? "#f4f4f5" : "#ffffff");
        ctx.strokeStyle = isSel ? C.accent : (blocked ? "rgba(225,29,72,0.35)" : (w > 0.2 ? C.accent : "rgba(24,24,27,0.18)"));
        ctx.lineWidth = isSel || w > 0.2 ? 2 : 1.2;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(rx, ry, tw, th, 8);
        else ctx.rect(rx, ry, tw, th);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isSel ? "#ffffff" : (blocked ? "#a1a1aa" : C.ink);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(word, x, tokenY + 0.5);
        ctx.restore();

        if (blocked) {
          ctx.save();
          ctx.fillStyle = C.e;
          ctx.font = "700 11px 'JetBrains Mono', monospace";
          ctx.textAlign = "center";
          ctx.fillText("−∞", x, tokenY + 32);
          ctx.fillStyle = "#a1a1aa";
          ctx.font = "600 10px 'Plus Jakarta Sans', sans-serif";
          ctx.fillText("bloqueado", x, tokenY + 46);
          ctx.restore();
        } else {
          const bw = Math.min(34, stepX * 0.52);
          const bh = Math.max(3, w * maxBarH);
          ctx.save();
          ctx.fillStyle = isSel ? C.x : (w > 0.25 ? C.accent : "rgba(217, 119, 6, 0.58)");
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(x - bw / 2, barBaseY - bh, bw, bh, [5, 5, 0, 0]);
          else ctx.rect(x - bw / 2, barBaseY - bh, bw, bh);
          ctx.fill();

          ctx.fillStyle = C.ink;
          ctx.font = "700 11px 'JetBrains Mono', monospace";
          ctx.textAlign = "center";
          ctx.fillText((w * 100).toFixed(0) + "%", x, barBaseY + 14);
          ctx.restore();
        }
      });

      let topIdx = 0;
      weights.forEach((w, j) => { if (w > weights[topIdx]) topIdx = j; });
      out.innerHTML = `
        <span class="stat-chip">Query: <b style="color:var(--accent)">"${WORDS[sel]}"</b></span>
        <span class="stat-chip good">Mayor peso: <b>"${WORDS[topIdx]}" (${(weights[topIdx] * 100).toFixed(1)}%)</b></span>
        <span class="stat-chip">${EXPLANATIONS[sel]}</span>`;
    }

    function renderAll() {
      renderButtons();
      draw();
    }

    btnMask.onclick = () => {
      causal = !causal;
      btnMask.textContent = causal ? "🔒 Máscara causal: ACTIVADA" : "🔓 Sin máscara (Encoder)";
      btnMask.classList.toggle("primary", causal);
      draw();
    };

    cv.addEventListener("pointerdown", (e) => {
      const r = cv.getBoundingClientRect();
      const px = e.clientX - r.left;
      const padX = 44;
      const stepX = (W - padX * 2) / (WORDS.length - 1);
      const idx = Math.round((px - padX) / stepX);
      if (idx >= 0 && idx < WORDS.length) {
        sel = idx;
        renderAll();
      }
    });

    resizers.push(() => { resize(); draw(); });
    resize();
    renderAll();
  }

  // ============ SLIDE 11: PKM Dirichlet Hyperbola Grid ============
  function initSlide11() {
    const cv = document.getElementById("c21-s11-canvas");
    const slider = document.getElementById("c21-s11-k");
    const kOut = document.getElementById("c21-s11-k-out");
    const out = document.getElementById("c21-s11-out");
    if (!cv || !slider) return;

    const ctx = cv.getContext("2d");
    let W = 420, H = 310;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      W = cv.clientWidth || 420;
      H = Math.max(250, Math.min(330, Math.round(W * 0.74)));
      cv.style.height = H + "px";
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      const K = +slider.value;
      kOut.textContent = K;

      ctx.clearRect(0, 0, W, H);
      const padL = 36, padT = 26, padR = 16, padB = 22;
      const gridSize = Math.min(W - padL - padR, H - padT - padB);
      const cell = gridSize / K;
      const x0 = Math.round((W - gridSize) / 2) + 8;
      const y0 = padT;

      let kept = 0;
      for (let i = 0; i < K; i++) {
        for (let j = 0; j < K; j++) {
          const ok = (i + 1) * (j + 1) <= K;
          if (ok) kept++;
          const cx = x0 + j * cell;
          const cy = y0 + i * cell;
          ctx.fillStyle = ok ? "rgba(37, 99, 235, 0.80)" : "rgba(228, 228, 231, 0.55)";
          ctx.strokeStyle = ok ? "#1d4ed8" : "rgba(24, 24, 27, 0.12)";
          ctx.lineWidth = 1;
          ctx.fillRect(cx + 1, cy + 1, Math.max(2, cell - 2), Math.max(2, cell - 2));
          ctx.strokeRect(cx + 1, cy + 1, Math.max(2, cell - 2), Math.max(2, cell - 2));
        }
      }

      // Draw smooth hyperbola boundary (r * c = K)
      ctx.save();
      ctx.strokeStyle = C.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      let started = false;
      for (let c = 1; c <= K; c += 0.05) {
        const r = K / c;
        if (r <= K) {
          const px = x0 + c * cell;
          const py = y0 + r * cell;
          if (!started) { ctx.moveTo(px, py); started = true; }
          else ctx.lineTo(px, py);
        }
      }
      ctx.stroke();

      ctx.fillStyle = C.muted;
      ctx.font = "600 11px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`eje j (top-${K})`, x0 + gridSize / 2, y0 - 9);
      ctx.save();
      ctx.translate(x0 - 14, y0 + gridSize / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(`eje i (top-${K})`, 0, 0);
      ctx.restore();
      ctx.restore();

      const total = K * K;
      const pct = ((kept / total) * 100).toFixed(1);
      out.innerHTML = `
        <span class="stat-chip good">Candidatos hipérbola: <b>${kept}</b> pares</span>
        <span class="stat-chip">Fuerza bruta $K^2$: <b>${total}</b> (${pct}% evaluado!)</span>`;
      renderDynamicMath(out);
    }

    slider.addEventListener("input", draw);
    resizers.push(() => { resize(); draw(); });
    resize();
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-3");
    linkSymbols("#slide-9");
    initSlide4();
    initSlide6();
    initSlide11();
  });
})();
