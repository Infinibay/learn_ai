// Interactive visuals for Chapter 08B — Multiplicar dos matrices (A @ B)
(function () {
  const W = [
    [10, 2],
    [8, 3],
    [12, 1],
  ];
  const X = [
    [4, 6],
    [10, 5],
  ];
  const Y = W.map((row) => [
    row[0] * X[0][0] + row[1] * X[1][0],
    row[0] * X[0][1] + row[1] * X[1][1],
  ]);

  // ==================== SLIDE 4: A @ B CELL-BY-CELL CANVAS ====================
  function initSlide4() {
    const canvas = document.getElementById("c8b-s4-canvas");
    const stats = document.getElementById("c8b-s4-stats");
    const playBtn = document.getElementById("c8b-s4-play");
    const nextBtn = document.getElementById("c8b-s4-next");
    if (!canvas) return;

    let selR = 0, selC = 0;
    let timer = null;
    let yRects = [];

    function draw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth - 24 || 470;
      const cssH = 265;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const cw = 46, ch = 36, gap = 6;
      const wx = 18, wy = 40;

      // W (3x2)
      ctx.font = "700 11.5px system-ui, sans-serif";
      ctx.fillStyle = "#64748b";
      ctx.textAlign = "center";
      ctx.fillText("W (3×2)", wx + cw + gap / 2, 22);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 2; c++) {
          const x = wx + c * (cw + gap);
          const y = wy + r * (ch + gap);
          const hi = r === selR;
          ctx.fillStyle = hi ? "#fff1f0" : "#ffffff";
          ctx.strokeStyle = hi ? "#dc2626" : "#cbd5e1";
          ctx.lineWidth = hi ? 2.2 : 1.1;
          ctx.beginPath();
          ctx.roundRect(x, y, cw, ch, 7);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = hi ? "#b91c1c" : "#334155";
          ctx.font = "700 14px ui-monospace, monospace";
          ctx.fillText(String(W[r][c]), x + cw / 2, y + 23);
        }
      }

      // @
      const atX = wx + 2 * (cw + gap) + 12;
      ctx.fillStyle = "#475569";
      ctx.font = "800 18px ui-monospace, monospace";
      ctx.fillText("@", atX, wy + ch + gap + 20);

      // X (2x2)
      const xx = atX + 20;
      ctx.font = "700 11.5px system-ui, sans-serif";
      ctx.fillStyle = "#64748b";
      ctx.fillText("X (2×2)", xx + cw + gap / 2, 22);
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const x = xx + c * (cw + gap);
          const y = wy + 18 + r * (ch + gap);
          const hi = c === selC;
          ctx.fillStyle = hi ? "#eff6ff" : "#ffffff";
          ctx.strokeStyle = hi ? "#2563eb" : "#cbd5e1";
          ctx.lineWidth = hi ? 2.2 : 1.1;
          ctx.beginPath();
          ctx.roundRect(x, y, cw, ch, 7);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = hi ? "#1d4ed8" : "#334155";
          ctx.font = "700 14px ui-monospace, monospace";
          ctx.fillText(String(X[r][c]), x + cw / 2, y + 23);
        }
      }

      // =
      const eqX = xx + 2 * (cw + gap) + 12;
      ctx.fillStyle = "#475569";
      ctx.font = "800 18px ui-monospace, monospace";
      ctx.fillText("=", eqX, wy + ch + gap + 20);

      // Y (3x2) clickable
      const yx = eqX + 20;
      ctx.font = "700 11.5px system-ui, sans-serif";
      ctx.fillStyle = "#047857";
      ctx.fillText("Y (3×2) 👆", yx + cw + gap / 2, 22);
      yRects = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 2; c++) {
          const x = yx + c * (cw + gap);
          const y = wy + r * (ch + gap);
          const hi = r === selR && c === selC;
          ctx.fillStyle = hi ? "#ecfdf5" : "#ffffff";
          ctx.strokeStyle = hi ? "#059669" : "#a7f3d0";
          ctx.lineWidth = hi ? 2.5 : 1.3;
          ctx.beginPath();
          ctx.roundRect(x, y, cw, ch, 7);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = hi ? "#047857" : "#334155";
          ctx.font = "800 14px ui-monospace, monospace";
          ctx.fillText(String(Y[r][c]), x + cw / 2, y + 23);
          yRects.push({ r, c, x, y, w: cw, h: ch });
        }
      }

      // Bottom explanation banner
      const a0 = W[selR][0], a1 = W[selR][1];
      const b0 = X[0][selC], b1 = X[1][selC];
      const p0 = a0 * b0, p1 = a1 * b1, tot = p0 + p1;
      const by = wy + 3 * (ch + gap) + 18;
      ctx.fillStyle = "#ecfdf5";
      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(14, by, cssW - 28, 56, 10);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#065f46";
      ctx.font = "700 12.5px system-ui, sans-serif";
      const viajeLbl = selC === 0 ? "Viaje A" : "Viaje B";
      ctx.fillText(`Y[${selR}, ${selC}] = Chofer ${selR} (fila ${selR}) · ${viajeLbl} (col ${selC}):`, 26, by + 21);
      ctx.font = "700 14px ui-monospace, monospace";
      ctx.fillText(`${a0}×${b0} + ${a1}×${b1} = ${p0} + ${p1} = ${tot}`, 26, by + 43);

      stats.innerHTML =
        `<span class="stat-chip">Celda activa: <b>Y[${selR}, ${selC}] = ${tot}</b></span>` +
        `<span class="stat-chip">Fila ${selR} · Col ${selC}</span>`;
    }

    canvas.onclick = (ev) => {
      const rect = canvas.getBoundingClientRect();
      const mx = ev.clientX - rect.left;
      const my = ev.clientY - rect.top;
      for (const box of yRects) {
        if (mx >= box.x && mx <= box.x + box.w && my >= box.y && my <= box.y + box.h) {
          if (timer) { clearInterval(timer); timer = null; playBtn.textContent = "▶ Animar las 6 celdas"; }
          selR = box.r; selC = box.c;
          draw();
          break;
        }
      }
    };
    canvas.style.cursor = "pointer";

    function advance() {
      const idx = (selR * 2 + selC + 1) % 6;
      selR = Math.floor(idx / 2);
      selC = idx % 2;
      draw();
    }

    nextBtn.onclick = () => {
      if (timer) { clearInterval(timer); timer = null; playBtn.textContent = "▶ Animar las 6 celdas"; }
      advance();
    };

    playBtn.onclick = () => {
      if (timer) {
        clearInterval(timer); timer = null;
        playBtn.textContent = "▶ Animar las 6 celdas";
        return;
      }
      playBtn.textContent = "⏸ Pausar";
      selR = 0; selC = 0;
      draw();
      timer = setInterval(advance, 1300);
    };

    window.addEventListener("resize", draw);
    document.addEventListener("aim:slide", draw);
    draw();
  }

  // ==================== SLIDE 5: SHAPE FIT CHECKER ====================
  function initSlide5() {
    const fit = document.getElementById("c8b-s5-fit");
    const msg = document.getElementById("c8b-s5-msg");
    const code = document.getElementById("c8b-s5-code");
    const btns = document.querySelectorAll("#c8b-s5-btns button");
    if (!fit || !btns.length) return;

    const CASES = [
      {
        m: 3, k1: 2, k2: 2, n: 2, ok: true,
        text: "✅ Encastran: 3 choferes × 2 datos @ 2 datos × 2 viajes → tabla de (3, 2).",
        code: "A = torch.randn(3, 2); B = torch.randn(2, 2)\n(A @ B).shape  # -> torch.Size([3, 2])",
      },
      {
        m: 4, k1: 3, k2: 3, n: 5, ok: true,
        text: "✅ Encastran: el 3 del medio coincide y desaparece → sobreviven el 4 y el 5: (4, 5).",
        code: "A = torch.randn(4, 3); B = torch.randn(3, 5)\n(A @ B).shape  # -> torch.Size([4, 5])",
      },
      {
        m: 2, k1: 4, k2: 4, n: 1, ok: true,
        text: "✅ Encastran: el 4 coincide y desaparece → salida de shape (2, 1).",
        code: "A = torch.randn(2, 4); B = torch.randn(4, 1)\n(A @ B).shape  # -> torch.Size([2, 1])",
      },
      {
        m: 3, k1: 2, k2: 3, n: 2, ok: false,
        text: "💥 ¡Error! La izquierda tiene 2 columnas, pero la derecha tiene 3 filas (2 ≠ 3). No se pueden emparejar.",
        code: "A = torch.randn(3, 2); B = torch.randn(3, 2)\n# A @ B  -> RuntimeError: mat1 and mat2 shapes cannot be multiplied (3x2 and 3x2)",
      },
    ];

    function render(idx) {
      const c = CASES[idx];
      const midCls = c.ok ? "pill-mid" : "pill-err";
      const resHtml = c.ok
        ? `<span>→</span>(<span class="pill-dim pill-out">${c.m}</span>, <span class="pill-dim pill-out">${c.n}</span>)`
        : `<span>→</span><span class="pill-dim pill-err">💥 Error</span>`;
      fit.innerHTML =
        `(<span class="pill-dim pill-out">${c.m}</span>, <span class="pill-dim ${midCls}">${c.k1}</span>)` +
        `<span>@</span>` +
        `(<span class="pill-dim ${midCls}">${c.k2}</span>, <span class="pill-dim pill-out">${c.n}</span>)` +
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
  });
})();
