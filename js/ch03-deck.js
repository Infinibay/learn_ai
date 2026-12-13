// Interactive widgets for Chapter 3: Descenso de gradiente en 1D
(function () {
  const KM = [1.5, 2, 3, 4.2, 5, 6.5, 7, 8.3, 10, 12];
  const PRICE = [4.6, 4.5, 6.6, 7.2, 9.3, 9.7, 11.3, 13.5, 13.8, 17.4];
  const N = KM.length;
  const B_FIX = 2.5;

  const L = (w) => {
    let s = 0;
    for (let i = 0; i < N; i++) { const e = w * KM[i] + B_FIX - PRICE[i]; s += e * e; }
    return s / N;
  };
  const dL = (w) => {
    let s = 0;
    for (let i = 0; i < N; i++) { const e = w * KM[i] + B_FIX - PRICE[i]; s += 2 * e * KM[i]; }
    return s / N;
  };
  let num = 0, den = 0;
  for (let i = 0; i < N; i++) { num += (PRICE[i] - B_FIX) * KM[i]; den += KM[i] * KM[i]; }
  const W_STAR = num / den;

  const C = {
    w: "#d97706", b: "#7c3aed", x: "#2563eb", y: "#059669",
    yh: "#0d9488", e: "#e11d48", grid: "rgba(24,24,27,0.07)",
    axis: "rgba(24,24,27,0.28)", text: "#71717a", ink: "#18181b",
  };

  class Plot {
    constructor(canvas, opt) {
      this.cv = canvas; this.ctx = canvas.getContext("2d");
      Object.assign(this, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1,
        pad: { l: 42, r: 14, t: 14, b: 32 },
        xlabel: "", ylabel: "", aspect: 0.56,
      }, opt);
      this.resize();
    }
    resize() {
      const dpr = window.devicePixelRatio || 1;
      const w = this.cv.clientWidth || 500;
      const h = Math.round(w * this.aspect);
      this.cv.style.height = h + "px";
      this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.W = w; this.H = h;
    }
    X(x) { const p = this.pad; return p.l + (x - this.xmin) / (this.xmax - this.xmin) * (this.W - p.l - p.r); }
    Y(y) { const p = this.pad; return this.H - p.b - (y - this.ymin) / (this.ymax - this.ymin) * (this.H - p.t - p.b); }
    invX(px) { const p = this.pad; return this.xmin + (px - p.l) / (this.W - p.l - p.r) * (this.xmax - this.xmin); }
    clear() { this.ctx.clearRect(0, 0, this.W, this.H); }
    axes(xstep, ystep) {
      const c = this.ctx; c.save();
      c.lineWidth = 1; c.font = "11px 'JetBrains Mono', monospace"; c.fillStyle = C.text;
      for (let x = Math.ceil(this.xmin / xstep) * xstep; x <= this.xmax + xstep * 1e-6; x += xstep) {
        c.strokeStyle = C.grid; c.beginPath(); c.moveTo(this.X(x), this.Y(this.ymin)); c.lineTo(this.X(x), this.Y(this.ymax)); c.stroke();
        c.textAlign = "center"; c.fillText(+x.toFixed(2), this.X(x), this.H - this.pad.b + 15);
      }
      for (let y = Math.ceil(this.ymin / ystep) * ystep; y <= this.ymax + ystep * 1e-6; y += ystep) {
        c.strokeStyle = C.grid; c.beginPath(); c.moveTo(this.X(this.xmin), this.Y(y)); c.lineTo(this.X(this.xmax), this.Y(y)); c.stroke();
        c.textAlign = "right"; c.fillText(+y.toFixed(2), this.pad.l - 6, this.Y(y) + 4);
      }
      c.strokeStyle = C.axis; c.lineWidth = 1.4;
      if (this.ymin <= 0 && this.ymax >= 0) { c.beginPath(); c.moveTo(this.X(this.xmin), this.Y(0)); c.lineTo(this.X(this.xmax), this.Y(0)); c.stroke(); }
      if (this.xmin <= 0 && this.xmax >= 0) { c.beginPath(); c.moveTo(this.X(0), this.Y(this.ymin)); c.lineTo(this.X(0), this.Y(this.ymax)); c.stroke(); }
      c.fillStyle = "#52525b"; c.font = "600 12px 'Plus Jakarta Sans', sans-serif";
      c.textAlign = "right"; c.fillText(this.xlabel, this.W - this.pad.r, this.H - 4);
      c.save(); c.translate(13, this.pad.t + 2); c.rotate(-Math.PI / 2); c.textAlign = "right"; c.fillText(this.ylabel, 0, 0); c.restore();
      c.restore();
    }
    clip(fn) {
      const c = this.ctx, p = this.pad;
      c.save(); c.beginPath(); c.rect(p.l, p.t, this.W - p.l - p.r, this.H - p.t - p.b); c.clip();
      fn(c); c.restore();
    }
    curve(f, color, width = 2.8, dash = []) {
      this.clip((c) => {
        c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash); c.beginPath();
        for (let i = 0; i <= 260; i++) {
          const x = this.xmin + i / 260 * (this.xmax - this.xmin);
          const y = f(x);
          i ? c.lineTo(this.X(x), this.Y(y)) : c.moveTo(this.X(x), this.Y(y));
        }
        c.stroke(); c.setLineDash([]);
      });
    }
    dot(x, y, color, r = 6.5) {
      const c = this.ctx;
      c.fillStyle = color; c.beginPath(); c.arc(this.X(x), this.Y(y), r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#ffffff"; c.lineWidth = 2; c.stroke();
    }
  }

  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  // ============ SLIDE 2: Hover formula -> code linker ============
  function initSlide2() {
    document.querySelectorAll("#slide-2 .sym-card[data-lines]").forEach((card) => {
      const ids = card.dataset.lines.split(",");
      const toggle = (on) => {
        card.classList.toggle("hl", on);
        ids.forEach((id) => { const el = document.getElementById(id); if (el) el.classList.toggle("hl", on); });
      };
      card.addEventListener("mouseenter", () => toggle(true));
      card.addEventListener("mouseleave", () => toggle(false));
    });
  }

  // ============ SLIDE 3: Step-by-step slow motion ============
  function initSlide3() {
    const cv = document.getElementById("c3-s3-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 2.5, ymin: 0, ymax: 60, xlabel: "w", ylabel: "L(w)", aspect: 0.56 });
    const btnStep = document.getElementById("c3-s3-step");
    const btnRun = document.getElementById("c3-s3-run");
    const btnReset = document.getElementById("c3-s3-reset");
    const out = document.getElementById("c3-s3-out");
    const LR = 0.004;
    let trail = [0.2], timer = null;

    function draw() {
      p.clear(); p.axes(0.5, 10);
      p.curve(L, "#71717a", 2.6);
      p.dot(W_STAR, L(W_STAR), "rgba(5,150,105,0.45)", 5);
      p.clip((c) => {
        c.strokeStyle = C.w; c.lineWidth = 2; c.setLineDash([4, 3]);
        c.beginPath();
        trail.forEach((w, i) => { i ? c.lineTo(p.X(w), p.Y(L(w))) : c.moveTo(p.X(w), p.Y(L(w))); });
        c.stroke(); c.setLineDash([]);
      });
      trail.forEach((w, i) => {
        const isLast = i === trail.length - 1;
        p.dot(w, Math.min(L(w), 59), isLast ? C.w : "rgba(217,119,6,0.4)", isLast ? 8 : 4.5);
      });
      const w = trail[trail.length - 1], g = dL(w), step = -LR * g;
      out.innerHTML = `<span class="stat-chip">Paso: <b>${trail.length - 1}</b></span>
        <span class="stat-chip">w = <b class="c-w">${w.toFixed(3)}</b></span>
        <span class="stat-chip">pendiente = <b>${g.toFixed(1)}</b></span>
        <span class="stat-chip good">próximo salto: <b>${step >= 0 ? "+" : ""}${step.toFixed(3)}</b></span>`;
    }
    function doStep() {
      const w = trail[trail.length - 1];
      const nw = w - LR * dL(w);
      trail.push(nw);
      draw();
      if (Math.abs(dL(nw)) < 0.25 || trail.length > 30) stop();
    }
    function stop() { if (timer) clearInterval(timer); timer = null; if (btnRun) btnRun.textContent = "▶ Automático"; }
    btnStep.onclick = () => { stop(); doStep(); };
    btnRun.onclick = () => {
      if (timer) return stop();
      btnRun.textContent = "⏸ Pausar";
      timer = setInterval(doStep, 260);
    };
    btnReset.onclick = () => { stop(); trail = [0.2]; draw(); };
    resizers.push(() => { p.resize(); draw(); }); draw();
  }

  // ============ SLIDE 5: Learning Rate Lab ============
  function initSlide5() {
    const cv = document.getElementById("c3-s5-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: -0.2, xmax: 2.7, ymin: 0, ymax: 75, xlabel: "w", ylabel: "L(w)", aspect: 0.56 });
    const slr = document.getElementById("c3-s5-lr"), olr = document.getElementById("c3-s5-lr-out");
    const status = document.getElementById("c3-s5-status");

    function draw() {
      const lr = +slr.value;
      olr.textContent = lr.toFixed(4);
      let w = 0.25;
      const pts = [w];
      let diverged = false;
      for (let k = 0; k < 25; k++) {
        w = w - lr * dL(w);
        pts.push(w);
        if (Math.abs(w) > 8 || !Number.isFinite(w)) { diverged = true; break; }
      }
      p.clear(); p.axes(0.5, 15);
      p.curve(L, "#71717a", 2.5);
      p.dot(W_STAR, L(W_STAR), "rgba(5,150,105,0.45)", 5);

      const lineCol = diverged ? C.e : (lr > 0.015 ? C.w : C.yh);
      p.clip((c) => {
        c.strokeStyle = lineCol; c.lineWidth = 2.2;
        c.beginPath();
        pts.forEach((x, i) => {
          const y = Math.min(L(x), 85);
          i ? c.lineTo(p.X(x), p.Y(y)) : c.moveTo(p.X(x), p.Y(y));
        });
        c.stroke();
      });
      pts.forEach((x, i) => {
        if (x >= p.xmin && x <= p.xmax && L(x) <= p.ymax) {
          p.dot(x, L(x), i === pts.length - 1 ? lineCol : "rgba(24,24,27,0.35)", i === pts.length - 1 ? 7.5 : 3.8);
        }
      });

      const lastW = pts[pts.length - 1];
      if (diverged) {
        status.className = "stat-chip warn";
        status.innerHTML = `💥 <b>¡Divergencia!</b> El paso es tan grande que rebota cada vez más alto y se va a infinito (NaN).`;
      } else if (lr > 0.015) {
        status.className = "stat-chip";
        status.innerHTML = `⚡ <b>Oscila mucho:</b> salta de una pared a la otra del valle antes de calmarse.`;
      } else if (Math.abs(lastW - W_STAR) > 0.2) {
        status.className = "stat-chip";
        status.innerHTML = `🐢 <b>Demasiado lento:</b> después de 25 pasos todavía está lejos del fondo (w = ${lastW.toFixed(2)}).`;
      } else {
        status.className = "stat-chip good";
        status.innerHTML = `✅ <b>¡Justo!</b> Converge limpio y rápido al fondo del valle (w = ${lastW.toFixed(2)}).`;
      }
    }

    const lrBtns = Array.from(document.querySelectorAll("[data-lr]"));
    slr.addEventListener("input", () => {
      lrBtns.forEach((b) => b.classList.remove("primary"));
      draw();
    });
    lrBtns.forEach((btn) => {
      btn.onclick = () => {
        slr.value = btn.dataset.lr;
        lrBtns.forEach((b) => b.classList.toggle("primary", b === btn));
        draw();
      };
    });
    resizers.push(() => { p.resize(); draw(); }); draw();
  }

  // ============ SLIDE 6: Race — Random (Ch1) vs Gradient Descent (Ch3) ============
  function initSlide6() {
    const c1 = document.getElementById("c3-s6-rand"), c2 = document.getElementById("c3-s6-gd");
    if (!c1 || !c2) return;
    const p1 = new Plot(c1, { xmin: 0, xmax: 2.5, ymin: 0, ymax: 60, xlabel: "w", ylabel: "L(w)", aspect: 0.62, pad: { l: 38, r: 10, t: 10, b: 28 } });
    const p2 = new Plot(c2, { xmin: 0, xmax: 2.5, ymin: 0, ymax: 60, xlabel: "w", ylabel: "L(w)", aspect: 0.62, pad: { l: 38, r: 10, t: 10, b: 28 } });
    const btn = document.getElementById("c3-s6-go"), rst = document.getElementById("c3-s6-rst");
    const o1 = document.getElementById("c3-s6-o1"), o2 = document.getElementById("c3-s6-o2");

    let w1, w2, t1, t2, tries1, kept1, steps2, timer = null;
    function reset() {
      stop();
      w1 = 0.15; w2 = 0.15; t1 = [w1]; t2 = [w2]; tries1 = 0; kept1 = 0; steps2 = 0;
      draw();
    }
    function tick() {
      // Random step
      if (Math.abs(w1 - W_STAR) > 0.02) {
        const nw = w1 + (Math.random() - 0.5) * 0.45;
        tries1++;
        if (L(nw) < L(w1)) { w1 = nw; kept1++; t1.push(w1); }
      }
      // Gradient descent step
      if (Math.abs(w2 - W_STAR) > 0.015) {
        w2 = w2 - 0.005 * dL(w2);
        steps2++; t2.push(w2);
      }
      draw();
      if (tries1 >= 80 || (Math.abs(w1 - W_STAR) <= 0.02 && Math.abs(w2 - W_STAR) <= 0.015)) stop();
    }
    function drawOne(p, trail, col) {
      p.clear(); p.axes(0.5, 15);
      p.curve(L, "#71717a", 2.4);
      p.dot(W_STAR, L(W_STAR), "rgba(5,150,105,0.45)", 5);
      trail.forEach((w, i) => p.dot(w, Math.min(L(w), 59), i === trail.length - 1 ? col : "rgba(24,24,27,0.28)", i === trail.length - 1 ? 7.5 : 3.5));
    }
    function draw() {
      drawOne(p1, t1, C.e);
      drawOne(p2, t2, C.y);
      o1.innerHTML = `Azar: <b>${tries1}</b> intentos (${kept1} útiles) · error <b>${L(w1).toFixed(2)}</b>`;
      o2.innerHTML = `Gradiente: <b>${steps2}</b> pasos (100% útiles) · error <b>${L(w2).toFixed(2)}</b>`;
    }
    function stop() { if (timer) clearInterval(timer); timer = null; if (btn) btn.textContent = "🏁 Largada"; }
    btn.onclick = () => {
      if (timer) return stop();
      reset();
      btn.textContent = "⏸ Pausar";
      timer = setInterval(tick, 90);
    };
    rst.onclick = reset;
    resizers.push(() => { p1.resize(); p2.resize(); draw(); }); reset();
  }

  // ============ SLIDE 7: Local Minima Trap (click anywhere to drop ball) ============
  function initSlide7() {
    const cv = document.getElementById("c3-s7-canvas"); if (!cv) return;
    // Bumpy 2-valley terrain: shallow local min near x=-1.45, deeper global min near x=1.55
    const f = (x) => 0.14 * Math.pow(x, 4) - 0.68 * x * x - 0.35 * x + 2.6;
    const df = (x) => 0.56 * Math.pow(x, 3) - 1.36 * x - 0.35;
    const p = new Plot(cv, { xmin: -2.8, xmax: 2.8, ymin: 0, ymax: 4.6, xlabel: "w", ylabel: "L(w)", aspect: 0.52 });
    const out = document.getElementById("c3-s7-out");
    let x = -2.2, trail = [x], timer = null;

    function dropAt(x0) {
      if (timer) clearInterval(timer);
      x = Math.max(-2.65, Math.min(2.65, x0));
      trail = [x];
      draw();
      timer = setInterval(() => {
        const g = df(x);
        x = x - 0.12 * g;
        trail.push(x);
        draw();
        if (Math.abs(g) < 0.02 || trail.length > 55) { clearInterval(timer); timer = null; }
      }, 45);
    }

    function draw() {
      p.clear(); p.axes(1, 1);
      p.curve(f, "#52525b", 2.8);
      // Mark local and global minima subtly
      p.dot(-1.42, f(-1.42), "rgba(225,29,72,0.45)", 5);
      p.dot(1.66, f(1.66), "rgba(5,150,105,0.5)", 5);
      trail.forEach((tx, i) => {
        const last = i === trail.length - 1;
        p.dot(tx, f(tx), last ? C.w : "rgba(217,119,6,0.32)", last ? 8 : 3.5);
      });
      const inLocal = x < 0 && Math.abs(df(x)) < 0.12;
      const inGlobal = x > 0 && Math.abs(df(x)) < 0.12;
      if (inLocal) {
        out.className = "stat-chip warn";
        out.innerHTML = `⚠️ <b>¡Atrapado en un mínimo local!</b> El piso está plano (pendiente 0), pero hay un valle más profundo a la derecha.`;
      } else if (inGlobal) {
        out.className = "stat-chip good";
        out.innerHTML = `★ <b>¡Mínimo global!</b> Llegaste al valle más profundo de todo el terreno.`;
      } else {
        out.className = "stat-chip";
        out.innerHTML = `Hacé clic en cualquier parte de la curva para soltar la bolita (w = ${x.toFixed(2)}).`;
      }
    }

    cv.addEventListener("pointerdown", (e) => {
      const r = cv.getBoundingClientRect();
      dropAt(p.invX(e.clientX - r.left));
    });
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 6a: Same lr on Wide vs Narrow Valley ============
  function initSlide6a() {
    const c1 = document.getElementById("c3-s6a-wide"), c2 = document.getElementById("c3-s6a-narrow");
    if (!c1 || !c2) return;
    const p1 = new Plot(c1, { xmin: -2.2, xmax: 2.2, ymin: 0, ymax: 32, xlabel: "w", ylabel: "L", aspect: 0.72, pad: { l: 34, r: 8, t: 10, b: 26 } });
    const p2 = new Plot(c2, { xmin: -2.2, xmax: 2.2, ymin: 0, ymax: 32, xlabel: "w", ylabel: "L", aspect: 0.72, pad: { l: 34, r: 8, t: 10, b: 26 } });
    const slr = document.getElementById("c3-s6a-lr"), olr = document.getElementById("c3-s6a-lr-out");
    const o1 = document.getElementById("c3-s6a-o1"), o2 = document.getElementById("c3-s6a-o2");

    function sim(p, cVal, lr, outEl) {
      const f = (w) => 0.5 * cVal * w * w;
      let w = 1.0;
      const pts = [w];
      let boom = false;
      for (let k = 0; k < 10; k++) {
        w = w - lr * (cVal * w);
        pts.push(w);
        if (Math.abs(w) > 3.5) { boom = true; break; }
      }
      p.clear(); p.axes(1, p.ymax / 4);
      p.curve(f, "#71717a", 2.4);
      const col = boom ? C.e : C.y;
      p.clip((ctx) => {
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
        pts.forEach((x, i) => {
          const y = Math.min(f(x), p.ymax * 1.2);
          i ? ctx.lineTo(p.X(x), p.Y(y)) : ctx.moveTo(p.X(x), p.Y(y));
        });
        ctx.stroke();
      });
      pts.forEach((x, i) => {
        if (x >= p.xmin && x <= p.xmax && f(x) <= p.ymax) {
          p.dot(x, f(x), i === pts.length - 1 ? col : "rgba(24,24,27,0.3)", i === pts.length - 1 ? 7 : 3.5);
        }
      });
      outEl.className = "stat-chip " + (boom ? "warn" : "good");
      outEl.innerHTML = boom ? `💥 ¡Explota! (límite = ${(2 / cVal).toFixed(3)})` : `✅ Baja suave (w = ${pts[pts.length - 1].toFixed(2)})`;
    }

    function draw() {
      const lr = +slr.value;
      olr.textContent = lr.toFixed(3);
      sim(p1, 2, lr, o1);
      sim(p2, 30, lr, o2);
    }
    slr.addEventListener("input", draw);
    resizers.push(() => { p1.resize(); p2.resize(); draw(); }); draw();
  }

  // ============ SLIDE 6b: Step-by-step concrete numbers (L = 10 w^2) ============
  function initSlide6b() {
    const code = document.getElementById("c3-s6b-code");
    const msg = document.getElementById("c3-s6b-msg");
    if (!code || !msg) return;
    const btns = Array.from(document.querySelectorAll("[data-c20]"));

    function render(lr) {
      let w = 1.0;
      const lines = [`# Regla de siempre: w = w - lr * L'(w), con L'(w) = 20 * w`, `w = 1.000   # arrancamos en w = 1`];
      for (let k = 1; k <= 4; k++) {
        const g = 20 * w;
        const nw = w - lr * g;
        lines.push(`paso ${k}: ${w.toFixed(2)} - ${lr.toFixed(2)} * (20*${w.toFixed(2)}) = ${nw >= 0 ? "+" : ""}${nw.toFixed(3)}`);
        w = nw;
      }
      code.textContent = lines.join("\n");
      if (lr === 0.05) {
        msg.className = "stat-chip good";
        msg.innerHTML = `✅ <b>¡De una al 0!</b> El salto fue 0.05 × 20 = 1.0, exactamente la distancia al fondo.`;
      } else if (lr < 0.10) {
        msg.className = "stat-chip good";
        msg.innerHTML = `⚡ <b>Cruza al otro lado, pero más cerca:</b> cada rebote se achica (factor ${(1 - lr * 20).toFixed(2)}).`;
      } else if (lr === 0.10) {
        msg.className = "stat-chip";
        msg.innerHTML = `⚖️ <b>Justo en el límite (2 / 20 = 0.10):</b> rebota +1 → −1 → +1 para siempre.`;
      } else {
        msg.className = "stat-chip warn";
        msg.innerHTML = `💥 <b>¡Explota!</b> Cada paso te deja más lejos (+1 → −1.2 → +1.44 → −1.73 → ∞).`;
      }
    }
    btns.forEach((b) => {
      b.onclick = () => {
        btns.forEach((x) => x.classList.toggle("primary", x === b));
        render(+b.dataset.c20);
      };
    });
    render(0.05);
  }

  document.addEventListener("aim:ready", () => {
    initSlide2(); initSlide3(); initSlide5(); initSlide6a(); initSlide6b(); initSlide6(); initSlide7();
  });
})();
