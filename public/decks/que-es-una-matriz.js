// Interactive visuals for Chapter 08A — ¿Qué es una matriz? (W · x)
(function () {
  const W = [
    [10, 2],
    [8, 3],
    [12, 1],
  ];
  const ROW_COLORS = ["#dc2626", "#2563eb", "#059669"];
  const ROW_BG = ["#fff1f0", "#eff6ff", "#ecfdf5"];
  const ROW_NAMES = ["Chofer 0", "Chofer 1", "Chofer 2"];

  // ==================== SLIDE 4: SHAPE EXPLORER ====================
  function initSlide4() {
    const grid = document.getElementById("c8a-s4-grid");
    const stats = document.getElementById("c8a-s4-stats");
    const code = document.getElementById("c8a-s4-code");
    const btns = document.querySelectorAll("#c8a-s4-btns button");
    if (!grid || !btns.length) return;

    function renderGrid(rows, cols, selR = 0, selC = 0) {
      grid.style.gridTemplateColumns = `repeat(${cols}, 62px)`;
      grid.innerHTML = "";
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = document.createElement("div");
          cell.className = "shape-cell" + (r === selR && c === selC ? " active" : "");
          cell.innerHTML = `<span>W[${r},${c}]</span><span class="idx">f${r} · c${c}</span>`;
          cell.onclick = () => renderGrid(rows, cols, r, c);
          grid.appendChild(cell);
        }
      }
      stats.innerHTML =
        `<span class="stat-chip">Filas (salidas): <b>${rows}</b></span>` +
        `<span class="stat-chip">Cols (entradas): <b>${cols}</b></span>` +
        `<span class="stat-chip">Celda: <b>W[${selR}, ${selC}]</b></span>`;
      code.textContent =
        `W = torch.zeros(${rows}, ${cols})  # ${rows} filas, ${cols} columnas\n` +
        `W[${selR}, ${selC}]               # fila ${selR}, columna ${selC}`;
    }

    btns.forEach((b) => {
      b.onclick = () => {
        btns.forEach((x) => x.classList.remove("primary"));
        b.classList.add("primary");
        renderGrid(parseInt(b.dataset.r, 10), parseInt(b.dataset.c, 10), 0, 0);
      };
    });
    renderGrid(3, 2, 0, 0);
  }

  // ==================== SLIDE 5: W @ x ANIMATED CANVAS ====================
  function initSlide5() {
    const canvas = document.getElementById("c8a-s5-canvas");
    const stats = document.getElementById("c8a-s5-stats");
    const playBtn = document.getElementById("c8a-s5-play");
    const kmSlider = document.getElementById("c8a-km");
    const minSlider = document.getElementById("c8a-min");
    const kmVal = document.getElementById("c8a-km-val");
    const minVal = document.getElementById("c8a-min-val");
    const rowBtns = document.querySelectorAll("#slide-5 button[data-row]");
    if (!canvas) return;

    let activeRow = 0;
    let timer = null;

    function getX() {
      return [parseInt(kmSlider.value, 10), parseInt(minSlider.value, 10)];
    }

    function draw() {
      const [km, mins] = getX();
      kmVal.textContent = km;
      minVal.textContent = mins;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth - 24 || 460;
      const cssH = 265;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const results = W.map((row) => row[0] * km + row[1] * mins);
      const cellW = 54, cellH = 38, gap = 8;
      const startX = 24, startY = 42;

      // Labels
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillStyle = "#64748b";
      ctx.textAlign = "center";
      ctx.fillText("Matriz W (3 × 2)", startX + cellW + gap / 2, 22);

      // Draw W
      for (let r = 0; r < 3; r++) {
        const isAct = r === activeRow;
        for (let c = 0; c < 2; c++) {
          const x = startX + c * (cellW + gap);
          const y = startY + r * (cellH + gap);
          ctx.fillStyle = isAct ? ROW_BG[r] : "#ffffff";
          ctx.strokeStyle = isAct ? ROW_COLORS[r] : "#cbd5e1";
          ctx.lineWidth = isAct ? 2.4 : 1.2;
          ctx.beginPath();
          ctx.roundRect(x, y, cellW, cellH, 8);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isAct ? ROW_COLORS[r] : "#334155";
          ctx.font = "700 15px ui-monospace, monospace";
          ctx.fillText(String(W[r][c]), x + cellW / 2, y + 24);
        }
      }

      // @ symbol
      const atX = startX + 2 * (cellW + gap) + 14;
      ctx.fillStyle = "#475569";
      ctx.font = "800 20px ui-monospace, monospace";
      ctx.fillText("@", atX, startY + cellH + gap + 22);

      // Draw x
      const xBoxX = atX + 26;
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillStyle = "#64748b";
      ctx.fillText("Viaje x", xBoxX + cellW / 2, 22);
      const xVals = [km, mins];
      const xTags = ["km", "min"];
      for (let i = 0; i < 2; i++) {
        const y = startY + 22 + i * (cellH + gap);
        ctx.fillStyle = "#fef3c7";
        ctx.strokeStyle = "#d97706";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(xBoxX, y, cellW, cellH, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#92400e";
        ctx.font = "700 15px ui-monospace, monospace";
        ctx.fillText(String(xVals[i]), xBoxX + cellW / 2, y + 20);
        ctx.font = "600 10px system-ui, sans-serif";
        ctx.fillText(xTags[i], xBoxX + cellW / 2, y + 33);
      }

      // = symbol
      const eqX = xBoxX + cellW + 20;
      ctx.fillStyle = "#475569";
      ctx.font = "800 20px ui-monospace, monospace";
      ctx.fillText("=", eqX, startY + cellH + gap + 22);

      // Draw y
      const yBoxX = eqX + 22;
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillStyle = "#64748b";
      ctx.fillText("Precios y", yBoxX + (cellW + 10) / 2, 22);
      for (let r = 0; r < 3; r++) {
        const isAct = r === activeRow;
        const y = startY + r * (cellH + gap);
        ctx.fillStyle = isAct ? ROW_BG[r] : "#ffffff";
        ctx.strokeStyle = isAct ? ROW_COLORS[r] : "#cbd5e1";
        ctx.lineWidth = isAct ? 2.4 : 1.2;
        ctx.beginPath();
        ctx.roundRect(yBoxX, y, cellW + 10, cellH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isAct ? ROW_COLORS[r] : "#334155";
        ctx.font = "800 15px ui-monospace, monospace";
        ctx.fillText("$" + results[r], yBoxX + (cellW + 10) / 2, y + 24);
      }

      // Equation breakdown banner at bottom
      const row = W[activeRow];
      const p1 = row[0] * km;
      const p2 = row[1] * mins;
      const total = p1 + p2;
      const bannerY = startY + 3 * (cellH + gap) + 16;
      ctx.fillStyle = ROW_BG[activeRow];
      ctx.strokeStyle = ROW_COLORS[activeRow];
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(16, bannerY, cssW - 32, 54, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = ROW_COLORS[activeRow];
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`${ROW_NAMES[activeRow]} (fila ${activeRow}):`, 28, bannerY + 21);
      ctx.font = "700 14px ui-monospace, monospace";
      ctx.fillText(
        `${row[0]}×${km} + ${row[1]}×${mins} = ${p1} + ${p2} = $${total}`,
        28,
        bannerY + 42
      );

      stats.innerHTML =
        `<span class="stat-chip">y = <b>[${results.join(", ")}]</b></span>` +
        `<span class="stat-chip">Más barato: <b>${ROW_NAMES[results.indexOf(Math.min(...results))]}</b></span>`;
    }

    function setRow(r) {
      activeRow = r;
      rowBtns.forEach((b) => b.classList.toggle("primary", parseInt(b.dataset.row, 10) === r));
      draw();
    }

    rowBtns.forEach((b) => {
      b.onclick = () => {
        if (timer) { clearInterval(timer); timer = null; playBtn.textContent = "▶ Animar las 3 filas"; }
        setRow(parseInt(b.dataset.row, 10));
      };
    });

    playBtn.onclick = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
        playBtn.textContent = "▶ Animar las 3 filas";
        return;
      }
      playBtn.textContent = "⏸ Pausar";
      setRow(0);
      let step = 0;
      timer = setInterval(() => {
        step = (step + 1) % 3;
        setRow(step);
      }, 1400);
    };

    kmSlider.oninput = draw;
    minSlider.oninput = draw;
    window.addEventListener("resize", draw);
    document.addEventListener("aim:slide", draw);
    setRow(0);
  }

  // ==================== SLIDE 6: SHAPE FIT CHECKER ====================
  function initSlide6() {
    const fit = document.getElementById("c8a-s6-fit");
    const msg = document.getElementById("c8a-s6-msg");
    const code = document.getElementById("c8a-s6-code");
    const btns = document.querySelectorAll("#c8a-s6-btns button");
    if (!fit || !btns.length) return;

    const CASES = [
      {
        m: 3, n: 2, x: 2, ok: true,
        text: "✅ Encastran perfecto: cada fila de W tiene 2 columnas y x tiene 2 números. El 2 desaparece y salen 3 precios.",
        code: "W = torch.randn(3, 2)\nx = torch.randn(2)\ny = W @ x   # -> shape (3,)  OK!",
      },
      {
        m: 5, n: 4, x: 4, ok: true,
        text: "✅ Encastran perfecto: 5 choferes que cobran por 4 rasgos, multiplicados por un viaje de 4 rasgos → salen 5 precios.",
        code: "W = torch.randn(5, 4)\nx = torch.randn(4)\ny = W @ x   # -> shape (5,)  OK!",
      },
      {
        m: 3, n: 2, x: 3, ok: false,
        text: "💥 ¡Error! Cada fila de W tiene solo 2 columnas, pero x trae 3 números. Sobra 1 número sin pareja → RuntimeError.",
        code: "W = torch.randn(3, 2)\nx = torch.randn(3)\n# W @ x  -> RuntimeError: size mismatch (2 vs 3)!",
      },
    ];

    function render(idx) {
      const c = CASES[idx];
      const midCls = c.ok ? "pill-mid" : "pill-err";
      const resHtml = c.ok
        ? `<span>→</span><span class="pill-dim pill-out">(${c.m},)</span>`
        : `<span>→</span><span class="pill-dim pill-err">💥 Error</span>`;
      fit.innerHTML =
        `(<span class="pill-dim pill-out">${c.m}</span>, <span class="pill-dim ${midCls}">${c.n}</span>)` +
        `<span>@</span>` +
        `(<span class="pill-dim ${midCls}">${c.x}</span>,)` +
        resHtml;
      msg.textContent = c.text;
      msg.style.background = c.ok ? "#ecfdf5" : "#fff1f2";
      msg.style.color = c.ok ? "#065f46" : "#9f1239";
      code.textContent = c.code;
    }

    btns.forEach((b) => {
      b.onclick = () => {
        btns.forEach((x) => x.classList.remove("primary"));
        b.classList.add("primary");
        render(parseInt(b.dataset.case, 10));
      };
    });
    render(0);
  }

  document.addEventListener("aim:ready", () => {
    initSlide4();
    initSlide5();
    initSlide6();
  });
})();
