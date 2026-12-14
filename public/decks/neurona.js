// Interactive widgets for Chapter 11: La neurona y por qué hace falta la no-linealidad
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  // ============ SLIDE 4: Linear Collapse vs ReLU Bend ============
  function initSlide4() {
    const cv = document.getElementById("c11-s3-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -3, xmax: 3, ymin: -4, ymax: 4, xlabel: "x", ylabel: "salida", aspect: 0.56 });
    const sw1 = document.getElementById("c11-s3-w1"), ow1 = document.getElementById("c11-s3-w1-out");
    const sb1 = document.getElementById("c11-s3-b1"), ob1 = document.getElementById("c11-s3-b1-out");
    const sw2 = document.getElementById("c11-s3-w2"), ow2 = document.getElementById("c11-s3-w2-out");
    const btnLin = document.getElementById("c11-s3-lin");
    const btnRelu = document.getElementById("c11-s3-relu");
    const status = document.getElementById("c11-s3-status");
    let useRelu = false;

    function draw() {
      const w1 = +sw1.value, b1 = +sb1.value, w2 = +sw2.value;
      ow1.textContent = w1.toFixed(1);
      ob1.textContent = b1.toFixed(1);
      ow2.textContent = w2.toFixed(1);

      p.clear();
      p.axes(1, 1);

      // Layer 1 (dashed subtle)
      p.curve((x) => w1 * x + b1, "rgba(217,119,6,0.35)", 1.8, [5, 4]);

      // Layer 2 output
      const outFn = useRelu
        ? (x) => w2 * Math.max(0, w1 * x + b1)
        : (x) => w2 * (w1 * x + b1);

      p.curve(outFn, useRelu ? C.y : C.e, 3.2);

      if (useRelu && Math.abs(w1) > 0.05) {
        const hingeX = -b1 / w1;
        if (hingeX >= p.xmin && hingeX <= p.xmax) {
          p.dot(hingeX, 0, C.y, 6.5);
        }
      }

      if (!useRelu) {
        const weq = w2 * w1, beq = w2 * b1;
        status.className = "stat-chip warn";
        status.innerHTML = `📏 <b>Colapsó en 1 recta:</b> y = ${weq.toFixed(2)}·x ${beq >= 0 ? "+" : "−"} ${Math.abs(beq).toFixed(2)}. ¡La 2da capa no agregó ninguna curva!`;
      } else {
        status.className = "stat-chip good";
        status.innerHTML = `⚡ <b>¡Se dobló!</b> ReLU creó una bisagra en x = ${Math.abs(w1) > 0.05 ? (-b1 / w1).toFixed(2) : "—"}. Ahora sí puede moldear curvas.`;
      }
    }

    btnLin.onclick = () => {
      useRelu = false;
      btnLin.classList.add("primary"); btnRelu.classList.remove("primary");
      draw();
    };
    btnRelu.onclick = () => {
      useRelu = true;
      btnRelu.classList.add("primary"); btnLin.classList.remove("primary");
      draw();
    };
    [sw1, sb1, sw2].forEach((el) => el.addEventListener("input", draw));
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 5: 7-Activation Function Explorer ============
  function initSlide5() {
    const cv = document.getElementById("c11-s4-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -4.5, xmax: 4.5, ymin: -1.4, ymax: 3.6, xlabel: "z", ylabel: "φ(z) / φ'(z)", aspect: 0.58 });
    const sz = document.getElementById("c11-s4-z"), oz = document.getElementById("c11-s4-z-out");
    const info = document.getElementById("c11-s4-info");
    const stats = document.getElementById("c11-s4-stats");

    const sig = (z) => 1 / (1 + Math.exp(-z));
    // Accurate erf approximation (Abramowitz & Stegun 7.1.26)
    const erf = (x) => {
      const sign = x < 0 ? -1 : 1;
      const a = Math.abs(x);
      const t = 1 / (1 + 0.3275911 * a);
      const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
      return sign * y;
    };
    const SQRT2 = Math.SQRT2;
    const SQRT2PI = Math.sqrt(2 * Math.PI);

    const ACTS = {
      relu: {
        name: "ReLU (Rectified Linear Unit)",
        formula: "max(0, z)",
        fn: (z) => Math.max(0, z),
        df: (z) => (z > 0 ? 1 : 0),
        desc: "<b>La clásica moderna.</b> Rápida y derivada = 1 para z &gt; 0 (el gradiente no se achica). Ojo: para z &lt; 0 la derivada es 0 (<i>dying ReLU</i>).",
      },
      leaky: {
        name: "LeakyReLU (α = 0.1 visual)",
        formula: "max(α·z, z)",
        fn: (z) => (z >= 0 ? z : 0.1 * z),
        df: (z) => (z > 0 ? 1 : 0.1),
        desc: "<b>Cura la neurona muerta.</b> Para z &lt; 0 deja una pendiente chica α (en producción suele ser 0.01; acá dibujamos 0.1 para que se vea claro) y el gradiente sigue vivo.",
      },
      sigmoid: {
        name: "Sigmoid (Logística)",
        formula: "1 / (1 + e⁻ᶻ)",
        fn: sig,
        df: (z) => { const s = sig(z); return s * (1 - s); },
        desc: "<b>Aplasta todo entre 0 y 1.</b> Útil para puntajes acotados o compuertas, mala en capas internas: su derivada nunca supera <b>0.25</b> y se apaga si |z| &gt; 4.",
      },
      tanh: {
        name: "Tanh (Tangente hiperbólica)",
        formula: "(eᶻ − e⁻ᶻ) / (eᶻ + e⁻ᶻ)",
        fn: (z) => Math.tanh(z),
        df: (z) => { const t = Math.tanh(z); return 1 - t * t; },
        desc: "<b>Centrada en 0</b> (entre −1 y +1), derivada máxima = 1 en z = 0. Mejor que Sigmoid, pero igual se satura en los extremos (φ' → 0).",
      },
      gelu: {
        name: "GELU (Gaussian Error Linear Unit)",
        formula: "z · Φ(z)",
        fn: (z) => 0.5 * z * (1 + erf(z / SQRT2)),
        df: (z) => 0.5 * (1 + erf(z / SQRT2)) + (z * Math.exp(-0.5 * z * z)) / SQRT2PI,
        desc: "<b>Estándar en GPT y BERT.</b> Suaviza el codo de ReLU multiplicando por una curva S suave (Φ, basada en la campana del Cap. 16) y deja un leve valle negativo.",
      },
      silu: {
        name: "SiLU / Swish",
        formula: "z · sigmoid(z)",
        fn: (z) => z * sig(z),
        df: (z) => { const s = sig(z); return s + z * s * (1 - s); },
        desc: "<b>Estándar en Llama, Gemma y red/ (SwiGLU).</b> Suave, sin codo brusco en 0 y con gradiente vivo cerca de cero.",
      },
      relu2: {
        name: "ReLU² (ReLU al cuadrado)",
        formula: "max(0, z)²",
        fn: (z) => { const r = Math.max(0, z); return r * r; },
        df: (z) => (z > 0 ? 2 * z : 0),
        desc: "<b>Usada en HyperCartridgeModel (red/).</b> Apaga todo valor negativo exactamente a 0, tiene derivada continua 2z en z = 0 y amplifica aciertos fuertes.",
      },
    };

    let current = "relu";

    function draw() {
      const act = ACTS[current];
      const z = +sz.value;
      oz.textContent = z.toFixed(2);

      p.clear();
      p.axes(1, 1);

      // Curve phi(z) in cobalt blue, derivative phi'(z) in amber dashed
      p.curve(act.fn, C.x, 3.0);
      p.curve(act.df, C.w, 2.2, [6, 4]);

      // Probe vertical line & dots
      const yv = act.fn(z), dv = act.df(z);
      p.segment(z, p.ymin, z, p.ymax, "rgba(24,24,27,0.18)", 1.2, [3, 3]);
      if (yv >= p.ymin && yv <= p.ymax) p.dot(z, yv, C.x, 7);
      if (dv >= p.ymin && dv <= p.ymax) p.dot(z, dv, C.w, 6);

      // Legend inside plot
      p.label("— φ(z) activación", p.pad.l + 10, p.pad.t + 16, C.x, "left", 12);
      p.label("--- φ'(z) derivada", p.pad.l + 10, p.pad.t + 33, C.w, "left", 12);

      info.innerHTML = `<div style="font-size:15px;font-weight:800;margin-bottom:4px">${act.name} <code style="font-size:12.5px;margin-left:6px">${act.formula}</code></div>
        <p style="font-size:14px;color:var(--muted);margin:0">${act.desc}</p>`;

      const gradWarn = Math.abs(dv) < 0.05 ? " warn" : " good";
      stats.innerHTML = `
        <span class="stat-chip">z = <b>${z.toFixed(2)}</b></span>
        <span class="stat-chip">φ(z) = <b class="c-x">${yv.toFixed(3)}</b></span>
        <span class="stat-chip${gradWarn}">φ'(z) = <b class="c-w">${dv.toFixed(3)}</b></span>`;
    }

    document.querySelectorAll("#c11-s4-btns [data-act]").forEach((btn) => {
      btn.onclick = () => {
        current = btn.dataset.act;
        document.querySelectorAll("#c11-s4-btns button").forEach((b) => b.classList.remove("primary"));
        btn.classList.add("primary");
        draw();
      };
    });
    sz.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 7: Folding Paper — 3 ReLUs approximate a curve ============
  function initSlide7() {
    const cv = document.getElementById("c11-s6-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -3, xmax: 3, ymin: -2, ymax: 3.5, xlabel: "x", ylabel: "y", aspect: 0.56 });

    const sc1 = document.getElementById("c11-s6-c1"), oc1 = document.getElementById("c11-s6-c1-out");
    const sc2 = document.getElementById("c11-s6-c2"), oc2 = document.getElementById("c11-s6-c2-out");
    const sc3 = document.getElementById("c11-s6-c3"), oc3 = document.getElementById("c11-s6-c3-out");
    const sc0 = document.getElementById("c11-s6-c0"), oc0 = document.getElementById("c11-s6-c0-out");
    const btnParab = document.getElementById("c11-s6-parab");
    const btnWave = document.getElementById("c11-s6-wave");
    const btnFit = document.getElementById("c11-s6-fit");
    const errEl = document.getElementById("c11-s6-err");

    const r1 = (x) => Math.max(0, -x - 0.5);
    const r2 = (x) => Math.max(0, x + 0.5);
    const r3 = (x) => Math.max(0, x - 1.5);

    const TARGETS = {
      parab: {
        fn: (x) => 0.32 * x * x - 0.5,
        fit: { c0: -0.5, c1: 1.1, c2: 0.4, c3: 1.0 },
      },
      wave: {
        fn: (x) => 1.35 * Math.sin(0.95 * x) + 0.5,
        fit: { c0: -0.3, c1: -0.3, c2: 1.1, c3: -1.8 },
      },
    };

    let targetKey = "parab";

    function draw() {
      const c0 = +sc0.value, c1 = +sc1.value, c2 = +sc2.value, c3 = +sc3.value;
      oc0.textContent = c0.toFixed(1);
      oc1.textContent = c1.toFixed(1);
      oc2.textContent = c2.toFixed(1);
      oc3.textContent = c3.toFixed(1);

      const target = TARGETS[targetKey].fn;
      const sumFn = (x) => c0 + c1 * r1(x) + c2 * r2(x) + c3 * r3(x);

      p.clear();
      p.axes(1, 1);

      p.curve((x) => c1 * r1(x), "rgba(217,119,6,0.32)", 1.5, [4, 4]);
      p.curve((x) => c2 * r2(x), "rgba(124,58,237,0.32)", 1.5, [4, 4]);
      p.curve((x) => c3 * r3(x), "rgba(5,150,105,0.32)", 1.5, [4, 4]);

      p.curve(target, "#71717a", 2.4, [7, 5]);
      p.curve(sumFn, C.x, 3.2);

      let mse = 0, n = 60;
      for (let i = 0; i <= n; i++) {
        const x = -2.8 + (i / n) * 5.6;
        const e = sumFn(x) - target(x);
        mse += e * e;
      }
      mse /= (n + 1);

      p.label("--- objetivo", p.pad.l + 10, p.pad.t + 16, "#71717a", "left", 12);
      p.label("— suma de 3 ReLUs", p.pad.l + 10, p.pad.t + 33, C.x, "left", 12);

      errEl.className = mse < 0.12 ? "stat-chip good" : "stat-chip";
      errEl.innerHTML = mse < 0.12
        ? `✅ <b>¡Excelente ajuste!</b> Error MSE = <b>${mse.toFixed(3)}</b> (con solo 3 neuronas ReLU).`
        : `Error MSE vs. curva objetivo: <b>${mse.toFixed(3)}</b> (mové los sliders o tocá 🎯 Auto-ajustar).`;
    }

    function applyFit() {
      const f = TARGETS[targetKey].fit;
      sc0.value = f.c0; sc1.value = f.c1; sc2.value = f.c2; sc3.value = f.c3;
      draw();
    }

    btnParab.onclick = () => {
      targetKey = "parab";
      btnParab.classList.add("primary"); btnWave.classList.remove("primary");
      draw();
    };
    btnWave.onclick = () => {
      targetKey = "wave";
      btnWave.classList.add("primary"); btnParab.classList.remove("primary");
      draw();
    };
    btnFit.onclick = applyFit;
    [sc0, sc1, sc2, sc3].forEach((el) => el.addEventListener("input", draw));
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-2");
    linkSymbols("#slide-3");
    linkSymbols("#slide-8");
    initSlide4();
    initSlide5();
    initSlide7();
  });
})();
