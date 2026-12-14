// Interactive widgets for Chapter 20: Predecir el siguiente token
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  // ============ SLIDE 5: Step-by-step Autoregressive Generator ============
  function initSlide5() {
    const cv = document.getElementById("c20-s4-canvas");
    const tape = document.getElementById("c20-s4-tape");
    const btnStep = document.getElementById("c20-s4-step");
    const btnReset = document.getElementById("c20-s4-reset");
    const out = document.getElementById("c20-s4-out");
    const title = document.getElementById("c20-s4-title");
    if (!cv || !tape) return;

    const STEPS = [
      {
        ctx: ["El"],
        labels: ["gato", "perro", "sol", "auto"],
        probs: [0.46, 0.28, 0.16, 0.10],
        picked: "gato",
      },
      {
        ctx: ["El", "gato"],
        labels: ["negro", "duerme", "come", "salta"],
        probs: [0.42, 0.31, 0.17, 0.10],
        picked: "negro",
      },
      {
        ctx: ["El", "gato", "negro"],
        labels: ["se", "mira", "corre", "salta"],
        probs: [0.54, 0.20, 0.15, 0.11],
        picked: "se",
      },
      {
        ctx: ["El", "gato", "negro", "se"],
        labels: ["durmió", "escapó", "sentó", "escondió"],
        probs: [0.58, 0.18, 0.14, 0.10],
        picked: "durmió",
      },
      {
        ctx: ["El", "gato", "negro", "se", "durmió"],
        labels: ["en", "rápido", ".", "solo"],
        probs: [0.48, 0.22, 0.19, 0.11],
        picked: "en",
      },
      {
        ctx: ["El", "gato", "negro", "se", "durmió", "en", "el", "sillón."],
        labels: ["<EOS>", "Luego", "Mientras", "Y"],
        probs: [0.74, 0.11, 0.09, 0.06],
        picked: "<EOS>",
      },
    ];

    let idx = 0;
    const p = new Plot(cv, { aspect: 0.58, pad: { l: 24, r: 18, t: 22, b: 34 } });

    function draw() {
      const s = STEPS[idx];
      tape.innerHTML = s.ctx.map((w, i) => {
        const isNew = idx > 0 && i === s.ctx.length - 1;
        return `<span class="ar-tok ${isNew ? "new" : ""}">${w}</span>`;
      }).join("") + (idx < STEPS.length - 1 ? `<span class="ar-tok cursor">?</span>` : "");

      const cols = s.labels.map((l) => (l === s.picked ? C.accent : "rgba(37, 99, 235, 0.55)"));
      p.bars(s.labels, s.probs, cols, 0.85);

      if (title) title.textContent = `P(w_t | "${s.ctx.join(" ")}") — TOP 4 CANDIDATOS`;
      if (idx < STEPS.length - 1) {
        out.innerHTML = `Paso <b>${idx + 1}</b>: el modelo samplea <b>"${s.picked}"</b> (${(s.probs[0] * 100).toFixed(0)}%) y lo pega al final.`;
        btnStep.disabled = false;
      } else {
        out.innerHTML = `✅ Generó <b>&lt;EOS&gt;</b> (End of Sequence): el bucle autorregresivo termina.`;
        btnStep.disabled = true;
      }
    }

    btnStep.onclick = () => { if (idx < STEPS.length - 1) { idx++; draw(); } };
    btnReset.onclick = () => { idx = 0; draw(); };
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 9: Memory Decay (RNN r^t vs Attention 1.0) ============
  function initSlide9() {
    const cv = document.getElementById("c20-s7-canvas");
    const sr = document.getElementById("c20-s7-r");
    const st = document.getElementById("c20-s7-t");
    const or = document.getElementById("c20-s7-r-out");
    const ot = document.getElementById("c20-s7-t-out");
    const out = document.getElementById("c20-s7-out");
    if (!cv || !sr || !st) return;

    const p = new Plot(cv, {
      xmin: 0, xmax: 60, ymin: 0, ymax: 1.12,
      xlabel: "distancia Δt (tokens)", ylabel: "señal que sobrevive",
      aspect: 0.62, pad: { l: 46, r: 18, t: 18, b: 36 },
    });

    function draw() {
      const r = +sr.value;
      const dt = +st.value;
      or.textContent = r.toFixed(2);
      ot.textContent = dt + " tokens";

      const rnnVal = Math.pow(r, dt);
      p.clear();
      p.axes(10, 0.25);

      // Attention constant line = 1.0
      p.curve(() => 1.0, C.y, 2.8, [6, 4]);
      // RNN exponential decay r^t
      p.curve((x) => Math.pow(r, x), C.e, 3.0);

      // Vertical reference line at dt
      p.segment(dt, 0, dt, 1.0, "rgba(24,24,27,0.22)", 1.5, [3, 3]);
      p.dot(dt, 1.0, C.y, 7);
      p.dot(dt, rnnVal, C.e, 7.5);

      p.label("Atención (salto directo = 100%)", p.X(3), p.Y(1.04), C.y, "left", 12);
      p.label(`RNN (${r.toFixed(2)}^t)`, p.X(Math.min(dt + 2, 42)), p.Y(Math.max(rnnVal + 0.07, 0.12)), C.e, "left", 12);

      const pct = (rnnVal * 100);
      const cls = pct < 5 ? "warn" : "";
      out.innerHTML = `
        <span class="stat-chip ${cls}">RNN a Δt=${dt}: <b class="c-e">${pct < 0.1 ? pct.toFixed(3) : pct.toFixed(1)}%</b> de señal</span>
        <span class="stat-chip good">Atención a Δt=${dt}: <b class="c-y">100.0%</b> (1 salto)</span>`;
    }

    sr.addEventListener("input", draw);
    st.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-2");
    linkSymbols("#slide-6");
    initSlide5();
    initSlide9();
  });
})();
