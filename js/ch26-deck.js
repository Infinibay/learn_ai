// Interactive widgets for Chapter 15: Exponenciales y logaritmos sin miedo
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  // ============ SLIDE 2: e^x and its tangent (slope == value) ============
  function initSlide2() {
    const cv = document.getElementById("c15-s2-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: -2.8, xmax: 3.0, ymin: -1, ymax: 15, xlabel: "x", ylabel: "e^x", aspect: 0.58 });
    const sx = document.getElementById("c15-s2-x");
    const ox = document.getElementById("c15-s2-x-out");
    const out = document.getElementById("c15-s2-out");

    function draw() {
      const x0 = +sx.value;
      const y0 = Math.exp(x0);
      ox.textContent = x0.toFixed(2);

      p.clear(); p.axes(1, 3);
      // Tangent line: y = y0 + y0 * (x - x0)
      p.curve((x) => y0 + y0 * (x - x0), C.w, 2.2, [6, 4]);
      // Main curve e^x
      p.curve((x) => Math.exp(x), C.x, 3.0);
      // Dashed guides
      p.segment(x0, 0, x0, y0, "rgba(37,99,235,0.35)", 1.5, [4, 3]);
      p.segment(0, y0, x0, y0, "rgba(37,99,235,0.35)", 1.5, [4, 3]);
      p.dot(x0, y0, C.w, 7.5);
      p.label(`pendiente = ${y0.toFixed(2)}`, Math.min(p.W - 130, p.X(x0) + 10), Math.max(24, p.Y(y0) - 10), C.w, "left", 12);

      out.innerHTML = `<span class="stat-chip">x = <b class="c-x">${x0.toFixed(2)}</b></span>
        <span class="stat-chip">e<sup>x</sup> = <b class="c-y">${y0.toFixed(3)}</b></span>
        <span class="stat-chip good">pendiente d(e<sup>x</sup>)/dx = <b>${y0.toFixed(3)}</b></span>`;
    }

    sx.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 3: ln(x) as mirror of e^x across y = x ============
  function initSlide3() {
    const cv = document.getElementById("c15-s3-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: -3.2, xmax: 8.0, ymin: -3.2, ymax: 8.0, xlabel: "x", ylabel: "y", aspect: 0.62 });
    const sx = document.getElementById("c15-s3-x");
    const ox = document.getElementById("c15-s3-x-out");
    const out = document.getElementById("c15-s3-out");

    function draw() {
      const x0 = +sx.value;
      const y0 = Math.log(x0);
      ox.textContent = x0.toFixed(2);

      p.clear(); p.axes(2, 2);
      // Mirror line y = x
      p.curve((x) => x, "rgba(113,113,122,0.45)", 1.6, [5, 5]);
      // e^x
      p.curve((x) => Math.exp(x), "rgba(37,99,235,0.45)", 2.2);
      // ln(x)
      p.curve((x) => (x > 0.001 ? Math.log(x) : NaN), C.y, 3.0);

      // Mirror segment connecting (x0, ln(x0)) and (ln(x0), x0)
      p.segment(x0, y0, y0, x0, "rgba(217,119,6,0.5)", 1.6, [3, 3]);
      p.dot(y0, x0, C.x, 5.5);
      p.dot(x0, y0, C.y, 7.5);

      p.label("e^x", p.X(1.75), p.Y(6.4), C.x, "left", 12);
      p.label("ln(x)", p.X(6.1), p.Y(Math.log(6.1)) - 12, C.y, "left", 12);
      p.label("y = x", p.X(6.4), p.Y(6.8), "#71717a", "left", 11);

      const signCls = y0 < 0 ? "warn" : "good";
      out.innerHTML = `<span class="stat-chip">x = <b>${x0.toFixed(2)}</b></span>
        <span class="stat-chip ${signCls}">ln(x) = <b>${y0.toFixed(3)}</b></span>
        <span class="stat-chip">chequeo: e<sup>${y0.toFixed(2)}</sup> = <b>${Math.exp(y0).toFixed(2)}</b></span>`;
    }

    sx.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 5: Underflow vs Log-Prob Sum ============
  function initSlide5() {
    const cv = document.getElementById("c15-s5-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 300, ymin: -1500, ymax: 100, xlabel: "pasos N", ylabel: "log P", aspect: 0.56, pad: { l: 52, r: 16, t: 16, b: 32 } });
    const sn = document.getElementById("c15-s5-n"), on = document.getElementById("c15-s5-n-out");
    const sp = document.getElementById("c15-s5-p"), op = document.getElementById("c15-s5-p-out");
    const out = document.getElementById("c15-s5-out");

    function draw() {
      const N = +sn.value;
      const prob = +sp.value;
      on.textContent = N;
      op.textContent = prob.toFixed(2);

      const logp = Math.log(prob);
      const totalLog = N * logp;
      const raw = Math.pow(prob, N);

      const f32Limit = -88.7; // normal float32 min ~ 1.17e-38
      const f64Limit = -708.4; // normal float64 min ~ 2.2e-308

      p.clear(); p.axes(50, 300);

      p.clip((c) => {
        c.fillStyle = "rgba(217,119,6,0.08)";
        c.fillRect(p.X(0), p.Y(f32Limit), p.X(300) - p.X(0), p.Y(f64Limit) - p.Y(f32Limit));
        c.fillStyle = "rgba(225,29,72,0.10)";
        c.fillRect(p.X(0), p.Y(f64Limit), p.X(300) - p.X(0), p.Y(-1500) - p.Y(f64Limit));
      });

      p.segment(0, f32Limit, 300, f32Limit, C.w, 1.5, [5, 4]);
      p.segment(0, f64Limit, 300, f64Limit, C.e, 1.5, [5, 4]);
      p.label("límite float32 (≈ 10⁻³⁸)", p.X(148), p.Y(f32Limit) - 5, C.w, "left", 11);
      p.label("límite float64 (≈ 10⁻³⁰⁸)", p.X(148), p.Y(f64Limit) - 5, C.e, "left", 11);

      p.curve((n) => n * logp, C.y, 3.0);
      p.dot(N, Math.max(-1490, totalLog), C.y, 7.5);

      const f32Dead = totalLog < f32Limit;
      const f64Dead = raw === 0;
      const rawStr = f64Dead ? "0.0 (UNDERFLOW!)" : raw.toExponential(2);

      out.innerHTML = `<span class="stat-chip ${f64Dead ? "warn" : ""}">p<sup>N</sup> en float64: <b>${rawStr}</b></span>
        <span class="stat-chip ${f32Dead ? "warn" : ""}">float32: <b>${f32Dead ? "MUERTO (0.0)" : "vivo"}</b></span>
        <span class="stat-chip good">Σ ln(p): <b>${totalLog.toFixed(1)} nats</b></span>`;
    }

    sn.addEventListener("input", draw);
    sp.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-4");
    linkSymbols("#slide-7");
    initSlide2();
    initSlide3();
    initSlide5();
  });
})();
