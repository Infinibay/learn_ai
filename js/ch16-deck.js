// Interactive widgets for Chapter 16: Probabilidad para programadores
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  // ============ SLIDE 3: Conditional Probability P(next | context) ============
  function initSlide3() {
    const cv = document.getElementById("c16-s3-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 5, ymin: 0, ymax: 1, pad: { l: 30, r: 16, t: 22, b: 30 }, aspect: 0.54 });
    const title = document.getElementById("c16-s3-title");
    const out = document.getElementById("c16-s3-out");
    const btns = Array.from(document.querySelectorAll("[data-ctx]"));

    const CONTEXTS = [
      {
        prompt: '"El gato subió al..."',
        words: ["techo", "árbol", "semáforo", "cráter", "sillón"],
        probs: [0.54, 0.25, 0.01, 0.01, 0.19],
        cols: [C.y, C.yh, C.text, C.text, C.x],
      },
      {
        prompt: '"El auto dobló en el..."',
        words: ["techo", "árbol", "semáforo", "cráter", "puente"],
        probs: [0.01, 0.03, 0.62, 0.02, 0.32],
        cols: [C.text, C.text, C.w, C.text, C.x],
      },
      {
        prompt: '"La nave aterrizó en..."',
        words: ["techo", "árbol", "semáforo", "cráter", "Marte"],
        probs: [0.02, 0.01, 0.01, 0.41, 0.55],
        cols: [C.text, C.text, C.text, C.b, C.accent],
      },
    ];

    let cur = 0;
    function draw() {
      const ctx = CONTEXTS[cur];
      title.textContent = `P(siguiente | ${ctx.prompt})`;
      p.bars(ctx.words, ctx.probs, ctx.cols, 0.78);
      const maxI = ctx.probs.indexOf(Math.max(...ctx.probs));
      const sum = ctx.probs.reduce((a, b) => a + b, 0);
      out.innerHTML = `<span class="stat-chip good">Más probable: <b>"${ctx.words[maxI]}"</b> (${(ctx.probs[maxI] * 100).toFixed(0)}%)</span>
        <span class="stat-chip">Σ probs = <b>${sum.toFixed(2)}</b></span>`;
    }

    btns.forEach((b) => {
      b.onclick = () => {
        cur = +b.dataset.ctx;
        btns.forEach((x) => x.classList.toggle("primary", x === b));
        draw();
      };
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 7: Gaussian N(mu, sigma^2) + Live Box-Muller Sampling ============
  function initSlide7() {
    const cv = document.getElementById("c16-s7-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: -5.5, xmax: 5.5, ymin: 0, ymax: 1.25, xlabel: "x", ylabel: "densidad", aspect: 0.56, pad: { l: 44, r: 16, t: 16, b: 32 } });
    const smu = document.getElementById("c16-s7-mu"), omu = document.getElementById("c16-s7-mu-out");
    const ssd = document.getElementById("c16-s7-sd"), osd = document.getElementById("c16-s7-sd-out");
    const btnSample = document.getElementById("c16-s7-sample");
    const btnStd = document.getElementById("c16-s7-std");
    const out = document.getElementById("c16-s7-out");

    let zSamples = [];
    function resample() {
      zSamples = [];
      for (let i = 0; i < 300; i++) {
        const u1 = Math.max(1e-7, Math.random());
        const u2 = Math.random();
        zSamples.push(Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2));
      }
    }
    resample();

    function pdf(x, mu, sd) {
      const z = (x - mu) / sd;
      return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI));
    }

    function draw() {
      const mu = +smu.value;
      const sd = +ssd.value;
      omu.textContent = mu.toFixed(2);
      osd.textContent = sd.toFixed(2);

      const samples = zSamples.map((z) => mu + sd * z);
      const nBins = 28;
      const binW = (p.xmax - p.xmin) / nBins;
      const counts = new Array(nBins).fill(0);
      let in1s = 0;
      samples.forEach((v) => {
        if (Math.abs(v - mu) <= sd) in1s++;
        const bi = Math.floor((v - p.xmin) / binW);
        if (bi >= 0 && bi < nBins) counts[bi]++;
      });

      p.clear(); p.axes(2, 0.3);

      p.clip((c) => {
        c.fillStyle = "rgba(37,99,235,0.10)";
        c.beginPath();
        c.moveTo(p.X(mu - sd), p.Y(0));
        for (let i = 0; i <= 60; i++) {
          const x = (mu - sd) + (i / 60) * (2 * sd);
          c.lineTo(p.X(x), p.Y(pdf(x, mu, sd)));
        }
        c.lineTo(p.X(mu + sd), p.Y(0));
        c.closePath();
        c.fill();

        c.fillStyle = "rgba(217,119,6,0.28)";
        c.strokeStyle = "rgba(217,119,6,0.65)";
        c.lineWidth = 1;
        for (let i = 0; i < nBins; i++) {
          const density = counts[i] / (samples.length * binW);
          if (density <= 0) continue;
          const x0 = p.X(p.xmin + i * binW);
          const x1 = p.X(p.xmin + (i + 1) * binW);
          const yTop = p.Y(density);
          const yBot = p.Y(0);
          c.fillRect(x0 + 1, yTop, Math.max(1, x1 - x0 - 2), yBot - yTop);
          c.strokeRect(x0 + 1, yTop, Math.max(1, x1 - x0 - 2), yBot - yTop);
        }
      });

      p.segment(mu, 0, mu, pdf(mu, mu, sd), C.x, 1.8, [4, 3]);
      p.curve((x) => pdf(x, mu, sd), C.x, 3.0);

      const empMean = samples.reduce((a, b) => a + b, 0) / samples.length;
      const pct1s = ((in1s / samples.length) * 100).toFixed(0);
      out.innerHTML = `<span class="stat-chip">μ = <b class="c-x">${mu.toFixed(1)}</b> · σ = <b class="c-w">${sd.toFixed(2)}</b></span>
        <span class="stat-chip">Media muestral: <b>${empMean.toFixed(2)}</b></span>
        <span class="stat-chip good">En μ ± 1σ: <b>${pct1s}%</b> (teórico 68%)</span>`;
    }

    smu.addEventListener("input", draw);
    ssd.addEventListener("input", draw);
    btnSample.onclick = () => { resample(); draw(); };
    btnStd.onclick = () => { smu.value = "0"; ssd.value = "1"; resample(); draw(); };
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 10: PonderNet Geometric Halting Distribution ============
  function initSlide10() {
    const cv = document.getElementById("c16-s10-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 10, ymin: 0, ymax: 1, pad: { l: 34, r: 16, t: 24, b: 30 }, aspect: 0.56 });
    const sh = document.getElementById("c16-s10-h"), oh = document.getElementById("c16-s10-h-out");
    const sp0 = document.getElementById("c16-s10-p0"), op0 = document.getElementById("c16-s10-p0-out");
    const out = document.getElementById("c16-s10-out");

    function draw() {
      const K = 10;
      const h = +sh.value;
      const p0 = +sp0.value;
      oh.textContent = h.toFixed(2);
      op0.textContent = p0.toFixed(2);

      // Compute halting weights w_1..w_K
      const weights = [];
      let rem = 1.0;
      for (let k = 0; k < K; k++) {
        const wk = k === K - 1 ? rem : rem * h;
        weights.push(wk);
        rem -= wk;
      }

      // Compute normalized geometric prior
      const priorRaw = [];
      let priorSum = 0;
      for (let k = 0; k < K; k++) {
        const val = p0 * Math.pow(1 - p0, k);
        priorRaw.push(val);
        priorSum += val;
      }
      const prior = priorRaw.map((v) => v / priorSum);

      const expK = weights.reduce((acc, wk, idx) => acc + (idx + 1) * wk, 0);
      const expPrior = prior.reduce((acc, pk, idx) => acc + (idx + 1) * pk, 0);
      const sumW = weights.reduce((a, b) => a + b, 0);

      const ymax = Math.max(0.45, ...weights, ...prior) * 1.18;
      const labels = Array.from({ length: K }, (_, i) => `k=${i + 1}`);
      const cols = weights.map((_, i) => (i === K - 1 ? C.b : C.x));
      p.bars(labels, weights, cols, ymax);

      // Overlay dashed geometric prior curve + orange dots
      const c = p.ctx;
      const pad = p.pad;
      const bw = (p.W - pad.l - pad.r) / K;
      const topGap = 18;
      const scaleH = p.H - pad.t - pad.b - topGap;

      c.save();
      c.strokeStyle = C.w;
      c.lineWidth = 2.2;
      c.setLineDash([5, 4]);
      c.beginPath();
      prior.forEach((pv, i) => {
        const cx = pad.l + i * bw + bw * 0.5;
        const cy = p.H - pad.b - (pv / ymax) * scaleH;
        if (i === 0) c.moveTo(cx, cy);
        else c.lineTo(cx, cy);
      });
      c.stroke();
      c.setLineDash([]);
      prior.forEach((pv, i) => {
        const cx = pad.l + i * bw + bw * 0.5;
        const cy = p.H - pad.b - (pv / ymax) * scaleH;
        c.fillStyle = C.w;
        c.beginPath();
        c.arc(cx, cy, 4, 0, Math.PI * 2);
        c.fill();
      });
      c.restore();

      p.label("Barras: P(parar en k) · Línea punteada: prior geométrico", pad.l + 4, 15, C.w, "left", 11);

      out.innerHTML = `<span class="stat-chip">E[k] = <b class="c-x">${expK.toFixed(2)} pasos</b></span>
        <span class="stat-chip">E_prior[k] = <b class="c-w">${expPrior.toFixed(2)}</b></span>
        <span class="stat-chip good">Σ w_k = <b>${sumW.toFixed(3)}</b></span>`;
    }

    sh.addEventListener("input", draw);
    sp0.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-2");
    linkSymbols("#slide-5");
    linkSymbols("#slide-8");
    initSlide3();
    initSlide7();
    initSlide10();
  });
})();
