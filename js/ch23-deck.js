// Interactive widgets for Chapter 23: Entrenar un LLM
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

  // ============ SLIDE 2: Scaling Laws (Log-Log vs Linear) ============
  function initSlide2() {
    linkSymbols("#slide-2");
    const cv = document.getElementById("c23-s2-canvas");
    if (!cv) return;
    const btnLog = document.getElementById("c23-s2-log");
    const btnLin = document.getElementById("c23-s2-lin");
    const out = document.getElementById("c23-s2-out");
    let mode = "log";

    const models = [
      { lbl: "100M", N: 1e8 },
      { lbl: "500M", N: 5e8 },
      { lbl: "1B", N: 1e9 },
      { lbl: "7B", N: 7e9 },
      { lbl: "70B", N: 7e10 },
    ];
    const L0 = 1.69;
    const excess = (N) => 406.4 * Math.pow(N, -0.34);

    const p = new Plot(cv, {
      xmin: 7.8, xmax: 11.1, ymin: -1.3, ymax: 0.1,
      xlabel: "log₁₀(N)", ylabel: "log₁₀(L - L₀)", aspect: 0.48,
      pad: { l: 48, r: 18, t: 18, b: 34 },
    });

    function draw() {
      if (mode === "log") {
        p.xmin = 7.7; p.xmax = 11.2; p.ymin = -1.35; p.ymax = 0.05;
        p.xlabel = "log₁₀(Parámetros N)"; p.ylabel = "log₁₀(L - L₀)";
        p.clear(); p.axes(1, 0.4);
        p.curve((lx) => Math.log10(406.4) - 0.34 * lx, C.x, 3);
        models.forEach((m, i) => {
          const lx = Math.log10(m.N);
          const ly = Math.log10(excess(m.N));
          const isBig = i >= 3;
          p.dot(lx, ly, isBig ? C.y : C.w, isBig ? 7 : 6);
          p.label(m.lbl, p.X(lx) + (i === 4 ? -28 : 8), p.Y(ly) - 8, isBig ? C.y : C.ink, "left", 11);
        });
        out.className = "stat-chip good";
        out.innerHTML = `📐 <b>En log-log es una recta perfecta:</b> pendiente = −α = −0.34. Podés extrapolar 7B y 70B!`;
      } else {
        p.xmin = 0; p.xmax = 75; p.ymin = 1.65; p.ymax = 2.65;
        p.xlabel = "Parámetros N (Billions)"; p.ylabel = "Loss L(N)";
        p.clear(); p.axes(15, 0.2);
        p.segment(0, L0, 75, L0, C.e, 1.6, [5, 4]);
        p.label("L₀ = 1.69 (piso irreducible)", p.X(22), p.Y(L0) - 6, C.e, "left", 11);
        p.curve((nB) => nB < 0.08 ? NaN : L0 + excess(nB * 1e9), C.x, 3);
        models.forEach((m, i) => {
          const nB = m.N / 1e9;
          const y = L0 + excess(m.N);
          const isBig = i >= 3;
          p.dot(nB, y, isBig ? C.y : C.w, isBig ? 7 : 5.5);
          if (i === 0 || i === 3 || i === 4) {
            p.label(m.lbl, p.X(nB) + (i === 4 ? -24 : 8), p.Y(y) - 8, isBig ? C.y : C.ink, "left", 11);
          }
        });
        out.className = "stat-chip";
        out.innerHTML = `📈 <b>En escala lineal:</b> los modelos chicos quedan aplastados a la izquierda y cuesta extrapolar.`;
      }
    }

    btnLog.onclick = () => {
      mode = "log";
      btnLog.classList.add("primary"); btnLin.classList.remove("primary");
      draw();
    };
    btnLin.onclick = () => {
      mode = "lin";
      btnLin.classList.add("primary"); btnLog.classList.remove("primary");
      draw();
    };

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 4: Interactive Compute & VRAM Calculator ============
  function initSlide4() {
    const cv = document.getElementById("c23-s4-canvas");
    if (!cv) return;
    const slider = document.getElementById("c23-s4-n");
    const nOut = document.getElementById("c23-s4-n-out");
    const statsEl = document.getElementById("c23-s4-stats");
    const gpuEl = document.getElementById("c23-s4-gpu");
    const precBtns = document.querySelectorAll("#c23-s4-prec button");

    let prec = "bf16";
    const BYTES = { fp32: 4, bf16: 2, int8: 1, int4: 0.5 };

    const p = new Plot(cv, {
      xmin: 0, xmax: 1, ymin: 0, ymax: 1,
      aspect: 0.64, pad: { l: 48, r: 18, t: 24, b: 44 },
    });

    function fmtParams(nM) {
      return nM >= 1000 ? (nM / 1000).toFixed(1) + "B" : Math.round(nM) + "M";
    }
    function fmtTokens(tB) {
      return tB >= 1000 ? (tB / 1000).toFixed(2) + "T" : tB.toFixed(0) + "B";
    }
    function fmtGB(gb) {
      return gb >= 100 ? gb.toFixed(0) + " GB" : gb.toFixed(1) + " GB";
    }

    function draw() {
      const nM = Math.pow(10, +slider.value);
      const nB = nM / 1000;
      nOut.textContent = fmtParams(nM);

      const b = BYTES[prec];
      const wGB = nB * b;

      let segsInf, segsTrain, trainLabel;
      if (prec === "fp32") {
        segsInf = [{ v: wGB, c: C.x, name: "Pesos FP32" }];
        segsTrain = [
          { v: nB * 4, c: C.x, name: "Pesos" },
          { v: nB * 4, c: C.w, name: "Grads" },
          { v: nB * 8, c: C.b, name: "AdamW (m,v)" },
        ];
        trainLabel = "Entrenar (FP32)";
      } else if (prec === "bf16") {
        segsInf = [{ v: wGB, c: C.x, name: "Pesos BF16" }];
        segsTrain = [
          { v: nB * 2, c: C.x, name: "Pesos" },
          { v: nB * 2, c: C.w, name: "Grads" },
          { v: nB * 4, c: C.yh, name: "Master FP32" },
          { v: nB * 8, c: C.b, name: "AdamW (m,v)" },
        ];
        trainLabel = "Entrenar (BF16+AdamW)";
      } else {
        segsInf = [{ v: wGB, c: C.y, name: `Pesos ${prec.toUpperCase()}` }];
        segsTrain = [
          { v: wGB, c: C.y, name: "Pesos congelados" },
          { v: nB * 0.25, c: C.w, name: "LoRA + Grads" },
          { v: nB * 0.4, c: C.b, name: "AdamW (LoRA)" },
        ];
        trainLabel = `QLoRA (${prec.toUpperCase()})`;
      }

      const totInf = segsInf.reduce((a, s) => a + s.v, 0);
      const totTrain = segsTrain.reduce((a, s) => a + s.v, 0);
      const ymax = Math.max(totTrain, totInf) * 1.22;

      const c = p.ctx;
      p.clear();
      const pad = p.pad;
      const plotH = p.H - pad.t - pad.b;
      const plotW = p.W - pad.l - pad.r;

      c.strokeStyle = C.axis; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(pad.l, p.H - pad.b); c.lineTo(p.W - pad.r, p.H - pad.b); c.stroke();

      [24, 80].forEach((gb) => {
        if (gb < ymax * 0.96 && gb > ymax * 0.08) {
          const py = p.H - pad.b - (gb / ymax) * plotH;
          c.save();
          c.strokeStyle = gb === 24 ? "rgba(5,150,105,0.45)" : "rgba(225,29,72,0.4)";
          c.setLineDash([5, 4]); c.lineWidth = 1.3;
          c.beginPath(); c.moveTo(pad.l, py); c.lineTo(p.W - pad.r, py); c.stroke();
          c.restore();
          c.fillStyle = gb === 24 ? C.y : C.e;
          c.font = "600 10.5px 'JetBrains Mono', monospace";
          c.textAlign = "right";
          c.fillText(gb === 24 ? "RTX 4090 (24 GB)" : "H100 (80 GB)", p.W - pad.r, py - 4);
        }
      });

      function drawStack(cx, bw, segs, title, total) {
        let curY = p.H - pad.b;
        segs.forEach((s) => {
          const h = (s.v / ymax) * plotH;
          curY -= h;
          c.fillStyle = s.c;
          c.beginPath();
          c.roundRect ? c.roundRect(cx - bw / 2, curY + 1, bw, Math.max(2, h - 1.5), 4) : c.rect(cx - bw / 2, curY + 1, bw, Math.max(2, h - 1.5));
          c.fill();
          if (h > 18) {
            c.fillStyle = "#ffffff";
            c.font = "600 10.5px 'Plus Jakarta Sans', sans-serif";
            c.textAlign = "center";
            c.fillText(s.name, cx, curY + h / 2 + 4);
          }
        });
        c.fillStyle = C.ink;
        c.font = "700 13px 'JetBrains Mono', monospace";
        c.textAlign = "center";
        c.fillText(fmtGB(total), cx, curY - 7);
        c.fillStyle = "#52525b";
        c.font = "600 12px 'Plus Jakarta Sans', sans-serif";
        c.fillText(title, cx, p.H - pad.b + 18);
      }

      const bw = Math.min(115, plotW * 0.3);
      drawStack(pad.l + plotW * 0.27, bw, segsInf, `Inferencia (${prec.toUpperCase()})`, totInf);
      drawStack(pad.l + plotW * 0.73, bw, segsTrain, trainLabel, totTrain);

      const chinTokB = 20 * nB;
      const flops = 6 * (nB * 1e9) * (chinTokB * 1e9);
      const exp = Math.floor(Math.log10(flops));
      const mant = (flops / Math.pow(10, exp)).toFixed(1);

      statsEl.innerHTML = `<span class="stat-chip">Chinchilla D<sub>opt</sub>: <b>${fmtTokens(chinTokB)} tokens</b></span>
        <span class="stat-chip">Cómputo 6ND: <b>${mant}×10<sup>${exp}</sup> FLOPs</b></span>`;

      const gpus24 = Math.ceil((totInf * 1.15) / 24);
      const gpus80Train = Math.ceil((totTrain * 1.2) / 80);
      gpuEl.innerHTML = `<span class="stat-chip ${totInf <= 20 ? "good" : ""}">Inferencia: <b>${gpus24}× RTX 4090 (24 GB)</b></span>
        <span class="stat-chip ${totTrain <= 65 ? "good" : "warn"}">Entrenar: <b>${gpus80Train}× H100 (80 GB)</b></span>`;
    }

    slider.addEventListener("input", draw);
    precBtns.forEach((btn) => {
      btn.onclick = () => {
        prec = btn.dataset.prec;
        precBtns.forEach((b) => b.classList.toggle("primary", b === btn));
        draw();
      };
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 6: KV Cache Growth (MHA vs GQA vs MLA with Batch B) ============
  function initSlide6() {
    linkSymbols("#slide-6");
    const cv = document.getElementById("c23-s6-canvas");
    if (!cv) return;
    const slider = document.getElementById("c23-s6-t");
    const tOut = document.getElementById("c23-s6-t-out");
    const bBtns = document.querySelectorAll("#c23-s6-batch button");
    const out = document.getElementById("c23-s6-out");
    let B = 1;

    const kvMHA = (tK) => (2 * 32 * 32 * 128 * (tK * 1024) * B * 2) / (1024 ** 3);
    const kvGQA = (tK) => (2 * 32 * 8 * 128 * (tK * 1024) * B * 2) / (1024 ** 3);
    const kvMLA = (tK) => (32 * (512 + 64) * (tK * 1024) * B * 2) / (1024 ** 3);

    const p = new Plot(cv, {
      xmin: 0, xmax: 132, ymin: 0, ymax: 72,
      xlabel: "Contexto T (miles de tokens)", ylabel: "KV Cache (GB)",
      aspect: 0.48, pad: { l: 50, r: 16, t: 16, b: 34 },
    });

    function draw() {
      const tK = +slider.value;
      tOut.textContent = tK + "K";
      const mhaGB = kvMHA(tK);
      const gqaGB = kvGQA(tK);
      const mlaGB = kvMLA(tK);

      p.ymax = Math.max(72, kvMHA(128) * 1.12);
      p.clear(); p.axes(32, Math.max(16, Math.round(p.ymax / 4)));
      p.segment(0, 14, 132, 14, C.w, 1.6, [5, 4]);
      p.label("Pesos 7B (14 GB)", p.X(4), p.Y(14) - 6, C.w, "left", 10.5);

      p.curve(kvMHA, C.e, 2.8);
      p.curve(kvGQA, C.x, 2.8);
      p.curve(kvMLA, C.y, 2.8);
      p.segment(tK, 0, tK, mhaGB, "rgba(24,24,27,0.22)", 1.5, [3, 3]);
      p.dot(tK, mhaGB, C.e, 6);
      p.dot(tK, gqaGB, C.x, 6);
      p.dot(tK, mlaGB, C.y, 6);

      p.label("MHA (32 KV)", p.X(64), p.Y(kvMHA(64)) - 12, C.e, "left", 10.5);
      p.label("GQA (8 KV)", p.X(72), p.Y(kvGQA(72)) - 10, C.x, "left", 10.5);
      p.label("MLA (~14× menos)", p.X(72), p.Y(kvMLA(72)) + 14, C.y, "left", 10.5);

      out.innerHTML = `<span class="stat-chip warn">MHA: <b>${mhaGB.toFixed(1)} GB</b></span>
        <span class="stat-chip">GQA: <b>${gqaGB.toFixed(1)} GB</b></span>
        <span class="stat-chip good">MLA: <b>${mlaGB.toFixed(1)} GB</b></span>`;
    }

    slider.addEventListener("input", draw);
    bBtns.forEach((btn) => {
      btn.onclick = () => {
        B = +btn.dataset.b;
        bBtns.forEach((b) => b.classList.toggle("primary", b === btn));
        draw();
      };
    });
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 8: Quantization Lab (INT8, FP8, INT4) ============
  function initSlide8() {
    linkSymbols("#slide-8");
    const cv = document.getElementById("c23-s8-canvas");
    if (!cv) return;
    const btns = document.querySelectorAll("#c23-s8-bits button");
    const out = document.getElementById("c23-s8-out");
    let bits = "int8";

    const W = [-0.95, -0.42, -0.18, 0.05, 0.27, 0.51, 0.88, 1.27];
    const META = {
      fp16: { qmax: 2048, col: C.x, label: "FP16", tokS: 71 },
      fp8:  { qmax: 448,  col: C.b, label: "FP8 E4M3", tokS: 142 },
      int8: { qmax: 127,  col: C.y, label: "INT8", tokS: 142 },
      int4: { qmax: 7,    col: C.w, label: "INT4", tokS: 250 },
    };

    const p = new Plot(cv, {
      xmin: 0, xmax: 1, ymin: 0, ymax: 1,
      aspect: 0.50, pad: { l: 42, r: 16, t: 24, b: 36 },
    });

    function roundFP8_E4M3(v) {
      if (v === 0) return 0;
      const sign = v < 0 ? -1 : 1;
      const av = Math.min(Math.abs(v), 448.0);
      if (av < Math.pow(2, -6)) {
        const m = Math.round(av / Math.pow(2, -9));
        return sign * m * Math.pow(2, -9);
      }
      let e = Math.min(Math.floor(Math.log2(av)), 8);
      let base = Math.pow(2, e);
      let m = Math.round((av / base - 1.0) * 8.0);
      if (m === 8) {
        e += 1;
        m = 0;
        base = Math.pow(2, e);
      }
      if (e === 8 && m > 6) m = 6;
      return sign * base * (1.0 + m / 8.0);
    }

    function quantizeVal(x, qmax, isFp8) {
      const amax = Math.max(...W.map(Math.abs));
      const s = amax / qmax;
      if (isFp8) return roundFP8_E4M3(x / s) * s;
      const q = Math.max(-qmax, Math.min(qmax, Math.round(x / s)));
      return q * s;
    }

    function draw() {
      const cfg = META[bits];
      const Wq = W.map((v) => (bits === "fp16" ? v : quantizeVal(v, cfg.qmax, bits === "fp8")));
      let mse = 0;
      for (let i = 0; i < W.length; i++) mse += (W[i] - Wq[i]) ** 2;
      const rmse = Math.sqrt(mse / W.length);

      const c = p.ctx;
      p.clear();
      const pad = p.pad;
      const plotW = p.W - pad.l - pad.r;
      const plotH = p.H - pad.t - pad.b;

      const yMin = -1.2, yMax = 1.5;
      const toY = (v) => p.H - pad.b - ((v - yMin) / (yMax - yMin)) * plotH;
      const y0 = toY(0);

      [-1.0, -0.5, 0, 0.5, 1.0, 1.5].forEach((v) => {
        const py = toY(v);
        c.strokeStyle = v === 0 ? C.axis : C.grid;
        c.lineWidth = v === 0 ? 1.4 : 1;
        c.beginPath(); c.moveTo(pad.l, py); c.lineTo(p.W - pad.r, py); c.stroke();
        c.fillStyle = C.text; c.font = "10.5px 'JetBrains Mono', monospace"; c.textAlign = "right";
        c.fillText(v.toFixed(1), pad.l - 6, py + 4);
      });

      const gw = plotW / W.length;
      W.forEach((v, i) => {
        const cx = pad.l + i * gw + gw * 0.5;
        const bw = gw * 0.34;
        const yOrig = toY(v);
        c.fillStyle = "rgba(37,99,235,0.28)";
        c.fillRect(cx - bw - 1, Math.min(y0, yOrig), bw, Math.max(2, Math.abs(yOrig - y0)));

        const yQ = toY(Wq[i]);
        c.fillStyle = cfg.col;
        c.fillRect(cx + 1, Math.min(y0, yQ), bw, Math.max(2, Math.abs(yQ - y0)));

        c.fillStyle = C.text; c.font = "10px 'JetBrains Mono', monospace"; c.textAlign = "center";
        c.fillText(`w${i}`, cx, p.H - pad.b + 16);
      });

      c.fillStyle = C.ink; c.font = "600 11px 'Plus Jakarta Sans', sans-serif"; c.textAlign = "left";
      const kind = bits === "fp8" ? "FP8 E4M3 (escala amax/448 + flotante)" : (bits === "fp16" ? "FP16" : `${cfg.label} (grilla entera)`);
      c.fillText(`Azul claro = original · Color = ${kind}`, pad.l + 4, pad.t - 6);

      out.innerHTML = `<span class="stat-chip ${rmse < 0.03 ? "good" : "warn"}">RMSE $\\|\\mathbf{w}-\\hat{\\mathbf{w}}\\|$: <b>${rmse.toFixed(4)}</b></span>
        <span class="stat-chip good">Decode (7B en 4090): <b>~${cfg.tokS} tok/s</b></span>`;
      renderDynamicMath(out);
    }

    btns.forEach((btn) => {
      btn.onclick = () => {
        bits = btn.dataset.bits;
        btns.forEach((b) => b.classList.toggle("primary", b === btn));
        draw();
      };
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 11 & 12: Symbol linkers ============
  function initLinkers() {
    linkSymbols("#slide-11");
    linkSymbols("#slide-12");
  }

  // ============ SLIDE 13: RLHF vs DPO vs GRPO ============
  function initSlide13() {
    const cv = document.getElementById("c23-s13-canvas");
    if (!cv) return;
    const btns = document.querySelectorAll("#c23-s13-mode button");
    const out = document.getElementById("c23-s13-out");
    let mode = "grpo";

    const p = new Plot(cv, {
      xmin: 0, xmax: 1, ymin: 0, ymax: 1,
      aspect: 0.56, pad: { l: 42, r: 16, t: 24, b: 40 },
    });

    function draw() {
      const c = p.ctx;
      p.clear();
      const pad = p.pad;
      const plotW = p.W - pad.l - pad.r;
      const plotH = p.H - pad.t - pad.b;

      if (mode === "grpo") {
        const rewards = [0.2, 0.9, 0.1, 0.85, 0.05, 0.75];
        const mean = rewards.reduce((a, b) => a + b, 0) / rewards.length;
        const std = Math.sqrt(rewards.reduce((a, r) => a + (r - mean) ** 2, 0) / rewards.length);
        const advs = rewards.map((r) => (r - mean) / (std + 1e-8));

        const yMin = -1.6, yMax = 1.6;
        const toY = (v) => p.H - pad.b - ((v - yMin) / (yMax - yMin)) * plotH;
        const y0 = toY(0);

        [-1.5, -0.75, 0, 0.75, 1.5].forEach((v) => {
          const py = toY(v);
          c.strokeStyle = v === 0 ? C.axis : C.grid;
          c.lineWidth = v === 0 ? 1.5 : 1;
          c.beginPath(); c.moveTo(pad.l, py); c.lineTo(p.W - pad.r, py); c.stroke();
          c.fillStyle = C.text; c.font = "10.5px 'JetBrains Mono', monospace"; c.textAlign = "right";
          c.fillText((v > 0 ? "+" : "") + v.toFixed(1), pad.l - 6, py + 4);
        });

        const bw = plotW / advs.length;
        advs.forEach((a, i) => {
          const cx = pad.l + i * bw + bw * 0.5;
          const w = bw * 0.6;
          const yv = toY(a);
          const top = Math.min(y0, yv);
          const h = Math.max(3, Math.abs(yv - y0));
          c.fillStyle = a >= 0 ? C.y : C.e;
          c.beginPath();
          c.roundRect ? c.roundRect(cx - w / 2, top, w, h, 4) : c.rect(cx - w / 2, top, w, h);
          c.fill();
          c.fillStyle = C.ink; c.font = "700 10.5px 'JetBrains Mono', monospace"; c.textAlign = "center";
          c.fillText((a >= 0 ? "+" : "") + a.toFixed(2), cx, a >= 0 ? top - 5 : top + h + 13);
          c.fillStyle = "#52525b"; c.font = "600 11px 'Plus Jakarta Sans', sans-serif";
          c.fillText(`y${i + 1} (r=${rewards[i]})`, cx, p.H - pad.b + 18);
        });

        out.innerHTML = `<span class="stat-chip good"><b>GRPO:</b> 0 red crítico · $\\bar{r}=${mean.toFixed(2)}$ · refuerza las mejores del grupo</span>`;
      } else {
        const models = mode === "rlhf"
          ? [
              { name: "Actor π_θ", gb: 14, col: C.x },
              { name: "Crítico V_ψ", gb: 14, col: C.e },
              { name: "Ref π_ref", gb: 14, col: C.b },
              { name: "Reward r_φ", gb: 14, col: C.w },
            ]
          : [
              { name: "Policy π_θ", gb: 14, col: C.x },
              { name: "Ref π_ref", gb: 14, col: C.b },
            ];
        const ymax = 64;
        c.strokeStyle = C.axis; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(pad.l, p.H - pad.b); c.lineTo(p.W - pad.r, p.H - pad.b); c.stroke();

        const cx = pad.l + plotW * 0.5;
        const bw = Math.min(150, plotW * 0.42);
        let curY = p.H - pad.b;
        models.forEach((m) => {
          const h = (m.gb / ymax) * plotH;
          curY -= h;
          c.fillStyle = m.col;
          c.fillRect(cx - bw / 2, curY + 1, bw, h - 2);
          c.fillStyle = "#ffffff"; c.font = "700 11.5px 'Plus Jakarta Sans', sans-serif"; c.textAlign = "center";
          c.fillText(`${m.name} (${m.gb} GB)`, cx, curY + h / 2 + 4);
        });
        const tot = models.reduce((s, m) => s + m.gb, 0);
        c.fillStyle = C.ink; c.font = "700 13px 'JetBrains Mono', monospace"; c.textAlign = "center";
        c.fillText(`Pesos activos (7B BF16): ${tot} GB`, cx, curY - 8);

        out.innerHTML = mode === "rlhf"
          ? `<span class="stat-chip warn"><b>RLHF (PPO):</b> 4 modelos en memoria + loop de RL</span>`
          : `<span class="stat-chip good"><b>DPO:</b> 2 modelos · $Z(x)$ cancelado · pérdida supervisada directa</span>`;
      }
      renderDynamicMath(out);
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

  // ============ SLIDE 14: RLVR Entropy Collapse & pass@k ============
  function initSlide14() {
    const cv = document.getElementById("c23-s14-canvas");
    if (!cv) return;
    const slider = document.getElementById("c23-s14-h");
    const hOut = document.getElementById("c23-s14-h-out");
    const out = document.getElementById("c23-s14-out");

    const p = new Plot(cv, {
      xmin: 1, xmax: 64, ymin: 0, ymax: 1.02,
      xlabel: "Intentos k (pass@k)", ylabel: "Prob. ≥ 1 acierto",
      aspect: 0.50, pad: { l: 48, r: 16, t: 20, b: 36 },
    });

    function draw() {
      const s = +slider.value;
      hOut.textContent = s.toFixed(2);

      const passBase = (k) => 1 - (0.65 * Math.pow(1 - 0.14, k) + 0.35 * Math.pow(1 - 0.04, k));
      const p1Rlvr = 0.14 + 0.44 * s;
      const tailSurvival = 1 - 0.42 * s * s;
      const passRlvr = (k) => tailSurvival * (1 - Math.pow(1 - p1Rlvr, k)) + (1 - tailSurvival) * (1 - Math.pow(1 - 0.004, k));

      p.clear(); p.axes(16, 0.25);
      p.curve(passBase, C.x, 2.8);
      p.curve(passRlvr, C.y, 2.8);

      p.dot(1, passBase(1), C.x, 6);
      p.dot(1, passRlvr(1), C.y, 6);
      p.dot(64, passBase(64), C.x, 6);
      p.dot(64, passRlvr(64), C.y, 6);

      p.label("Base (alta entropía)", p.X(34), p.Y(passBase(34)) + 16, C.x, "left", 11);
      p.label("RLVR (afilado)", p.X(10), p.Y(passRlvr(10)) - 12, C.y, "left", 11);

      const b1 = passBase(1) * 100, r1 = passRlvr(1) * 100;
      const b64 = passBase(64) * 100, r64 = passRlvr(64) * 100;
      out.innerHTML = `<span class="stat-chip good">pass@1: Base ${b1.toFixed(0)}% → RLVR <b>${r1.toFixed(0)}%</b></span>
        <span class="stat-chip ${r64 >= b64 ? "good" : "warn"}">pass@64: Base ${b64.toFixed(0)}% vs RLVR <b>${r64.toFixed(0)}%</b></span>`;
      renderDynamicMath(out);
    }

    slider.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  document.addEventListener("aim:ready", () => {
    initSlide2();
    initSlide4();
    initSlide6();
    initSlide8();
    initLinkers();
    initSlide13();
    initSlide14();
  });
})();
