// Interactive widgets for Chapter 4: Muchas perillas: el gradiente
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;

  // Same Uber dataset from Chapters 1–3
  const KM = [1.5, 2.0, 3.0, 4.2, 5.0, 6.5, 7.0, 8.3, 10.0, 12.0];
  const PRICE = [4.6, 4.5, 6.6, 7.2, 9.3, 9.7, 11.3, 13.5, 13.8, 17.4];
  const N = KM.length;

  function L(w, b) {
    let s = 0;
    for (let i = 0; i < N; i++) {
      const e = w * KM[i] + b - PRICE[i];
      s += e * e;
    }
    return s / N;
  }

  function grad(w, b) {
    let gw = 0, gb = 0;
    for (let i = 0; i < N; i++) {
      const e = w * KM[i] + b - PRICE[i];
      gw += 2 * e * KM[i];
      gb += 2 * e;
    }
    return [gw / N, gb / N];
  }

  // Exact least-squares minimum (w*, b*)
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (let i = 0; i < N; i++) {
    sx += KM[i]; sy += PRICE[i];
    sxx += KM[i] * KM[i]; sxy += KM[i] * PRICE[i];
  }
  const W_STAR = (N * sxy - sx * sy) / (N * sxx - sx * sx);
  const B_STAR = (sy - W_STAR * sx) / N;

  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((fn) => fn()));

  // Helper: map scalar v in [0, 1] to a clean warm editorial heatmap RGB
  function heatColor(t) {
    t = Math.max(0, Math.min(1, t));
    // Deep teal/emerald valley -> warm cream -> amber -> coral/crimson peaks
    const stops = [
      [0.00, [13, 148, 136]],
      [0.22, [52, 211, 153]],
      [0.48, [253, 230, 138]],
      [0.74, [245, 158, 11]],
      [1.00, [225, 29, 72]],
    ];
    for (let i = 0; i < stops.length - 1; i++) {
      const [t0, c0] = stops[i];
      const [t1, c1] = stops[i + 1];
      if (t <= t1) {
        const u = (t - t0) / (t1 - t0);
        return [
          Math.round(c0[0] + (c1[0] - c0[0]) * u),
          Math.round(c0[1] + (c1[1] - c0[1]) * u),
          Math.round(c0[2] + (c1[2] - c0[2]) * u),
        ];
      }
    }
    return stops[stops.length - 1][1];
  }

  // Render a 2D heatmap + contour lines into an offscreen canvas for fast redraws
  function buildContourCache(wPx, hPx, xmin, xmax, ymin, ymax, fn, transform, levels) {
    const off = document.createElement("canvas");
    off.width = Math.max(1, wPx);
    off.height = Math.max(1, hPx);
    const ctx = off.getContext("2d");
    const img = ctx.createImageData(off.width, off.height);
    const data = img.data;
    const grid = new Float32Array(off.width * off.height);

    for (let py = 0; py < off.height; py++) {
      const y = ymax - (py / (off.height - 1 || 1)) * (ymax - ymin);
      for (let px = 0; px < off.width; px++) {
        const x = xmin + (px / (off.width - 1 || 1)) * (xmax - xmin);
        const val = fn(x, y);
        grid[py * off.width + px] = val;
        const t = transform(val);
        const [r, g, b] = heatColor(t);
        const idx = (py * off.width + px) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 225;
      }
    }

    // Crisp contour lines by checking threshold crossings with right/down neighbors
    for (let py = 0; py < off.height - 1; py++) {
      for (let px = 0; px < off.width - 1; px++) {
        const v = grid[py * off.width + px];
        const vr = grid[py * off.width + px + 1];
        const vd = grid[(py + 1) * off.width + px];
        let onContour = false;
        for (let k = 0; k < levels.length; k++) {
          const lv = levels[k];
          if ((v - lv) * (vr - lv) <= 0 || (v - lv) * (vd - lv) <= 0) {
            onContour = true;
            break;
          }
        }
        if (onContour) {
          const idx = (py * off.width + px) * 4;
          data[idx] = Math.round(data[idx] * 0.55);
          data[idx + 1] = Math.round(data[idx + 1] * 0.55);
          data[idx + 2] = Math.round(data[idx + 2] * 0.55);
          data[idx + 3] = 235;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return off;
  }

  // ============ SLIDE 2: Partial Derivatives — Two Live 1D Slices ============
  function initSlide2() {
    const cw = document.getElementById("c4-s2-cw");
    const cb = document.getElementById("c4-s2-cb");
    if (!cw || !cb) return;
    const pw = new Plot(cw, { xmin: 0, xmax: 2.4, ymin: 0, ymax: 75, xlabel: "w", ylabel: "L", aspect: 0.72, pad: { l: 34, r: 10, t: 12, b: 26 } });
    const pb = new Plot(cb, { xmin: -0.5, xmax: 5.5, ymin: 0, ymax: 75, xlabel: "b", ylabel: "L", aspect: 0.72, pad: { l: 34, r: 10, t: 12, b: 26 } });
    const sw = document.getElementById("c4-s2-w");
    const sb = document.getElementById("c4-s2-b");
    const ow = document.getElementById("c4-s2-wo");
    const ob = document.getElementById("c4-s2-bo");
    const out = document.getElementById("c4-s2-out");

    function draw() {
      const w = +sw.value, b = +sb.value;
      ow.textContent = w.toFixed(2);
      ob.textContent = b.toFixed(2);
      const loss = L(w, b);
      const [gw, gb] = grad(w, b);

      // Slice 1: L(w, b_fixed) vs w
      pw.clear(); pw.axes(0.6, 20);
      pw.curve((x) => L(x, b), C.w, 2.6);
      const dw = 0.45;
      pw.segment(w - dw, loss - gw * dw, w + dw, loss + gw * dw, C.e, 2.2, [5, 3]);
      pw.dot(w, Math.min(loss, 74), C.w, 7);

      // Slice 2: L(w_fixed, b) vs b
      pb.clear(); pb.axes(1.5, 20);
      pb.curve((y) => L(w, y), C.b, 2.6);
      const db = 1.1;
      pb.segment(b - db, loss - gb * db, b + db, loss + gb * db, C.e, 2.2, [5, 3]);
      pb.dot(b, Math.min(loss, 74), C.b, 7);

      out.innerHTML = `
        <span class="stat-chip">L(w, b) = <b>${loss.toFixed(2)}</b></span>
        <span class="stat-chip">∂L/∂w = <b class="c-w">${gw >= 0 ? "+" : ""}${gw.toFixed(1)}</b></span>
        <span class="stat-chip">∂L/∂b = <b class="c-b">${gb >= 0 ? "+" : ""}${gb.toFixed(1)}</b></span>
      `;
    }

    sw.addEventListener("input", draw);
    sb.addEventListener("input", draw);
    resizers.push(() => { pw.resize(); pb.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 3: Link symbols to code ============
  function initSlide3() {
    linkSymbols("#slide-3");
  }

  // ============ SLIDE 4: Interactive 2D Heatmap & Gradient Descent ============
  function initSlide4() {
    const cv = document.getElementById("c4-s4-canvas");
    if (!cv) return;
    const p = new Plot(cv, {
      xmin: 0, xmax: 2.4, ymin: -0.5, ymax: 5.5,
      xlabel: "w (precio/km)", ylabel: "b (base)",
      aspect: 0.72, pad: { l: 44, r: 16, t: 14, b: 34 },
    });
    const out = document.getElementById("c4-s4-out");
    const btnRun = document.getElementById("c4-s4-run");
    const btnStep = document.getElementById("c4-s4-step");
    const btnRst = document.getElementById("c4-s4-rst");

    const levels = [0.6, 1.5, 3.5, 8, 16, 30, 55, 95];
    let cache = null;
    function rebuildCache() {
      const plotW = Math.max(40, Math.round(p.W - p.pad.l - p.pad.r));
      const plotH = Math.max(40, Math.round(p.H - p.pad.t - p.pad.b));
      cache = buildContourCache(
        plotW, plotH, p.xmin, p.xmax, p.ymin, p.ymax,
        L, (v) => Math.log1p(v) / Math.log1p(120), levels
      );
    }

    let trail = [[0.25, 0.4]];
    let timer = null;
    let dragging = false;

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
      if (btnRun) btnRun.textContent = "▶ Bajar en 2D";
    }

    function stepOnce() {
      const [w, b] = trail[trail.length - 1];
      const [gw, gb] = grad(w, b);
      // Step smoothly along -∇L
      const lr = 0.011;
      const nw = w - lr * gw;
      const nb = b - lr * gb;
      trail.push([nw, nb]);
      draw();
      if (Math.hypot(gw, gb) < 0.25 || trail.length > 260) stop();
    }

    function draw() {
      p.clear();
      if (!cache) rebuildCache();
      p.ctx.drawImage(cache, p.pad.l, p.pad.t, p.W - p.pad.l - p.pad.r, p.H - p.pad.t - p.pad.b);
      p.axes(0.4, 1);

      // Optimal star ★
      const sx = p.X(W_STAR), sy = p.Y(B_STAR);
      p.ctx.save();
      p.ctx.fillStyle = "#ffffff";
      p.ctx.strokeStyle = "#0f172a";
      p.ctx.lineWidth = 2.5;
      p.ctx.font = "700 18px sans-serif";
      p.ctx.textAlign = "center";
      p.ctx.textBaseline = "middle";
      p.ctx.strokeText("★", sx, sy);
      p.ctx.fillText("★", sx, sy);
      p.ctx.restore();

      // Path trail
      if (trail.length > 1) {
        p.clip((c) => {
          c.strokeStyle = "#ffffff";
          c.lineWidth = 3.2;
          c.beginPath();
          trail.forEach(([w, b], i) => (i ? c.lineTo(p.X(w), p.Y(b)) : c.moveTo(p.X(w), p.Y(b))));
          c.stroke();
          c.strokeStyle = "#18181b";
          c.lineWidth = 1.6;
          c.stroke();
        });
        trail.forEach(([w, b], i) => {
          if (i < trail.length - 1 && (i % 3 === 0 || trail.length < 25)) {
            p.dot(w, b, "rgba(24,24,27,0.65)", 3);
          }
        });
      }

      // Current point + live -∇L and +∇L arrows
      const [w, b] = trail[trail.length - 1];
      const [gw, gb] = grad(w, b);
      const mag = Math.hypot(gw, gb);
      if (mag > 0.05) {
        // Scale arrow length pleasantly in data coordinates
        const scale = Math.min(0.42, 0.14 + Math.log1p(mag) * 0.08) / mag;
        const ax = gw * scale;
        const ay = gb * scale * 2.2; // compensate aspect ratio of w vs b range
        // Subtle dashed +∇L (uphill)
        p.segment(w, b, w + ax * 0.75, b + ay * 0.75, C.e, 2, [4, 3]);
        // Strong solid -∇L (downhill)
        p.arrow(w, b, w - ax, b - ay, "#059669", 3.4);
      }
      p.dot(w, b, C.ink, 7.5);

      const loss = L(w, b);
      const nearOpt = Math.hypot(w - W_STAR, b - B_STAR) < 0.12;
      out.innerHTML = `
        <span class="stat-chip">Paso: <b>${trail.length - 1}</b></span>
        <span class="stat-chip">w = <b class="c-w">${w.toFixed(2)}</b> · b = <b class="c-b">${b.toFixed(2)}</b></span>
        <span class="stat-chip ${nearOpt ? "good" : ""}">L = <b>${loss.toFixed(2)}</b></span>
        <span class="stat-chip">−∇L = <b>[${(-gw).toFixed(1)}, ${(-gb).toFixed(1)}]</b></span>
      `;
    }

    function setFromPointer(e) {
      const r = cv.getBoundingClientRect();
      const w = Math.max(p.xmin + 0.02, Math.min(p.xmax - 0.02, p.invX(e.clientX - r.left)));
      const b = Math.max(p.ymin + 0.05, Math.min(p.ymax - 0.05, p.invY(e.clientY - r.top)));
      stop();
      trail = [[w, b]];
      draw();
    }

    cv.addEventListener("pointerdown", (e) => { dragging = true; setFromPointer(e); });
    window.addEventListener("pointermove", (e) => { if (dragging) setFromPointer(e); });
    window.addEventListener("pointerup", () => { dragging = false; });

    btnStep.onclick = () => { stop(); stepOnce(); };
    btnRun.onclick = () => {
      if (timer) return stop();
      btnRun.textContent = "⏸ Pausar";
      timer = setInterval(stepOnce, 45);
    };
    btnRst.onclick = () => { stop(); trail = [[0.25, 0.4]]; draw(); };

    resizers.push(() => { p.resize(); rebuildCache(); draw(); });
    rebuildCache();
    draw();
  }

  // ============ SLIDE 5: Elongated Valley Zigzag vs Momentum ============
  function initSlide5() {
    const cv = document.getElementById("c4-s5-canvas");
    if (!cv) return;
    // Clean narrow canyon: f(x, y) = 0.5 * x^2 + 8 * y^2
    const f = (x, y) => 0.5 * x * x + 8 * y * y;
    const gf = (x, y) => [x, 16 * y];
    const p = new Plot(cv, {
      xmin: -3.2, xmax: 3.2, ymin: -1.2, ymax: 1.2,
      xlabel: "b (suave)", ylabel: "w (empinada)",
      aspect: 0.62, pad: { l: 44, r: 16, t: 14, b: 34 },
    });
    const out = document.getElementById("c4-s5-out");
    const btnCalm = document.getElementById("c4-s5-calm");
    const btnZig = document.getElementById("c4-s5-zig");
    const btnMom = document.getElementById("c4-s5-mom");

    let cache = null;
    function rebuildCache() {
      const plotW = Math.max(40, Math.round(p.W - p.pad.l - p.pad.r));
      const plotH = Math.max(40, Math.round(p.H - p.pad.t - p.pad.b));
      cache = buildContourCache(
        plotW, plotH, p.xmin, p.xmax, p.ymin, p.ymax,
        f, (v) => Math.log1p(v) / Math.log1p(14), [0.3, 1.0, 2.5, 5.0, 9.0]
      );
    }

    let mode = "zig";
    function simulate(m) {
      let x = -2.8, y = 0.85, vx = 0, vy = 0;
      const pts = [[x, y]];
      const steps = 28;
      for (let i = 0; i < steps; i++) {
        const [gx, gy] = gf(x, y);
        if (m === "calm") {
          x -= 0.045 * gx;
          y -= 0.045 * gy;
        } else if (m === "zig") {
          x -= 0.118 * gx;
          y -= 0.118 * gy;
        } else {
          // Momentum
          vx = 0.72 * vx - 0.065 * gx;
          vy = 0.72 * vy - 0.065 * gy;
          x += vx;
          y += vy;
        }
        pts.push([x, y]);
      }
      return pts;
    }

    function draw() {
      p.clear();
      if (!cache) rebuildCache();
      p.ctx.drawImage(cache, p.pad.l, p.pad.t, p.W - p.pad.l - p.pad.r, p.H - p.pad.t - p.pad.b);
      p.axes(1, 0.5);

      const pts = simulate(mode);
      p.clip((c) => {
        c.strokeStyle = "#ffffff";
        c.lineWidth = 3.5;
        c.beginPath();
        pts.forEach(([x, y], i) => (i ? c.lineTo(p.X(x), p.Y(y)) : c.moveTo(p.X(x), p.Y(y))));
        c.stroke();
        c.strokeStyle = mode === "zig" ? C.e : (mode === "mom" ? C.y : C.x);
        c.lineWidth = 2;
        c.stroke();
      });
      pts.forEach(([x, y], i) => {
        if (i === 0 || i === pts.length - 1 || i % 2 === 0) {
          p.dot(x, y, i === pts.length - 1 ? C.ink : "#ffffff", i === pts.length - 1 ? 6.5 : 3.2);
        }
      });

      const last = pts[pts.length - 1];
      const err = f(last[0], last[1]);
      if (mode === "calm") {
        out.className = "stat-chip";
        out.innerHTML = `🐢 <b>lr chico:</b> no rebota, pero avanza a paso de tortuga por el eje suave (error tras 28 pasos: <b>${err.toFixed(2)}</b>).`;
      } else if (mode === "zig") {
        out.className = "stat-chip warn";
        out.innerHTML = `⚡ <b>Zigzag clásico:</b> rebota de pared a pared en el eje empinado mientras avanza lento hacia el centro (error: <b>${err.toFixed(2)}</b>).`;
      } else {
        out.className = "stat-chip good";
        out.innerHTML = `🎳 <b>Con Momentum:</b> los rebotes verticales se cancelan entre sí y la velocidad se acumula hacia el fondo (error: <b>${err.toFixed(3)}</b>).`;
      }
    }

    function setMode(m) {
      mode = m;
      [btnCalm, btnZig, btnMom].forEach((b) => b.classList.remove("primary"));
      if (m === "calm") btnCalm.classList.add("primary");
      if (m === "zig") btnZig.classList.add("primary");
      if (m === "mom") btnMom.classList.add("primary");
      draw();
    }

    btnCalm.onclick = () => setMode("calm");
    btnZig.onclick = () => setMode("zig");
    btnMom.onclick = () => setMode("mom");

    resizers.push(() => { p.resize(); rebuildCache(); draw(); });
    rebuildCache();
    draw();
  }

  // ============ SLIDE 6: Interactive Saddle Point L(w, b) = w² - b² ============
  function initSlide6() {
    const cv = document.getElementById("c4-s6-canvas");
    if (!cv) return;
    const f = (w, b) => w * w - b * b;
    const gf = (w, b) => [2 * w, -2 * b];
    const p = new Plot(cv, {
      xmin: -2.0, xmax: 2.0, ymin: -2.0, ymax: 2.0,
      xlabel: "w (forma de valle +w²)", ylabel: "b (forma de cima −b²)",
      aspect: 0.72, pad: { l: 44, r: 16, t: 14, b: 34 },
    });
    const out = document.getElementById("c4-s6-out");
    const btnExact = document.getElementById("c4-s6-exact");
    const btnNear = document.getElementById("c4-s6-near");
    const btnSide = document.getElementById("c4-s6-side");

    let cache = null;
    function rebuildCache() {
      const plotW = Math.max(40, Math.round(p.W - p.pad.l - p.pad.r));
      const plotH = Math.max(40, Math.round(p.H - p.pad.t - p.pad.b));
      cache = buildContourCache(
        plotW, plotH, p.xmin, p.xmax, p.ymin, p.ymax,
        f, (v) => (v + 4) / 8, [-3, -2, -1, -0.3, 0, 0.3, 1, 2, 3]
      );
    }

    let trail = [[1.3, 0.08]];
    let timer = null;

    function stop() { if (timer) clearInterval(timer); timer = null; }

    function dropAt(w0, b0) {
      stop();
      trail = [[w0, b0]];
      draw();
      timer = setInterval(() => {
        const [w, b] = trail[trail.length - 1];
        const [gw, gb] = gf(w, b);
        const nw = w - 0.08 * gw;
        const nb = b - 0.08 * gb;
        if (Math.abs(nw) > 2.05 || Math.abs(nb) > 2.05 || trail.length > 60) {
          stop();
          return;
        }
        trail.push([nw, nb]);
        draw();
        if (Math.hypot(gw, gb) < 1e-4) stop();
      }, 55);
    }

    function draw() {
      p.clear();
      if (!cache) rebuildCache();
      p.ctx.drawImage(cache, p.pad.l, p.pad.t, p.W - p.pad.l - p.pad.r, p.H - p.pad.t - p.pad.b);
      p.axes(1, 1);

      // Mark saddle center (0,0)
      p.dot(0, 0, "#ffffff", 6);
      p.dot(0, 0, C.e, 3.5);
      p.label("Silla (0, 0)", p.X(0.08), p.Y(0.1), "#ffffff", "left", 11);

      // Trail
      if (trail.length > 1) {
        p.clip((c) => {
          c.strokeStyle = "#ffffff";
          c.lineWidth = 3.2;
          c.beginPath();
          trail.forEach(([w, b], i) => (i ? c.lineTo(p.X(w), p.Y(b)) : c.moveTo(p.X(w), p.Y(b))));
          c.stroke();
          c.strokeStyle = C.ink;
          c.lineWidth = 1.6;
          c.stroke();
        });
      }

      const [w, b] = trail[trail.length - 1];
      const [gw, gb] = gf(w, b);
      const mag = Math.hypot(gw, gb);
      if (mag > 0.02) {
        const sc = Math.min(0.45, 0.14 + mag * 0.12) / mag;
        p.arrow(w, b, w - gw * sc, b - gb * sc, "#059669", 3.2);
      }
      p.dot(w, b, C.ink, 7.5);

      const stuck = Math.abs(w) < 0.03 && Math.abs(b) < 0.03;
      const escaped = Math.abs(b) > 1.4;
      let msg = `L = <b>${f(w, b).toFixed(2)}</b> · ∇L = <b>[${gw.toFixed(2)}, ${gb.toFixed(2)}]</b>`;
      let cls = "stat-chip";
      if (stuck) {
        cls = "stat-chip warn";
        msg = `⚠️ <b>¡Atrapado en el punto de silla!</b> ∇L = [0, 0], no se mueve... ¡pero hacia arriba y abajo el terreno cae!`;
      } else if (escaped) {
        cls = "stat-chip good";
        msg = `🚀 <b>¡Escapó de la silla!</b> Al acercarse al eje b, la curvatura negativa lo expulsó cuesta abajo.`;
      }
      out.innerHTML = `<span class="${cls}">${msg}</span>`;
    }

    cv.addEventListener("pointerdown", (e) => {
      const r = cv.getBoundingClientRect();
      const w = Math.max(-1.9, Math.min(1.9, p.invX(e.clientX - r.left)));
      const b = Math.max(-1.9, Math.min(1.9, p.invY(e.clientY - r.top)));
      dropAt(w, b);
    });
    btnExact.onclick = () => dropAt(0, 0);
    btnNear.onclick = () => dropAt(1.3, 0.08);
    btnSide.onclick = () => dropAt(-1.4, -0.35);

    resizers.push(() => { p.resize(); rebuildCache(); draw(); });
    rebuildCache();
    draw();
  }

  // ============ SLIDE 7: Jacobian (m x n) Interactive Nudge ============
  function initSlide7() {
    const sx1 = document.getElementById("c4-s7-dx1");
    const sx2 = document.getElementById("c4-s7-dx2");
    if (!sx1 || !sx2) return;
    const ox1 = document.getElementById("c4-s7-dx1o");
    const ox2 = document.getElementById("c4-s7-dx2o");
    const df1El = document.getElementById("c4-s7-df1");
    const df2El = document.getElementById("c4-s7-df2");
    const df3El = document.getElementById("c4-s7-df3");

    const jacRows = [
      { label: "f₁", a: 2, b: 1, el: df1El },
      { label: "f₂", a: -1, b: 3, el: df2El },
      { label: "f₃", a: 5, b: 0, el: df3El },
    ];

    function fmtSigned(v) {
      return (v >= 0 ? "+" : "") + v.toFixed(2);
    }

    function update() {
      const dx1 = +sx1.value;
      const dx2 = +sx2.value;
      if (ox1) ox1.textContent = fmtSigned(dx1);
      if (ox2) ox2.textContent = fmtSigned(dx2);
      jacRows.forEach((row, idx) => {
        if (!row.el) return;
        const deltaF = row.a * dx1 + row.b * dx2;
        row.el.textContent = `Fila ${idx + 1} (${row.label}): [${row.a}, ${row.b}] con (${fmtSigned(dx1)}, ${fmtSigned(dx2)}) → Δ${row.label} = ${fmtSigned(deltaF)}`;
      });
    }

    sx1.addEventListener("input", update);
    sx2.addEventListener("input", update);
    update();
  }

  // ============ SLIDE 9: High-Dim Saddles (1/2)^N Interactive Curve ============
  function initSlide9() {
    const cv = document.getElementById("c4-s9-canvas");
    if (!cv) return;
    const p = new Plot(cv, {
      xmin: 0.5, xmax: 16.5, ymin: 0, ymax: 56,
      xlabel: "N (cantidad de perillas)", ylabel: "% mínimos locales",
      aspect: 0.62, pad: { l: 44, r: 16, t: 16, b: 34 },
    });
    const sn = document.getElementById("c4-s9-n");
    const on = document.getElementById("c4-s9-no");
    const statsEl = document.getElementById("c4-s9-stats");

    function draw() {
      const nVal = +sn.value;
      if (on) on.textContent = String(nVal);
      p.clear();
      p.axes(2, 10);

      p.curve((x) => 100 * Math.pow(0.5, x), C.x, 2.2);

      for (let k = 1; k <= 16; k++) {
        const pct = 100 * Math.pow(0.5, k);
        const isSel = k === nVal;
        p.segment(k, 0, k, pct, isSel ? C.e : "rgba(37,99,235,0.28)", isSel ? 4.5 : 2.2);
        p.dot(k, pct, isSel ? C.e : C.x, isSel ? 7 : 3.5);
      }

      const selPct = 100 * Math.pow(0.5, nVal);
      const saddlePct = 100 - selPct;
      const combos = Math.pow(2, nVal);
      p.label(
        `N=${nVal}: ${selPct < 0.1 ? selPct.toFixed(4) : selPct.toFixed(2)}% mínimos`,
        p.X(Math.min(12.2, Math.max(3.5, nVal))),
        p.Y(Math.min(48, selPct + 6)),
        C.e,
        "center",
        11.5
      );

      if (statsEl) {
        const minFmt = selPct >= 1 ? selPct.toFixed(2) + "%" : (selPct >= 0.01 ? selPct.toFixed(3) + "%" : selPct.toFixed(4) + "%");
        statsEl.innerHTML = `
          <span class="stat-chip">Combinaciones 2^N: <b>${combos.toLocaleString("es-AR")}</b></span>
          <span class="stat-chip">Mínimos (1 / 2^N): <b class="c-e">${minFmt}</b></span>
          <span class="stat-chip good">Sillas / escape: <b>${saddlePct.toFixed(nVal > 10 ? 4 : 2)}%</b></span>
        `;
      }
    }

    sn.addEventListener("input", draw);
    const slide9 = document.getElementById("slide-10");
    if (slide9) slide9.addEventListener("slide:enter", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  document.addEventListener("aim:ready", () => {
    initSlide2();
    initSlide3();
    initSlide4();
    initSlide5();
    initSlide6();
    initSlide7();
    initSlide9();
  });
})();
