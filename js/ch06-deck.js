// Interactive widgets for Chapter 06: Vectores — listas de números con geometría
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  // ============ SLIDE 4: 2D Vector Sandbox (u + v, u - v, and k * u) ============
  function initSlide4() {
    const cv = document.getElementById("c6-s4-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -5, xmax: 5, ymin: -4.2, ymax: 4.2, xlabel: "x₁", ylabel: "x₂", aspect: 0.72 });
    const btnAdd = document.getElementById("c6-s4-mode-add");
    const btnSub = document.getElementById("c6-s4-mode-sub");
    const btnScale = document.getElementById("c6-s4-mode-scale");
    const kWrap = document.getElementById("c6-s4-k-wrap");
    const kSlider = document.getElementById("c6-s4-k");
    const kOut = document.getElementById("c6-s4-k-out");
    const stats = document.getElementById("c6-s4-stats");
    const codeEl = document.getElementById("c6-s4-code");

    let mode = "add"; // "add" | "sub" | "scale"
    let u = [2.5, 1.0];
    let v = [1.0, 2.2];
    let drag = null;

    function fmt(n) { return (n >= 0 ? "" : "−") + Math.abs(n).toFixed(1); }

    function draw() {
      const k = +kSlider.value;
      kOut.textContent = k.toFixed(2);
      p.clear();
      p.axes(1, 1);

      if (mode === "add") {
        const sum = [u[0] + v[0], u[1] + v[1]];
        p.segment(u[0], u[1], sum[0], sum[1], "rgba(124,58,237,0.45)", 1.8, [5, 4]);
        p.segment(v[0], v[1], sum[0], sum[1], "rgba(37,99,235,0.45)", 1.8, [5, 4]);
        p.arrow(0, 0, u[0], u[1], C.x, 3.0);
        p.arrow(0, 0, v[0], v[1], C.b, 3.0);
        p.arrow(0, 0, sum[0], sum[1], C.y, 3.4);
        p.dot(u[0], u[1], C.x, 7);
        p.dot(v[0], v[1], C.b, 7);
        p.dot(sum[0], sum[1], C.y, 5.5);

        p.label("u", p.X(u[0]) + 9, p.Y(u[1]) - 6, C.x, "left", 13);
        p.label("v", p.X(v[0]) + 9, p.Y(v[1]) - 6, C.b, "left", 13);
        p.label("u + v", p.X(sum[0]) + 9, p.Y(sum[1]) - 6, C.y, "left", 13);

        codeEl.textContent = `u = torch.tensor([${u[0].toFixed(1)}, ${u[1].toFixed(1)}])\nv = torch.tensor([${v[0].toFixed(1)}, ${v[1].toFixed(1)}])\nu + v  # -> [${sum[0].toFixed(1)}, ${sum[1].toFixed(1)}]`;
        stats.innerHTML = `<span class="stat-chip"><span class="c-x">u</span> = [${fmt(u[0])}, ${fmt(u[1])}]</span>
          <span class="stat-chip"><span class="c-b">v</span> = [${fmt(v[0])}, ${fmt(v[1])}]</span>
          <span class="stat-chip good"><span class="c-y">u+v</span> = [${fmt(sum[0])}, ${fmt(sum[1])}]</span>`;
      } else if (mode === "sub") {
        const diff = [u[0] - v[0], u[1] - v[1]];
        const dist = Math.hypot(diff[0], diff[1]);
        p.arrow(0, 0, u[0], u[1], C.x, 3.0);
        p.arrow(0, 0, v[0], v[1], C.b, 3.0);
        // Arrow from v to u equals u - v
        p.arrow(v[0], v[1], u[0], u[1], C.e, 3.0);
        p.segment(0, 0, diff[0], diff[1], "rgba(225,29,72,0.40)", 2.0, [5, 4]);
        p.arrow(0, 0, diff[0], diff[1], C.e, 2.4);
        p.dot(u[0], u[1], C.x, 7);
        p.dot(v[0], v[1], C.b, 7);
        p.dot(diff[0], diff[1], C.e, 5.0);

        p.label("u", p.X(u[0]) + 9, p.Y(u[1]) - 6, C.x, "left", 13);
        p.label("v", p.X(v[0]) + 9, p.Y(v[1]) - 6, C.b, "left", 13);
        p.label("u − v", p.X((u[0] + v[0]) / 2) + 8, p.Y((u[1] + v[1]) / 2) - 6, C.e, "left", 12.5);

        codeEl.textContent = `u = torch.tensor([${u[0].toFixed(1)}, ${u[1].toFixed(1)}])\nv = torch.tensor([${v[0].toFixed(1)}, ${v[1].toFixed(1)}])\nu - v  # -> [${diff[0].toFixed(1)}, ${diff[1].toFixed(1)}] (largo=${dist.toFixed(2)})`;
        stats.innerHTML = `<span class="stat-chip"><span class="c-x">u</span> = [${fmt(u[0])}, ${fmt(u[1])}]</span>
          <span class="stat-chip"><span class="c-b">v</span> = [${fmt(v[0])}, ${fmt(v[1])}]</span>
          <span class="stat-chip warn"><span class="c-e">u−v</span> = [${fmt(diff[0])}, ${fmt(diff[1])}] · dist=${dist.toFixed(2)}</span>`;
      } else {
        const ku = [k * u[0], k * u[1]];
        const norm = Math.hypot(u[0], u[1]) || 1;
        const ux = u[0] / norm, uy = u[1] / norm;
        p.segment(-ux * 8, -uy * 8, ux * 8, uy * 8, "rgba(217,119,6,0.22)", 1.5, [4, 4]);
        if (Math.abs(k) >= 1) {
          p.arrow(0, 0, ku[0], ku[1], C.w, 3.6);
          p.arrow(0, 0, u[0], u[1], C.x, 3.0);
        } else {
          p.arrow(0, 0, u[0], u[1], C.x, 3.0);
          p.arrow(0, 0, ku[0], ku[1], C.w, 3.6);
        }
        p.dot(u[0], u[1], C.x, 7);
        p.dot(ku[0], ku[1], C.w, 5.5);

        p.label("u", p.X(u[0]) + 9, p.Y(u[1]) - 6, C.x, "left", 13);
        p.label(`${k.toFixed(1)}·u`, p.X(ku[0]) + 9, p.Y(ku[1]) + 14, C.w, "left", 13);

        codeEl.textContent = `u = torch.tensor([${u[0].toFixed(1)}, ${u[1].toFixed(1)}])\nk = ${k.toFixed(1)}\nk * u  # -> [${ku[0].toFixed(1)}, ${ku[1].toFixed(1)}]`;
        stats.innerHTML = `<span class="stat-chip"><span class="c-x">u</span> = [${fmt(u[0])}, ${fmt(u[1])}]</span>
          <span class="stat-chip"><span class="c-w">k·u</span> = [${fmt(ku[0])}, ${fmt(ku[1])}]</span>
          <span class="stat-chip">${k < 0 ? "🔄 Invertido" : Math.abs(k) > 1 ? "📈 Estirado" : "📉 Encogido"}</span>`;
      }
    }

    function setMode(m) {
      mode = m;
      btnAdd.classList.toggle("primary", m === "add");
      btnSub.classList.toggle("primary", m === "sub");
      btnScale.classList.toggle("primary", m === "scale");
      kWrap.style.display = m === "scale" ? "flex" : "none";
      draw();
    }
    btnAdd.onclick = () => setMode("add");
    btnSub.onclick = () => setMode("sub");
    btnScale.onclick = () => setMode("scale");
    kSlider.addEventListener("input", draw);

    function ptFromEvent(e) {
      const r = cv.getBoundingClientRect();
      return [p.invX(e.clientX - r.left), p.invY(e.clientY - r.top)];
    }
    cv.addEventListener("pointerdown", (e) => {
      const [mx, my] = ptFromEvent(e);
      const du = Math.hypot(mx - u[0], my - u[1]);
      const dv = mode !== "scale" ? Math.hypot(mx - v[0], my - v[1]) : 999;
      if (du < 0.7 || dv < 0.7) {
        drag = du <= dv ? "u" : "v";
        cv.setPointerCapture(e.pointerId);
        cv.style.cursor = "grabbing";
      }
    });
    cv.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const [mx, my] = ptFromEvent(e);
      const cx = Math.max(-4.5, Math.min(4.5, Math.round(mx * 10) / 10));
      const cy = Math.max(-3.8, Math.min(3.8, Math.round(my * 10) / 10));
      if (drag === "u") u = [cx, cy];
      else v = [cx, cy];
      draw();
    });
    const endDrag = () => { drag = null; cv.style.cursor = "grab"; };
    cv.addEventListener("pointerup", endDrag);
    cv.addEventListener("pointercancel", endDrag);

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 5: Pythagoras & L2 Norm + Unit Vector ============
  function initSlide5() {
    const cv = document.getElementById("c6-s5-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -4.5, xmax: 4.5, ymin: -3.5, ymax: 3.5, xlabel: "x₁", ylabel: "x₂", aspect: 0.62 });
    const btnUnit = document.getElementById("c6-s5-unit");
    const stats = document.getElementById("c6-s5-stats");

    let x = [3.0, 2.0];
    let showUnit = false;
    let dragging = false;

    function draw() {
      p.clear();
      p.axes(1, 1);

      const norm = Math.hypot(x[0], x[1]);

      if (showUnit) {
        p.clip((c) => {
          c.strokeStyle = "rgba(5,150,105,0.28)";
          c.lineWidth = 1.6;
          c.setLineDash([4, 4]);
          c.beginPath();
          const rx = Math.abs(p.X(1) - p.X(0));
          const ry = Math.abs(p.Y(0) - p.Y(1));
          c.ellipse(p.X(0), p.Y(0), rx, ry, 0, 0, Math.PI * 2);
          c.stroke();
          c.setLineDash([]);
        });
      }

      p.segment(0, 0, x[0], 0, "rgba(217,119,6,0.7)", 2.2, [5, 4]);
      p.segment(x[0], 0, x[0], x[1], "rgba(124,58,237,0.7)", 2.2, [5, 4]);
      p.label(`x₁ = ${x[0].toFixed(1)}`, p.X(x[0] / 2), p.Y(0) + (x[1] >= 0 ? 15 : -7), C.w, "center", 12);
      p.label(`x₂ = ${x[1].toFixed(1)}`, p.X(x[0]) + (x[0] >= 0 ? 8 : -8), p.Y(x[1] / 2), C.b, x[0] >= 0 ? "left" : "right", 12);

      p.arrow(0, 0, x[0], x[1], C.x, 3.2);
      p.dot(x[0], x[1], C.x, 7.5);
      p.label(`‖x‖₂ = ${norm.toFixed(2)}`, p.X(x[0] * 0.5) - 6, p.Y(x[1] * 0.5) - 8, C.x, "right", 12.5);

      if (showUnit && norm > 0.05) {
        const ux = x[0] / norm, uy = x[1] / norm;
        p.arrow(0, 0, ux, uy, C.y, 3.5);
        p.dot(ux, uy, C.y, 5.5);
        p.label("x̂ (largo 1)", p.X(ux) + 8, p.Y(uy) - 8, C.y, "left", 12);
      }

      stats.innerHTML = `<span class="stat-chip"><span class="c-x">x</span> = [${x[0].toFixed(1)}, ${x[1].toFixed(1)}]</span>
        <span class="stat-chip good">‖x‖₂ = √(${(x[0] * x[0]).toFixed(1)} + ${(x[1] * x[1]).toFixed(1)}) = <b>${norm.toFixed(2)}</b></span>`;
    }

    btnUnit.onclick = () => {
      showUnit = !showUnit;
      btnUnit.classList.toggle("primary", showUnit);
      draw();
    };

    cv.addEventListener("pointerdown", (e) => {
      dragging = true;
      cv.setPointerCapture(e.pointerId);
      cv.style.cursor = "grabbing";
      updatePos(e);
    });
    cv.addEventListener("pointermove", (e) => { if (dragging) updatePos(e); });
    const stopDrag = () => { dragging = false; cv.style.cursor = "grab"; };
    cv.addEventListener("pointerup", stopDrag);
    cv.addEventListener("pointercancel", stopDrag);

    function updatePos(e) {
      const r = cv.getBoundingClientRect();
      const mx = Math.max(-4.1, Math.min(4.1, Math.round(p.invX(e.clientX - r.left) * 10) / 10));
      const my = Math.max(-3.1, Math.min(3.1, Math.round(p.invY(e.clientY - r.top) * 10) / 10));
      x = [mx, my];
      draw();
    }

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 6: L1 vs L2 vs Lp Unit Ball (Minkowski) ============
  function initSlide6() {
    const cv = document.getElementById("c6-s6-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -1.65, xmax: 1.65, ymin: -1.45, ymax: 1.45, xlabel: "x₁", ylabel: "x₂", aspect: 0.78 });
    const slider = document.getElementById("c6-s6-p");
    const pOut = document.getElementById("c6-s6-p-out");
    const stats = document.getElementById("c6-s6-stats");
    const btns = document.querySelectorAll("#slide-6 [data-norm]");

    let isInf = false;

    function draw() {
      const pv = isInf ? Infinity : +slider.value;
      pOut.textContent = isInf ? "p = ∞ (L∞)" : (Math.abs(pv - 1) < 0.05 ? "p = 1.0 (L1)" : Math.abs(pv - 2) < 0.05 ? "p = 2.0 (L2)" : `p = ${pv.toFixed(1)}`);

      p.clear();
      p.axes(0.5, 0.5);

      p.clip((c) => {
        c.strokeStyle = "rgba(24,24,27,0.14)";
        c.lineWidth = 1.4;
        c.setLineDash([4, 4]);
        c.beginPath();
        for (let i = 0; i <= 180; i++) {
          const a = (i / 180) * Math.PI * 2;
          const px = p.X(Math.cos(a)), py = p.Y(Math.sin(a));
          i ? c.lineTo(px, py) : c.moveTo(px, py);
        }
        c.closePath();
        c.stroke();
        c.setLineDash([]);

        const col = isInf ? C.w : (pv < 1.3 ? C.e : C.b);
        c.fillStyle = isInf ? "rgba(217,119,6,0.12)" : (pv < 1.3 ? "rgba(225,29,72,0.12)" : "rgba(124,58,237,0.12)");
        c.strokeStyle = col;
        c.lineWidth = 3;
        c.beginPath();
        const N = 240;
        for (let i = 0; i <= N; i++) {
          const a = (i / N) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          let r;
          if (isInf) {
            r = 1 / Math.max(Math.abs(ca), Math.abs(sa));
          } else {
            r = Math.pow(Math.pow(Math.abs(ca), pv) + Math.pow(Math.abs(sa), pv), -1 / pv);
          }
          const px = p.X(r * ca), py = p.Y(r * sa);
          i ? c.lineTo(px, py) : c.moveTo(px, py);
        }
        c.closePath();
        c.fill();
        c.stroke();
      });

      const diag = isInf ? 1.0 : Math.pow(2, -1 / pv);
      p.arrow(0, 0, diag, diag, C.x, 2.4);
      p.dot(diag, diag, C.x, 6);
      p.label(`(${diag.toFixed(2)}, ${diag.toFixed(2)})`, p.X(diag) + 8, p.Y(diag) - 6, C.x, "left", 12);

      p.dot(1, 0, C.ink, 4);
      p.dot(0, 1, C.ink, 4);

      const desc = isInf
        ? "L∞ (Cuadrado): solo importa la coordenada más grande: max(|x₁|, |x₂|) = 1."
        : Math.abs(pv - 1) < 0.05
        ? "L1 (Diamante): esquinas filosas sobre los ejes → fomenta ceros exactos."
        : Math.abs(pv - 2) < 0.05
        ? "L2 (Círculo): distancia euclidiana clásica, suave en todas direcciones."
        : `Norma L${pv.toFixed(1)}: interpolación continua entre el diamante y el cuadrado.`;
      stats.innerHTML = `<span class="stat-chip">${desc}</span>`;
    }

    slider.addEventListener("input", () => {
      isInf = false;
      btns.forEach((b) => b.classList.remove("primary"));
      draw();
    });
    btns.forEach((b) => {
      b.onclick = () => {
        btns.forEach((x) => x.classList.remove("primary"));
        b.classList.add("primary");
        if (b.dataset.norm === "inf") { isInf = true; slider.value = 8; }
        else { isInf = false; slider.value = b.dataset.norm; }
        draw();
      };
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 7: High-Dimensional Concentration & JL / Superposition ============
  function initSlide7JL() {
    const cv = document.getElementById("c6-s7-jl-canvas");
    if (!cv) return;
    const p = new Plot(cv, { pad: { l: 38, r: 16, t: 28, b: 36 }, aspect: 0.56 });
    const dSlider = document.getElementById("c6-s7-d");
    const dOut = document.getElementById("c6-s7-d-out");
    const stats = document.getElementById("c6-s7-jl-stats");
    const btns = Array.from(document.querySelectorAll("#c6-s7-jl-btns [data-dim]"));

    // Deterministic PRNG (Mulberry32 + Box-Muller) so histogram is reproducible & fast
    function makeRng(seed) {
      let a = seed >>> 0;
      return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function sampleOverlaps(d, pairs = 240) {
      const rng = makeRng(1337 + d * 17);
      const gauss = () => {
        const u1 = Math.max(1e-9, rng());
        const u2 = rng();
        return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      };
      const overlaps = new Float64Array(pairs);
      for (let k = 0; k < pairs; k++) {
        let dot = 0, nu = 0, nv = 0;
        for (let i = 0; i < d; i++) {
          const ui = gauss(), vi = gauss();
          dot += ui * vi;
          nu += ui * ui;
          nv += vi * vi;
        }
        overlaps[k] = dot / (Math.sqrt(nu * nv) || 1);
      }
      return overlaps;
    }

    function draw() {
      const d = +dSlider.value;
      dOut.textContent = d;
      const overlaps = sampleOverlaps(d, 240);
      const BINS = 21; // [-1, 1] in bins of ~0.095
      const counts = new Array(BINS).fill(0);
      let sumSq = 0;
      let nearOrtho = 0;
      for (let i = 0; i < overlaps.length; i++) {
        const c = overlaps[i];
        sumSq += c * c;
        if (Math.abs(c) < 0.2) nearOrtho++;
        const bi = Math.min(BINS - 1, Math.max(0, Math.floor(((c + 1) / 2) * BINS)));
        counts[bi]++;
      }
      const rmsOverlap = Math.sqrt(sumSq / overlaps.length);
      const theory = 1 / Math.sqrt(d);
      const pctNear = (nearOrtho / overlaps.length) * 100;

      p.resize();
      p.clear();
      const c = p.ctx, pad = p.pad;
      const W = p.W, H = p.H;
      const plotW = W - pad.l - pad.r;
      const plotH = H - pad.t - pad.b;
      const maxCount = Math.max(12, ...counts);

      // Baseline
      c.strokeStyle = C.axis;
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(pad.l, H - pad.b);
      c.lineTo(W - pad.r, H - pad.b);
      c.stroke();

      // Center vertical guide at overlap = 0 (90 degrees!)
      const midX = pad.l + plotW / 2;
      c.strokeStyle = "rgba(5,150,105,0.4)";
      c.setLineDash([4, 4]);
      c.beginPath();
      c.moveTo(midX, pad.t);
      c.lineTo(midX, H - pad.b);
      c.stroke();
      c.setLineDash([]);

      // Histogram bars
      const bw = plotW / BINS;
      for (let b = 0; b < BINS; b++) {
        const val = counts[b];
        const bh = (val / maxCount) * (plotH - 12);
        const bx = pad.l + b * bw + 1.5;
        const by = H - pad.b - bh;
        const centerBin = Math.abs(b - Math.floor(BINS / 2)) <= 2;
        c.fillStyle = centerBin ? C.y : (d <= 8 ? C.w : C.x);
        c.beginPath();
        if (c.roundRect) c.roundRect(bx, by, bw - 3, bh, [4, 4, 0, 0]);
        else c.rect(bx, by, bw - 3, bh);
        c.fill();
      }

      // Labels
      c.fillStyle = C.text;
      c.font = "600 11px 'JetBrains Mono', monospace";
      c.textAlign = "left";
      c.fillText("−1.0 (180°)", pad.l, H - pad.b + 16);
      c.textAlign = "center";
      c.fillStyle = C.y;
      c.fillText("0 (90° ortogonal)", midX, H - pad.b + 16);
      c.textAlign = "right";
      c.fillStyle = C.text;
      c.fillText("+1.0 (0°)", W - pad.r, H - pad.b + 16);

      c.fillStyle = C.ink;
      c.font = "700 12px 'Plus Jakarta Sans', sans-serif";
      c.textAlign = "center";
      c.fillText(`240 pares aleatorios en ℝ^${d}`, W / 2, 16);

      stats.innerHTML = `<span class="stat-chip">Solapamiento RMS: <b>${rmsOverlap.toFixed(3)}</b></span>
        <span class="stat-chip good">Teórico 1/√d: <b>${theory.toFixed(3)}</b></span>
        <span class="stat-chip">${pctNear.toFixed(0)}% de los pares casi a 90°</span>`;
    }

    dSlider.addEventListener("input", () => {
      btns.forEach((b) => b.classList.remove("primary"));
      draw();
    });
    btns.forEach((b) => {
      b.onclick = () => {
        dSlider.value = b.dataset.dim;
        btns.forEach((x) => x.classList.toggle("primary", x === b));
        draw();
      };
    });

    resizers.push(draw);
    draw();
  }

  // ============ SLIDE 8: 2D Word Embeddings Map ============
  function initSlide8() {
    const cv = document.getElementById("c6-s8-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -4.2, xmax: 4.2, ymin: -3.4, ymax: 3.4, xlabel: "dimensión 1", ylabel: "dimensión 2", aspect: 0.72 });
    const stats = document.getElementById("c6-s8-stats");

    const WORDS = [
      { w: "perro",    x: -2.6, y:  2.1, cat: "Animales",  col: C.y },
      { w: "gato",     x: -2.0, y:  2.5, cat: "Animales",  col: C.y },
      { w: "lobo",     x: -3.2, y:  1.4, cat: "Animales",  col: C.y },
      { w: "auto",     x:  2.4, y:  1.9, cat: "Vehículos", col: C.x },
      { w: "tren",     x:  3.0, y:  1.2, cat: "Vehículos", col: C.x },
      { w: "bici",     x:  1.8, y:  2.4, cat: "Vehículos", col: C.x },
      { w: "pizza",    x:  0.2, y: -2.1, cat: "Comida",    col: C.w },
      { w: "empanada", x: -0.6, y: -2.5, cat: "Comida",    col: C.w },
      { w: "asado",    x:  1.0, y: -2.4, cat: "Comida",    col: C.w },
    ];
    let selected = 0;

    function draw() {
      p.clear();
      p.axes(1, 1);

      const sel = WORDS[selected];
      const ranked = WORDS.map((item, idx) => ({
        ...item,
        idx,
        dist: Math.hypot(item.x - sel.x, item.y - sel.y),
      })).sort((a, b) => a.dist - b.dist);

      const near1 = ranked[1], near2 = ranked[2], far = ranked[ranked.length - 1];
      p.segment(sel.x, sel.y, near1.x, near1.y, "rgba(5,150,105,0.55)", 2, [4, 3]);
      p.segment(sel.x, sel.y, near2.x, near2.y, "rgba(5,150,105,0.35)", 1.6, [4, 3]);
      p.segment(sel.x, sel.y, far.x, far.y, "rgba(225,29,72,0.32)", 1.5, [3, 4]);

      p.arrow(0, 0, sel.x, sel.y, sel.col, 2.2);

      WORDS.forEach((item, idx) => {
        const isSel = idx === selected;
        p.dot(item.x, item.y, item.col, isSel ? 9 : 6);
        p.label(item.w, p.X(item.x), p.Y(item.y) - (isSel ? 13 : 10), isSel ? C.ink : "#52525b", "center", isSel ? 13 : 11.5);
      });

      stats.innerHTML = `<span class="stat-chip"><b>"${sel.w}"</b> = [${sel.x.toFixed(1)}, ${sel.y.toFixed(1)}]</span>
        <span class="stat-chip good">Más cerca: <b>${near1.w}</b> (${near1.dist.toFixed(2)}), <b>${near2.w}</b> (${near2.dist.toFixed(2)})</span>
        <span class="stat-chip warn">Más lejos: <b>${far.w}</b> (${far.dist.toFixed(2)})</span>`;
    }

    cv.addEventListener("pointerdown", (e) => {
      const r = cv.getBoundingClientRect();
      const mx = p.invX(e.clientX - r.left);
      const my = p.invY(e.clientY - r.top);
      let best = selected, bestD = 999;
      WORDS.forEach((item, idx) => {
        const d = Math.hypot(item.x - mx, item.y - my);
        if (d < bestD) { bestD = d; best = idx; }
      });
      if (bestD < 1.2) { selected = best; draw(); }
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-3");
    initSlide4();
    initSlide5();
    initSlide6();
    initSlide7JL();
    initSlide8();
  });
})();
