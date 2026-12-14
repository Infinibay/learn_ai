// Interactive widgets for Chapter 25: Generar texto y sus límites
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

  // ============ SLIDE 2, 7, 11: Symbol linkers ============
  function initLinkers() {
    linkSymbols("#slide-2");
    linkSymbols("#slide-7");
    linkSymbols("#slide-11");
  }

  // ============ SLIDE 4: Interactive Decoding Playground (Temp, Top-k, Top-p, Min-P) ============
  function initSlide4() {
    const cv = document.getElementById("c25-s4-canvas");
    if (!cv) return;
    const sTemp = document.getElementById("c25-s4-t");
    const sK = document.getElementById("c25-s4-k");
    const sP = document.getElementById("c25-s4-p");
    const sMinP = document.getElementById("c25-s4-minp");
    const oTemp = document.getElementById("c25-s4-t-out");
    const oK = document.getElementById("c25-s4-k-out");
    const oP = document.getElementById("c25-s4-p-out");
    const oMinP = document.getElementById("c25-s4-minp-out");
    const btnRoll = document.getElementById("c25-s4-roll");
    const btnGreedy = document.getElementById("c25-s4-greedy");
    const btnWild = document.getElementById("c25-s4-wild");
    const pickedEl = document.getElementById("c25-s4-picked");
    const infoEl = document.getElementById("c25-s4-info");

    const WORDS = [
      { w: "facturas",   z: 4.10 },
      { w: "pan",        z: 3.65 },
      { w: "medialunas", z: 3.15 },
      { w: "bizcochos",  z: 2.35 },
      { w: "café",       z: 1.70 },
      { w: "helado",     z: 0.75 },
      { w: "tornillos",  z: -0.45 },
      { w: "galaxias",   z: -1.30 },
    ];

    let pickedIdx = -1;
    let history = [];

    const p = new Plot(cv, {
      xmin: 0, xmax: 1, ymin: 0, ymax: 1,
      aspect: 0.62, pad: { l: 22, r: 14, t: 24, b: 44 },
    });

    function computeDist() {
      const temp = +sTemp.value;
      const topK = +sK.value;
      const topP = +sP.value;
      const minP = +sMinP.value;

      const scaled = WORDS.map((d) => d.z / temp);
      const maxZ = Math.max(...scaled);
      const exps = scaled.map((v) => Math.exp(v - maxZ));
      const sumE = exps.reduce((a, b) => a + b, 0);
      const rawProbs = exps.map((e) => e / sumE);
      const pMax = Math.max(...rawProbs);

      // 1) Top-k + Min-P relative threshold (WORDS está ordenado descendente)
      const aliveKM = rawProbs.map((pr, i) => i < topK && pr >= minP * pMax);
      const kmSum = rawProbs.reduce((acc, pr, i) => acc + (aliveKM[i] ? pr : 0), 0) || 1;
      const probsKM = rawProbs.map((pr, i) => (aliveKM[i] ? pr / kmSum : 0));

      // 2) Top-p nucleus sobre sobrevivientes renormalizados (consistente con Slide 11)
      let cum = 0;
      const alive = probsKM.map((pr, i) => {
        if (!aliveKM[i]) return false;
        const keep = topP >= 1.0 || i === 0 || cum <= topP;
        cum += pr;
        return keep;
      });

      const keptSum = probsKM.reduce((acc, pr, i) => acc + (alive[i] ? pr : 0), 0) || 1;
      const finalProbs = probsKM.map((pr, i) => (alive[i] ? pr / keptSum : 0));

      return { rawProbs, finalProbs, alive, keptCount: alive.filter(Boolean).length, pMax };
    }

    function draw() {
      const temp = +sTemp.value;
      const topK = +sK.value;
      const topP = +sP.value;
      const minP = +sMinP.value;
      oTemp.textContent = temp.toFixed(2);
      oK.textContent = topK;
      oP.textContent = topP.toFixed(2);
      oMinP.textContent = minP.toFixed(2);

      const { rawProbs, finalProbs, alive, keptCount } = computeDist();
      const c = p.ctx;
      p.clear();
      const pad = p.pad;
      const plotW = p.W - pad.l - pad.r;
      const plotH = p.H - pad.t - pad.b;
      const bw = plotW / WORDS.length;
      const ymax = Math.max(0.45, ...finalProbs, ...rawProbs) * 1.15;

      c.strokeStyle = C.axis; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(pad.l, p.H - pad.b); c.lineTo(p.W - pad.r, p.H - pad.b); c.stroke();

      WORDS.forEach((d, i) => {
        const isAlive = alive[i];
        const isPicked = i === pickedIdx;
        const val = isAlive ? finalProbs[i] : rawProbs[i];
        const h = (val / ymax) * (plotH - 14);
        const x = pad.l + i * bw + bw * 0.14;
        const w = bw * 0.72;
        const y = p.H - pad.b - h;

        if (!isAlive) {
          c.fillStyle = "rgba(113,113,122,0.18)";
        } else if (isPicked) {
          c.fillStyle = C.y;
        } else {
          c.fillStyle = C.x;
        }

        c.beginPath();
        c.roundRect ? c.roundRect(x, y, w, Math.max(2, h), [6, 6, 0, 0]) : c.rect(x, y, w, Math.max(2, h));
        c.fill();

        if (isPicked && isAlive) {
          c.strokeStyle = "#047857"; c.lineWidth = 2.5; c.stroke();
        }

        c.fillStyle = isAlive ? (isPicked ? C.y : C.ink) : "#a1a1aa";
        c.font = isPicked ? "700 11.5px 'JetBrains Mono', monospace" : "600 10.5px 'JetBrains Mono', monospace";
        c.textAlign = "center";
        c.fillText(isAlive ? (val * 100).toFixed(1) + "%" : "0%", x + w / 2, y - 6);

        c.save();
        c.translate(x + w / 2, p.H - pad.b + 14);
        c.fillStyle = isAlive ? C.ink : "#a1a1aa";
        c.font = isPicked ? "700 11px 'Plus Jakarta Sans', sans-serif" : "600 10.5px 'Plus Jakarta Sans', sans-serif";
        c.textAlign = "center";
        c.fillText(d.w, 0, 0);
        if (!isAlive) {
          const tw = c.measureText(d.w).width;
          c.strokeStyle = "#a1a1aa"; c.lineWidth = 1;
          c.beginPath(); c.moveTo(-tw / 2, -3); c.lineTo(tw / 2, -3); c.stroke();
        }
        c.restore();
      });

      infoEl.innerHTML = `Sobreviven <b>${keptCount} de 8</b> palabras (Top-k=${topK}, Top-p=${topP.toFixed(2)}, Min-P=${minP.toFixed(2)}).`;
      if (pickedIdx >= 0) {
        const recent = history.slice(-4).map((w) => `<code>${w}</code>`).join(" · ");
        pickedEl.innerHTML = `<span class="stat-chip good">🎲 Salió: <b>"${WORDS[pickedIdx].w}"</b></span>
          <span class="stat-chip">Últimas: ${recent}</span>`;
      } else {
        pickedEl.innerHTML = `<span class="stat-chip">Apretá <b>🎲 Samplear</b> para sortear una palabra con estos filtros.</span>`;
      }
    }

    function sample() {
      const { finalProbs } = computeDist();
      const r = Math.random();
      let acc = 0;
      let chosen = 0;
      for (let i = 0; i < finalProbs.length; i++) {
        acc += finalProbs[i];
        if (r <= acc) { chosen = i; break; }
      }
      pickedIdx = chosen;
      history.push(WORDS[chosen].w);
      if (history.length > 12) history.shift();
      draw();
    }

    [sTemp, sK, sP, sMinP].forEach((el) => el.addEventListener("input", () => { pickedIdx = -1; draw(); }));
    btnRoll.onclick = sample;
    btnGreedy.onclick = () => { sTemp.value = "0.1"; sK.value = "1"; sP.value = "1.0"; sMinP.value = "0.0"; sample(); };
    btnWild.onclick = () => { sTemp.value = "2.2"; sK.value = "8"; sP.value = "1.0"; sMinP.value = "0.0"; sample(); };

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 5: Speculative Decoding Interactive Simulator ============
  function initSlide5() {
    const cv = document.getElementById("c25-s5-canvas");
    if (!cv) return;
    const sGamma = document.getElementById("c25-s5-gamma");
    const oGamma = document.getElementById("c25-s5-gamma-out");
    const btnStep = document.getElementById("c25-s5-step");
    const out = document.getElementById("c25-s5-out");

    const STEPS = [
      { tok: "para",  q: 0.72, p: 0.78 },
      { tok: "calcular", q: 0.65, p: 0.68 },
      { tok: "el",    q: 0.80, p: 0.74 },
      { tok: "costo", q: 0.58, p: 0.34 },
      { tok: "total", q: 0.61, p: 0.59 },
      { tok: "exacto", q: 0.52, p: 0.25 },
    ];
    let simSeed = 0;

    const p = new Plot(cv, {
      xmin: 0, xmax: 1, ymin: 0, ymax: 1,
      aspect: 0.56, pad: { l: 38, r: 14, t: 24, b: 38 },
    });

    function draw() {
      const gamma = +sGamma.value;
      oGamma.textContent = gamma;
      const slice = STEPS.slice(0, gamma);

      // Deterministic pseudo-random draws per step+seed so UI stays lively
      let accepted = 0;
      let rejectedAt = -1;
      const statuses = slice.map((st, idx) => {
        if (rejectedAt >= 0) return "skipped";
        const u = ((Math.sin((idx + 1) * 12.9898 + simSeed * 78.233) * 43758.5453) % 1 + 1) % 1;
        const accP = Math.min(1.0, st.p / st.q);
        if (u <= accP) {
          accepted++;
          return "accepted";
        } else {
          rejectedAt = idx;
          return "rejected";
        }
      });
      const bonus = rejectedAt === -1 ? 1 : 1; // always get 1 target correction/bonus token!
      const totalProduced = accepted + bonus;

      const c = p.ctx;
      p.clear();
      const pad = p.pad;
      const plotW = p.W - pad.l - pad.r;
      const plotH = p.H - pad.t - pad.b;

      [0, 0.25, 0.5, 0.75, 1.0].forEach((v) => {
        const py = p.H - pad.b - v * plotH;
        c.strokeStyle = v === 0 ? C.axis : C.grid; c.lineWidth = v === 0 ? 1.4 : 1;
        c.beginPath(); c.moveTo(pad.l, py); c.lineTo(p.W - pad.r, py); c.stroke();
        c.fillStyle = C.text; c.font = "10px 'JetBrains Mono', monospace"; c.textAlign = "right";
        c.fillText((v * 100).toFixed(0) + "%", pad.l - 5, py + 4);
      });

      const gw = plotW / gamma;
      slice.forEach((st, i) => {
        const cx = pad.l + i * gw + gw * 0.5;
        const bw = Math.min(28, gw * 0.32);
        const hQ = st.q * plotH;
        const hP = st.p * plotH;
        const stFlag = statuses[i];

        c.globalAlpha = stFlag === "skipped" ? 0.3 : 1.0;
        c.fillStyle = C.x;
        c.fillRect(cx - bw - 1, p.H - pad.b - hQ, bw, hQ);
        c.fillStyle = stFlag === "rejected" ? C.e : C.y;
        c.fillRect(cx + 1, p.H - pad.b - hP, bw, hP);
        c.globalAlpha = 1.0;

        const tag = stFlag === "accepted" ? "✓" : (stFlag === "rejected" ? "✗→p" : "—");
        c.fillStyle = stFlag === "accepted" ? C.y : (stFlag === "rejected" ? C.e : "#a1a1aa");
        c.font = "700 11px 'JetBrains Mono', monospace"; c.textAlign = "center";
        c.fillText(tag, cx, p.H - pad.b - Math.max(hQ, hP) - 6);

        c.fillStyle = C.ink; c.font = "600 10.5px 'Plus Jakarta Sans', sans-serif";
        c.fillText(st.tok, cx, p.H - pad.b + 16);
      });

      c.fillStyle = C.ink; c.font = "600 11px 'Plus Jakarta Sans', sans-serif"; c.textAlign = "left";
      c.fillText("Azul = Draft q(x) · Verde/Rojo = Target p(x)", pad.l + 4, pad.t - 6);

      const alphaAvg = 0.78;
      const expTok = (1 - Math.pow(alphaAvg, gamma + 1)) / (1 - alphaAvg);
      out.innerHTML = `<span class="stat-chip good">En esta ronda: <b>${totalProduced} tokens</b> en 1 pase Target</span>
        <span class="stat-chip">Media esperada ($\\alpha=0.78$): <b>${expTok.toFixed(2)} tok/ronda</b></span>`;
      renderDynamicMath(out);
    }

    sGamma.addEventListener("input", draw);
    btnStep.onclick = () => { simSeed++; draw(); };
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 6: Test-Time Compute Scaling ============
  function initSlide6() {
    const cv = document.getElementById("c25-s6-canvas");
    if (!cv) return;
    const sN = document.getElementById("c25-s6-n");
    const oN = document.getElementById("c25-s6-n-out");
    const out = document.getElementById("c25-s6-out");

    const p = new Plot(cv, {
      xmin: 1, xmax: 64, ymin: 0.25, ymax: 0.96,
      xlabel: "Muestras N en inferencia", ylabel: "Precisión esperada",
      aspect: 0.56, pad: { l: 48, r: 16, t: 20, b: 36 },
    });

    function draw() {
      const N = +sN.value;
      oN.textContent = N;

      const accPass1 = () => 0.34;
      const accMaj = (n) => 0.34 + 0.28 * (1 - Math.exp(-0.08 * (n - 1)));
      const accORM = (n) => 0.34 + 0.38 * (1 - Math.exp(-0.10 * (n - 1)));
      const accPRM = (n) => 0.34 + 0.50 * (1 - Math.exp(-0.12 * (n - 1)));

      p.clear(); p.axes(16, 0.2);
      p.curve(accPass1, "#71717a", 2.0);
      p.curve(accMaj, C.w, 2.5);
      p.curve(accORM, C.x, 2.8);
      p.curve(accPRM, C.y, 3.0);

      p.dot(N, accMaj(N), C.w, 6);
      p.dot(N, accORM(N), C.x, 6);
      p.dot(N, accPRM(N), C.y, 6);

      p.label("PRM Tree", p.X(38), p.Y(accPRM(38)) - 10, C.y, "left", 10.5);
      p.label("Best-of-N (ORM)", p.X(34), p.Y(accORM(34)) + 14, C.x, "left", 10.5);
      p.label("Majority Vote", p.X(36), p.Y(accMaj(36)) + 14, C.w, "left", 10.5);
      p.label("Pass@1", p.X(42), p.Y(0.34) - 8, "#71717a", "left", 10.5);

      out.innerHTML = `<span class="stat-chip">Maj@${N}: <b>${(accMaj(N) * 100).toFixed(0)}%</b></span>
        <span class="stat-chip">ORM: <b>${(accORM(N) * 100).toFixed(0)}%</b></span>
        <span class="stat-chip good">PRM: <b>${(accPRM(N) * 100).toFixed(0)}%</b></span>`;
    }

    sN.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 8: Hallucinations Expected Score Bar Chart ============
  function initSlide8() {
    const cv = document.getElementById("c25-s8-canvas");
    if (!cv) return;
    const btns = document.querySelectorAll("#c25-s8-mode button");
    const out = document.getElementById("c25-s8-out");
    let mode = "std";

    const p = new Plot(cv, {
      xmin: 0, xmax: 1, ymin: -1.5, ymax: 1.0,
      aspect: 0.56, pad: { l: 48, r: 18, t: 24, b: 40 },
    });

    function draw() {
      const eGuess = mode === "std" ? 0.25 : -1.25;
      const eAbstain = 0.0;

      const c = p.ctx;
      p.clear();
      const pad = p.pad;
      const plotW = p.W - pad.l - pad.r;
      const plotH = p.H - pad.t - pad.b;

      const yMin = -1.6, yMax = 0.7;
      const toY = (v) => p.H - pad.b - ((v - yMin) / (yMax - yMin)) * plotH;
      const y0 = toY(0);

      [-1.5, -1.0, -0.5, 0, 0.5].forEach((v) => {
        const py = toY(v);
        c.strokeStyle = v === 0 ? C.axis : C.grid;
        c.lineWidth = v === 0 ? 1.6 : 1;
        c.beginPath(); c.moveTo(pad.l, py); c.lineTo(p.W - pad.r, py); c.stroke();
        c.fillStyle = C.text; c.font = "11px 'JetBrains Mono', monospace"; c.textAlign = "right";
        c.fillText((v > 0 ? "+" : "") + v.toFixed(1), pad.l - 6, py + 4);
      });

      const items = [
        { lbl: "Adivinar (alucinar)", v: eGuess, col: eGuess > 0 ? C.w : C.e },
        { lbl: 'Decir "No sé"', v: eAbstain, col: C.y },
      ];
      const bw = Math.min(120, plotW * 0.3);
      items.forEach((it, i) => {
        const cx = pad.l + plotW * (i === 0 ? 0.3 : 0.72);
        const yv = toY(it.v);
        const top = Math.min(y0, yv);
        const h = Math.max(4, Math.abs(yv - y0));

        c.fillStyle = it.col;
        c.beginPath();
        c.roundRect ? c.roundRect(cx - bw / 2, top, bw, h, 6) : c.rect(cx - bw / 2, top, bw, h);
        c.fill();

        c.fillStyle = C.ink; c.font = "700 13px 'JetBrains Mono', monospace"; c.textAlign = "center";
        const lblY = it.v >= 0 ? top - 8 : top + h + 16;
        c.fillText((it.v > 0 ? "+" : "") + it.v.toFixed(2) + " pts", cx, lblY);

        c.fillStyle = "#52525b"; c.font = "600 12px 'Plus Jakarta Sans', sans-serif";
        c.fillText(it.lbl, cx, p.H - pad.b + 24);
      });

      if (mode === "std") {
        out.className = "stat-chip warn";
        out.innerHTML = `⚠️ <b>Gana alucinar (+0.25 &gt; 0.00):</b> la matemática premia inventar cuando no sabe!`;
      } else {
        out.className = "stat-chip good";
        out.innerHTML = `✅ <b>Gana decir "No sé" (0.00 &gt; −1.25):</b> ahora al modelo le conviene abstenerse si duda.`;
      }
    }

    btns.forEach((btn) => {
      btn.onclick = () => {
        mode = btn.dataset.mode;
        btns.forEach((b) => b.classList.toggle("primary", b === btn));
        draw();
      };
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 10: Split Conformal Prediction Quantile ============
  function initSlide10() {
    const cv = document.getElementById("c25-s10-canvas");
    if (!cv) return;
    const sAlpha = document.getElementById("c25-s10-alpha");
    const oAlpha = document.getElementById("c25-s10-alpha-out");
    const out = document.getElementById("c25-s10-out");

    // 20 sorted nonconformity calibration scores s_i = 1 - p(y_i | x_i)
    const SCORES = [
      0.02, 0.04, 0.05, 0.07, 0.09, 0.11, 0.13, 0.15, 0.18, 0.21,
      0.24, 0.28, 0.32, 0.37, 0.42, 0.49, 0.56, 0.64, 0.75, 0.88,
    ];

    const p = new Plot(cv, {
      xmin: 0, xmax: 1, ymin: 0, ymax: 1,
      aspect: 0.56, pad: { l: 42, r: 16, t: 24, b: 36 },
    });

    function draw() {
      const alpha = +sAlpha.value;
      oAlpha.textContent = alpha.toFixed(2);

      const n = SCORES.length;
      const k = Math.min(n, Math.ceil((n + 1) * (1 - alpha)));
      const qHat = SCORES[k - 1];
      const avgSetSize = (1 + (1 - alpha) * 1.4).toFixed(2);

      const c = p.ctx;
      p.clear();
      const pad = p.pad;
      const plotW = p.W - pad.l - pad.r;
      const plotH = p.H - pad.t - pad.b;

      [0, 0.25, 0.5, 0.75, 1.0].forEach((v) => {
        const py = p.H - pad.b - v * plotH;
        c.strokeStyle = v === 0 ? C.axis : C.grid; c.lineWidth = v === 0 ? 1.4 : 1;
        c.beginPath(); c.moveTo(pad.l, py); c.lineTo(p.W - pad.r, py); c.stroke();
        c.fillStyle = C.text; c.font = "10px 'JetBrains Mono', monospace"; c.textAlign = "right";
        c.fillText(v.toFixed(2), pad.l - 5, py + 4);
      });

      const gw = plotW / n;
      SCORES.forEach((s, i) => {
        const x = pad.l + i * gw + gw * 0.15;
        const w = gw * 0.7;
        const h = s * plotH;
        const inside = i + 1 <= k;
        c.fillStyle = i + 1 === k ? C.w : (inside ? C.x : "rgba(225,29,72,0.45)");
        c.fillRect(x, p.H - pad.b - h, w, h);
      });

      const pyQ = p.H - pad.b - qHat * plotH;
      c.save();
      c.strokeStyle = C.w; c.lineWidth = 2; c.setLineDash([6, 4]);
      c.beginPath(); c.moveTo(pad.l, pyQ); c.lineTo(p.W - pad.r, pyQ); c.stroke();
      c.restore();

      c.fillStyle = C.w; c.font = "700 11.5px 'JetBrains Mono', monospace"; c.textAlign = "left";
      c.fillText(`q̂ = s_(${k}) = ${qHat.toFixed(2)}`, pad.l + 6, pyQ - 6);

      c.fillStyle = "#52525b"; c.font = "600 11px 'Plus Jakarta Sans', sans-serif"; c.textAlign = "center";
      c.fillText("20 ejemplos de calibración ordenados (s_1 ... s_20)", pad.l + plotW * 0.5, p.H - 10);

      out.innerHTML = `<span class="stat-chip good">Cobertura $\\ge$ <b>${Math.round((1 - alpha) * 100)}%</b> ($\\hat{q}=${qHat.toFixed(2)}$)</span>
        <span class="stat-chip">Tamaño medio $|\\mathcal{C}(x_\\star)|\\approx$ <b>${avgSetSize}</b></span>`;
      renderDynamicMath(out);
    }

    sAlpha.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  document.addEventListener("aim:ready", () => {
    initLinkers();
    initSlide4();
    initSlide5();
    initSlide6();
    initSlide8();
    initSlide10();
  });
})();
