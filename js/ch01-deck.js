// Interactive widgets & slide animations for Chapter 1 Deck
(function () {
  const KM = [1.5, 2, 3, 4.2, 5, 6.5, 7, 8.3, 10, 12];
  const PRICE = [4.6, 4.5, 6.6, 7.2, 9.3, 9.7, 11.3, 13.5, 13.8, 17.4];
  const N = KM.length;

  const C = {
    w: "#d97706",
    b: "#7c3aed",
    x: "#2563eb",
    y: "#059669",
    yh: "#0d9488",
    e: "#e11d48",
    grid: "rgba(24,24,27,0.07)",
    axis: "rgba(24,24,27,0.28)",
    text: "#71717a",
    ink: "#18181b",
  };

  const mse = (w, b) => {
    let s = 0;
    for (let i = 0; i < N; i++) {
      const e = w * KM[i] + b - PRICE[i];
      s += e * e;
    }
    return s / N;
  };
  const rawSum = (w, b) => {
    let s = 0;
    for (let i = 0; i < N; i++) s += w * KM[i] + b - PRICE[i];
    return s;
  };

  const mx = KM.reduce((a, c) => a + c) / N;
  const my = PRICE.reduce((a, c) => a + c) / N;
  let sxy = 0, sxx = 0;
  for (let i = 0; i < N; i++) { sxy += (KM[i] - mx) * (PRICE[i] - my); sxx += (KM[i] - mx) ** 2; }
  const BEST_W = sxy / sxx, BEST_B = my - BEST_W * mx, BEST = mse(BEST_W, BEST_B);

  const fmt = (v, d = 2) => (Math.abs(v) >= 1000 ? v.toFixed(0) : v.toFixed(d));

  // Rotate SVG dial needle based on normalized [0, 1] value
  function setDial(id, val, min, max) {
    const el = document.getElementById(id);
    if (!el) return;
    const t = Math.max(0, Math.min(1, (val - min) / (max - min)));
    const deg = -135 + t * 270;
    el.style.transform = `rotate(${deg}deg)`;
  }

  // Crisp HiDPI light-mode editorial plot helper
  class Plot {
    constructor(canvas, opt) {
      this.cv = canvas;
      this.ctx = canvas.getContext("2d");
      Object.assign(this, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1,
        pad: { l: 42, r: 16, t: 16, b: 34 },
        xlabel: "", ylabel: "", aspect: 0.56,
      }, opt);
      this.resize();
    }
    resize() {
      const dpr = window.devicePixelRatio || 1;
      const w = this.cv.clientWidth || 520;
      const h = Math.round(w * this.aspect);
      this.cv.style.height = h + "px";
      this.cv.width = Math.round(w * dpr);
      this.cv.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.W = w; this.H = h;
    }
    X(x) { const p = this.pad; return p.l + (x - this.xmin) / (this.xmax - this.xmin) * (this.W - p.l - p.r); }
    Y(y) { const p = this.pad; return this.H - p.b - (y - this.ymin) / (this.ymax - this.ymin) * (this.H - p.t - p.b); }
    invX(px) { const p = this.pad; return this.xmin + (px - p.l) / (this.W - p.l - p.r) * (this.xmax - this.xmin); }
    invY(py) { const p = this.pad; return this.ymin + (this.H - p.b - py) / (this.H - p.t - p.b) * (this.ymax - this.ymin); }
    clear() { this.ctx.clearRect(0, 0, this.W, this.H); }
    axes(xstep, ystep) {
      const c = this.ctx; c.save();
      c.lineWidth = 1; c.font = "11px 'JetBrains Mono', monospace"; c.fillStyle = C.text;
      for (let x = Math.ceil(this.xmin / xstep) * xstep; x <= this.xmax + 1e-9; x += xstep) {
        c.strokeStyle = C.grid; c.beginPath(); c.moveTo(this.X(x), this.Y(this.ymin)); c.lineTo(this.X(x), this.Y(this.ymax)); c.stroke();
        c.textAlign = "center"; c.fillText(+x.toFixed(2), this.X(x), this.H - this.pad.b + 15);
      }
      for (let y = Math.ceil(this.ymin / ystep) * ystep; y <= this.ymax + 1e-9; y += ystep) {
        c.strokeStyle = C.grid; c.beginPath(); c.moveTo(this.X(this.xmin), this.Y(y)); c.lineTo(this.X(this.xmax), this.Y(y)); c.stroke();
        c.textAlign = "right"; c.fillText(+y.toFixed(2), this.pad.l - 7, this.Y(y) + 4);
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
    line(w, b, color = C.yh, width = 3) {
      this.clip((c) => {
        c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round";
        c.beginPath();
        c.moveTo(this.X(this.xmin), this.Y(w * this.xmin + b));
        c.lineTo(this.X(this.xmax), this.Y(w * this.xmax + b));
        c.stroke();
      });
    }
    dot(x, y, color, r = 6) {
      const c = this.ctx;
      c.fillStyle = color; c.beginPath(); c.arc(this.X(x), this.Y(y), r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#ffffff"; c.lineWidth = 2; c.stroke();
    }
    curve(f, color, width = 2.8) {
      this.clip((c) => {
        c.strokeStyle = color; c.lineWidth = width; c.beginPath();
        for (let i = 0; i <= 260; i++) {
          const x = this.xmin + i / 260 * (this.xmax - this.xmin);
          const y = f(x);
          i ? c.lineTo(this.X(x), this.Y(y)) : c.moveTo(this.X(x), this.Y(y));
        }
        c.stroke();
      });
    }
    label(s, x, y, color = C.ink, align = "left", size = 12) {
      const c = this.ctx;
      c.fillStyle = color; c.font = `600 ${size}px 'Plus Jakarta Sans', sans-serif`;
      c.textAlign = align; c.fillText(s, x, y);
    }
  }

  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));
  function drawData(p) { for (let i = 0; i < N; i++) p.dot(KM[i], PRICE[i], C.y, 5.8); }

  // Helper: pre-rendered warm topographic heatmap canvas
  let sharedHeat = null;
  function getHeatCanvas(xmin, xmax, ymin, ymax) {
    if (sharedHeat) return sharedHeat;
    const res = 130;
    const cv = document.createElement("canvas"); cv.width = res; cv.height = res;
    const hc = cv.getContext("2d"), img = hc.createImageData(res, res);
    const lmax = Math.log(1 + 210);
    for (let j = 0; j < res; j++) for (let i = 0; i < res; i++) {
      const w = xmin + (i + 0.5) / res * (xmax - xmin);
      const b = ymax - (j + 0.5) / res * (ymax - ymin);
      const t = Math.min(1, Math.log(1 + mse(w, b)) / lmax);
      // Warm editorial topographic ramp: deep teal-indigo valley -> sage -> warm sand -> terracotta peak
      let r, g, bl;
      if (t < 0.35) {
        const u = t / 0.35;
        r = 18 + 30 * u; g = 78 + 80 * u; bl = 110 + 45 * u;
      } else if (t < 0.7) {
        const u = (t - 0.35) / 0.35;
        r = 48 + 185 * u; g = 158 + 42 * u; bl = 155 - 45 * u;
      } else {
        const u = (t - 0.7) / 0.3;
        r = 233 - 8 * u; g = 200 - 118 * u; bl = 110 - 38 * u;
      }
      const k = 4 * (j * res + i);
      img.data[k] = r; img.data[k + 1] = g; img.data[k + 2] = bl; img.data[k + 3] = 255;
    }
    hc.putImageData(img, 0, 0);
    sharedHeat = cv;
    return cv;
  }

  function drawContours(p, xmin, xmax, ymin, ymax) {
    const levels = [0.6, 1.5, 4, 10, 25, 60, 140];
    p.clip((c) => {
      c.fillStyle = "rgba(255,255,255,0.42)";
      const steps = 180;
      for (let j = 0; j < steps; j++) for (let i = 0; i < steps; i++) {
        const w = xmin + i / steps * (xmax - xmin), b = ymin + j / steps * (ymax - ymin);
        const m = mse(w, b);
        const m2 = mse(w + (xmax - xmin) / steps, b);
        const m3 = mse(w, b + (ymax - ymin) / steps);
        for (const L of levels) {
          if ((m - L) * (m2 - L) < 0 || (m - L) * (m3 - L) < 0) c.fillRect(p.X(w), p.Y(b), 1.3, 1.3);
        }
      }
    });
  }

  // ============ SLIDE 2: Morph between Chaos & Learning Machine ============
  function initSlide2() {
    const s2 = document.getElementById("slide-2");
    const stage = document.getElementById("morph-s2");
    const badge = document.getElementById("morph-badge-s2");
    if (!s2 || !stage) return;
    s2.addEventListener("slide:step", (e) => {
      const showB = e.detail.step >= 2;
      stage.classList.toggle("show-b", showB);
      if (badge) badge.textContent = showB ? "Con IA: una función con perillas" : "A mano: miles de if / else imposibles";
    });
  }

  // ============ SLIDE 4: Tactile Knobs + Line ============
  function initSlide4() {
    const cv = document.getElementById("s4-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 13, ymin: -1, ymax: 21, xlabel: "km", ylabel: "USD", aspect: 0.56 });
    const sw = document.getElementById("s4-w"), sb = document.getElementById("s4-b");
    const ow = document.getElementById("s4-w-out"), ob = document.getElementById("s4-b-out");
    const receipt = document.getElementById("s4-receipt");

    function draw() {
      const w = +sw.value, b = +sb.value;
      ow.textContent = w.toFixed(2); ob.textContent = b.toFixed(2);
      setDial("s4-dial-w", w, -0.5, 2.5);
      setDial("s4-dial-b", b, -1, 10);
      p.clear(); p.axes(2, 4);
      p.line(w, b, C.yh, 3.2);
      p.dot(0, b, C.b, 7);
      p.label(`b = ${b.toFixed(2)}`, p.X(0) + 10, p.Y(b) - 8, C.b);
      const x0 = 7, y0 = w * x0 + b;
      const c = p.ctx; c.save(); c.setLineDash([5, 4]); c.lineWidth = 2;
      c.strokeStyle = "#71717a"; c.beginPath(); c.moveTo(p.X(x0), p.Y(y0)); c.lineTo(p.X(x0 + 2), p.Y(y0)); c.stroke();
      c.strokeStyle = C.w; c.beginPath(); c.moveTo(p.X(x0 + 2), p.Y(y0)); c.lineTo(p.X(x0 + 2), p.Y(y0 + 2 * w)); c.stroke();
      c.restore();
      p.label("+2 km", p.X(x0 + 1), p.Y(y0) + 16, "#52525b", "center", 11.5);
      p.label(`+${(2 * w).toFixed(2)} USD`, p.X(x0 + 2) + 6, p.Y(y0 + w) + 4, C.w, "left", 12);
      const v5 = w * 5 + b;
      p.dot(5, v5, C.x, 6);
      receipt.innerHTML = `Viaje de <span class="c-x">5 km</span> → <span class="c-w">${w.toFixed(2)}</span> × <span class="c-x">5</span> + <span class="c-b">${b.toFixed(2)}</span> = <b>USD ${v5.toFixed(2)}</b>`;
    }
    sw.addEventListener("input", draw); sb.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); }); draw();
  }

  // ============ SLIDE 5: Animated Data Scatter ============
  function initSlide5() {
    const cv = document.getElementById("s5-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 13, ymin: 0, ymax: 20, xlabel: "km (x)", ylabel: "precio real (y)", aspect: 0.62 });
    const slide = document.getElementById("slide-5");
    let shown = N;
    function draw() {
      p.clear(); p.axes(2, 4);
      for (let i = 0; i < shown; i++) {
        p.dot(KM[i], PRICE[i], C.y, 6.5);
        if (i === 0 || i === 1 || i === 9) {
          p.label(`(${KM[i]}, ${PRICE[i]})`, p.X(KM[i]), p.Y(PRICE[i]) - 11, "#065f46", "center", 11);
        }
      }
    }
    if (slide) {
      slide.addEventListener("slide:enter", () => {
        shown = 0;
        const iv = setInterval(() => {
          shown++;
          draw();
          if (shown >= N) clearInterval(iv);
        }, 70);
      });
    }
    resizers.push(() => { p.resize(); draw(); }); draw();
  }

  // ============ SLIDE 6: Fit Line + Trap Demo ============
  function initSlide6() {
    const cv = document.getElementById("s6-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 13, ymin: 0, ymax: 21, xlabel: "km", ylabel: "USD", aspect: 0.56 });
    const sw = document.getElementById("s6-w"), sb = document.getElementById("s6-b");
    const ow = document.getElementById("s6-w-out"), ob = document.getElementById("s6-b-out");
    const outM = document.getElementById("s6-mse"), outR = document.getElementById("s6-raw"), msg = document.getElementById("s6-msg");
    const btnTrap = document.getElementById("s6-trap"), btnBest = document.getElementById("s6-best");

    function draw() {
      const w = +sw.value, b = +sb.value;
      ow.textContent = w.toFixed(2); ob.textContent = b.toFixed(2);
      setDial("s6-dial-w", w, 0, 2.5); setDial("s6-dial-b", b, -2, 12);
      p.clear(); p.axes(2, 4);
      p.clip((c) => {
        for (let i = 0; i < N; i++) {
          const yh = w * KM[i] + b;
          c.strokeStyle = C.e; c.lineWidth = 2.4;
          c.beginPath(); c.moveTo(p.X(KM[i]), p.Y(PRICE[i])); c.lineTo(p.X(KM[i]), p.Y(yh)); c.stroke();
        }
      });
      p.line(w, b, C.yh, 3);
      drawData(p);
      const m = mse(w, b), r = rawSum(w, b);
      outM.innerHTML = `Error² prom.: <b>${fmt(m)}</b>`;
      outM.className = "stat-chip " + (m < BEST * 1.15 ? "good" : "");
      outR.innerHTML = `Suma sin cuadrado: <b>${fmt(r)}</b>`;
      outR.className = "stat-chip " + (Math.abs(r) < 0.25 && m > 5 ? "warn" : "");
      if (Math.abs(r) < 0.25 && m > 5) {
        msg.innerHTML = `<span class="c-e">¡Trampa!</span> La suma da casi <b>0</b>, pero la recta es horrible (los + y − se cancelan).`;
      } else if (m < BEST * 1.12) {
        msg.innerHTML = `<span class="c-y">¡Excelente!</span> Estás muy cerca del mínimo posible (${fmt(BEST)}).`;
      } else {
        msg.textContent = `Objetivo: acercarte al mínimo posible (${fmt(BEST)}).`;
      }
    }
    sw.addEventListener("input", draw); sb.addEventListener("input", draw);
    if (btnTrap) btnTrap.onclick = () => { sw.value = 0; sb.value = 9.79; draw(); };
    if (btnBest) btnBest.onclick = () => { sw.value = BEST_W.toFixed(2); sb.value = BEST_B.toFixed(2); draw(); };
    resizers.push(() => { p.resize(); draw(); }); draw();
  }

  // ============ SLIDE 7: Squared Errors Visual + Formula-Code Linker ============
  function initSlide7() {
    const cv = document.getElementById("s7-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 13, ymin: 0, ymax: 21, xlabel: "km", ylabel: "USD", aspect: 0.58 });
    const sw = document.getElementById("s7-w");
    const ow = document.getElementById("s7-w-out"), areaOut = document.getElementById("s7-area");
    function draw() {
      const w = +sw.value, b = 3.0;
      ow.textContent = w.toFixed(2);
      p.clear(); p.axes(2, 4);
      p.clip((c) => {
        for (let i = 0; i < N; i++) {
          const yh = w * KM[i] + b, e = yh - PRICE[i];
          const side = Math.abs(p.Y(0) - p.Y(Math.abs(e)));
          const x = p.X(KM[i]), yTop = Math.min(p.Y(PRICE[i]), p.Y(yh));
          c.fillStyle = "rgba(225,29,72,0.16)";
          c.strokeStyle = "rgba(225,29,72,0.55)";
          c.lineWidth = 1.2;
          c.fillRect(x, yTop, side, side);
          c.strokeRect(x, yTop, side, side);
        }
      });
      p.line(w, b, C.yh, 2.8);
      drawData(p);
      areaOut.innerHTML = `Área promedio de cuadrados (MSE): <b>${fmt(mse(w, b))}</b>`;
    }
    sw.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); }); draw();

    // Hover/click symbol cards to highlight matching Python lines
    document.querySelectorAll(".sym-card[data-lines]").forEach((card) => {
      const ids = card.dataset.lines.split(",");
      const toggle = (on) => {
        card.classList.toggle("hl", on);
        ids.forEach((id) => { const el = document.getElementById(id); if (el) el.classList.toggle("hl", on); });
      };
      card.addEventListener("mouseenter", () => toggle(true));
      card.addEventListener("mouseleave", () => toggle(false));
    });
  }

  // ============ SLIDE 8: 1D Error Parabola (Rolling Ball) ============
  function initSlide8() {
    const c1 = document.getElementById("s8-data"), c2 = document.getElementById("s8-loss");
    if (!c1 || !c2) return;
    const p1 = new Plot(c1, { xmin: 0, xmax: 13, ymin: 0, ymax: 21, xlabel: "km", ylabel: "USD", aspect: 0.54, pad: { l: 36, r: 10, t: 12, b: 30 } });
    const p2 = new Plot(c2, { xmin: 0, xmax: 2.5, ymin: 0, ymax: 60, xlabel: "w (perilla)", ylabel: "error (MSE)", aspect: 0.54, pad: { l: 40, r: 10, t: 12, b: 30 } });
    const sw = document.getElementById("s8-w"), ow = document.getElementById("s8-w-out");
    const B = 2.5;

    function draw() {
      const w = +sw.value;
      ow.textContent = w.toFixed(2);
      setDial("s8-dial-w", w, 0, 2.5);
      p1.clear(); p1.axes(2, 4);
      p1.clip((c) => {
        for (let i = 0; i < N; i++) {
          const yh = w * KM[i] + B;
          c.strokeStyle = C.e; c.lineWidth = 2;
          c.beginPath(); c.moveTo(p1.X(KM[i]), p1.Y(PRICE[i])); c.lineTo(p1.X(KM[i]), p1.Y(yh)); c.stroke();
        }
      });
      p1.line(w, B, C.yh, 3); drawData(p1);

      p2.clear(); p2.axes(0.5, 10);
      p2.curve((x) => mse(x, B), "#71717a", 2.8);
      const m = mse(w, B);
      p2.clip((c) => {
        c.strokeStyle = C.w; c.setLineDash([4, 4]); c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(p2.X(w), p2.Y(0)); c.lineTo(p2.X(w), p2.Y(m)); c.stroke();
      });
      p2.dot(w, Math.min(m, 59), C.w, 8);
      p2.label(`error = ${fmt(m)}`, p2.X(w) + (w > 1.7 ? -12 : 12), p2.Y(Math.min(m, 59)) - 10, C.w, w > 1.7 ? "right" : "left", 12.5);
    }
    sw.addEventListener("input", draw);
    resizers.push(() => { p1.resize(); p2.resize(); draw(); }); draw();
  }

  // ============ SLIDE 9: 2D Topographic Map ============
  function initSlide9() {
    const c1 = document.getElementById("s9-map"), c2 = document.getElementById("s9-data");
    if (!c1 || !c2) return;
    const pm = new Plot(c1, { xmin: 0, xmax: 2.5, ymin: -3, ymax: 9, xlabel: "w", ylabel: "b", aspect: 0.78, pad: { l: 36, r: 10, t: 10, b: 30 } });
    const pd = new Plot(c2, { xmin: 0, xmax: 13, ymin: 0, ymax: 21, xlabel: "km", ylabel: "USD", aspect: 0.78, pad: { l: 36, r: 10, t: 10, b: 30 } });
    const out = document.getElementById("s9-out");
    let W = 0.45, Bv = 6.8;
    const heat = getHeatCanvas(pm.xmin, pm.xmax, pm.ymin, pm.ymax);

    function draw() {
      pm.clear();
      const pad = pm.pad;
      pm.ctx.drawImage(heat, pad.l, pad.t, pm.W - pad.l - pad.r, pm.H - pad.t - pad.b);
      drawContours(pm, pm.xmin, pm.xmax, pm.ymin, pm.ymax);
      pm.axes(0.5, 2);
      pm.label("★", pm.X(BEST_W), pm.Y(BEST_B) + 6, "#ffffff", "center", 18);
      pm.dot(W, Bv, "#fbbf24", 7.5);

      pd.clear(); pd.axes(2, 4);
      pd.clip((c) => {
        for (let i = 0; i < N; i++) {
          const yh = W * KM[i] + Bv;
          c.strokeStyle = C.e; c.lineWidth = 2;
          c.beginPath(); c.moveTo(pd.X(KM[i]), pd.Y(PRICE[i])); c.lineTo(pd.X(KM[i]), pd.Y(yh)); c.stroke();
        }
      });
      pd.line(W, Bv, C.yh, 3); drawData(pd);
      out.innerHTML = `<span class="stat-chip">w = <b class="c-w">${W.toFixed(2)}</b></span>
        <span class="stat-chip">b = <b class="c-b">${Bv.toFixed(2)}</b></span>
        <span class="stat-chip ${mse(W, Bv) < BEST * 1.2 ? 'good' : ''}">error = <b>${fmt(mse(W, Bv))}</b></span>`;
    }

    function pick(ev) {
      const r = c1.getBoundingClientRect();
      W = Math.max(pm.xmin, Math.min(pm.xmax, pm.invX(ev.clientX - r.left)));
      Bv = Math.max(pm.ymin, Math.min(pm.ymax, pm.invY(ev.clientY - r.top)));
      draw();
    }
    let down = false;
    c1.addEventListener("pointerdown", (e) => { down = true; c1.setPointerCapture(e.pointerId); pick(e); });
    c1.addEventListener("pointermove", (e) => { if (down) pick(e); });
    c1.addEventListener("pointerup", () => (down = false));
    resizers.push(() => { pm.resize(); pd.resize(); draw(); }); draw();
  }

  // ============ SLIDE 11: Live Blind Training (3-panel: Map Trail + Line + Loss) ============
  function initSlide11() {
    const cm = document.getElementById("s11-map"), cd = document.getElementById("s11-data"), ch = document.getElementById("s11-hist");
    if (!cm || !cd || !ch) return;
    const pm = new Plot(cm, { xmin: 0, xmax: 2.5, ymin: -3, ymax: 16, xlabel: "w", ylabel: "b", aspect: 0.78, pad: { l: 34, r: 8, t: 10, b: 28 } });
    const pd = new Plot(cd, { xmin: 0, xmax: 13, ymin: 0, ymax: 22, xlabel: "km", ylabel: "USD", aspect: 0.78, pad: { l: 34, r: 8, t: 10, b: 28 } });
    const ph = new Plot(ch, { xmin: 0, xmax: 260, ymin: -0.6, ymax: 2.6, xlabel: "intentos", ylabel: "error (escala visual)", aspect: 0.78, pad: { l: 36, r: 8, t: 10, b: 28 } });
    const btn = document.getElementById("s11-run"), rst = document.getElementById("s11-reset"), out = document.getElementById("s11-out");

    let w, b, cur, hist, trail, tries, kept, timer = null, lastTry = null;

    function reset() {
      stop();
      w = 0.15; b = 14.0; cur = mse(w, b);
      hist = [cur]; trail = [[w, b]];
      tries = 0; kept = 0; lastTry = null;
      draw();
    }
    function step() {
      const nw = w + (Math.random() - 0.5) * 0.34;
      const nb = b + (Math.random() - 0.5) * 1.8;
      const m = mse(nw, nb); tries++;
      lastTry = { w: nw, b: nb, ok: m < cur };
      if (m < cur) { w = nw; b = nb; cur = m; kept++; trail.push([w, b]); }
      hist.push(cur);
    }
    function draw() {
      // 1. Trail in parameter space
      pm.clear(); pm.axes(0.5, 4);
      pm.label("★", pm.X(BEST_W), pm.Y(BEST_B) + 5, C.y, "center", 16);
      pm.clip((c) => {
        if (lastTry && !lastTry.ok) {
          c.strokeStyle = "rgba(225,29,72,0.5)"; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(pm.X(w), pm.Y(b)); c.lineTo(pm.X(lastTry.w), pm.Y(lastTry.b)); c.stroke();
        }
        c.strokeStyle = C.w; c.lineWidth = 2.2; c.beginPath();
        trail.forEach(([tw, tb], i) => { i ? c.lineTo(pm.X(tw), pm.Y(tb)) : c.moveTo(pm.X(tw), pm.Y(tb)); });
        c.stroke();
      });
      pm.dot(w, b, C.w, 6);

      // 2. Line fit
      pd.clear(); pd.axes(2, 4);
      if (lastTry && !lastTry.ok) pd.line(lastTry.w, lastTry.b, "rgba(225,29,72,0.38)", 1.5);
      pd.line(w, b, C.yh, 3); drawData(pd);

      // 3. Loss curve
      ph.clear(); ph.axes(50, 1);
      ph.clip((c) => {
        c.strokeStyle = "rgba(5,150,105,0.45)"; c.setLineDash([4, 4]); c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(ph.X(0), ph.Y(Math.log10(BEST))); c.lineTo(ph.X(260), ph.Y(Math.log10(BEST))); c.stroke();
        c.setLineDash([]);
        c.strokeStyle = C.w; c.lineWidth = 2.5; c.beginPath();
        hist.forEach((m, i) => { const x = ph.X(i), y = ph.Y(Math.log10(m)); i ? c.lineTo(x, y) : c.moveTo(x, y); });
        c.stroke();
      });

      const pctWaste = tries ? Math.round(100 * (tries - kept) / tries) : 0;
      out.innerHTML = `<span class="stat-chip">intentos: <b>${tries}</b></span>
        <span class="stat-chip good">aceptados: <b>${kept}</b></span>
        <span class="stat-chip warn">desperdiciados: <b>${pctWaste}%</b></span>
        <span class="stat-chip">error: <b>${fmt(cur)}</b></span>`;
    }
    function stop() { if (timer) clearInterval(timer); timer = null; if (btn) btn.textContent = "▶ Entrenar"; }
    btn.onclick = () => {
      if (timer) return stop();
      if (tries >= 260) reset();
      btn.textContent = "⏸ Pausar";
      timer = setInterval(() => { if (tries >= 260) return stop(); step(); draw(); }, 35);
    };
    rst.onclick = reset;
    resizers.push(() => { pm.resize(); pd.resize(); ph.resize(); draw(); });
    reset();
  }

  document.addEventListener("aim:ready", () => {
    initSlide2(); initSlide4(); initSlide5(); initSlide6(); initSlide7(); initSlide8(); initSlide9(); initSlide11();
  });
})();
