// Interactive widgets for Chapter 10: Lo que hay dentro de una matriz (Autovectores, Rango, SVD, LoRA, Estabilidad)
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  function setupCanvas(cv, aspect = 0.62) {
    const ctx = cv.getContext("2d");
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = cv.clientWidth || 500;
      const h = Math.round(w * aspect);
      cv.style.height = h + "px";
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };
    return { ctx, resize };
  }

  function matVec(M, x, y) {
    return [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y];
  }

  // ============ SLIDE 3: Interactive 2D Eigenvector Finder ============
  function initSlide3() {
    const cv = document.getElementById("c10-s3-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -2.8, xmax: 2.8, ymin: -2.8, ymax: 2.8, aspect: 0.72, xlabel: "x", ylabel: "y" });
    const sAng = document.getElementById("c10-s3-ang");
    const oAng = document.getElementById("c10-s3-ang-out");
    const stats = document.getElementById("c10-s3-stats");
    const btns = Array.from(document.querySelectorAll("#c10-s3-presets [data-mat]"));

    const MATS = {
      sym:   { name: "Simétrica", M: [[1.5, 0.7], [0.7, 1.5]], hint: "Autovectores en 45° (λ=2.2) y 135° (λ=0.8)" },
      diag:  { name: "Diagonal",  M: [[2.0, 0.0], [0.0, 0.8]], hint: "Autovectores en 0° (λ=2.0) y 90° (λ=0.8)" },
      shear: { name: "Cizalla",   M: [[1.0, 1.1], [0.0, 1.0]], hint: "Solo un autovector: 0° / 180° (λ=1.0)" },
      rot:   { name: "Rotación",  M: [[0.707, -0.707], [0.707, 0.707]], hint: "Gira todo 45°: ¡ningún autovector real!" },
    };
    let curKey = "sym";

    function draw() {
      const deg = +sAng.value;
      oAng.textContent = `${deg}°`;
      const rad = (deg * Math.PI) / 180;
      const vx = Math.cos(rad), vy = Math.sin(rad);
      const { M } = MATS[curKey];
      const [ax, ay] = matVec(M, vx, vy);

      const normAv = Math.hypot(ax, ay);
      const cross = vx * ay - vy * ax;
      const dot = vx * ax + vy * ay;
      const sinAng = normAv > 1e-6 ? Math.abs(cross) / normAv : 1;
      const angDiffDeg = (Math.asin(Math.min(1, sinAng)) * 180) / Math.PI;
      const isEigen = sinAng < 0.055;
      const lam = dot;

      p.clear();
      p.axes(1, 1);

      p.clip((c) => {
        c.strokeStyle = "rgba(37,99,235,0.22)";
        c.lineWidth = 1.5;
        c.setLineDash([4, 4]);
        c.beginPath();
        for (let i = 0; i <= 90; i++) {
          const a = (i / 90) * Math.PI * 2;
          const px = p.X(Math.cos(a)), py = p.Y(Math.sin(a));
          i ? c.lineTo(px, py) : c.moveTo(px, py);
        }
        c.stroke();
        c.setLineDash([]);

        c.strokeStyle = "rgba(217,119,6,0.34)";
        c.lineWidth = 2;
        c.beginPath();
        for (let i = 0; i <= 90; i++) {
          const a = (i / 90) * Math.PI * 2;
          const [ex, ey] = matVec(M, Math.cos(a), Math.sin(a));
          const px = p.X(ex), py = p.Y(ey);
          i ? c.lineTo(px, py) : c.moveTo(px, py);
        }
        c.stroke();

        c.strokeStyle = isEigen ? "rgba(5,150,105,0.45)" : "rgba(37,99,235,0.16)";
        c.lineWidth = isEigen ? 2.6 : 1.2;
        c.setLineDash(isEigen ? [] : [5, 5]);
        c.beginPath();
        c.moveTo(p.X(-3.2 * vx), p.Y(-3.2 * vy));
        c.lineTo(p.X(3.2 * vx), p.Y(3.2 * vy));
        c.stroke();
        c.setLineDash([]);
      });

      const colAv = isEigen ? C.y : C.w;
      const colV = isEigen ? "#047857" : C.x;
      p.arrow(0, 0, ax, ay, colAv, isEigen ? 3.8 : 3.0);
      p.arrow(0, 0, vx, vy, colV, 3.0);

      p.label("v", p.X(vx * 1.18), p.Y(vy * 1.18), colV, "center", 13);
      p.label("Av", p.X(ax * 1.12), p.Y(ay * 1.12), colAv, "center", 13);

      const ctx = p.ctx;
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.strokeStyle = "rgba(24,24,27,0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(p.pad.l + 8, p.pad.t + 6, 128, 44, 8);
      else ctx.rect(p.pad.l + 8, p.pad.t + 6, 128, 44);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.ink;
      ctx.font = "600 11px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      ctx.fillText(`A = [${M[0][0].toFixed(1)}, ${M[0][1].toFixed(1)}]`, p.pad.l + 16, p.pad.t + 24);
      ctx.fillText(`    [${M[1][0].toFixed(1)}, ${M[1][1].toFixed(1)}]`, p.pad.l + 16, p.pad.t + 40);

      if (isEigen) {
        stats.innerHTML = `<span class="stat-chip good">★ <b>¡AUTOVECTOR!</b> Av alineado con v · <b>λ = ${lam.toFixed(2)}</b></span>`;
      } else {
        stats.innerHTML = `<span class="stat-chip">Desvío entre v y Av: <b>${angDiffDeg.toFixed(1)}°</b></span>
          <span class="stat-chip">${MATS[curKey].hint}</span>`;
      }
    }

    let dragging = false;
    function updateFromPointer(e) {
      const r = cv.getBoundingClientRect();
      const x = p.invX(e.clientX - r.left);
      const y = p.invY(e.clientY - r.top);
      let deg = Math.round((Math.atan2(y, x) * 180) / Math.PI);
      if (deg < 0) deg += 360;
      sAng.value = deg;
      draw();
    }
    cv.addEventListener("pointerdown", (e) => { dragging = true; cv.setPointerCapture(e.pointerId); updateFromPointer(e); });
    cv.addEventListener("pointermove", (e) => { if (dragging) updateFromPointer(e); });
    cv.addEventListener("pointerup", () => { dragging = false; });

    sAng.addEventListener("input", draw);
    btns.forEach((b) => {
      b.onclick = () => {
        curKey = b.dataset.mat;
        btns.forEach((x) => x.classList.toggle("primary", x === b));
        draw();
      };
    });
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 4: Matrix Rank Visualizer ============
  function initSlide4() {
    const cv = document.getElementById("c10-s4-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -3.2, xmax: 3.2, ymin: -3.2, ymax: 3.2, aspect: 0.68, xlabel: "x", ylabel: "y" });
    const codeEl = document.getElementById("c10-s4-code");
    const stats = document.getElementById("c10-s4-stats");
    const btns = Array.from(document.querySelectorAll("#c10-s4-btns [data-rank]"));
    let rank = 2;

    const CONF = {
      2: {
        M: [[1.6, 0.4], [0.3, 1.3]],
        code: "W = torch.tensor([[1.6, 0.4], [0.3, 1.3]])\ntorch.linalg.matrix_rank(W)  # -> 2",
        msg: "✅ <b>Rango 2 (completo):</b> el plano sigue siendo 2D. No se perdió información.",
        cls: "good",
      },
      1: {
        M: [[1.4, 0.7], [0.8, 0.4]],
        code: "W = torch.tensor([[1.4, 0.7], [0.8, 0.4]])  # col2 = 0.5*col1\ntorch.linalg.matrix_rank(W)  # -> 1",
        msg: "⚠️ <b>Rango 1 (colapsado):</b> todo el plano 2D quedó aplastado sobre 1 sola recta.",
        cls: "",
      },
      0: {
        M: [[0, 0], [0, 0]],
        code: "W = torch.tensor([[0.0, 0.0], [0.0, 0.0]])  # todo a cero\ntorch.linalg.matrix_rank(W)  # -> 0",
        msg: "💥 <b>Rango 0:</b> todos los vectores del espacio mueren en el punto (0, 0).",
        cls: "warn",
      },
    };

    function draw() {
      const { M, code, msg, cls } = CONF[rank];
      p.clear();
      p.axes(1, 1);

      p.clip((c) => {
        c.strokeStyle = rank === 2 ? "rgba(37,99,235,0.22)" : "rgba(217,119,6,0.35)";
        c.lineWidth = rank === 2 ? 1.3 : 2.2;
        for (let k = -2; k <= 2; k++) {
          const [x1, y1] = matVec(M, k, -2.2);
          const [x2, y2] = matVec(M, k, 2.2);
          c.beginPath(); c.moveTo(p.X(x1), p.Y(y1)); c.lineTo(p.X(x2), p.Y(y2)); c.stroke();

          const [u1, v1] = matVec(M, -2.2, k);
          const [u2, v2] = matVec(M, 2.2, k);
          c.beginPath(); c.moveTo(p.X(u1), p.Y(v1)); c.lineTo(p.X(u2), p.Y(v2)); c.stroke();
        }
      });

      if (rank === 0) {
        p.dot(0, 0, C.e, 8);
      } else {
        p.arrow(0, 0, M[0][0], M[1][0], C.x, 3.2);
        p.arrow(0, 0, M[0][1], M[1][1], C.w, 3.2);
        p.label("col 1", p.X(M[0][0]) + 8, p.Y(M[1][0]) - 6, C.x, "left", 12);
        p.label("col 2", p.X(M[0][1]) + 8, p.Y(M[1][1]) + 14, C.w, "left", 12);
      }

      codeEl.textContent = code;
      stats.innerHTML = `<span class="stat-chip ${cls}">${msg}</span>`;
    }

    btns.forEach((b) => {
      b.onclick = () => {
        rank = parseInt(b.dataset.rank, 10);
        btns.forEach((x) => x.classList.toggle("primary", x === b));
        draw();
      };
    });
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 5: SVD 3-Step Visual (Rotate -> Stretch -> Rotate) ============
  function initSlide5() {
    const cv = document.getElementById("c10-s5-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -2.8, xmax: 2.8, ymin: -2.8, ymax: 2.8, aspect: 0.70, xlabel: "x", ylabel: "y" });
    const stats = document.getElementById("c10-s5-stats");
    const btns = Array.from(document.querySelectorAll("#c10-s5-steps [data-svd]"));
    let step = 3;

    const rot = (deg) => {
      const r = (deg * Math.PI) / 180;
      return [[Math.cos(r), -Math.sin(r)], [Math.sin(r), Math.cos(r)]];
    };
    const mul2 = (A, B) => [
      [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
      [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
    ];

    const Vt = rot(-30);
    const S = [[2.2, 0], [0, 0.7]];
    const U = rot(40);
    const M0 = [[1, 0], [0, 1]];
    const M1 = Vt;
    const M2 = mul2(S, Vt);
    const M3 = mul2(U, M2);
    const STAGES = [
      { M: M0, lbl: "0. Círculo original (sin transformar)", col: C.text },
      { M: M1, lbl: "1. Vᵀ rota los ejes principales (−30°) sin deformar el círculo", col: C.x },
      { M: M2, lbl: "2. Σ estira por σ₁ = 2.2 (eje x) y encoge por σ₂ = 0.7 (eje y)", col: C.w },
      { M: M3, lbl: "3. U rota la elipse final (+40°) → ¡eso es exactamente W!", col: C.b },
    ];

    function draw() {
      const { M, lbl, col } = STAGES[step];
      p.clear();
      p.axes(1, 1);

      p.clip((c) => {
        c.strokeStyle = "rgba(24,24,27,0.14)";
        c.lineWidth = 1.4;
        c.setLineDash([4, 4]);
        c.beginPath();
        for (let i = 0; i <= 80; i++) {
          const a = (i / 80) * Math.PI * 2;
          i ? c.lineTo(p.X(Math.cos(a)), p.Y(Math.sin(a))) : c.moveTo(p.X(Math.cos(a)), p.Y(Math.sin(a)));
        }
        c.stroke();
        c.setLineDash([]);

        c.fillStyle = "rgba(124,58,237,0.08)";
        c.strokeStyle = col;
        c.lineWidth = 2.6;
        c.beginPath();
        for (let i = 0; i <= 90; i++) {
          const a = (i / 90) * Math.PI * 2;
          const [tx, ty] = matVec(M, Math.cos(a), Math.sin(a));
          i ? c.lineTo(p.X(tx), p.Y(ty)) : c.moveTo(p.X(tx), p.Y(ty));
        }
        c.closePath();
        c.fill();
        c.stroke();
      });

      const a1 = (30 * Math.PI) / 180, a2 = (120 * Math.PI) / 180;
      const [x1, y1] = matVec(M, Math.cos(a1), Math.sin(a1));
      const [x2, y2] = matVec(M, Math.cos(a2), Math.sin(a2));
      p.arrow(0, 0, x1, y1, C.w, 3.2);
      p.arrow(0, 0, x2, y2, C.y, 3.2);
      p.label(step >= 2 ? "σ₁=2.2" : "v₁", p.X(x1) + 8, p.Y(y1) - 6, C.w, "left", 12);
      p.label(step >= 2 ? "σ₂=0.7" : "v₂", p.X(x2) + 8, p.Y(y2) - 6, C.y, "left", 12);

      stats.innerHTML = `<span class="stat-chip good">${lbl}</span>`;
    }

    btns.forEach((b) => {
      b.onclick = () => {
        step = parseInt(b.dataset.svd, 10);
        btns.forEach((x) => x.classList.toggle("primary", x === b));
        draw();
      };
    });
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 6: Low-Rank Matrix Approximation ============
  function initSlide6() {
    const cv = document.getElementById("c10-s6-canvas");
    if (!cv) return;
    const { ctx, resize } = setupCanvas(cv, 0.64);
    const sk = document.getElementById("c10-s6-k");
    const ok = document.getElementById("c10-s6-k-out");
    const stats = document.getElementById("c10-s6-stats");

    const N = 8;
    const SIGMAS = [9.2, 4.6, 1.8, 0.75, 0.35, 0.18, 0.09, 0.04];
    const totalEnergy = SIGMAS.reduce((a, s) => a + s * s, 0);

    function dctBasis(k, n) {
      const norm = k === 0 ? Math.sqrt(1 / N) : Math.sqrt(2 / N);
      return norm * Math.cos((Math.PI * (n + 0.5) * k) / N);
    }
    function buildRankK(K) {
      const M = Array.from({ length: N }, () => new Float64Array(N));
      for (let i = 0; i < K; i++) {
        const s = SIGMAS[i];
        for (let r = 0; r < N; r++) {
          const ur = dctBasis(i, r);
          for (let c = 0; c < N; c++) {
            const vc = dctBasis((i + 1) % N, c);
            M[r][c] += s * ur * vc;
          }
        }
      }
      return M;
    }

    const ORIG = buildRankK(N);

    function colorFor(v) {
      const t = Math.max(-1, Math.min(1, v / 2.6));
      if (t >= 0) {
        const r = Math.round(250 - t * 26);
        const g = Math.round(248 - t * 158);
        const b = Math.round(244 - t * 173);
        return `rgb(${r},${g},${b})`;
      } else {
        const u = -t;
        const r = Math.round(250 - u * 213);
        const g = Math.round(248 - u * 149);
        const b = Math.round(244 - u * 9);
        return `rgb(${r},${g},${b})`;
      }
    }

    function drawHeatmap(M, x0, y0, size, title) {
      const cell = size / N;
      ctx.fillStyle = C.ink;
      ctx.font = "700 12px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(title, x0 + size / 2, y0 - 8);
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          ctx.fillStyle = colorFor(M[r][c]);
          ctx.fillRect(x0 + c * cell, y0 + r * cell, cell - 0.8, cell - 0.8);
        }
      }
      ctx.strokeStyle = "rgba(24,24,27,0.22)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x0, y0, size, size);
    }

    function draw() {
      const K = +sk.value;
      ok.textContent = K;
      const { w, h } = resize();
      ctx.clearRect(0, 0, w, h);

      const approx = buildRankK(K);
      const mapSize = Math.min(148, Math.floor((w - 80) * 0.42));
      const y0 = 32;
      const x1 = Math.round(w * 0.26 - mapSize / 2);
      const x2 = Math.round(w * 0.74 - mapSize / 2);

      drawHeatmap(ORIG, x1, y0, mapSize, "Original W (rango 8)");
      drawHeatmap(approx, x2, y0, mapSize, `Reconstruida (solo k = ${K})`);

      ctx.fillStyle = C.text;
      ctx.font = "700 18px 'Plus Jakarta Sans'";
      ctx.textAlign = "center";
      ctx.fillText("≈", w / 2, y0 + mapSize / 2 + 6);

      const barTop = y0 + mapSize + 28;
      const barH = Math.max(36, h - barTop - 24);
      const bw = Math.min(44, (w - 64) / N);
      const bx0 = (w - bw * N) / 2;

      ctx.fillStyle = C.text;
      ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Valores singulares σ₁ … σ₈ (naranja = conservados, gris = tirados)", w / 2, barTop - 6);

      SIGMAS.forEach((s, i) => {
        const bh = (s / SIGMAS[0]) * barH;
        const x = bx0 + i * bw + 4;
        const y = barTop + barH - bh;
        ctx.fillStyle = i < K ? C.w : "rgba(24,24,27,0.14)";
        ctx.fillRect(x, y, bw - 8, bh);
        ctx.fillStyle = i < K ? C.ink : C.text;
        ctx.font = "600 10px 'JetBrains Mono', monospace";
        ctx.fillText(`σ${i + 1}`, x + (bw - 8) / 2, barTop + barH + 13);
      });

      const keptEnergy = SIGMAS.slice(0, K).reduce((a, s) => a + s * s, 0);
      const pctEnergy = (keptEnergy / totalEnergy) * 100;
      const origNums = N * N;
      const compNums = K * (2 * N);
      stats.innerHTML = `<span class="stat-chip good">Energía conservada: <b>${pctEnergy.toFixed(1)}%</b></span>
        <span class="stat-chip">Números guardados: <b>${compNums}</b> / ${origNums}</span>`;
    }

    sk.addEventListener("input", draw);
    resizers.push(draw);
    draw();
  }

  // ============ SLIDE 8: Interactive LoRA Parameter Calculator ============
  function initSlide8() {
    const cv = document.getElementById("c10-s8-canvas");
    if (!cv) return;
    const { ctx, resize } = setupCanvas(cv, 0.64);
    const sr = document.getElementById("c10-s8-r");
    const or = document.getElementById("c10-s8-r-out");
    const stats = document.getElementById("c10-s8-stats");
    const btns = Array.from(document.querySelectorAll("#c10-s8-presets [data-r]"));

    const D = 4096;
    const FULL = D * D;

    function fmtInt(n) {
      return n.toLocaleString("es-AR");
    }

    function draw() {
      const r = +sr.value;
      or.textContent = r;
      const { w, h } = resize();
      ctx.clearRect(0, 0, w, h);

      const loraParams = 2 * D * r;
      const pctSaved = (1 - loraParams / FULL) * 100;
      const pctKept = (loraParams / FULL) * 100;
      const fullMB = (FULL * 2) / (1024 * 1024);
      const loraMB = (loraParams * 2) / (1024 * 1024);

      const sq = Math.min(138, Math.floor(h * 0.52));
      const topY = 36;
      const wx = Math.round(w * 0.24 - sq / 2);

      ctx.fillStyle = "rgba(37,99,235,0.12)";
      ctx.strokeStyle = C.x;
      ctx.lineWidth = 2;
      ctx.fillRect(wx, topY, sq, sq);
      ctx.strokeRect(wx, topY, sq, sq);

      ctx.fillStyle = C.x;
      ctx.font = "700 12px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("W congelada ❄️", wx + sq / 2, topY - 10);
      ctx.fillText("4096 × 4096", wx + sq / 2, topY + sq / 2 - 4);
      ctx.font = "600 11px 'JetBrains Mono', monospace";
      ctx.fillStyle = C.text;
      ctx.fillText("16.78M params", wx + sq / 2, topY + sq / 2 + 14);

      ctx.fillStyle = C.ink;
      ctx.font = "700 22px 'Plus Jakarta Sans'";
      ctx.fillText("+", wx + sq + 24, topY + sq / 2 + 6);

      const thin = Math.max(5, Math.round((r / 64) * 34));
      const ax = wx + sq + 48;
      ctx.fillStyle = "rgba(217,119,6,0.28)";
      ctx.strokeStyle = C.w;
      ctx.lineWidth = 2;
      ctx.fillRect(ax, topY, thin, sq);
      ctx.strokeRect(ax, topY, thin, sq);
      ctx.fillStyle = C.w;
      ctx.font = "700 11.5px 'JetBrains Mono', monospace";
      ctx.fillText("A", ax + thin / 2, topY - 10);
      ctx.fillText(`r=${r}`, ax + thin / 2, topY + sq + 16);

      const bx = ax + thin + 26;
      ctx.fillStyle = C.ink;
      ctx.font = "700 16px 'JetBrains Mono', monospace";
      ctx.fillText("@", ax + thin + 13, topY + sq / 2 + 5);

      const bw = Math.min(sq, w - bx - 22);
      const by = topY + Math.round((sq - thin) / 2);
      ctx.fillStyle = "rgba(5,150,105,0.28)";
      ctx.strokeStyle = C.y;
      ctx.lineWidth = 2;
      ctx.fillRect(bx, by, bw, thin);
      ctx.strokeRect(bx, by, bw, thin);
      ctx.fillStyle = C.y;
      ctx.font = "700 11.5px 'JetBrains Mono', monospace";
      ctx.fillText(`B (${r} × 4096)`, bx + bw / 2, by - 9);

      const barY = topY + sq + 42;
      const barX = 24;
      const barW = w - 48;
      const barH = 22;

      ctx.fillStyle = "rgba(24,24,27,0.08)";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(barX, barY, barW, barH, 8);
      else ctx.rect(barX, barY, barW, barH);
      ctx.fill();

      const keptW = Math.max(4, (pctKept / 100) * barW);
      ctx.fillStyle = C.y;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(barX, barY, keptW, barH, 8);
      else ctx.rect(barX, barY, keptW, barH);
      ctx.fill();

      ctx.fillStyle = C.ink;
      ctx.font = "700 12px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`LoRA entrena solo el ${pctKept.toFixed(2)}% de la matriz`, barX, barY - 7);
      ctx.textAlign = "right";
      ctx.fillStyle = C.y;
      ctx.fillText(`−${pctSaved.toFixed(2)}% parámetros`, barX + barW, barY - 7);

      stats.innerHTML = `<span class="stat-chip">Full W: <b>${fmtInt(FULL)}</b> (${fullMB.toFixed(1)} MB)</span>
        <span class="stat-chip good">LoRA (r=${r}): <b>${fmtInt(loraParams)}</b> (${loraMB.toFixed(2)} MB)</span>
        <span class="stat-chip good">Ahorro: <b>${pctSaved.toFixed(2)}%</b></span>`;
    }

    sr.addEventListener("input", draw);
    btns.forEach((b) => {
      b.onclick = () => {
        sr.value = b.dataset.r;
        btns.forEach((x) => x.classList.toggle("primary", x === b));
        draw();
      };
    });
    resizers.push(draw);
    draw();
  }

  // ============ SLIDE 9: FastPolar-4 / Newton-Schulz Singular Value Convergence ============
  function initSlide9FastPolar() {
    const cv = document.getElementById("c10-s9-canvas");
    if (!cv) return;
    const { ctx, resize } = setupCanvas(cv, 0.58);
    const stats = document.getElementById("c10-s9-stats");
    const btns = Array.from(document.querySelectorAll("#c10-s9-steps [data-ns]"));
    const btnPlay = document.getElementById("c10-s9-play");

    // Exact coefficients from red/src/optim/muon.py (FASTPOLAR4_COEFFS)
    const FASTPOLAR4_COEFFS = [
      [4.2162, -12.4120, 9.1908],
      [4.1725, -12.0606, 8.9452],
      [3.9023,  -9.9815, 7.1208],
      [3.2898,  -5.3164, 3.1238],
    ];
    const SIG_INIT = [1.0, 0.45, 0.15, 0.05];
    const STATES = [SIG_INIT.slice()];
    let curSig = SIG_INIT.slice();
    FASTPOLAR4_COEFFS.forEach(([a, b, c]) => {
      curSig = curSig.map((s) => a * s + b * s * s * s + c * Math.pow(s, 5));
      STATES.push(curSig);
    });

    let step = 0;
    let timer = null;

    function draw() {
      const vals = STATES[step];
      const smax = Math.max(...vals);
      const smin = Math.min(...vals);
      const kappa = smax / (smin || 1e-9);

      const { w, h } = resize();
      ctx.clearRect(0, 0, w, h);

      const pad = { l: 42, r: 18, t: 32, b: 36 };
      const plotW = w - pad.l - pad.r;
      const plotH = h - pad.t - pad.b;
      const ymax = 1.25;

      // Baseline
      ctx.strokeStyle = C.axis;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pad.l, h - pad.b);
      ctx.lineTo(w - pad.r, h - pad.b);
      ctx.stroke();

      // Target line at sigma = 1.0 (orthogonal U @ V^T)
      const y1 = h - pad.b - (1.0 / ymax) * plotH;
      ctx.strokeStyle = "rgba(5,150,105,0.65)";
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(pad.l, y1);
      ctx.lineTo(w - pad.r, y1);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = C.y;
      ctx.font = "700 11px 'JetBrains Mono', monospace";
      ctx.textAlign = "right";
      ctx.fillText("objetivo σ = 1.0 (ortogonal)", w - pad.r, y1 - 6);

      // Singular value bars
      const bw = plotW / vals.length;
      vals.forEach((v, i) => {
        const clamped = Math.max(0, Math.min(ymax, v));
        const bh = (clamped / ymax) * plotH;
        const bx = pad.l + i * bw + bw * 0.2;
        const barW = bw * 0.6;
        const by = h - pad.b - bh;
        const closeToOne = Math.abs(v - 1.0) < 0.1;

        ctx.fillStyle = closeToOne ? C.y : (v < 0.35 ? C.e : C.x);
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(bx, by, barW, bh, [6, 6, 0, 0]);
        else ctx.rect(bx, by, barW, bh);
        ctx.fill();

        ctx.fillStyle = C.ink;
        ctx.font = "700 11.5px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(v.toFixed(3), bx + barW / 2, by - 6);

        ctx.fillStyle = C.text;
        ctx.font = "600 12px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(`σ${i + 1}`, bx + barW / 2, h - pad.b + 17);
      });

      ctx.fillStyle = C.ink;
      ctx.font = "700 12.5px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`Iteración FastPolar-4: paso ${step} / 4`, pad.l, 18);

      const chipCls = kappa < 1.25 ? "good" : kappa > 4 ? "warn" : "";
      stats.innerHTML = `<span class="stat-chip ${chipCls}">Condición κ = σ_max / σ_min = <b>${kappa.toFixed(2)}</b></span>
        <span class="stat-chip">${step === 0 ? "Inicio desbalanceado (cuidado)" : step === 4 ? "✓ Casi ortogonal (12 matmuls, sin SVD)" : `Paso ${step} de FastPolar-4`}</span>`;
    }

    function setStep(s) {
      step = s;
      btns.forEach((b) => b.classList.toggle("primary", parseInt(b.dataset.ns, 10) === s));
      draw();
    }

    btns.forEach((b) => {
      b.onclick = () => {
        if (timer) { clearInterval(timer); timer = null; }
        setStep(parseInt(b.dataset.ns, 10));
      };
    });
    btnPlay.onclick = () => {
      if (timer) { clearInterval(timer); timer = null; }
      let k = 0;
      setStep(0);
      timer = setInterval(() => {
        k++;
        setStep(k);
        if (k >= 4) { clearInterval(timer); timer = null; }
      }, 650);
    };

    resizers.push(draw);
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-2");
    linkSymbols("#slide-7");
    initSlide3();
    initSlide4();
    initSlide5();
    initSlide6();
    initSlide8();
    initSlide9FastPolar();
  });
})();
