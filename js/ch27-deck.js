// Interactive widgets for Chapter 27: Diagnosticar un entrenamiento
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

  function noise(i, seed) {
    return Math.sin(i * 1.7 + seed) * 0.5 + Math.cos(i * 3.1 + seed * 2.3) * 0.5;
  }

  // ============ SLIDE 3: Interactive Loss-Curve Doctor ============
  const SCENARIOS = {
    healthy: {
      tag: "grad_norm ≈ 0.35 · lr = 3e-4 → 0",
      math: "El <i>warmup</i> inicial acomoda los momentos de AdamW; luego la loss cae de forma suave (ley de potencia) con <code>train</code> y <code>val</code> pegadas, y al final el <i>cooldown</i> la deposita en el fondo del valle.",
      fix: "<b>No toques nada!</b> Guardá el checkpoint, evaluá en held-out y usalo como baseline A para tu próximo experimento.",
      train: (t) => {
        const base = 1.15 + 4.35 * Math.exp(-t / 16) + 0.35 * Math.exp(-t / 65);
        const cd = t > 75 ? -0.18 * ((t - 75) / 25) : 0;
        return base + cd + 0.05 * noise(t, 1);
      },
      val: (t) => {
        const base = 1.24 + 4.35 * Math.exp(-t / 16) + 0.38 * Math.exp(-t / 65);
        const cd = t > 75 ? -0.17 * ((t - 75) / 25) : 0;
        return base + cd + 0.03 * noise(t, 4);
      },
      nanAt: null,
    },
    high_lr: {
      tag: "grad_norm: 2.4 → 84 → 19,200 → NaN",
      math: "La zancada $\\eta \\nabla \\mathcal{L}$ es más ancha que el valle (Cap. 3): el peso rebota de pared a pared, la pendiente crece exponencialmente en cada rebote y los floats desbordan a <code>inf → NaN</code>.",
      fix: "<b>Bajá el <code>lr</code> 3× a 10×</b>, activá <b>warmup</b> (500–2000 pasos), agregá <code>clip_grad_norm_(..., 1.0)</code> y verificá estar usando <code>bf16</code> en vez de <code>fp16</code>.",
      train: (t) => {
        if (t > 44) return NaN;
        if (t < 15) return 5.4 - 0.14 * t + 0.18 * noise(t, 2);
        const grow = Math.exp((t - 15) / 14) * 0.28;
        return Math.min(6.3, 3.3 + grow * (1 + 0.9 * Math.sin(t * 1.4)));
      },
      val: (t) => {
        if (t > 44) return NaN;
        if (t < 15) return 5.5 - 0.13 * t + 0.12 * noise(t, 5);
        const grow = Math.exp((t - 15) / 14) * 0.31;
        return Math.min(6.3, 3.45 + grow * (1 + 0.6 * Math.sin(t * 1.4)));
      },
      nanAt: 44,
    },
    low_lr: {
      tag: "grad_norm ≈ 0.40 · lr = 1e-6 (muy chico)",
      math: "Los gradientes apuntan bien, pero multiplicar por un $\\eta$ diminuto mueve los pesos milímetros por paso. El modelo no está roto: simplemente necesitaría 50× más tiempo para llegar al valle.",
      fix: "<b>Subí el <code>lr</code> 3× a 10×</b> (ej. en AdamW para Transformers/MoE suele vivir entre <code>1e-4</code> y <code>6e-4</code>). Hacé un barrido rápido de 200 pasos probando 3 valores.",
      train: (t) => 5.50 - 0.011 * t + 0.04 * noise(t, 3),
      val: (t) => 5.54 - 0.010 * t + 0.03 * noise(t, 7),
      nanAt: null,
    },
    overfit: {
      tag: "gap val − train crece sin parar",
      math: "El modelo tiene mucha capacidad respecto a la cantidad de datos únicos (o demasiadas épocas): empieza a <b>memorizar el ruido del set de train</b> (Cap. 14) en vez de reglas generales, y empeora en textos nuevos.",
      fix: "<b>Sumá más datos únicos</b> (menos repeticiones), subí <b>weight decay</b> (ej. <code>0.1</code>) o <b>dropout</b>, o aplicá <b>early stopping</b> guardando el mejor checkpoint de <code>val</code>.",
      train: (t) => 0.55 + 4.9 * Math.exp(-t / 15) + 0.04 * noise(t, 8),
      val: (t) => {
        const down = 1.65 + 3.9 * Math.exp(-t / 15);
        const up = t > 38 ? 0.028 * (t - 38) : 0;
        return down + up + 0.04 * noise(t, 9);
      },
      nanAt: null,
      overfitAt: 38,
    },
    dead: {
      tag: "grad_norm ≈ 0.000001 · loss = ln(256) = 5.55",
      math: "La loss queda clavada en el azar puro ($\\ln V$). Causas clásicas: activaciones saturadas (sigmoid/tanh con pesos grandes → derivada 0), ReLUs muertas, un <code>.detach()</code> accidental o targets desalineados.",
      fix: "Imprimí <code>p.grad.norm()</code> por capa para ver <b>en qué módulo muere el gradiente</b>. Revisá la inicialización ($1/\\sqrt{d}$), residuales, <code>RMSNorm</code> y que no haya un <code>no_grad()</code> colado.",
      train: (t) => 5.545 + 0.025 * noise(t, 11),
      val: (t) => 5.555 + 0.02 * noise(t, 12),
      nanAt: null,
    },
  };

  function initSlide3() {
    const cv = document.getElementById("c27-s3-canvas");
    const btns = document.querySelectorAll("#c27-doc-btns .doc-btn");
    const diag = document.getElementById("c27-doc-diag");
    const tag = document.getElementById("c27-doc-tag");
    const slide3 = document.getElementById("slide-3");
    if (!cv || !diag) return;

    const p = new Plot(cv, {
      xmin: 0, xmax: 100, ymin: 0.4, ymax: 6.2,
      xlabel: "Pasos (×100)", ylabel: "Loss (nats)", aspect: 0.52,
    });
    let current = "healthy";

    function draw() {
      const sc = SCENARIOS[current];
      p.clear();
      p.axes(20, 1);

      p.segment(0, 5.545, 100, 5.545, "rgba(24,24,27,0.22)", 1.3, [5, 5]);
      p.label("azar puro ln(256) = 5.55", p.X(98), p.Y(5.545) - 5, "#71717a", "right", 10.5);

      if (sc.overfitAt) {
        p.clip((c) => {
          c.fillStyle = "rgba(225,29,72,0.08)";
          c.fillRect(p.X(sc.overfitAt), p.Y(p.ymax), p.X(100) - p.X(sc.overfitAt), p.Y(p.ymin) - p.Y(p.ymax));
        });
        p.segment(sc.overfitAt, p.ymin, sc.overfitAt, p.ymax, "rgba(225,29,72,0.45)", 1.5, [4, 4]);
        p.label("← empieza overfitting", p.X(sc.overfitAt) + 6, p.Y(5.05), C.e, "left", 11);
      }

      p.curve(sc.train, C.x, 2.8);
      p.curve(sc.val, C.w, 2.6, [6, 3]);

      if (sc.nanAt) {
        p.dot(sc.nanAt, 5.9, C.e, 7);
        p.label("💥 NaN / Inf!", p.X(sc.nanAt) + 10, p.Y(5.85), C.e, "left", 12.5);
      }

      tag.textContent = sc.tag;
      diag.innerHTML = `
        <p><b>🧠 Qué pasa matemáticamente:</b> ${sc.math}</p>
        <p><b>🔧 Qué perilla tocar:</b> ${sc.fix}</p>`;
      typeset(diag);
    }

    btns.forEach((b) => {
      b.addEventListener("click", () => {
        current = b.dataset.sc;
        btns.forEach((x) => x.classList.toggle("active", x.dataset.sc === current));
        draw();
      });
    });

    const redraw = () => { p.resize(); draw(); };
    resizers.push(redraw);
    if (slide3) slide3.addEventListener("slide:enter", redraw);
    draw();
  }

  // ============ SLIDE 4: grad_norm & Gradient Clipping ============
  function initSlide4() {
    const cv = document.getElementById("c27-s4-canvas");
    const slider = document.getElementById("c27-s4-clip");
    const out = document.getElementById("c27-s4-clip-out");
    const status = document.getElementById("c27-s4-status");
    const slide4 = document.getElementById("slide-4");
    if (!cv || !slider) return;

    const p = new Plot(cv, {
      xmin: 0, xmax: 80, ymin: 0, ymax: 5.5,
      xlabel: "Pasos", ylabel: "||g||₂", aspect: 0.52,
    });

    const raw = [];
    for (let i = 0; i <= 80; i++) {
      let v = 0.42 + 0.16 * Math.abs(noise(i, 2.5));
      if (i === 18) v = 4.6;
      if (i === 19) v = 1.9;
      if (i === 43) v = 3.8;
      if (i === 64) v = 5.1;
      raw.push(v);
    }

    function draw() {
      const cMax = +slider.value;
      out.textContent = cMax.toFixed(1);
      p.clear();
      p.axes(20, 1);

      p.clip((c) => {
        c.strokeStyle = "rgba(225,29,72,0.35)";
        c.lineWidth = 2;
        c.beginPath();
        raw.forEach((v, i) => (i ? c.lineTo(p.X(i), p.Y(v)) : c.moveTo(p.X(i), p.Y(v))));
        c.stroke();

        c.strokeStyle = C.y;
        c.lineWidth = 2.6;
        c.beginPath();
        raw.forEach((v, i) => {
          const cv2 = Math.min(v, cMax);
          i ? c.lineTo(p.X(i), p.Y(cv2)) : c.moveTo(p.X(i), p.Y(cv2));
        });
        c.stroke();
      });

      p.segment(0, cMax, 80, cMax, C.e, 1.8, [6, 4]);
      p.label(`max_norm = ${cMax.toFixed(1)}`, p.X(79), p.Y(cMax) - 6, C.e, "right", 11.5);

      const clippedCount = raw.filter((v) => v > cMax).length;
      const pct = ((clippedCount / raw.length) * 100).toFixed(0);
      if (clippedCount > 20) {
        status.className = "stat-chip warn";
        status.innerHTML = `⚠️ Recorta el <b>${pct}%</b> de los pasos: techo muy apretado (frena el aprendizaje normal).`;
      } else if (clippedCount === 0) {
        status.className = "stat-chip warn";
        status.innerHTML = `⚠️ Recorta <b>0%</b>: los picos de 4–5× pasan sin freno.`;
      } else {
        status.className = "stat-chip good";
        status.innerHTML = `✅ Recorta solo <b>${clippedCount} picos</b> (${pct}%): protege contra shocks sin tocar los pasos sanos.`;
      }
    }

    slider.addEventListener("input", draw);
    const redraw = () => { p.resize(); draw(); };
    resizers.push(redraw);
    if (slide4) slide4.addEventListener("slide:enter", redraw);
    draw();
  }

  // ============ SLIDE 6: WSD LR Schedule + Cooldown Drop ============
  function initSlide6() {
    const cv = document.getElementById("c27-s6-canvas");
    const slider = document.getElementById("c27-s6-cd");
    const out = document.getElementById("c27-s6-cd-out");
    const stat = document.getElementById("c27-s6-out");
    const slide6 = document.getElementById("slide-6");
    if (!cv || !slider) return;

    const p = new Plot(cv, {
      xmin: 0, xmax: 10000, ymin: 0.8, ymax: 3.2,
      xlabel: "Paso", ylabel: "val BPB", aspect: 0.54,
    });

    function draw() {
      const cdStart = +slider.value;
      out.textContent = cdStart;

      const lrAt = (s) => {
        if (s < 800) return s / 800;
        if (s < cdStart) return 1.0;
        return Math.max(0.02, 1.0 - 0.98 * ((s - cdStart) / (10000 - cdStart)));
      };

      const bpbAt = (s) => {
        const macro = 1.52 + 1.55 * Math.exp(-s / 1800) - 0.000022 * s;
        let cdDrop = 0;
        if (s > cdStart) {
          const prog = (s - cdStart) / (10000 - cdStart);
          const depth = 0.24 * (0.65 + 0.35 * ((cdStart - 4000) / 5000));
          cdDrop = depth * Math.pow(prog, 0.72);
        }
        return macro - cdDrop;
      };

      p.clear();
      p.axes(2000, 0.5);

      p.clip((c) => {
        c.fillStyle = "rgba(124,58,237,0.07)";
        c.fillRect(p.X(cdStart), p.Y(p.ymax), p.X(10000) - p.X(cdStart), p.Y(p.ymin) - p.Y(p.ymax));
      });
      p.segment(cdStart, p.ymin, cdStart, p.ymax, "rgba(124,58,237,0.45)", 1.5, [4, 4]);
      p.label("WSD Cooldown ↓", p.X(cdStart) + 6, p.Y(3.0), C.b, "left", 11);

      p.curve((s) => 0.88 + lrAt(s) * 0.52, C.b, 2.2, [5, 3]);
      p.curve(bpbAt, C.y, 2.9);

      const finalBpb = bpbAt(10000);
      const beforeCd = bpbAt(cdStart);
      stat.innerHTML = `<span class="stat-chip">BPB antes del cooldown: <b>${beforeCd.toFixed(3)}</b></span>
        <span class="stat-chip good">BPB final: <b>${finalBpb.toFixed(3)}</b> (−${(beforeCd - finalBpb).toFixed(3)})</span>`;
    }

    slider.addEventListener("input", draw);
    const redraw = () => { p.resize(); draw(); };
    resizers.push(redraw);
    if (slide6) slide6.addEventListener("slide:enter", redraw);
    draw();
  }

  // ============ SLIDE 7: Live Loss -> BPB / PPL Converter ============
  function initSlide7() {
    const cv = document.getElementById("c27-s7-canvas");
    const slider = document.getElementById("c27-s7-loss");
    const out = document.getElementById("c27-s7-loss-out");
    const stats = document.getElementById("c27-s7-stats");
    const slide7 = document.getElementById("slide-7");
    if (!cv || !slider) return;

    const p = new Plot(cv, { aspect: 0.52, pad: { l: 42, r: 16, t: 22, b: 36 } });

    function draw() {
      const loss = +slider.value;
      const bpb = loss / Math.LN2;
      const ppl = Math.exp(loss);
      const prob = Math.pow(2, -bpb) * 100;
      out.textContent = loss.toFixed(2);

      stats.innerHTML = `
        <span class="stat-chip">BPB = <b class="c-x">${bpb.toFixed(2)}</b></span>
        <span class="stat-chip">PPL = <b class="c-b">${ppl.toFixed(1)}</b></span>
        <span class="stat-chip good">Prob. byte real = <b>${prob.toFixed(1)}%</b></span>`;

      p.bars(
        ["Azar puro", "Tu modelo", "Modelo 40M", "v4 b0-only"],
        [8.0, bpb, 2.1, 0.99],
        ["#a1a1aa", C.x, C.w, C.y],
        8.6
      );
    }

    slider.addEventListener("input", draw);
    const redraw = () => { p.resize(); draw(); };
    resizers.push(redraw);
    if (slide7) slide7.addEventListener("slide:enter", redraw);
    draw();
  }

  // ============ SLIDE 8: PKM & MoE Utilization Diagnostics ============
  function initSlide8() {
    const cv = document.getElementById("c27-s8-canvas");
    const btns = document.querySelectorAll("#c27-s8-btns button[data-pkm]");
    const out = document.getElementById("c27-s8-out");
    const slide8 = document.getElementById("slide-8");
    if (!cv || !btns.length) return;

    const p = new Plot(cv, { aspect: 0.54, pad: { l: 42, r: 16, t: 22, b: 36 } });
    let mode = "healthy";

    function draw() {
      const labels = ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8"];
      const vals = mode === "healthy"
        ? [0.13, 0.12, 0.14, 0.11, 0.13, 0.12, 0.13, 0.12]
        : [0.62, 0.27, 0.05, 0.02, 0.01, 0.01, 0.01, 0.01];
      const cols = mode === "healthy"
        ? vals.map(() => C.y)
        : vals.map((v) => (v > 0.20 ? C.e : "#a1a1aa"));

      p.bars(labels, vals, cols, 0.72);
      // Target 1/8 = 12.5% dashed line
      const yTarget = p.H - p.pad.b - (0.125 / 0.72) * (p.H - p.pad.t - p.pad.b - 18);
      p.ctx.save();
      p.ctx.strokeStyle = C.b;
      p.ctx.lineWidth = 1.6;
      p.ctx.setLineDash([5, 4]);
      p.ctx.beginPath();
      p.ctx.moveTo(p.pad.l, yTarget);
      p.ctx.lineTo(p.W - p.pad.r, yTarget);
      p.ctx.stroke();
      p.ctx.restore();
      p.label("objetivo uniforme 1/E = 12.5%", p.W - p.pad.r - 4, yTarget - 6, C.b, "right", 10.5);

      if (mode === "healthy") {
        out.innerHTML = `<span class="stat-chip good">✅ MoE parejo (11%–14%) · PKM <code>slot_coverage = 100%</code> · Welch <code>|cos| = 0.044</code></span>`;
      } else {
        out.innerHTML = `<span class="stat-chip warn">💥 E1+E2 acaparan <b>89%</b> del tráfico · PKM cae a <b>18%</b> de slots vivos!</span>`;
      }
    }

    btns.forEach((b) => {
      b.addEventListener("click", () => {
        mode = b.dataset.pkm;
        btns.forEach((x) => x.classList.toggle("primary", x.dataset.pkm === mode));
        draw();
      });
    });

    const redraw = () => { p.resize(); draw(); };
    resizers.push(redraw);
    if (slide8) slide8.addEventListener("slide:enter", redraw);
    draw();
  }

  // ============ SLIDE 9: RLVR Entropy Collapse Diagnostics ============
  function initSlide9() {
    const cv = document.getElementById("c27-s9-canvas");
    const slider = document.getElementById("c27-s9-step");
    const stepOut = document.getElementById("c27-s9-step-out");
    const out = document.getElementById("c27-s9-out");
    const slide9 = document.getElementById("slide-9");
    if (!cv || !slider) return;

    const p = new Plot(cv, {
      xmin: 0, xmax: 500, ymin: 0, ymax: 1.05,
      xlabel: "Pasos RLVR", ylabel: "H normalizada / pass@k", aspect: 0.54,
    });

    const entAt = (s) => Math.max(0.03, 0.92 * Math.exp(-s / 145));
    const pass1At = (s) => 0.24 + 0.44 * (1 - Math.exp(-s / 120));
    const pass64At = (s) => 0.78 - 0.14 * (1 - Math.exp(-s / 240));

    function draw() {
      const s = +slider.value;
      stepOut.textContent = s;

      p.clear();
      p.axes(100, 0.25);

      p.curve(entAt, C.b, 2.8);
      p.curve(pass1At, C.y, 2.8);
      p.curve(pass64At, C.w, 2.6, [6, 3]);

      p.segment(s, 0, s, 1.05, "rgba(24,24,27,0.3)", 1.4, [4, 4]);
      p.dot(s, entAt(s), C.b, 6);
      p.dot(s, pass1At(s), C.y, 6);
      p.dot(s, pass64At(s), C.w, 6);

      const H = entAt(s);
      const p1 = pass1At(s) * 100;
      const p64 = pass64At(s) * 100;
      const degPct = Math.min(96, Math.round((1 - H) * 95));

      if (H < 0.22) {
        out.innerHTML = `<span class="stat-chip warn">💥 Entropía H=${H.toFixed(2)}: <b>${degPct}%</b> grupos GRPO con Â=0 · pass@1=${p1.toFixed(0)}% pero pass@64 cae a ${p64.toFixed(0)}%</span>`;
      } else {
        out.innerHTML = `<span class="stat-chip good">✅ H=${H.toFixed(2)} · pass@1=${p1.toFixed(0)}% · pass@64=${p64.toFixed(0)}% (grupos aún diversos)</span>`;
      }
    }

    slider.addEventListener("input", draw);
    const redraw = () => { p.resize(); draw(); };
    resizers.push(redraw);
    if (slide9) slide9.addEventListener("slide:enter", redraw);
    draw();
  }

  document.addEventListener("aim:ready", () => {
    initSlide3();
    initSlide4();
    initSlide6();
    initSlide7();
    initSlide8();
    initSlide9();
  });
})();
