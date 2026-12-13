// Interactive widgets for Chapter 08: Matrices — transformaciones del espacio
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  // ============ SLIDE 3: Matrix x Vector = Parallel Dot Products ============
  function initSlide3() {
    const cv = document.getElementById("c8-s3-canvas");
    const stats = document.getElementById("c8-s3-stats");
    if (!cv) return;
    const p = new Plot(cv, { aspect: 0.56 });
    const btns = document.querySelectorAll("#slide-3 [data-row]");

    const W = [
      [1.0,  2.0],
      [-1.0, 0.5],
      [0.5, -1.5],
    ];
    const X = [2.0, 1.0];
    const Y = W.map((r) => r[0] * X[0] + r[1] * X[1]);
    let activeRow = 0;

    function draw() {
      p.clear();
      const c = p.ctx;
      const w = p.W, h = p.H;

      const cellW = Math.min(54, w * 0.11);
      const cellH = Math.min(44, h * 0.21);
      const startY = (h - 3 * cellH) / 2;

      const wx = w * 0.08;
      const xx = wx + 2 * cellW + w * 0.10;
      const yx = xx + cellW + w * 0.14;

      c.font = "700 13px 'Plus Jakarta Sans', sans-serif";
      c.textAlign = "center";
      c.fillStyle = C.ink;
      c.fillText("W (3×2)", wx + cellW, startY - 14);
      c.fillStyle = C.x;
      c.fillText("x (2)", xx + cellW / 2, startY - 14);
      c.fillStyle = C.y;
      c.fillText("y = Wx (3)", yx + cellW / 2, startY - 14);

      for (let r = 0; r < 3; r++) {
        const isAct = r === activeRow;
        for (let col = 0; col < 2; col++) {
          const rx = wx + col * cellW;
          const ry = startY + r * cellH;
          c.fillStyle = isAct ? "rgba(217,119,6,0.16)" : "#f8f5ef";
          c.strokeStyle = isAct ? C.w : "rgba(24,24,27,0.14)";
          c.lineWidth = isAct ? 2 : 1;
          c.beginPath();
          c.roundRect ? c.roundRect(rx + 2, ry + 2, cellW - 4, cellH - 4, 8) : c.rect(rx + 2, ry + 2, cellW - 4, cellH - 4);
          c.fill();
          c.stroke();

          c.fillStyle = isAct ? C.w : C.ink;
          c.font = `${isAct ? "700" : "500"} 13px 'JetBrains Mono', monospace`;
          c.textAlign = "center";
          c.fillText(W[r][col].toFixed(1), rx + cellW / 2, ry + cellH / 2 + 5);
        }
      }

      c.fillStyle = C.text;
      c.font = "700 20px 'Plus Jakarta Sans', sans-serif";
      c.textAlign = "center";
      c.fillText("·", (wx + 2 * cellW + xx) / 2, startY + 1.5 * cellH + 6);

      const xStartY = startY + cellH * 0.5;
      for (let r = 0; r < 2; r++) {
        const ry = xStartY + r * cellH;
        c.fillStyle = "rgba(37,99,235,0.12)";
        c.strokeStyle = C.x;
        c.lineWidth = 2;
        c.beginPath();
        c.roundRect ? c.roundRect(xx + 2, ry + 2, cellW - 4, cellH - 4, 8) : c.rect(xx + 2, ry + 2, cellW - 4, cellH - 4);
        c.fill();
        c.stroke();

        c.fillStyle = C.x;
        c.font = "700 13px 'JetBrains Mono', monospace";
        c.textAlign = "center";
        c.fillText(X[r].toFixed(1), xx + cellW / 2, ry + cellH / 2 + 5);
      }

      c.fillStyle = C.text;
      c.font = "700 20px 'Plus Jakarta Sans', sans-serif";
      c.fillText("=", (xx + cellW + yx) / 2, startY + 1.5 * cellH + 6);

      for (let r = 0; r < 3; r++) {
        const isAct = r === activeRow;
        const ry = startY + r * cellH;
        c.fillStyle = isAct ? "rgba(5,150,105,0.18)" : "#f8f5ef";
        c.strokeStyle = isAct ? C.y : "rgba(24,24,27,0.14)";
        c.lineWidth = isAct ? 2.2 : 1;
        c.beginPath();
        c.roundRect ? c.roundRect(yx + 2, ry + 2, cellW - 4, cellH - 4, 8) : c.rect(yx + 2, ry + 2, cellW - 4, cellH - 4);
        c.fill();
        c.stroke();

        c.fillStyle = isAct ? C.y : C.text;
        c.font = `${isAct ? "700" : "500"} 13px 'JetBrains Mono', monospace`;
        c.textAlign = "center";
        c.fillText(Y[r].toFixed(1), yx + cellW / 2, ry + cellH / 2 + 5);
      }

      const row = W[activeRow];
      stats.innerHTML = `<span class="stat-chip"><span class="c-w">Fila ${activeRow}</span> · <span class="c-x">x</span> = (${row[0].toFixed(1)})(${X[0].toFixed(1)}) + (${row[1].toFixed(1)})(${X[1].toFixed(1)})</span>
        <span class="stat-chip good">y[${activeRow}] = <b>${Y[activeRow].toFixed(1)}</b></span>`;
    }

    btns.forEach((b) => {
      b.onclick = () => {
        btns.forEach((x) => x.classList.remove("primary"));
        b.classList.add("primary");
        activeRow = +b.dataset.row;
        draw();
      };
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 4: 2D Linear Transformation Studio ============
  function initSlide4() {
    const cv = document.getElementById("c8-s4-canvas");
    const stats = document.getElementById("c8-s4-stats");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -3.2, xmax: 3.2, ymin: -2.6, ymax: 2.6, xlabel: "x", ylabel: "y", aspect: 0.78 });

    const sA = document.getElementById("c8-a"), oA = document.getElementById("c8-a-out");
    const sB = document.getElementById("c8-b"), oB = document.getElementById("c8-b-out");
    const sC = document.getElementById("c8-c"), oC = document.getElementById("c8-c-out");
    const sD = document.getElementById("c8-d"), oD = document.getElementById("c8-d-out");
    const btns = document.querySelectorAll("#slide-4 [data-mat]");

    let cur = [1, 0, 0, 1];
    let target = [1, 0, 0, 1];
    let raf = null;

    function transform(m, x, y) {
      return [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
    }

    function draw() {
      const [a, b, c, d] = cur;
      oA.textContent = a.toFixed(2);
      oB.textContent = b.toFixed(2);
      oC.textContent = c.toFixed(2);
      oD.textContent = d.toFixed(2);

      p.clear();
      p.axes(1, 1);

      p.clip((ctx) => {
        ctx.lineWidth = 1.2;
        for (let k = -4; k <= 4; k++) {
          ctx.strokeStyle = k === 0 ? "rgba(37,99,235,0.42)" : "rgba(37,99,235,0.16)";
          const [x1, y1] = transform(cur, k, -4);
          const [x2, y2] = transform(cur, k, 4);
          ctx.beginPath();
          ctx.moveTo(p.X(x1), p.Y(y1));
          ctx.lineTo(p.X(x2), p.Y(y2));
          ctx.stroke();

          ctx.strokeStyle = k === 0 ? "rgba(124,58,237,0.42)" : "rgba(124,58,237,0.16)";
          const [x3, y3] = transform(cur, -4, k);
          const [x4, y4] = transform(cur, 4, k);
          ctx.beginPath();
          ctx.moveTo(p.X(x3), p.Y(y3));
          ctx.lineTo(p.X(x4), p.Y(y4));
          ctx.stroke();
        }

        const p0 = transform(cur, 0, 0);
        const p1 = transform(cur, 1, 0);
        const p2 = transform(cur, 1, 1);
        const p3 = transform(cur, 0, 1);
        const det = a * d - b * c;
        ctx.fillStyle = Math.abs(det) < 0.05
          ? "rgba(225,29,72,0.20)"
          : det < 0
          ? "rgba(225,29,72,0.14)"
          : "rgba(5,150,105,0.16)";
        ctx.strokeStyle = det < 0 ? C.e : C.y;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(p.X(p0[0]), p.Y(p0[1]));
        ctx.lineTo(p.X(p1[0]), p.Y(p1[1]));
        ctx.lineTo(p.X(p2[0]), p.Y(p2[1]));
        ctx.lineTo(p.X(p3[0]), p.Y(p3[1]));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      const [ix, iy] = transform(cur, 1, 0);
      const [jx, jy] = transform(cur, 0, 1);
      const [vx, vy] = transform(cur, 1, 1);

      p.arrow(0, 0, ix, iy, C.x, 3.2);
      p.arrow(0, 0, jx, jy, C.b, 3.2);
      p.arrow(0, 0, vx, vy, C.w, 2.8);
      p.dot(vx, vy, C.w, 5.5);

      p.label("î", p.X(ix) + 7, p.Y(iy) - 5, C.x, "left", 13);
      p.label("ĵ", p.X(jx) + 7, p.Y(jy) - 5, C.b, "left", 13);
      p.label("Wx", p.X(vx) + 7, p.Y(vy) - 5, C.w, "left", 12);

      const det = a * d - b * c;
      const detChip = Math.abs(det) < 0.04
        ? `<span class="stat-chip warn">det(W) = <b>0.00</b> (¡Aplastado a 1D!)</span>`
        : det < 0
        ? `<span class="stat-chip warn">det(W) = <b>${det.toFixed(2)}</b> (espacio espejado)</span>`
        : `<span class="stat-chip good">det(W) = <b>${det.toFixed(2)}</b> (área ×${det.toFixed(2)})</span>`;

      stats.innerHTML = `<span class="stat-chip"><span class="c-w">Wx</span> = [${vx.toFixed(2)}, ${vy.toFixed(2)}]</span>${detChip}`;
    }

    function animateTo(next) {
      target = next.slice();
      sA.value = target[0]; sB.value = target[1];
      sC.value = target[2]; sD.value = target[3];
      if (raf) cancelAnimationFrame(raf);
      const tick = () => {
        let done = true;
        for (let i = 0; i < 4; i++) {
          const diff = target[i] - cur[i];
          if (Math.abs(diff) > 0.004) { cur[i] += diff * 0.2; done = false; }
          else cur[i] = target[i];
        }
        draw();
        if (!done) raf = requestAnimationFrame(tick);
        else raf = null;
      };
      raf = requestAnimationFrame(tick);
    }

    const onSlider = () => {
      btns.forEach((x) => x.classList.remove("primary"));
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      cur = [+sA.value, +sB.value, +sC.value, +sD.value];
      target = cur.slice();
      draw();
    };
    [sA, sB, sC, sD].forEach((s) => s.addEventListener("input", onSlider));

    btns.forEach((b) => {
      b.onclick = () => {
        btns.forEach((x) => x.classList.remove("primary"));
        b.classList.add("primary");
        animateTo(b.dataset.mat.split(",").map(Number));
      };
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 6: Matrix Multiplication Order (RS != SR) ============
  function initSlide6() {
    const cv = document.getElementById("c8-s6-canvas");
    const stats = document.getElementById("c8-s6-stats");
    const btnAB = document.getElementById("c8-s6-ab");
    const btnBA = document.getElementById("c8-s6-ba");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -2.8, xmax: 2.8, ymin: -2.4, ymax: 2.4, xlabel: "x", ylabel: "y", aspect: 0.72 });

    let mode = "RS";

    function applyM(m, pts) {
      return pts.map(([x, y]) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y]);
    }

    function drawPoly(pts, fill, stroke, dash = []) {
      p.clip((c) => {
        c.fillStyle = fill;
        c.strokeStyle = stroke;
        c.lineWidth = 2.2;
        c.setLineDash(dash);
        c.beginPath();
        pts.forEach(([x, y], i) => (i ? c.lineTo(p.X(x), p.Y(y)) : c.moveTo(p.X(x), p.Y(y))));
        c.closePath();
        c.fill();
        c.stroke();
        c.setLineDash([]);
      });
    }

    function draw() {
      p.clear();
      p.axes(1, 1);

      const sq = [[0, 0], [1, 0], [1, 1], [0, 1]];
      drawPoly(sq, "rgba(24,24,27,0.06)", "rgba(24,24,27,0.3)", [4, 3]);

      const M = mode === "RS" ? [0, -1, 2, 0] : [0, -2, 1, 0];
      const out = applyM(M, sq);
      drawPoly(out, mode === "RS" ? "rgba(37,99,235,0.16)" : "rgba(217,119,6,0.18)", mode === "RS" ? C.x : C.w);

      const [vx, vy] = [M[0] + M[1], M[2] + M[3]];
      p.arrow(0, 0, vx, vy, mode === "RS" ? C.x : C.w, 3);
      p.dot(vx, vy, mode === "RS" ? C.x : C.w, 6);
      p.label(`[${vx}, ${vy}]`, p.X(vx) + (vx < 0 ? -10 : 10), p.Y(vy) - 8, mode === "RS" ? C.x : C.w, vx < 0 ? "right" : "left", 12.5);

      if (mode === "RS") {
        stats.innerHTML = `<span class="stat-chip"><b>R · S</b> = [[0, −1], [2, 0]]</span>
          <span class="stat-chip good">Rectángulo <b>vertical</b> (alto = 2, ancho = 1)</span>`;
      } else {
        stats.innerHTML = `<span class="stat-chip"><b>S · R</b> = [[0, −2], [1, 0]]</span>
          <span class="stat-chip warn">Rectángulo <b>horizontal</b> (ancho = 2, alto = 1) → ¡Distinto!</span>`;
      }
    }

    btnAB.onclick = () => {
      mode = "RS";
      btnAB.classList.add("primary");
      btnBA.classList.remove("primary");
      draw();
    };
    btnBA.onclick = () => {
      mode = "SR";
      btnBA.classList.add("primary");
      btnAB.classList.remove("primary");
      draw();
    };

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 9: Orthogonal Projection P = u_hat @ u_hat.T ============
  function initSlide9Projection() {
    const cv = document.getElementById("c8-s9-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -3.4, xmax: 3.4, ymin: -2.8, ymax: 2.8, xlabel: "x₁", ylabel: "x₂", aspect: 0.7 });
    const angSlider = document.getElementById("c8-s9-ang");
    const angOut = document.getElementById("c8-s9-ang-out");
    const btnP2 = document.getElementById("c8-s9-p2");
    const stats = document.getElementById("c8-s9-stats");

    let x = [2.4, 2.0];
    let showP2 = false;
    let dragging = false;

    function draw() {
      const deg = +angSlider.value;
      angOut.textContent = `${deg}°`;
      const rad = (deg * Math.PI) / 180;
      const u = [Math.cos(rad), Math.sin(rad)];
      const dot = u[0] * x[0] + u[1] * x[1];
      const px = [dot * u[0], dot * u[1]];
      const perp = [x[0] - px[0], x[1] - px[1]];
      // P^2 x = (u · px) u
      const dot2 = u[0] * px[0] + u[1] * px[1];
      const p2x = [dot2 * u[0], dot2 * u[1]];
      const orthoCheck = px[0] * perp[0] + px[1] * perp[1];

      p.resize();
      p.clear();
      p.axes(1, 1);

      // Subspace line span(u)
      p.segment(-5 * u[0], -5 * u[1], 5 * u[0], 5 * u[1], "rgba(124,58,237,0.28)", 2, [5, 4]);

      // Perpendicular drop from x to Px (equals (I - P)x shifted to Px)
      p.segment(px[0], px[1], x[0], x[1], C.e, 2.2, [4, 3]);
      // Also draw (I - P)x from origin lightly
      p.arrow(0, 0, perp[0], perp[1], "rgba(225,29,72,0.45)", 2.0);

      // Right-angle marker at Px if perp length is non-trivial
      const perpLen = Math.hypot(perp[0], perp[1]);
      if (perpLen > 0.25) {
        const s = 0.22;
        const nu = [perp[0] / perpLen, perp[1] / perpLen];
        const signU = dot >= 0 ? -1 : 1;
        const pA = [px[0] + signU * u[0] * s, px[1] + signU * u[1] * s];
        const pB = [pA[0] + nu[0] * s, pA[1] + nu[1] * s];
        const pC = [px[0] + nu[0] * s, px[1] + nu[1] * s];
        p.segment(pA[0], pA[1], pB[0], pB[1], C.e, 1.4);
        p.segment(pB[0], pB[1], pC[0], pC[1], C.e, 1.4);
      }

      // Unit direction u_hat, x, and Px
      p.arrow(0, 0, u[0], u[1], C.b, 2.6);
      p.arrow(0, 0, x[0], x[1], C.x, 3.0);
      p.arrow(0, 0, px[0], px[1], C.y, 3.6);
      if (showP2) {
        p.dot(p2x[0], p2x[1], C.w, 9);
        p.label("P²x = Px", p.X(p2x[0]) + 8, p.Y(p2x[1]) + 16, C.w, "left", 11.5);
      }
      p.dot(x[0], x[1], C.x, 7.5);
      p.dot(px[0], px[1], C.y, 5.5);

      p.label("x", p.X(x[0]) + 8, p.Y(x[1]) - 6, C.x, "left", 13);
      p.label("û", p.X(u[0]) + 6, p.Y(u[1]) + 14, C.b, "left", 12);
      p.label("Px", p.X(px[0]) + 8, p.Y(px[1]) - 8, C.y, "left", 12.5);
      p.label("(I−P)x", p.X((x[0] + px[0]) / 2) + 8, p.Y((x[1] + px[1]) / 2), C.e, "left", 11.5);

      stats.innerHTML = `<span class="stat-chip good"><b>Px</b> = [${px[0].toFixed(2)}, ${px[1].toFixed(2)}]</span>
        <span class="stat-chip">Px · (I−P)x = <b>${orthoCheck.toFixed(3)}</b> (⊥)</span>
        <span class="stat-chip">${showP2 ? "🔁 ‖P²x − Px‖ = 0.000" : `Sombra = ${dot.toFixed(2)}`}</span>`;
    }

    angSlider.addEventListener("input", draw);
    btnP2.onclick = () => {
      showP2 = !showP2;
      btnP2.classList.toggle("primary", showP2);
      draw();
    };

    function setX(e) {
      const r = cv.getBoundingClientRect();
      const mx = Math.max(-3.1, Math.min(3.1, Math.round(p.invX(e.clientX - r.left) * 10) / 10));
      const my = Math.max(-2.5, Math.min(2.5, Math.round(p.invY(e.clientY - r.top) * 10) / 10));
      x = [mx, my];
      draw();
    }
    cv.addEventListener("pointerdown", (e) => { dragging = true; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; setX(e); });
    cv.addEventListener("pointermove", (e) => { if (dragging) setX(e); });
    const stop = () => { dragging = false; cv.style.cursor = "grab"; };
    cv.addEventListener("pointerup", stop);
    cv.addEventListener("pointercancel", stop);

    resizers.push(draw);
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-2");
    initSlide3();
    initSlide4();
    initSlide6();
    initSlide9Projection();
  });
})();
