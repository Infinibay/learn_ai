// Interactive widgets for Chapter 09: Tensores, shapes y batches
(function () {
  const { C, linkSymbols } = window.AIMPlot;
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

  function drawCell(ctx, x, y, w, h, fill, stroke, text, textColor = C.ink) {
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, 5);
    else ctx.rect(x, y, w, h);
    ctx.fill();
    ctx.stroke();
    if (text !== undefined) {
      ctx.fillStyle = textColor;
      ctx.font = "600 11.5px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x + w / 2, y + h / 2);
      ctx.textBaseline = "alphabetic";
    }
  }

  // ============ SLIDE 2: 0D -> 3D Tensor Ladder ============
  function initSlide2() {
    const cv = document.getElementById("c9-s2-canvas");
    if (!cv) return;
    const { ctx, resize } = setupCanvas(cv, 0.62);
    const codeEl = document.getElementById("c9-s2-code");
    const statsEl = document.getElementById("c9-s2-stats");
    const btns = Array.from(document.querySelectorAll("#c9-s2-btns [data-dim]"));
    let dim = 3;

    const INFO = {
      0: {
        name: "Escalar (0D)",
        shape: "()",
        elems: 1,
        paper: "x ∈ ℝ",
        code: "x = torch.tensor(3.14)    # un número suelto\nx.ndim   # -> 0\nx.shape  # -> ()",
      },
      1: {
        name: "Vector (1D)",
        shape: "(4,)",
        elems: 4,
        paper: "x ∈ ℝ⁴",
        code: "x = torch.tensor([1., 2., 3., 4.])  # una fila\nx.ndim   # -> 1\nx.shape  # -> (4,)",
      },
      2: {
        name: "Matriz (2D)",
        shape: "(3, 4)",
        elems: 12,
        paper: "W ∈ ℝ^(3×4)",
        code: "W = torch.zeros(3, 4)     # 3 filas × 4 cols\nW.ndim   # -> 2\nW.shape  # -> (3, 4)",
      },
      3: {
        name: "Tensor (3D)",
        shape: "(2, 3, 4)",
        elems: 24,
        paper: "𝒯 ∈ ℝ^(2×3×4)",
        code: "t = torch.zeros(2, 3, 4)  # 2 matrices de 3×4\nt.ndim   # -> 3\nt.shape  # -> (2, 3, 4)",
      },
    };

    function draw() {
      const { w, h } = resize();
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2 + 8;

      ctx.fillStyle = C.text;
      ctx.font = "700 12px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(INFO[dim].name.toUpperCase(), 16, 24);

      if (dim === 0) {
        drawCell(ctx, cx - 34, cy - 28, 68, 56, "rgba(217,119,6,0.14)", C.w, "3.14", C.w);
        ctx.fillStyle = C.text;
        ctx.font = "500 12px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Sin ejes: un único valor (ej. la loss)", cx, cy + 54);
      } else if (dim === 1) {
        const cw = 54, ch = 44, gap = 6;
        const tot = 4 * cw + 3 * gap;
        const x0 = cx - tot / 2;
        const vals = ["0.4", "-1.2", "0.8", "2.1"];
        for (let i = 0; i < 4; i++) {
          drawCell(ctx, x0 + i * (cw + gap), cy - ch / 2, cw, ch, "rgba(5,150,105,0.12)", C.y, vals[i], C.y);
        }
        ctx.fillStyle = C.y;
        ctx.font = "700 12px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("eje 0: D = 4 →", cx, cy + 44);
      } else if (dim === 2) {
        const cw = 48, ch = 36, gap = 5;
        const rows = 3, cols = 4;
        const tw = cols * cw + (cols - 1) * gap;
        const th = rows * ch + (rows - 1) * gap;
        const x0 = cx - tw / 2, y0 = cy - th / 2;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const fill = r === 0 ? "rgba(37,99,235,0.13)" : "rgba(5,150,105,0.09)";
            drawCell(ctx, x0 + c * (cw + gap), y0 + r * (ch + gap), cw, ch, fill, "rgba(24,24,27,0.22)", `${r},${c}`);
          }
        }
        ctx.fillStyle = C.y;
        ctx.font = "700 12px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("cols (D = 4) →", cx, y0 - 10);
        ctx.save();
        ctx.translate(x0 - 16, cy);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = C.x;
        ctx.fillText("filas (T = 3)", 0, 0);
        ctx.restore();
      } else {
        const cw = 42, ch = 30, gap = 4;
        const rows = 3, cols = 4;
        const tw = cols * cw + (cols - 1) * gap;
        const th = rows * ch + (rows - 1) * gap;
        const baseX = cx - tw / 2 - 22;
        const baseY = cy - th / 2 + 18;
        const dx = 46, dy = -34;

        for (let b = 1; b >= 0; b--) {
          const ox = baseX + b * dx;
          const oy = baseY + b * dy;
          ctx.fillStyle = b === 0 ? "rgba(255,255,255,0.94)" : "rgba(254,243,199,0.72)";
          ctx.strokeStyle = b === 0 ? C.w : "rgba(217,119,6,0.45)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(ox - 8, oy - 8, tw + 16, th + 16, 10);
          else ctx.rect(ox - 8, oy - 8, tw + 16, th + 16);
          ctx.fill();
          ctx.stroke();

          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const fill = b === 0
                ? (r === 0 ? "rgba(37,99,235,0.16)" : "rgba(5,150,105,0.10)")
                : "rgba(217,119,6,0.08)";
              drawCell(ctx, ox + c * (cw + gap), oy + r * (ch + gap), cw, ch, fill, "rgba(24,24,27,0.18)", b === 0 ? `${r},${c}` : "");
            }
          }
          ctx.fillStyle = C.w;
          ctx.font = "700 11px 'JetBrains Mono', monospace";
          ctx.textAlign = "right";
          ctx.fillText(`b=${b}`, ox + tw + 4, oy - 12);
        }
        ctx.fillStyle = C.y;
        ctx.font = "700 11.5px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("D = 4 →", baseX + tw / 2, baseY + th + 22);
        ctx.fillStyle = C.x;
        ctx.textAlign = "right";
        ctx.fillText("T = 3", baseX - 14, baseY + th / 2 + 4);
      }

      const info = INFO[dim];
      codeEl.textContent = info.code;
      statsEl.innerHTML = `<span class="stat-chip">ndim = <b>${dim}</b></span>
        <span class="stat-chip">shape = <b>${info.shape}</b></span>
        <span class="stat-chip good">elementos = <b>${info.elems}</b></span>
        <span class="stat-chip">paper: <b>${info.paper}</b></span>`;
    }

    btns.forEach((b) => {
      b.onclick = () => {
        dim = parseInt(b.dataset.dim, 10);
        btns.forEach((x) => x.classList.toggle("primary", x === b));
        draw();
      };
    });
    resizers.push(draw);
    draw();
  }

  // ============ SLIDE 4: Interactive (B, T, D) Shape & Memory Explorer ============
  function initSlide4() {
    const cv = document.getElementById("c9-s4-canvas");
    if (!cv) return;
    const { ctx, resize } = setupCanvas(cv, 0.66);
    const sb = document.getElementById("c9-s4-b");
    const st = document.getElementById("c9-s4-t");
    const sd = document.getElementById("c9-s4-d");
    const ob = document.getElementById("c9-s4-b-out");
    const ot = document.getElementById("c9-s4-t-out");
    const od = document.getElementById("c9-s4-d-out");
    const btn32 = document.getElementById("c9-s4-b4");
    const btn16 = document.getElementById("c9-s4-b2");
    const btnPreset = document.getElementById("c9-s4-preset");
    const stats = document.getElementById("c9-s4-stats");
    let bytesPerElem = 4;

    function fmtNum(n) {
      if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
      if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
      if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
      return String(n);
    }

    function fmtMem(bytes) {
      if (bytes >= 1024 ** 3) return (bytes / 1024 ** 3).toFixed(2) + " GB";
      if (bytes >= 1024 ** 2) return (bytes / 1024 ** 2).toFixed(1) + " MB";
      return (bytes / 1024).toFixed(1) + " KB";
    }

    function draw() {
      const B = +sb.value, T = +st.value, D = +sd.value;
      ob.textContent = B; ot.textContent = T; od.textContent = D;
      const { w, h } = resize();
      ctx.clearRect(0, 0, w, h);

      const slabW = 86 + (D / 4096) * 140;
      const slabH = 66 + (T / 4096) * 105;
      const shownB = Math.min(B, 8);
      const stepX = Math.min(18, 95 / Math.max(1, shownB));
      const stepY = Math.min(11, 62 / Math.max(1, shownB));

      const totalW = slabW + (shownB - 1) * stepX;
      const totalH = slabH + (shownB - 1) * stepY;
      const ox0 = (w - totalW) / 2 + 6;
      const oy0 = (h - totalH) / 2 + (shownB - 1) * stepY + 4;

      for (let i = shownB - 1; i >= 0; i--) {
        const x = ox0 + i * stepX;
        const y = oy0 - i * stepY;
        const isFront = i === 0;

        ctx.fillStyle = isFront ? "#ffffff" : (i % 2 === 0 ? "#fef3c7" : "#fffbeb");
        ctx.strokeStyle = isFront ? C.w : "rgba(217,119,6,0.5)";
        ctx.lineWidth = isFront ? 2.2 : 1.3;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, slabW, slabH, 8);
        else ctx.rect(x, y, slabW, slabH);
        ctx.fill();
        ctx.stroke();

        if (isFront) {
          const gRows = Math.min(8, Math.max(3, Math.round(T / 512) + 2));
          const gCols = Math.min(8, Math.max(3, Math.round(D / 512) + 2));
          ctx.strokeStyle = "rgba(24,24,27,0.08)";
          ctx.lineWidth = 1;
          for (let r = 1; r < gRows; r++) {
            const ry = y + (r / gRows) * slabH;
            ctx.beginPath(); ctx.moveTo(x + 2, ry); ctx.lineTo(x + slabW - 2, ry); ctx.stroke();
          }
          for (let c = 1; c < gCols; c++) {
            const cx = x + (c / gCols) * slabW;
            ctx.beginPath(); ctx.moveTo(cx, y + 2); ctx.lineTo(cx, y + slabH - 2); ctx.stroke();
          }
          const rowH = slabH / gRows;
          ctx.fillStyle = "rgba(5,150,105,0.22)";
          ctx.strokeStyle = C.y;
          ctx.lineWidth = 1.6;
          ctx.fillRect(x + 2, y + rowH, slabW - 4, rowH);
          ctx.strokeRect(x + 2, y + rowH, slabW - 4, rowH);

          ctx.fillStyle = "#065f46";
          ctx.font = "700 10.5px 'JetBrains Mono', monospace";
          ctx.textAlign = "center";
          ctx.fillText(`x[0, t, :] → (${D},)`, x + slabW / 2, y + rowH * 1.5 + 3.5);
        }
      }

      ctx.font = "700 12px 'JetBrains Mono', monospace";
      ctx.fillStyle = C.y;
      ctx.textAlign = "center";
      ctx.fillText(`D = ${D} →`, ox0 + slabW / 2, oy0 + slabH + 20);

      ctx.save();
      ctx.translate(ox0 - 16, oy0 + slabH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = C.x;
      ctx.fillText(`T = ${T}`, 0, 0);
      ctx.restore();

      ctx.fillStyle = C.w;
      ctx.textAlign = "left";
      const bx = ox0 + (shownB - 1) * stepX + slabW + 10;
      const by = oy0 - (shownB - 1) * stepY + 16;
      ctx.fillText(`B = ${B}${B > shownB ? " (apiladas)" : ""}`, Math.min(bx, w - 125), Math.max(22, by));

      const elems = B * T * D;
      const memFP32 = elems * 4;
      const memBF16 = elems * 2;
      const curMem = elems * bytesPerElem;
      const dtype = bytesPerElem === 4 ? "float32 (4 B)" : "16-bit (2 B)";
      const memClass = curMem > 256 * 1024 * 1024 ? "warn" : "good";

      stats.innerHTML = `<span class="stat-chip">shape: <b>(${B}, ${T}, ${D})</b></span>
        <span class="stat-chip">elementos: <b>${fmtNum(elems)}</b></span>
        <span class="stat-chip ${memClass}">${dtype}: <b>${fmtMem(curMem)}</b></span>
        <span class="stat-chip">${bytesPerElem === 4 ? `16-bit (2 B) sería: <b>${fmtMem(memBF16)}</b>` : `float32 (4 B) sería: <b>${fmtMem(memFP32)}</b>`}</span>`;
    }

    sb.addEventListener("input", draw);
    st.addEventListener("input", draw);
    sd.addEventListener("input", draw);
    btn32.onclick = () => { bytesPerElem = 4; btn32.classList.add("primary"); btn16.classList.remove("primary"); draw(); };
    btn16.onclick = () => { bytesPerElem = 2; btn16.classList.add("primary"); btn32.classList.remove("primary"); draw(); };
    btnPreset.onclick = () => { sb.value = 8; st.value = 2048; sd.value = 4096; draw(); };
    resizers.push(draw);
    draw();
  }

  // ============ SLIDE 6: Broadcasting Visualizer ============
  function initSlide6() {
    const cv = document.getElementById("c9-s6-canvas");
    if (!cv) return;
    const { ctx, resize } = setupCanvas(cv, 0.62);
    const stats = document.getElementById("c9-s6-stats");
    const btns = Array.from(document.querySelectorAll("#c9-s6-btns [data-bc]"));
    let mode = "row";

    function drawGrid(x0, y0, rows, cols, cell, fillFn, borderCol, title, ghostRows = [], ghostCols = []) {
      ctx.fillStyle = C.ink;
      ctx.font = "700 11.5px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(title, x0 + (cols * cell) / 2, y0 - 9);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const isGhost = ghostRows.includes(r) || ghostCols.includes(c);
          ctx.save();
          if (isGhost) {
            ctx.setLineDash([3, 2]);
            ctx.globalAlpha = 0.52;
          }
          drawCell(
            ctx,
            x0 + c * (cell + 3),
            y0 + r * (cell + 3),
            cell,
            cell,
            fillFn(r, c, isGhost),
            isGhost ? borderCol : "rgba(24,24,27,0.22)",
            ""
          );
          ctx.restore();
        }
      }
    }

    function draw() {
      const { w, h } = resize();
      ctx.clearRect(0, 0, w, h);
      const cell = Math.min(28, Math.floor((w - 130) / 13));
      const step = cell + 3;
      const topY = Math.round(h / 2 - (3 * step) / 2) + 8;

      if (mode === "row") {
        const g1w = 4 * step, g2w = 4 * step, g3w = 4 * step;
        const tot = g1w + g2w + g3w + 76;
        const x1 = (w - tot) / 2;
        const x2 = x1 + g1w + 38;
        const x3 = x2 + g2w + 38;

        drawGrid(x1, topY, 3, 4, cell, () => "rgba(37,99,235,0.16)", C.x, "X (3, 4)");
        ctx.fillStyle = C.ink; ctx.font = "700 20px 'Plus Jakarta Sans'"; ctx.textAlign = "center";
        ctx.fillText("+", x1 + g1w + 18, topY + 1.5 * step + 6);

        drawGrid(x2, topY, 3, 4, cell, (r) => r === 0 ? "rgba(124,58,237,0.26)" : "rgba(124,58,237,0.10)", C.b, "b (4,) → (3, 4)", [1, 2], []);
        ctx.fillStyle = C.ink; ctx.fillText("=", x2 + g2w + 18, topY + 1.5 * step + 6);

        drawGrid(x3, topY, 3, 4, cell, () => "rgba(5,150,105,0.18)", C.y, "Out (3, 4)");
        stats.innerHTML = `<span class="stat-chip good">✅ Compatible: <code>(3, 4)</code> + <code>(1, 4)</code> → <b>(3, 4)</b></span>
          <span class="stat-chip">La fila violeta se repite virtualmente 3 veces (0 MB extra).</span>`;
      } else if (mode === "col") {
        const g1w = 4 * step, g2w = 4 * step, g3w = 4 * step;
        const tot = g1w + g2w + g3w + 76;
        const x1 = (w - tot) / 2;
        const x2 = x1 + g1w + 38;
        const x3 = x2 + g2w + 38;

        drawGrid(x1, topY, 3, 4, cell, () => "rgba(37,99,235,0.16)", C.x, "X (3, 4)");
        ctx.fillStyle = C.ink; ctx.font = "700 20px 'Plus Jakarta Sans'"; ctx.textAlign = "center";
        ctx.fillText("+", x1 + g1w + 18, topY + 1.5 * step + 6);

        drawGrid(x2, topY, 3, 4, cell, (r, c) => c === 0 ? "rgba(217,119,6,0.28)" : "rgba(217,119,6,0.10)", C.w, "s (3, 1) → (3, 4)", [], [1, 2, 3]);
        ctx.fillStyle = C.ink; ctx.fillText("=", x2 + g2w + 18, topY + 1.5 * step + 6);

        drawGrid(x3, topY, 3, 4, cell, () => "rgba(5,150,105,0.18)", C.y, "Out (3, 4)");
        stats.innerHTML = `<span class="stat-chip good">✅ Compatible: <code>(3, 4)</code> + <code>(3, 1)</code> → <b>(3, 4)</b></span>
          <span class="stat-chip">La columna ámbar se estira a las 4 columnas (ej. dividir por norma).</span>`;
      } else if (mode === "llm") {
        const cy = h / 2;
        const cols = [
          { lbl: "B", v1: "8", v2: "— (1)", out: "8", col: C.w },
          { lbl: "T", v1: "512", v2: "— (1)", out: "512", col: C.x },
          { lbl: "D", v1: "768", v2: "768", out: "768", col: C.y },
        ];
        const bw = 96, gap = 16;
        const x0 = (w - (3 * bw + 2 * gap)) / 2 + 24;

        ctx.fillStyle = C.text;
        ctx.font = "700 11.5px 'JetBrains Mono', monospace";
        ctx.textAlign = "right";
        ctx.fillText("x:", x0 - 14, cy - 38);
        ctx.fillText("bias:", x0 - 14, cy + 4);
        ctx.fillText("x + b:", x0 - 14, cy + 52);

        cols.forEach((c, i) => {
          const x = x0 + i * (bw + gap);
          ctx.fillStyle = c.col;
          ctx.font = "700 12px 'Plus Jakarta Sans', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`eje ${c.lbl}`, x + bw / 2, cy - 70);

          drawCell(ctx, x, cy - 58, bw, 32, "rgba(37,99,235,0.10)", c.col, c.v1, C.ink);
          const isVirtual = i < 2;
          ctx.save();
          if (isVirtual) ctx.setLineDash([4, 3]);
          drawCell(ctx, x, cy - 16, bw, 32, isVirtual ? "rgba(124,58,237,0.06)" : "rgba(124,58,237,0.20)", C.b, c.v2, isVirtual ? C.text : C.b);
          ctx.restore();
          drawCell(ctx, x, cy + 32, bw, 34, "rgba(5,150,105,0.16)", C.y, c.out, "#065f46");
        });

        stats.innerHTML = `<span class="stat-chip good">✅ <code>(8, 512, 768) + (768,)</code> → <b>(8, 512, 768)</b></span>
          <span class="stat-chip">Se alinea a la derecha: <code>D=768</code> coincide y <code>B, T</code> se estiran.</span>`;
      } else {
        const cy = h / 2;
        const bw = 110, gap = 20;
        const x0 = (w - (2 * bw + gap)) / 2 + 24;
        ctx.fillStyle = C.text;
        ctx.font = "700 11.5px 'JetBrains Mono', monospace";
        ctx.textAlign = "right";
        ctx.fillText("A:", x0 - 14, cy - 30);
        ctx.fillText("B:", x0 - 14, cy + 16);

        drawCell(ctx, x0, cy - 50, bw, 34, "rgba(37,99,235,0.12)", C.x, "3");
        drawCell(ctx, x0 + bw + gap, cy - 50, bw, 34, "rgba(225,29,72,0.15)", C.e, "4", C.e);

        ctx.save(); ctx.setLineDash([4, 3]);
        drawCell(ctx, x0, cy - 4, bw, 34, "rgba(24,24,27,0.04)", "rgba(24,24,27,0.25)", "— (1)", C.text);
        ctx.restore();
        drawCell(ctx, x0 + bw + gap, cy - 4, bw, 34, "rgba(225,29,72,0.15)", C.e, "3", C.e);

        ctx.fillStyle = C.e;
        ctx.font = "700 13px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("4 ≠ 3  💥 CHOCAN EN EL ÚLTIMO EJE", w / 2, cy + 62);

        stats.innerHTML = `<span class="stat-chip warn">💥 <code>RuntimeError:</code> The size of tensor a (4) must match tensor b (3)</span>
          <span class="stat-chip">Arreglo: usá <code>b.unsqueeze(1)</code> para que sea <b>(3, 1)</b>.</span>`;
      }
    }

    btns.forEach((b) => {
      b.onclick = () => {
        mode = b.dataset.bc;
        btns.forEach((x) => x.classList.toggle("primary", x === b));
        draw();
      };
    });
    resizers.push(draw);
    draw();
  }

  // ============ SLIDE 9: Interactive Matmul Shape Checker ============
  function initSlide9() {
    const cv = document.getElementById("c9-s9-canvas");
    if (!cv) return;
    const { ctx, resize } = setupCanvas(cv, 0.62);
    const sa = document.getElementById("c9-s9-a");
    const sk1 = document.getElementById("c9-s9-k1");
    const sk2 = document.getElementById("c9-s9-k2");
    const sb = document.getElementById("c9-s9-b");
    const oa = document.getElementById("c9-s9-a-out");
    const ok1 = document.getElementById("c9-s9-k1-out");
    const ok2 = document.getElementById("c9-s9-k2-out");
    const ob = document.getElementById("c9-s9-b-out");
    const stats = document.getElementById("c9-s9-stats");

    function drawBox(x, y, rows, cols, cell, fill, stroke, lblTop, lblLeft, topCol, leftCol) {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = fill;
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 1;
          ctx.fillRect(x + c * cell, y + r * cell, cell - 2, cell - 2);
          ctx.strokeRect(x + c * cell, y + r * cell, cell - 2, cell - 2);
        }
      }
      ctx.font = "700 12px 'JetBrains Mono', monospace";
      ctx.fillStyle = topCol;
      ctx.textAlign = "center";
      ctx.fillText(lblTop, x + (cols * cell) / 2, y - 8);
      ctx.fillStyle = leftCol;
      ctx.textAlign = "right";
      ctx.fillText(lblLeft, x - 6, y + (rows * cell) / 2 + 4);
    }

    function draw() {
      const A = +sa.value, K1 = +sk1.value, K2 = +sk2.value, B = +sb.value;
      oa.textContent = A; ok1.textContent = K1; ok2.textContent = K2; ob.textContent = B;
      const ok = K1 === K2;

      const { w, h } = resize();
      ctx.clearRect(0, 0, w, h);

      const cell = Math.min(18, Math.floor((w - 130) / (K1 + B + B + 4)));
      const w1 = K1 * cell, h1 = A * cell;
      const w2 = B * cell, h2 = K2 * cell;
      const w3 = B * cell, h3 = A * cell;
      const gap = 42;
      const totalW = w1 + gap + w2 + gap + (ok ? w3 : 88);
      const x1 = Math.max(28, (w - totalW) / 2);
      const x2 = x1 + w1 + gap;
      const x3 = x2 + w2 + gap;
      const cy = h / 2 + 8;

      const innerCol = ok ? C.y : C.e;
      drawBox(x1, cy - h1 / 2, A, K1, cell, "rgba(37,99,235,0.14)", "rgba(37,99,235,0.45)", `K1=${K1}`, `A=${A}`, innerCol, C.x);

      ctx.fillStyle = C.ink;
      ctx.font = "700 18px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("@", x1 + w1 + gap / 2, cy + 6);

      drawBox(x2, cy - h2 / 2, K2, B, cell, "rgba(217,119,6,0.14)", "rgba(217,119,6,0.45)", `B=${B}`, `K2=${K2}`, C.y, innerCol);

      ctx.fillStyle = C.ink;
      ctx.fillText("=", x2 + w2 + gap / 2, cy + 6);

      if (ok) {
        drawBox(x3, cy - h3 / 2, A, B, cell, "rgba(5,150,105,0.20)", C.y, `B=${B}`, `A=${A}`, C.y, C.x);
        ctx.fillStyle = "#065f46";
        ctx.font = "700 13px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(`(${A}, ${K1}) @ (${K2}, ${B})  →  (${A}, ${B})  ✓`, w / 2, 24);
        const mults = A * B * K1;
        stats.innerHTML = `<span class="stat-chip good">✅ Válido: resultado <b>(${A}, ${B})</b></span>
          <span class="stat-chip">Multiplicaciones: ${A}×${B}×${K1} = <b>${mults}</b></span>`;
      } else {
        ctx.fillStyle = "rgba(225,29,72,0.10)";
        ctx.strokeStyle = C.e;
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x3, cy - 32, 86, 64, 10);
        else ctx.rect(x3, cy - 32, 86, 64);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = C.e;
        ctx.font = "700 14px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("💥 ERROR", x3 + 43, cy + 5);

        ctx.font = "700 13px 'JetBrains Mono', monospace";
        ctx.fillText(`K1=${K1} ≠ K2=${K2} — ¡no coinciden los ejes internos!`, w / 2, 24);
        stats.innerHTML = `<span class="stat-chip warn">💥 <code>RuntimeError:</code> mat1 and mat2 shapes cannot be multiplied (${A}x${K1} and ${K2}x${B})</span>`;
      }
    }

    [sa, sk1, sk2, sb].forEach((s) => s.addEventListener("input", draw));
    document.querySelectorAll("#c9-s9-presets [data-m]").forEach((btn) => {
      btn.onclick = () => {
        const [a, k1, k2, b] = btn.dataset.m.split(",");
        sa.value = a; sk1.value = k1; sk2.value = k2; sb.value = b;
        draw();
      };
    });
    resizers.push(draw);
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-3");
    initSlide2();
    initSlide4();
    initSlide6();
    initSlide9();
  });
})();
