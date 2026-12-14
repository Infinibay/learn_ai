// Interactive widgets & animations for Chapter 2: La derivada
(function () {
  // Same Uber dataset from Chapter 1 for seamless continuity
  const KM = [1.5, 2, 3, 4.2, 5, 6.5, 7, 8.3, 10, 12];
  const PRICE = [4.6, 4.5, 6.6, 7.2, 9.3, 9.7, 11.3, 13.5, 13.8, 17.4];
  const N = KM.length;
  const B_FIX = 2.5;

  // L(w) = MSE(w, 2.5) and exact derivative dL/dw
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
  // Exact minimum of L(w) with b=2.5
  let num = 0, den = 0;
  for (let i = 0; i < N; i++) { num += (PRICE[i] - B_FIX) * KM[i]; den += KM[i] * KM[i]; }
  const W_STAR = num / den;

  const C = {
    w: "#d97706", b: "#7c3aed", x: "#2563eb", y: "#059669",
    yh: "#0d9488", e: "#e11d48", grid: "rgba(24,24,27,0.07)",
    axis: "rgba(24,24,27,0.28)", text: "#71717a", ink: "#18181b",
  };

  function setDial(id, val, min, max) {
    const el = document.getElementById(id);
    if (!el) return;
    const t = Math.max(0, Math.min(1, (val - min) / (max - min)));
    el.style.transform = `rotate(${-135 + t * 270}deg)`;
  }

  class Plot {
    constructor(canvas, opt) {
      this.cv = canvas; this.ctx = canvas.getContext("2d");
      Object.assign(this, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1,
        pad: { l: 44, r: 16, t: 16, b: 34 },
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
    clear() { this.ctx.clearRect(0, 0, this.W, this.H); }
    axes(xstep, ystep) {
      const c = this.ctx; c.save();
      c.lineWidth = 1; c.font = "11px 'JetBrains Mono', monospace"; c.fillStyle = C.text;
      const xStart = Math.ceil(this.xmin / xstep) * xstep;
      for (let x = xStart; x <= this.xmax + xstep * 1e-6; x += xstep) {
        c.strokeStyle = C.grid; c.beginPath(); c.moveTo(this.X(x), this.Y(this.ymin)); c.lineTo(this.X(x), this.Y(this.ymax)); c.stroke();
        c.textAlign = "center";
        const lbl = Math.abs(x) < 1e-9 ? "0" : (+x.toPrecision(3)).toString();
        c.fillText(lbl, this.X(x), this.H - this.pad.b + 15);
      }
      const yStart = Math.ceil(this.ymin / ystep) * ystep;
      for (let y = yStart; y <= this.ymax + ystep * 1e-6; y += ystep) {
        c.strokeStyle = C.grid; c.beginPath(); c.moveTo(this.X(this.xmin), this.Y(y)); c.lineTo(this.X(this.xmax), this.Y(y)); c.stroke();
        c.textAlign = "right";
        const lbl = Math.abs(y) < 1e-9 ? "0" : (+y.toPrecision(3)).toString();
        c.fillText(lbl, this.pad.l - 7, this.Y(y) + 4);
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
        let started = false;
        for (let i = 0; i <= 260; i++) {
          const x = this.xmin + i / 260 * (this.xmax - this.xmin);
          const y = f(x);
          if (!Number.isFinite(y)) { started = false; continue; }
          if (!started) { c.moveTo(this.X(x), this.Y(y)); started = true; }
          else c.lineTo(this.X(x), this.Y(y));
        }
        c.stroke(); c.setLineDash([]);
      });
    }
    dot(x, y, color, r = 6.5) {
      const c = this.ctx;
      c.fillStyle = color; c.beginPath(); c.arc(this.X(x), this.Y(y), r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#ffffff"; c.lineWidth = 2; c.stroke();
    }
    label(s, x, y, color = C.ink, align = "left", size = 12) {
      const c = this.ctx;
      c.fillStyle = color; c.font = `600 ${size}px 'Plus Jakarta Sans', sans-serif`;
      c.textAlign = align; c.fillText(s, x, y);
    }
  }

  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  // ============ SLIDE 2: El truco del empujoncito ============
  function initSlide2() {
    const cv = document.getElementById("c2-s2-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 2.5, ymin: 0, ymax: 60, xlabel: "w", ylabel: "L(w)", aspect: 0.54 });
    const sw = document.getElementById("c2-s2-w"), ow = document.getElementById("c2-s2-w-out");
    const btn = document.getElementById("c2-s2-nudge"), out = document.getElementById("c2-s2-out");
    let nudged = false;
    const H = 0.01;

    function draw() {
      const w = +sw.value;
      ow.textContent = w.toFixed(2);
      setDial("c2-s2-dial", w, 0, 2.5);
      p.clear(); p.axes(0.5, 10);
      p.curve(L, "#71717a", 2.5);
      const y0 = L(w), y1 = L(w + H), dy = y1 - y0, sens = dy / H;
      p.dot(w, Math.min(y0, 59), C.w, 7.5);
      if (nudged) {
        // Exaggerate visual nudge slightly so user clearly sees direction
        const vw = w + 0.14, vy = L(vw);
        p.clip((c) => {
          c.strokeStyle = dy < 0 ? C.y : C.e; c.lineWidth = 2.6;
          c.beginPath(); c.moveTo(p.X(w), p.Y(y0)); c.lineTo(p.X(vw), p.Y(vy)); c.stroke();
        });
        p.dot(vw, Math.min(vy, 59), dy < 0 ? C.y : C.e, 6);
        const dir = dy < 0 ? `<span class="c-y">bajó ${Math.abs(dy).toFixed(3)}</span>` : `<span class="c-e">subió +${dy.toFixed(3)}</span>`;
        out.innerHTML = `<span class="stat-chip">L(${w.toFixed(2)}) = <b>${y0.toFixed(3)}</b></span>
          <span class="stat-chip">L(${(w + H).toFixed(2)}) = <b>${y1.toFixed(3)}</b></span>
          <span class="stat-chip ${dy < 0 ? 'good' : 'warn'}">Cambio en L: ${dir}</span>
          <span class="stat-chip">Sensibilidad (cambio / 0.01) ≈ <b>${sens.toFixed(1)}</b></span>`;
      } else {
        out.innerHTML = `<span class="stat-chip">L(${w.toFixed(2)}) = <b>${y0.toFixed(3)}</b></span>
          <span class="stat-chip">Apretá "Empujar w +0.01" para probar</span>`;
      }
    }
    sw.addEventListener("input", () => { nudged = true; draw(); });
    btn.onclick = () => { nudged = true; draw(); };
    resizers.push(() => { p.resize(); draw(); }); draw();
  }

  // ============ SLIDE 3: Zoom infinito ============
  function initSlide3() {
    const cv = document.getElementById("c2-s3-canvas"); if (!cv) return;
    const sz = document.getElementById("c2-s3-zoom"), oz = document.getElementById("c2-s3-z-out");
    const info = document.getElementById("c2-s3-info");
    const W0 = 0.6, Y0 = L(W0), SLOPE = dL(W0);
    const p = new Plot(cv, { xmin: 0, xmax: 2.5, ymin: 0, ymax: 60, xlabel: "w", ylabel: "L(w)", aspect: 0.56 });

    function draw() {
      const z = Math.pow(10, +sz.value); // 1x to 200x
      oz.textContent = `${z < 10 ? z.toFixed(1) : Math.round(z)}×`;
      const halfX = 1.25 / z;
      const halfY = 30 / z;
      p.xmin = W0 - halfX; p.xmax = W0 + halfX;
      p.ymin = Y0 - halfY; p.ymax = Y0 + halfY;
      p.clear();
      p.axes(halfX / 2, halfY / 2);
      // Tangent line (straight)
      p.curve((x) => Y0 + SLOPE * (x - W0), "rgba(13,148,136,0.45)", 2, [6, 5]);
      // Real parabola
      p.curve(L, C.x, 3.2);
      p.dot(W0, Y0, C.w, 7);
      info.innerHTML = z > 18
        ? `<span class="c-y">¡Mirá!</span> A <b>${Math.round(z)}×</b> de zoom, la curva azul y la recta punteada son <b>indistinguibles</b>. Pendiente = <b>${SLOPE.toFixed(1)}</b>.`
        : `Zoom actual: <b>${z.toFixed(1)}×</b>. Arrastrá el zoom hacia la derecha para ver cómo la curva se endereza.`;
    }
    sz.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); }); draw();
  }

  // ============ SLIDE 4: De secante a tangente (h -> 0) ============
  function initSlide4() {
    const cv = document.getElementById("c2-s4-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 2.4, ymin: 0, ymax: 55, xlabel: "w", ylabel: "L(w)", aspect: 0.56 });
    const sh = document.getElementById("c2-s4-h"), oh = document.getElementById("c2-s4-h-out");
    const out = document.getElementById("c2-s4-out");
    const W0 = 0.45, Y0 = L(W0), TRUE_D = dL(W0);

    function draw() {
      const h = +sh.value;
      oh.textContent = h.toFixed(2);
      const y1 = L(W0 + h), dy = y1 - Y0, secSlope = dy / h;
      p.clear(); p.axes(0.5, 10);
      p.curve(L, "#71717a", 2.5);
      // True tangent dashed
      p.curve((x) => Y0 + TRUE_D * (x - W0), C.yh, 2.2, [6, 5]);
      // Secant line
      p.curve((x) => Y0 + secSlope * (x - W0), C.w, 2.8);
      // Rise/run triangle
      p.clip((c) => {
        c.strokeStyle = C.x; c.lineWidth = 2; c.setLineDash([3, 3]);
        c.beginPath(); c.moveTo(p.X(W0), p.Y(Y0)); c.lineTo(p.X(W0 + h), p.Y(Y0)); c.stroke();
        c.strokeStyle = C.e;
        c.beginPath(); c.moveTo(p.X(W0 + h), p.Y(Y0)); c.lineTo(p.X(W0 + h), p.Y(y1)); c.stroke();
        c.setLineDash([]);
      });
      p.dot(W0, Y0, C.yh, 7);
      p.dot(W0 + h, y1, C.w, 7);
      out.innerHTML = `<span class="stat-chip">h = <b class="c-x">${h.toFixed(2)}</b></span>
        <span class="stat-chip">Pendiente secante: <b class="c-w">${secSlope.toFixed(2)}</b></span>
        <span class="stat-chip good">Derivada exacta: <b>${TRUE_D.toFixed(2)}</b></span>`;
    }
    sh.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); }); draw();
  }

  // ============ SLIDE 5: Hover formula -> code linker ============
  function initSlide5() {
    document.querySelectorAll("#slide-5 .sym-card[data-lines]").forEach((card) => {
      const ids = card.dataset.lines.split(",");
      const toggle = (on) => {
        card.classList.toggle("hl", on);
        ids.forEach((id) => { const el = document.getElementById(id); if (el) el.classList.toggle("hl", on); });
      };
      card.addEventListener("mouseenter", () => toggle(true));
      card.addEventListener("mouseleave", () => toggle(false));
    });
  }

  // ============ SLIDE 6: El signo es tu brújula ============
  function initSlide6() {
    const cv = document.getElementById("c2-s6-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 2.5, ymin: 0, ymax: 60, xlabel: "w", ylabel: "L(w)", aspect: 0.56 });
    const sw = document.getElementById("c2-s6-w"), ow = document.getElementById("c2-s6-w-out");
    const badge = document.getElementById("c2-s6-badge");

    function draw() {
      const w = +sw.value, y = L(w), g = dL(w);
      ow.textContent = w.toFixed(2);
      setDial("c2-s6-dial", w, 0, 2.5);
      p.clear(); p.axes(0.5, 10);
      p.curve(L, "#71717a", 2.6);

      const col = Math.abs(g) < 1.8 ? C.y : (g < 0 ? C.x : C.e);
      // Local tangent segment
      p.clip((c) => {
        const dx = 0.42;
        c.strokeStyle = col; c.lineWidth = 3.2; c.lineCap = "round";
        c.beginPath(); c.moveTo(p.X(w - dx), p.Y(y - g * dx)); c.lineTo(p.X(w + dx), p.Y(y + g * dx)); c.stroke();
        // Downhill arrow along x-axis
        if (Math.abs(g) >= 1.8) {
          const dir = g < 0 ? 1 : -1;
          const x1 = p.X(w), x2 = p.X(w + dir * 0.35), ya = p.Y(4);
          c.strokeStyle = C.y; c.fillStyle = C.y; c.lineWidth = 3;
          c.beginPath(); c.moveTo(x1, ya); c.lineTo(x2, ya); c.stroke();
          c.beginPath(); c.moveTo(x2, ya); c.lineTo(x2 - dir * 10, ya - 6); c.lineTo(x2 - dir * 10, ya + 6); c.closePath(); c.fill();
        }
      });
      p.dot(W_STAR, L(W_STAR), "rgba(5,150,105,0.45)", 5);
      p.dot(w, Math.min(y, 59), col, 8);

      if (Math.abs(g) < 1.8) {
        badge.className = "stat-chip good";
        badge.innerHTML = `dL/dw ≈ <b>0.0</b> → ¡Piso plano bajo tus pies! Fondo del valle ★`;
      } else if (g < 0) {
        badge.className = "stat-chip";
        badge.innerHTML = `dL/dw = <b class="c-x">${g.toFixed(1)}</b> → El piso cae hacia la derecha → paso a la <b>DERECHA (+)</b>`;
      } else {
        badge.className = "stat-chip warn";
        badge.innerHTML = `dL/dw = <b class="c-e">+${g.toFixed(1)}</b> → El piso sube hacia la derecha → paso a la <b>IZQUIERDA (−)</b>`;
      }
    }
    sw.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); }); draw();
  }

  // ============ SLIDE 7: Twin plot f(x) and f'(x) ============
  function initSlide7() {
    const c1 = document.getElementById("c2-s7-f"), c2 = document.getElementById("c2-s7-df");
    if (!c1 || !c2) return;
    const p1 = new Plot(c1, { xmin: -3, xmax: 3, ymin: -4, ymax: 8, xlabel: "x", ylabel: "f(x)", aspect: 0.39, pad: { l: 38, r: 10, t: 10, b: 28 } });
    const p2 = new Plot(c2, { xmin: -3, xmax: 3, ymin: -6, ymax: 6, xlabel: "x", ylabel: "f'(x)", aspect: 0.39, pad: { l: 38, r: 10, t: 10, b: 28 } });
    const sx = document.getElementById("c2-s7-x"), ox = document.getElementById("c2-s7-x-out"), lbl = document.getElementById("c2-s7-lbl");

    const FUNS = {
      sq:   { name: "f(x) = x²  →  f'(x) = 2x", f: (x) => x * x, df: (x) => 2 * x },
      cube: { name: "f(x) = 0.3x³  →  f'(x) = 0.9x²", f: (x) => 0.3 * x * x * x, df: (x) => 0.9 * x * x },
      lin:  { name: "f(x) = 1.5x + 1  →  f'(x) = 1.5", f: (x) => 1.5 * x + 1, df: () => 1.5 },
      ramp: { name: "f(x) = max(0, x) (bisagra / rampa)  →  f'(x) = 0 ó 1", f: (x) => Math.max(0, x), df: (x) => (x > 0 ? 1 : 0) },
    };
    let curKey = "sq";

    function draw() {
      const F = FUNS[curKey], x = +sx.value, y = F.f(x), dy = F.df(x);
      ox.textContent = x.toFixed(2);
      p1.clear(); p1.axes(1, 2);
      p1.curve(F.f, C.x, 2.8);
      p1.clip((c) => {
        c.strokeStyle = C.w; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(p1.X(x - 0.7), p1.Y(y - dy * 0.7)); c.lineTo(p1.X(x + 0.7), p1.Y(y + dy * 0.7)); c.stroke();
      });
      p1.dot(x, y, C.w, 6.5);

      p2.clear(); p2.axes(1, 2);
      if (curKey === "ramp") {
        // Draw two disjoint branches (x < 0 -> 0, x > 0 -> 1) without a false vertical line at x = 0
        p2.clip((c) => {
          c.strokeStyle = C.yh; c.lineWidth = 2.8;
          c.beginPath(); c.moveTo(p2.X(p2.xmin), p2.Y(0)); c.lineTo(p2.X(0), p2.Y(0)); c.stroke();
          c.beginPath(); c.moveTo(p2.X(0), p2.Y(1)); c.lineTo(p2.X(p2.xmax), p2.Y(1)); c.stroke();
        });
      } else {
        p2.curve(F.df, C.yh, 2.8);
      }
      p2.dot(x, dy, C.w, 6.5);
      lbl.innerHTML = `<b>${F.name}</b> &nbsp;·&nbsp; en x = ${x.toFixed(2)}, la pendiente vale <b class="c-w">${dy.toFixed(2)}</b>`;
    }

    document.querySelectorAll("[data-fn]").forEach((btn) => {
      btn.onclick = () => {
        curKey = btn.dataset.fn;
        document.querySelectorAll("[data-fn]").forEach((b) => b.classList.toggle("primary", b === btn));
        draw();
      };
    });
    sx.addEventListener("input", draw);
    resizers.push(() => { p1.resize(); p2.resize(); draw(); }); draw();
  }

  // ============ SLIDE 8: Corner Zoom (|x| vs x^2) ============
  function initSlide8() {
    const c1 = document.getElementById("c2-s8-abs"), c2 = document.getElementById("c2-s8-sq");
    if (!c1 || !c2) return;
    const p1 = new Plot(c1, { xmin: -2, xmax: 2, ymin: -0.2, ymax: 2.2, xlabel: "x", ylabel: "|x|", aspect: 0.48, pad: { l: 38, r: 10, t: 10, b: 28 } });
    const p2 = new Plot(c2, { xmin: -2, xmax: 2, ymin: -0.2, ymax: 2.2, xlabel: "x", ylabel: "x²", aspect: 0.48, pad: { l: 38, r: 10, t: 10, b: 28 } });
    const sz = document.getElementById("c2-s8-zoom"), oz = document.getElementById("c2-s8-z-out");

    function draw() {
      const z = Math.pow(10, +sz.value);
      oz.textContent = `${z < 10 ? z.toFixed(1) : Math.round(z)}×`;
      const hx = 2 / z, hy = 2.2 / z;
      [p1, p2].forEach((p) => { p.xmin = -hx; p.xmax = hx; p.ymin = -hy * 0.12; p.ymax = hy; p.clear(); p.axes(hx / 2, hy / 2); });
      p1.curve((x) => Math.abs(x), C.e, 3);
      p1.dot(0, 0, C.e, 6);
      p1.label("¡Sigue siendo punta!", p1.W / 2 + 12, 26, C.e, "center", 12);

      p2.curve((x) => x * x, C.y, 3);
      p2.dot(0, 0, C.y, 6);
      p2.label(z > 8 ? "¡Se volvió plana (pendiente 0)!" : "Suave en el fondo", p2.W / 2 + 12, 26, C.y, "center", 12);
    }
    sz.addEventListener("input", draw);
    resizers.push(() => { p1.resize(); p2.resize(); draw(); }); draw();
  }

  // ============ SLIDE 5b: Interactive sensitivity calculator (dL/dw = -30) ============
  function initSlide5b() {
    const sw = document.getElementById("c2-s5b-dw"); if (!sw) return;
    const ow = document.getElementById("c2-s5b-dw-out");
    const code = document.getElementById("c2-s5b-code");
    const out = document.getElementById("c2-s5b-out");
    const L0 = 25.0, D = -30;

    function update() {
      const dw = +sw.value;
      const dLval = D * dw;
      const L1 = L0 + dLval;
      const sDw = (dw >= 0 ? "+" : "") + dw.toFixed(3);
      const sDl = (dLval >= 0 ? "+" : "") + dLval.toFixed(2);
      ow.textContent = sDw;
      code.textContent =
`L_antes  = ${L0.toFixed(2)}
cambio_w = ${sDw}
cambio_L = -30 * (${sDw})  # = ${sDl}
L_nuevo  ≈ ${L0.toFixed(2)} + (${sDl}) = ${L1.toFixed(2)}`;
      const cls = dLval < -0.001 ? "good" : (dLval > 0.001 ? "warn" : "");
      const verb = dLval < -0.001 ? "bajó" : (dLval > 0.001 ? "subió" : "no cambió");
      out.innerHTML = `<span class="stat-chip">L antes: <b>${L0.toFixed(2)}</b></span>
        <span class="stat-chip ${cls}">L ahora: <b>${L1.toFixed(2)}</b> (${verb} ${sDl})</span>`;
    }
    sw.addEventListener("input", update);
    update();
  }

  document.addEventListener("aim:ready", () => {
    initSlide2(); initSlide3(); initSlide4(); initSlide5(); initSlide5b(); initSlide6(); initSlide7(); initSlide8();
  });
})();
