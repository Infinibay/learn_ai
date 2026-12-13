// Widgets interactivos del Capítulo 1.
(function () {
  // ----- Datos: viajes en Uber (km, precio en USD) -----
  const KM = [1.5, 2, 3, 4.2, 5, 6.5, 7, 8.3, 10, 12];
  const PRICE = [4.6, 4.5, 6.6, 7.2, 9.3, 9.7, 11.3, 13.5, 13.8, 17.4];
  const N = KM.length;

  const C = { w: "#f59e0b", b: "#a78bfa", x: "#38bdf8", y: "#4ade80", yh: "#2dd4bf", e: "#fb7185",
    grid: "#1e2a44", axis: "#475569", text: "#94a3b8", line: "#2dd4bf" };

  const mse = (w, b) => { let s = 0; for (let i = 0; i < N; i++) { const e = w * KM[i] + b - PRICE[i]; s += e * e; } return s / N; };
  const rawSum = (w, b) => { let s = 0; for (let i = 0; i < N; i++) s += w * KM[i] + b - PRICE[i]; return s; };

  // Mejor recta posible (mínimos cuadrados), sólo para comparar.
  const mx = KM.reduce((a, c) => a + c) / N, my = PRICE.reduce((a, c) => a + c) / N;
  let sxy = 0, sxx = 0; for (let i = 0; i < N; i++) { sxy += (KM[i] - mx) * (PRICE[i] - my); sxx += (KM[i] - mx) ** 2; }
  const BEST_W = sxy / sxx, BEST_B = my - BEST_W * mx, BEST = mse(BEST_W, BEST_B);
  window.CH1 = { BEST_W, BEST_B, BEST };

  const fmt = (v, d = 2) => (Math.abs(v) >= 1000 ? v.toFixed(0) : v.toFixed(d));

  // ----- Mini librería de gráficos -----
  class Plot {
    constructor(canvas, opt) {
      this.cv = canvas; this.ctx = canvas.getContext("2d");
      Object.assign(this, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, pad: { l: 48, r: 14, t: 14, b: 36 }, xlabel: "", ylabel: "", aspect: 0.6 }, opt);
      this.resize();
    }
    resize() {
      const dpr = window.devicePixelRatio || 1;
      const w = this.cv.clientWidth || 600;
      const h = Math.round(w * this.aspect);
      this.cv.style.height = h + "px";
      this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.W = w; this.H = h;
    }
    X(x) { const p = this.pad; return p.l + (x - this.xmin) / (this.xmax - this.xmin) * (this.W - p.l - p.r); }
    Y(y) { const p = this.pad; return this.H - p.b - (y - this.ymin) / (this.ymax - this.ymin) * (this.H - p.t - p.b); }
    invX(px) { const p = this.pad; return this.xmin + (px - p.l) / (this.W - p.l - p.r) * (this.xmax - this.xmin); }
    invY(py) { const p = this.pad; return this.ymin + (this.H - p.b - py) / (this.H - p.t - p.b) * (this.ymax - this.ymin); }
    clear() { this.ctx.clearRect(0, 0, this.W, this.H); }
    axes(xstep, ystep) {
      const c = this.ctx; c.save(); c.lineWidth = 1; c.font = "12px ui-monospace, monospace"; c.fillStyle = C.text;
      for (let x = Math.ceil(this.xmin / xstep) * xstep; x <= this.xmax + 1e-9; x += xstep) {
        c.strokeStyle = C.grid; c.beginPath(); c.moveTo(this.X(x), this.Y(this.ymin)); c.lineTo(this.X(x), this.Y(this.ymax)); c.stroke();
        c.textAlign = "center"; c.fillText(+x.toFixed(2), this.X(x), this.H - this.pad.b + 16);
      }
      for (let y = Math.ceil(this.ymin / ystep) * ystep; y <= this.ymax + 1e-9; y += ystep) {
        c.strokeStyle = C.grid; c.beginPath(); c.moveTo(this.X(this.xmin), this.Y(y)); c.lineTo(this.X(this.xmax), this.Y(y)); c.stroke();
        c.textAlign = "right"; c.fillText(+y.toFixed(2), this.pad.l - 6, this.Y(y) + 4);
      }
      c.strokeStyle = C.axis; c.lineWidth = 1.5;
      if (this.ymin <= 0 && this.ymax >= 0) { c.beginPath(); c.moveTo(this.X(this.xmin), this.Y(0)); c.lineTo(this.X(this.xmax), this.Y(0)); c.stroke(); }
      if (this.xmin <= 0 && this.xmax >= 0) { c.beginPath(); c.moveTo(this.X(0), this.Y(this.ymin)); c.lineTo(this.X(0), this.Y(this.ymax)); c.stroke(); }
      c.fillStyle = "#cbd5e1"; c.font = "13px system-ui, sans-serif";
      c.textAlign = "right"; c.fillText(this.xlabel, this.W - this.pad.r, this.H - 4);
      c.save(); c.translate(13, this.pad.t); c.rotate(-Math.PI / 2); c.textAlign = "right"; c.fillText(this.ylabel, 0, 0); c.restore();
      c.restore();
    }
    clip(fn) { const c = this.ctx, p = this.pad; c.save(); c.beginPath(); c.rect(p.l, p.t, this.W - p.l - p.r, this.H - p.t - p.b); c.clip(); fn(c); c.restore(); }
    line(w, b, color = C.line, width = 3) {
      this.clip((c) => { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(this.X(this.xmin), this.Y(w * this.xmin + b)); c.lineTo(this.X(this.xmax), this.Y(w * this.xmax + b)); c.stroke(); });
    }
    dot(x, y, color, r = 6) { const c = this.ctx; c.fillStyle = color; c.beginPath(); c.arc(this.X(x), this.Y(y), r, 0, 7); c.fill(); c.strokeStyle = "#0b1222"; c.lineWidth = 2; c.stroke(); }
    curve(f, color, width = 2.5) {
      this.clip((c) => { c.strokeStyle = color; c.lineWidth = width; c.beginPath();
        for (let i = 0; i <= 300; i++) { const x = this.xmin + i / 300 * (this.xmax - this.xmin); const y = f(x); i ? c.lineTo(this.X(x), this.Y(y)) : c.moveTo(this.X(x), this.Y(y)); }
        c.stroke(); });
    }
    text(s, x, y, color = "#e2e8f0", align = "left", size = 13) { const c = this.ctx; c.fillStyle = color; c.font = `${size}px system-ui, sans-serif`; c.textAlign = align; c.fillText(s, x, y); }
  }

  function slider(id, onInput) {
    const el = document.getElementById(id); if (!el) return null;
    const out = document.querySelector(`output[for=${id}]`);
    const upd = () => { if (out) out.textContent = (+el.value).toFixed(2); onInput(); };
    el.addEventListener("input", upd);
    return { el, get v() { return +el.value; }, set v(x) { el.value = x; if (out) out.textContent = (+x).toFixed(2); }, upd };
  }

  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  function drawData(p) { for (let i = 0; i < N; i++) p.dot(KM[i], PRICE[i], C.y, 5.5); }

  // =============== W1: una recta con dos perillas ===============
  function w1() {
    const cv = document.getElementById("w1-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 14, ymin: -2, ymax: 22, xlabel: "km", ylabel: "precio (USD)", aspect: 0.55 });
    const sw = slider("w1-w", draw), sb = slider("w1-b", draw);
    const out = document.getElementById("w1-out");
    function draw() {
      const w = sw.v, b = sb.v; p.clear(); p.axes(2, 4);
      p.line(w, b);
      // b: donde corta el eje vertical
      p.dot(0, b, C.b, 7);
      p.text(`b = ${b.toFixed(2)}`, p.X(0) + 12, p.Y(b) + 18, C.b);
      // triangulo de pendiente: 1 km -> w dólares
      const x0 = 8, y0 = w * x0 + b;
      const c = p.ctx; c.save(); c.setLineDash([5, 4]); c.lineWidth = 2;
      c.strokeStyle = "#cbd5e1"; c.beginPath(); c.moveTo(p.X(x0), p.Y(y0)); c.lineTo(p.X(x0 + 2), p.Y(y0)); c.stroke();
      c.strokeStyle = C.w; c.beginPath(); c.moveTo(p.X(x0 + 2), p.Y(y0)); c.lineTo(p.X(x0 + 2), p.Y(y0 + 2 * w)); c.stroke(); c.restore();
      p.text("+2 km", p.X(x0 + 1), p.Y(y0) + 16, "#cbd5e1", "center");
      p.text(`+${(2 * w).toFixed(2)} USD (= 2·w)`, p.X(x0 + 2) + 6, p.Y(y0 + w), C.w);
      const v5 = w * 5 + b;
      p.dot(5, v5, C.yh, 5);
      out.innerHTML = `precio(<span class="c-x">5 km</span>) = <span class="c-w">${w.toFixed(2)}</span> × <span class="c-x">5</span> + <span class="c-b">${b.toFixed(2)}</span> = <b>USD ${v5.toFixed(2)}</b>`;
    }
    resizers.push(() => { p.resize(); draw(); }); draw();
  }

  // =============== W2: ajustá la recta a los datos ===============
  function w2() {
    const cv = document.getElementById("w2-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 13, ymin: 0, ymax: 22, xlabel: "km", ylabel: "precio (USD)", aspect: 0.62 });
    const sw = slider("w2-w", draw), sb = slider("w2-b", draw);
    const showSq = document.getElementById("w2-sq");
    showSq.addEventListener("change", draw);
    const outM = document.getElementById("w2-mse"), outR = document.getElementById("w2-raw"), meter = document.getElementById("w2-meter"), msg = document.getElementById("w2-msg");
    let won = false;
    function draw() {
      const w = sw.v, b = sb.v; p.clear(); p.axes(1, 2);
      const sq = showSq.checked;
      p.clip((c) => {
        for (let i = 0; i < N; i++) {
          const yh = w * KM[i] + b, e = yh - PRICE[i];
          if (sq) {
            // cuadrado de lado |e| (en unidades de y, dibujado con la misma escala en x)
            const side = Math.abs(p.Y(0) - p.Y(Math.abs(e)));
            const x = p.X(KM[i]), y1 = p.Y(PRICE[i]), y2 = p.Y(yh);
            c.fillStyle = "rgba(251,113,133,0.18)"; c.strokeStyle = "rgba(251,113,133,0.6)"; c.lineWidth = 1;
            c.fillRect(x, Math.min(y1, y2), side, side); c.strokeRect(x, Math.min(y1, y2), side, side);
          }
          c.strokeStyle = C.e; c.lineWidth = 2; c.beginPath(); c.moveTo(p.X(KM[i]), p.Y(PRICE[i])); c.lineTo(p.X(KM[i]), p.Y(yh)); c.stroke();
        }
      });
      p.line(w, b);
      drawData(p);
      const m = mse(w, b), r = rawSum(w, b);
      outM.innerHTML = `Error cuadrático medio: <b>${fmt(m)}</b>`;
      outR.innerHTML = `Suma de errores <i>sin</i> elevar al cuadrado: <b>${fmt(r)}</b>`;
      const pct = Math.min(100, 100 * Math.log10(1 + m / BEST) / Math.log10(1 + 120));
      meter.style.width = pct + "%";
      if (m < BEST * 1.08) { msg.innerHTML = `<span class="win">¡Excelente! Muy cerca de la mejor recta posible (error ${fmt(BEST)}).</span>`; won = true; }
      else msg.innerHTML = won ? "" : `La mejor recta posible tiene un error de ${fmt(BEST)}. ¿Llegás cerca?`;
    }
    resizers.push(() => { p.resize(); draw(); }); draw();
    window.CH1.setW2 = (w, b) => { sw.v = w; sb.v = b; draw(); document.getElementById("w2").scrollIntoView({ behavior: "smooth", block: "center" }); };
  }

  // =============== W3: el paisaje en 1D (error en función de w) ===============
  function w3() {
    const c1 = document.getElementById("w3-data"), c2 = document.getElementById("w3-loss"); if (!c1) return;
    const p1 = new Plot(c1, { xmin: 0, xmax: 13, ymin: 0, ymax: 22, xlabel: "km", ylabel: "precio", aspect: 0.8, pad: { l: 36, r: 10, t: 10, b: 32 } });
    const p2 = new Plot(c2, { xmin: 0, xmax: 2.5, ymin: 0, ymax: 60, xlabel: "w (precio por km)", ylabel: "error", aspect: 0.8, pad: { l: 40, r: 10, t: 10, b: 32 } });
    const sw = slider("w3-w", draw);
    const B = 2.5;
    function draw() {
      const w = sw.v;
      p1.clear(); p1.axes(2, 4);
      p1.clip((c) => { for (let i = 0; i < N; i++) { const yh = w * KM[i] + B; c.strokeStyle = C.e; c.lineWidth = 2; c.beginPath(); c.moveTo(p1.X(KM[i]), p1.Y(PRICE[i])); c.lineTo(p1.X(KM[i]), p1.Y(yh)); c.stroke(); } });
      p1.line(w, B); drawData(p1);
      p2.clear(); p2.axes(0.5, 10);
      p2.curve((x) => mse(x, B), "#64748b", 2.5);
      // rastro vertical
      const m = mse(w, B);
      p2.clip((c) => { c.strokeStyle = C.w; c.setLineDash([4, 4]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(p2.X(w), p2.Y(0)); c.lineTo(p2.X(w), p2.Y(m)); c.stroke(); });
      p2.dot(w, Math.min(m, 59.5), C.w, 7);
      p2.text(`error = ${fmt(m)}`, p2.X(w) + (w > 1.8 ? -10 : 10), p2.Y(Math.min(m, 59.5)) - 10, C.w, w > 1.8 ? "right" : "left");
    }
    resizers.push(() => { p1.resize(); p2.resize(); draw(); }); draw();
  }

  // =============== W4: el paisaje en 2D (mapa de calor) ===============
  function w4() {
    const c1 = document.getElementById("w4-map"), c2 = document.getElementById("w4-data"); if (!c1) return;
    const pm = new Plot(c1, { xmin: 0, xmax: 2.5, ymin: -4, ymax: 9, xlabel: "w", ylabel: "b", aspect: 0.8, pad: { l: 36, r: 10, t: 10, b: 32 } });
    const pd = new Plot(c2, { xmin: 0, xmax: 13, ymin: 0, ymax: 22, xlabel: "km", ylabel: "precio", aspect: 0.8, pad: { l: 36, r: 10, t: 10, b: 32 } });
    let W = 0.4, Bv = 7;
    const out = document.getElementById("w4-out");
    let heat = null;
    function buildHeat() {
      const res = 120; heat = document.createElement("canvas"); heat.width = res; heat.height = res;
      const hc = heat.getContext("2d"), img = hc.createImageData(res, res);
      const lmax = Math.log(1 + 200);
      for (let j = 0; j < res; j++) for (let i = 0; i < res; i++) {
        const w = pm.xmin + (i + 0.5) / res * (pm.xmax - pm.xmin);
        const b = pm.ymax - (j + 0.5) / res * (pm.ymax - pm.ymin);
        const t = Math.min(1, Math.log(1 + mse(w, b)) / lmax);
        // de azul oscuro (bajo) a ámbar/rojo (alto)
        const r = 20 + 230 * t, g = 40 + 120 * Math.sin(Math.PI * t * 0.9), bl = 120 * (1 - t) + 40;
        const k = 4 * (j * res + i); img.data[k] = r; img.data[k + 1] = g; img.data[k + 2] = bl; img.data[k + 3] = 255;
      }
      hc.putImageData(img, 0, 0);
    }
    function contours(c) {
      // curvas de nivel aproximadas: dibujar puntos donde el error cruza ciertos valores
      const levels = [1, 2, 5, 10, 25, 60, 150];
      c.fillStyle = "rgba(255,255,255,0.35)";
      const steps = 220;
      for (let j = 0; j < steps; j++) for (let i = 0; i < steps; i++) {
        const w = pm.xmin + i / steps * (pm.xmax - pm.xmin), b = pm.ymin + j / steps * (pm.ymax - pm.ymin);
        const m = mse(w, b), m2 = mse(w + (pm.xmax - pm.xmin) / steps, b), m3 = mse(w, b + (pm.ymax - pm.ymin) / steps);
        for (const L of levels) if ((m - L) * (m2 - L) < 0 || (m - L) * (m3 - L) < 0) { c.fillRect(pm.X(w), pm.Y(b), 1.2, 1.2); }
      }
    }
    function draw() {
      pm.clear();
      const p = pm.pad;
      pm.ctx.imageSmoothingEnabled = true;
      pm.ctx.drawImage(heat, p.l, p.t, pm.W - p.l - p.r, pm.H - p.t - p.b);
      pm.clip(contours);
      pm.axes(0.5, 2);
      // estrella en el mínimo
      pm.text("★", pm.X(BEST_W), pm.Y(BEST_B) + 6, "#fff", "center", 18);
      pm.dot(W, Bv, C.yh, 7);
      pd.clear(); pd.axes(2, 4);
      pd.clip((c) => { for (let i = 0; i < N; i++) { const yh = W * KM[i] + Bv; c.strokeStyle = C.e; c.lineWidth = 2; c.beginPath(); c.moveTo(pd.X(KM[i]), pd.Y(PRICE[i])); c.lineTo(pd.X(KM[i]), pd.Y(yh)); c.stroke(); } });
      pd.line(W, Bv); drawData(pd);
      out.innerHTML = `<span class="pill">w = <b class="c-w">${W.toFixed(2)}</b></span><span class="pill">b = <b class="c-b">${Bv.toFixed(2)}</b></span><span class="pill">error = <b>${fmt(mse(W, Bv))}</b></span>`;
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
    buildHeat();
    resizers.push(() => { pm.resize(); pd.resize(); draw(); }); draw();
  }

  // =============== W5: entrenar a ciegas (búsqueda aleatoria) ===============
  function w5() {
    const c1 = document.getElementById("w5-data"), c2 = document.getElementById("w5-hist"); if (!c1) return;
    const pd = new Plot(c1, { xmin: 0, xmax: 13, ymin: 0, ymax: 22, xlabel: "km", ylabel: "precio", aspect: 0.8, pad: { l: 36, r: 10, t: 10, b: 32 } });
    const ph = new Plot(c2, { xmin: 0, xmax: 300, ymin: 0, ymax: 4, xlabel: "intentos", ylabel: "log₁₀(error)", aspect: 0.8, pad: { l: 36, r: 10, t: 10, b: 32 } });
    const btn = document.getElementById("w5-run"), rst = document.getElementById("w5-reset"), out = document.getElementById("w5-out");
    let w, b, cur, hist, tries, kept, timer = null, lastTry = null;
    function reset() { stop(); w = 0.1; b = 15; cur = mse(w, b); hist = [cur]; tries = 0; kept = 0; lastTry = null; draw(); }
    function step() {
      const nw = w + (Math.random() - 0.5) * 0.3, nb = b + (Math.random() - 0.5) * 1.5;
      const m = mse(nw, nb); tries++;
      lastTry = { w: nw, b: nb, ok: m < cur };
      if (m < cur) { w = nw; b = nb; cur = m; kept++; }
      hist.push(cur);
    }
    function draw() {
      pd.clear(); pd.axes(2, 4);
      if (lastTry && !lastTry.ok) pd.line(lastTry.w, lastTry.b, "rgba(251,113,133,0.55)", 1.5);
      pd.line(w, b); drawData(pd);
      ph.clear(); ph.axes(50, 1);
      ph.clip((c) => { c.strokeStyle = C.w; c.lineWidth = 2; c.beginPath(); hist.forEach((m, i) => { const x = ph.X(i), y = ph.Y(Math.log10(m)); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); });
      ph.clip((c) => { c.strokeStyle = "rgba(255,255,255,0.4)"; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(ph.X(0), ph.Y(Math.log10(BEST))); c.lineTo(ph.X(300), ph.Y(Math.log10(BEST))); c.stroke(); });
      out.innerHTML = `<span class="pill">intentos: <b>${tries}</b></span><span class="pill">aceptados: <b class="c-y">${kept}</b></span><span class="pill">rechazados: <b class="c-e">${tries - kept}</b></span><span class="pill">w = <b class="c-w">${w.toFixed(2)}</b>, b = <b class="c-b">${b.toFixed(2)}</b></span><span class="pill">error = <b>${fmt(cur)}</b></span>`;
    }
    function stop() { if (timer) clearInterval(timer); timer = null; if (btn) btn.textContent = "▶ Entrenar"; }
    btn.onclick = () => {
      if (timer) return stop();
      btn.textContent = "⏸ Pausar";
      timer = setInterval(() => { if (tries >= 300) return stop(); step(); draw(); }, 40);
    };
    rst.onclick = reset;
    resizers.push(() => { pd.resize(); ph.resize(); draw(); });
    reset();
  }

  document.addEventListener("aim:ready", () => { w1(); w2(); w3(); w4(); w5(); });
})();
