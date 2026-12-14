// Interactive widgets for Chapter 13: Entrenar bien
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  // ============ SLIDE 3: Xavier/He Signal RMS Scale across 10 layers ============
  function initSlide3() {
    const cv = document.getElementById("c13-s3-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 10, ymin: 0, ymax: 3, aspect: 0.54, pad: { l: 38, r: 14, t: 18, b: 30 } });
    const ssc = document.getElementById("c13-s3-sc"), osc = document.getElementById("c13-s3-sc-out");
    const status = document.getElementById("c13-s3-status");

    function draw() {
      const scale = +ssc.value;
      osc.textContent = scale.toFixed(2) + "×";

      const labels = [];
      const vals = [];
      const colors = [];
      // Expected RMS propagation across 10 ReLU layers when weight scale = scale * sqrt(2/n)
      let rms = 1.0;
      for (let layer = 1; layer <= 10; layer++) {
        rms = rms * scale;
        labels.push("L" + layer);
        vals.push(Math.min(rms, 20));
        if (rms < 0.25) colors.push(C.e);
        else if (rms > 3.5) colors.push(C.e);
        else if (Math.abs(rms - 1.0) < 0.35) colors.push(C.y);
        else colors.push(C.w);
      }

      const trueEnd = Math.pow(scale, 10);
      p.bars(labels, vals, colors, Math.max(2.2, Math.min(20, Math.max(...vals) * 1.15)));

      if (scale < 0.82) {
        status.className = "stat-chip warn";
        status.innerHTML = `💀 <b>Señal muerta (Vanishing):</b> en la capa 10 la escala RMS cayó a <b>${trueEnd.toFixed(4)}</b>. Las capas profundas reciben casi puro cero.`;
      } else if (scale > 1.22) {
        status.className = "stat-chip warn";
        status.innerHTML = `💥 <b>Señal explotando (Exploding):</b> en la capa 10 ya llegó a <b>${trueEnd.toFixed(1)}×</b> (en 50 capas es <code>NaN</code>).`;
      } else {
        status.className = "stat-chip good";
        status.innerHTML = `✅ <b>Zona He / Kaiming saludable:</b> en la capa 10 la señal sigue viva cerca de <b>${trueEnd.toFixed(2)}</b>.`;
      }
    }

    ssc.addEventListener("input", draw);
    document.querySelectorAll("[data-init]").forEach((btn) => {
      btn.onclick = () => {
        ssc.value = btn.dataset.init;
        document.querySelectorAll("[data-init]").forEach((b) => b.classList.remove("primary"));
        btn.classList.add("primary");
        draw();
      };
    });
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 5: 2D Ravine Race (SGD vs Momentum vs AdamW) ============
  function initSlide5() {
    const cv = document.getElementById("c13-s5-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -4.2, xmax: 1.4, ymin: -2.0, ymax: 2.0, xlabel: "w₁ (suave)", ylabel: "w₂ (empinado)", aspect: 0.62 });
    const btnGo = document.getElementById("c13-s5-go");
    const btnStep = document.getElementById("c13-s5-step");
    const btnRst = document.getElementById("c13-s5-rst");
    const stats = document.getElementById("c13-s5-stats");

    // Narrow elongated ravine: L(x, y) = 0.08 x^2 + 2.4 y^2
    const A = 0.08, B = 2.4;
    const loss = (x, y) => A * x * x + B * y * y;
    const grad = (x, y) => [2 * A * x, 2 * B * y];

    let sgd, mom, adam, stepCount, timer = null;

    function reset() {
      stop();
      const x0 = -3.6, y0 = 1.3;
      sgd = { x: x0, y: y0, trail: [[x0, y0]] };
      mom = { x: x0, y: y0, vx: 0, vy: 0, trail: [[x0, y0]] };
      adam = { x: x0, y: y0, mx: 0, my: 0, vx: 0, vy: 0, t: 0, trail: [[x0, y0]] };
      stepCount = 0;
      draw();
    }

    function doStep() {
      stepCount++;

      // 1) Vanilla SGD (lr = 0.36 -> oscillates strongly on steep y axis)
      {
        const [gx, gy] = grad(sgd.x, sgd.y);
        sgd.x -= 0.36 * gx;
        sgd.y -= 0.36 * gy;
        sgd.trail.push([sgd.x, sgd.y]);
      }

      // 2) Momentum (beta = 0.82, lr = 0.14)
      {
        const [gx, gy] = grad(mom.x, mom.y);
        mom.vx = 0.82 * mom.vx + gx;
        mom.vy = 0.82 * mom.vy + gy;
        mom.x -= 0.14 * mom.vx;
        mom.y -= 0.14 * mom.vy;
        mom.trail.push([mom.x, mom.y]);
      }

      // 3) AdamW (b1 = 0.85, b2 = 0.99, lr = 0.28, wd = 0.01)
      {
        const [gx, gy] = grad(adam.x, adam.y);
        adam.t++;
        const b1 = 0.85, b2 = 0.99, eps = 1e-8, lr = 0.28, wd = 0.01;
        adam.mx = b1 * adam.mx + (1 - b1) * gx;
        adam.my = b1 * adam.my + (1 - b1) * gy;
        adam.vx = b2 * adam.vx + (1 - b2) * gx * gx;
        adam.vy = b2 * adam.vy + (1 - b2) * gy * gy;
        const mhx = adam.mx / (1 - Math.pow(b1, adam.t));
        const mhy = adam.my / (1 - Math.pow(b1, adam.t));
        const vhx = adam.vx / (1 - Math.pow(b2, adam.t));
        const vhy = adam.vy / (1 - Math.pow(b2, adam.t));
        adam.x = adam.x * (1 - lr * wd) - lr * mhx / (Math.sqrt(vhx) + eps);
        adam.y = adam.y * (1 - lr * wd) - lr * mhy / (Math.sqrt(vhy) + eps);
        adam.trail.push([adam.x, adam.y]);
      }

      draw();
      if (stepCount >= 45) stop();
    }

    function drawTrail(trail, col) {
      p.clip((c) => {
        c.strokeStyle = col;
        c.lineWidth = 2.4;
        c.lineJoin = "round";
        c.beginPath();
        trail.forEach(([x, y], i) => {
          i ? c.lineTo(p.X(x), p.Y(y)) : c.moveTo(p.X(x), p.Y(y));
        });
        c.stroke();
      });
      const [lx, ly] = trail[trail.length - 1];
      p.dot(lx, ly, col, 7);
    }

    function draw() {
      p.clear();

      // Contour ellipses for L(x,y) = level
      p.clip((c) => {
        const levels = [0.08, 0.25, 0.6, 1.2, 2.2, 3.8, 6.0];
        levels.forEach((lvl) => {
          const rx = Math.sqrt(lvl / A);
          const ry = Math.sqrt(lvl / B);
          c.strokeStyle = "rgba(24,24,27,0.11)";
          c.lineWidth = 1.2;
          c.beginPath();
          for (let i = 0; i <= 90; i++) {
            const a = (i / 90) * Math.PI * 2;
            const px = p.X(rx * Math.cos(a));
            const py = p.Y(ry * Math.sin(a));
            i ? c.lineTo(px, py) : c.moveTo(px, py);
          }
          c.closePath();
          c.stroke();
        });
      });

      p.axes(1, 1);

      // Minimum target star/dot at (0, 0)
      p.dot(0, 0, "#18181b", 5.5);
      p.label("mínimo (0,0)", p.X(0) + 9, p.Y(0) - 8, "#18181b", "left", 11);

      drawTrail(sgd.trail, C.e);
      drawTrail(mom.trail, C.w);
      drawTrail(adam.trail, C.y);

      // Legend
      p.label("● SGD", p.pad.l + 10, p.pad.t + 15, C.e, "left", 12);
      p.label("● Momentum", p.pad.l + 68, p.pad.t + 15, C.w, "left", 12);
      p.label("● AdamW", p.pad.l + 162, p.pad.t + 15, C.y, "left", 12);

      stats.innerHTML = `
        <span class="stat-chip">Paso: <b>${stepCount}</b></span>
        <span class="stat-chip">SGD L=<b>${loss(sgd.x, sgd.y).toFixed(2)}</b></span>
        <span class="stat-chip">Mom L=<b>${loss(mom.x, mom.y).toFixed(2)}</b></span>
        <span class="stat-chip good">AdamW L=<b>${loss(adam.x, adam.y).toFixed(3)}</b></span>`;
    }

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
      if (btnGo) btnGo.textContent = "🏁 Largada";
    }

    btnGo.onclick = () => {
      if (timer) return stop();
      if (stepCount >= 45) reset();
      btnGo.textContent = "⏸ Pausar";
      timer = setInterval(doStep, 95);
    };
    btnStep.onclick = () => { stop(); if (stepCount < 45) doStep(); };
    btnRst.onclick = reset;
    resizers.push(() => { p.resize(); draw(); });
    reset();
  }

  // ============ SLIDE 7: LR Schedule Explorer (Warmup + Cosine + Cooldown) ============
  function initSlide7() {
    const cv = document.getElementById("c13-s7-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 100, ymin: 0, ymax: 11, xlabel: "progreso (% pasos)", ylabel: "LR (×1e-4)", aspect: 0.52 });
    const swu = document.getElementById("c13-s7-wu"), owu = document.getElementById("c13-s7-wu-out");
    const spk = document.getElementById("c13-s7-pk"), opk = document.getElementById("c13-s7-pk-out");
    const scd = document.getElementById("c13-s7-cd"), ocd = document.getElementById("c13-s7-cd-out");
    const status = document.getElementById("c13-s7-status");

    let mode = "cosine"; // "cosine" | "wsd" | "const"

    function lrAt(t, wu, pk, cd) {
      if (mode === "const") return pk;
      const minLr = pk * 0.08;
      if (wu > 0 && t < wu) return pk * (t / wu);
      const cdStart = 100 - cd;
      if (mode === "wsd") {
        if (t <= cdStart) return pk;
        const frac = (t - cdStart) / Math.max(1, cd);
        return pk * (1 - frac); // linear cooldown to 0
      }
      // cosine + optional final linear cooldown
      if (t <= cdStart) {
        const span = Math.max(1, cdStart - wu);
        const prog = (t - wu) / span;
        return minLr + 0.5 * (pk - minLr) * (1 + Math.cos(Math.PI * prog));
      }
      const frac = (t - cdStart) / Math.max(1, cd);
      return minLr * (1 - frac);
    }

    function draw() {
      const wu = +swu.value;
      const pk = +spk.value;
      const cd = +scd.value;
      owu.textContent = wu + "%";
      opk.textContent = pk.toFixed(1) + "e-4";
      ocd.textContent = cd + "%";

      p.clear();

      // Shaded phase regions
      p.clip((c) => {
        if (mode !== "const" && wu > 0) {
          c.fillStyle = "rgba(217,119,6,0.10)";
          c.fillRect(p.X(0), p.Y(p.ymax), p.X(wu) - p.X(0), p.Y(0) - p.Y(p.ymax));
        }
        if (mode !== "const" && cd > 0) {
          c.fillStyle = "rgba(5,150,105,0.10)";
          c.fillRect(p.X(100 - cd), p.Y(p.ymax), p.X(100) - p.X(100 - cd), p.Y(0) - p.Y(p.ymax));
        }
      });

      p.axes(20, 2);
      p.curve((t) => lrAt(t, wu, pk, cd), C.x, 3.2);

      if (mode !== "const") {
        if (wu > 0) p.label("Warmup", p.X(wu / 2), p.pad.t + 16, C.w, "center", 11);
        p.label(mode === "wsd" ? "Meseta estable" : "Cosine decay", p.X((wu + 100 - cd) / 2), p.pad.t + 16, C.x, "center", 11);
        if (cd > 0) p.label("Cooldown", p.X(100 - cd / 2), p.pad.t + 16, C.y, "center", 11);
      } else {
        p.label("LR constante", p.X(50), p.pad.t + 16, C.e, "center", 11);
      }

      if (mode === "cosine") {
        status.className = "stat-chip good";
        status.innerHTML = `🌊 <b>Warmup (${wu}%) + Cosine + Cooldown (${cd}%):</b> pico en <b>${pk.toFixed(1)}e-4</b>, baja suave hasta 0.`;
      } else if (mode === "wsd") {
        status.className = "stat-chip good";
        status.innerHTML = `📐 <b>WSD (Warmup-Stable-Decay):</b> muy usado en LLMs modernos porque podés extender el entrenamiento sin reiniciar el schedule.`;
      } else {
        status.className = "stat-chip warn";
        status.innerHTML = `➖ <b>Constante (${pk.toFixed(1)}e-4):</b> al final rebota alrededor del mínimo y nunca termina de asentarse.`;
      }
    }

    [swu, spk, scd].forEach((el) => el.addEventListener("input", draw));
    document.querySelectorAll("[data-sched]").forEach((btn) => {
      btn.onclick = () => {
        mode = btn.dataset.sched;
        document.querySelectorAll("[data-sched]").forEach((b) => b.classList.remove("primary"));
        btn.classList.add("primary");
        draw();
      };
    });
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-5");
    linkSymbols("#slide-7");
    linkSymbols("#slide-8");
    initSlide3();
    initSlide5();
    initSlide7();
  });
})();
