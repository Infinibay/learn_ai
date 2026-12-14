// Interactive widgets for Chapter 14: Generalizar y no memorizar
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  // Gaussian elimination with partial pivoting to solve A * coef = b
  function solveLinear(A, b) {
    const n = b.length;
    const M = A.map((row, i) => [...row, b[i]]);
    for (let col = 0; col < n; col++) {
      let piv = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      }
      if (piv !== col) { const tmp = M[col]; M[col] = M[piv]; M[piv] = tmp; }
      const diag = M[col][col];
      if (Math.abs(diag) < 1e-12) continue;
      for (let r = col + 1; r < n; r++) {
        const f = M[r][col] / diag;
        for (let c = col; c <= n; c++) M[r][c] -= f * M[col][c];
      }
    }
    const x = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) {
      let s = M[r][n];
      for (let c = r + 1; c < n; c++) s -= M[r][c] * x[c];
      x[r] = Math.abs(M[r][r]) < 1e-12 ? 0 : s / M[r][r];
    }
    return x;
  }

  // Fit polynomial of degree d on scaled x in [-1, 1]
  function fitPoly(xs, ys, deg) {
    const m = deg + 1;
    const A = Array.from({ length: m }, () => new Array(m).fill(0));
    const b = new Array(m).fill(0);
    for (let k = 0; k < xs.length; k++) {
      const u = xs[k] / 2.2; // scale [-2.2, 2.2] -> [-1, 1]
      const pows = [1];
      for (let j = 1; j < m; j++) pows.push(pows[j - 1] * u);
      for (let i = 0; i < m; i++) {
        b[i] += pows[i] * ys[k];
        for (let j = 0; j < m; j++) A[i][j] += pows[i] * pows[j];
      }
    }
    // Tiny ridge for numerical stability only
    for (let i = 0; i < m; i++) A[i][i] += 1e-9;
    const coef = solveLinear(A, b);
    return (x) => {
      const u = x / 2.2;
      let val = 0, p = 1;
      for (let i = 0; i < coef.length; i++) { val += coef[i] * p; p *= u; }
      return val;
    };
  }

  // ============ SLIDE 3: Polynomial Degree Playground ============
  function initSlide3() {
    const cv = document.getElementById("c14-s3-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -2.4, xmax: 2.4, ymin: -2.3, ymax: 2.3, xlabel: "x", ylabel: "y", aspect: 0.58 });
    const sdeg = document.getElementById("c14-s3-deg"), odeg = document.getElementById("c14-s3-deg-out");
    const stats = document.getElementById("c14-s3-stats");
    const btnRegen = document.getElementById("c14-s3-regen");

    const trueFn = (x) => Math.sin(1.35 * x) + 0.15 * x;

    let trainX = [], trainY = [], valX = [], valY = [];

    function generateData(deterministic = false) {
      // Deterministic nice initial noise so first impression is textbook clear
      const fixedNoiseT = [0.22, -0.32, 0.28, -0.24, 0.34, -0.18, -0.30, 0.26, -0.22, 0.30, -0.25];
      const fixedNoiseV = [-0.15, 0.18, -0.20, 0.14, -0.16, 0.22, -0.12, 0.16, -0.18];
      trainX = []; trainY = []; valX = []; valY = [];
      for (let i = 0; i < 11; i++) {
        const x = -2.05 + (i / 10) * 4.1;
        const eps = deterministic ? fixedNoiseT[i] : (Math.random() - 0.5) * 0.72;
        trainX.push(x);
        trainY.push(trueFn(x) + eps);
      }
      for (let i = 0; i < 9; i++) {
        const x = -1.85 + (i / 8) * 3.7;
        const eps = deterministic ? fixedNoiseV[i] : (Math.random() - 0.5) * 0.58;
        valX.push(x);
        valY.push(trueFn(x) + eps);
      }
    }

    function mse(fn, xs, ys) {
      let s = 0;
      for (let i = 0; i < xs.length; i++) {
        const e = fn(xs[i]) - ys[i];
        s += e * e;
      }
      return s / xs.length;
    }

    function draw() {
      const deg = +sdeg.value;
      odeg.textContent = deg;

      const poly = fitPoly(trainX, trainY, deg);
      const trErr = mse(poly, trainX, trainY);
      const vaErr = mse(poly, valX, valY);

      p.clear();
      p.axes(1, 1);

      // True underlying curve (dashed gray)
      p.curve(trueFn, "rgba(113,113,122,0.5)", 2, [6, 4]);

      // Fitted polynomial
      const col = deg <= 1 ? C.w : (deg <= 4 ? C.yh : C.e);
      p.curve(poly, col, 3.0);

      // Data points
      for (let i = 0; i < trainX.length; i++) p.dot(trainX[i], trainY[i], C.x, 5.5);
      for (let i = 0; i < valX.length; i++) p.dot(valX[i], valY[i], C.y, 5.5);

      // Legend
      p.label("● Train", p.pad.l + 10, p.pad.t + 15, C.x, "left", 11.5);
      p.label("● Validation", p.pad.l + 68, p.pad.t + 15, C.y, "left", 11.5);
      p.label("--- señal real", p.pad.l + 154, p.pad.t + 15, "#71717a", "left", 11.5);

      const regime = deg <= 1 ? "📏 Underfitting"
        : (vaErr > trErr * 3.0 || deg >= 7 ? "💥 Overfitting" : "✅ Buen ajuste");
      const valCls = deg <= 1 ? "" : (vaErr > trErr * 3.0 || deg >= 7 ? " warn" : " good");

      stats.innerHTML = `
        <span class="stat-chip">Train MSE: <b>${trErr.toFixed(3)}</b></span>
        <span class="stat-chip${valCls}">Val MSE: <b>${vaErr > 99 ? ">99" : vaErr.toFixed(3)}</b></span>
        <span class="stat-chip${valCls}"><b>${regime}</b></span>`;
    }

    sdeg.addEventListener("input", draw);
    document.querySelectorAll("[data-deg]").forEach((btn) => {
      btn.onclick = () => {
        sdeg.value = btn.dataset.deg;
        document.querySelectorAll("[data-deg]").forEach((b) => b.classList.remove("primary"));
        btn.classList.add("primary");
        draw();
      };
    });
    btnRegen.onclick = () => { generateData(false); draw(); };
    resizers.push(() => { p.resize(); draw(); });
    generateData(true);
    draw();
  }

  // ============ SLIDE 5: Regularization & Early Stopping curves ============
  function initSlide5() {
    const cv = document.getElementById("c14-s5-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 100, ymin: 0, ymax: 1.4, xlabel: "épocas", ylabel: "Loss", aspect: 0.54 });
    const sreg = document.getElementById("c14-s5-reg"), oreg = document.getElementById("c14-s5-reg-out");
    const status = document.getElementById("c14-s5-status");

    function draw() {
      const reg = +sreg.value; // 0 .. 1
      oreg.textContent = reg.toFixed(2);

      // Realistic synthetic Train vs Val curves modulated by regularization strength
      const trainFn = (t) => 0.04 + 0.16 * reg + 1.15 * Math.exp(-t / (18 + 10 * reg));
      const overfitBump = (t) => Math.max(0, 1 - reg * 1.25) * 0.55 * Math.pow(Math.max(0, t - 26) / 74, 1.8);
      const valFn = (t) => 0.16 + 0.08 * reg + 1.10 * Math.exp(-t / (19 + 8 * reg)) + overfitBump(t);

      // Find best Early Stopping epoch
      let bestT = 0, bestVal = Infinity;
      for (let t = 1; t <= 100; t++) {
        const v = valFn(t);
        if (v < bestVal) { bestVal = v; bestT = t; }
      }

      p.clear();
      p.axes(20, 0.4);

      p.curve(trainFn, C.x, 2.6);
      p.curve(valFn, C.y, 3.0);

      // Early stopping marker
      p.segment(bestT, 0, bestT, bestVal, C.w, 1.8, [5, 4]);
      p.dot(bestT, bestVal, C.w, 6.5);
      p.label(`Early Stop (ep ${bestT})`, p.X(bestT) + (bestT > 65 ? -8 : 8), p.Y(bestVal) - 10, C.w, bestT > 65 ? "right" : "left", 11);

      p.label("— Train Loss", p.pad.l + 10, p.pad.t + 15, C.x, "left", 11.5);
      p.label("— Validation Loss", p.pad.l + 10, p.pad.t + 31, C.y, "left", 11.5);

      const gap = valFn(100) - trainFn(100);
      if (reg < 0.25) {
        status.className = "stat-chip warn";
        status.innerHTML = `⚠️ <b>Overfitting fuerte:</b> a partir de la época ${bestT}, Train sigue bajando pero Val sube (brecha final = ${gap.toFixed(2)}).`;
      } else if (reg < 0.75) {
        status.className = "stat-chip good";
        status.innerHTML = `✅ <b>Regularización equilibrada:</b> Val Loss se mantiene baja (${bestVal.toFixed(2)}) y casi no rebota.`;
      } else {
        status.className = "stat-chip";
        status.innerHTML = `🧱 <b>Regularización muy alta:</b> cero overfitting, pero frenaste demasiado la capacidad del modelo.`;
      }
    }

    sreg.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 6: Double Descent Visualizer ============
  function initSlide6() {
    const cv = document.getElementById("c14-s6-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 1.0, ymin: 0, ymax: 2.2, xlabel: "capacidad del modelo (parámetros)", ylabel: "Test Error", aspect: 0.54 });
    const scap = document.getElementById("c14-s6-cap"), ocap = document.getElementById("c14-s6-cap-out");
    const status = document.getElementById("c14-s6-status");

    // Classic U-curve up to interpolation threshold x=0.45, sharp peak at 0.45, then modern second descent!
    const testErr = (x) => {
      if (x < 0.45) {
        const u = (x - 0.23) / 0.22;
        const base = 0.55 + 0.65 * u * u;
        const spike = 1.15 * Math.exp(-Math.pow((x - 0.45) / 0.065, 2));
        return base + spike;
      }
      const spike = 1.55 * Math.exp(-Math.pow((x - 0.45) / 0.075, 2));
      const modern = 0.28 + 0.35 * Math.exp(-(x - 0.45) / 0.28);
      return modern + spike;
    };
    const trainErr = (x) => (x < 0.45 ? Math.max(0.02, 1.05 * Math.pow(1 - x / 0.45, 1.7)) : 0.02);

    function draw() {
      const cap = +scap.value;

      p.clear();

      // Highlight interpolation threshold region
      p.clip((c) => {
        c.fillStyle = "rgba(225,29,72,0.08)";
        c.fillRect(p.X(0.39), p.Y(p.ymax), p.X(0.51) - p.X(0.39), p.Y(0) - p.Y(p.ymax));
      });

      p.axes(0.2, 0.5);

      p.curve(trainErr, "rgba(37,99,235,0.45)", 2, [5, 4]);
      p.curve(testErr, C.e, 3.0);

      // Threshold vertical dashed line
      p.segment(0.45, 0, 0.45, 2.15, "rgba(225,29,72,0.5)", 1.5, [4, 4]);
      p.label("Parámetros ≈ Datos", p.X(0.45), p.pad.t + 14, C.e, "center", 11);

      const yv = testErr(cap);
      const dotCol = cap < 0.36 ? C.w : (cap < 0.55 ? C.e : C.y);
      p.dot(cap, Math.min(yv, 2.15), dotCol, 7.5);

      p.label("— Test Error", p.pad.l + 10, p.pad.t + 15, C.e, "left", 11.5);
      p.label("--- Train Error", p.pad.l + 10, p.pad.t + 31, C.x, "left", 11.5);

      if (cap < 0.16) {
        ocap.textContent = "Underfitting";
        status.className = "stat-chip";
        status.innerHTML = `📏 <b>Underfitting:</b> pocos parámetros, ni siquiera ajusta bien Train.`;
      } else if (cap < 0.36) {
        ocap.textContent = "Mínimo clásico";
        status.className = "stat-chip good";
        status.innerHTML = `✅ <b>Zona dulce clásica:</b> buen equilibrio entre complejidad y datos.`;
      } else if (cap < 0.56) {
        ocap.textContent = "Umbral de interpolación";
        status.className = "stat-chip warn";
        status.innerHTML = `💥 <b>Pico de Overfitting:</b> los parámetros alcanzan justo para memorizar el ruido — ¡peor zona posible!`;
      } else {
        ocap.textContent = "Régimen sobreparametrizado";
        status.className = "stat-chip good";
        status.innerHTML = `🚀 <b>Double Descent (donde viven los LLMs):</b> con muchísimos parámetros, SGD elige soluciones suaves y el Test Error cae más bajo que nunca.`;
      }
    }

    scap.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-5");
    linkSymbols("#slide-6");
    initSlide3();
    initSlide5();
    initSlide6();
  });
})();
