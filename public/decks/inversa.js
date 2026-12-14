// Interactive visuals for Chapter 08E — La Inversa (Ctrl+Z)
(function () {
  function initSlide4() {
    const canvas = document.getElementById("c8e-s4-canvas");
    const stats = document.getElementById("c8e-s4-stats");
    const btnFwd = document.getElementById("c8e-s4-fwd");
    const btnUndo = document.getElementById("c8e-s4-undo");
    const btnReset = document.getElementById("c8e-s4-reset");
    if (!canvas) return;

    // W = [[1.5, 0.8], [0.2, 1.2]] (det = 1.8 - 0.16 = 1.64 != 0)
    const W = { a: 1.5, b: 0.8, c: 0.2, d: 1.2 };
    const pt = [1.2, 1.0];
    let curT = 0; // 0 = original (I), 1 = transformed (W)
    let animId = null;

    function draw(t) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth - 24 || 460;
      const cssH = 260;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(0, 0, cssW, cssH);

      const ma = 1 + (W.a - 1) * t;
      const mb = W.b * t;
      const mc = W.c * t;
      const md = 1 + (W.d - 1) * t;

      const cx = cssW / 2, cy = cssH / 2, sc = 40;
      const toPx = (x, y) => [cx + x * sc, cy - y * sc];
      const tx = (x, y) => [ma * x + mb * y, mc * x + md * y];

      // Faint reference grid
      ctx.strokeStyle = "rgba(148,163,184,0.28)";
      ctx.lineWidth = 1;
      for (let k = -4; k <= 4; k++) {
        let [x0, y0] = toPx(k, -3), [x1, y1] = toPx(k, 3);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        [x0, y0] = toPx(-4, k); [x1, y1] = toPx(4, k);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }

      // Active grid
      ctx.strokeStyle = t > 0.5 ? "rgba(37,99,235,0.32)" : "rgba(5,150,105,0.32)";
      ctx.lineWidth = 1.3;
      for (let k = -3; k <= 3; k++) {
        let p0 = tx(k, -3), p1 = tx(k, 3);
        let [x0, y0] = toPx(p0[0], p0[1]), [x1, y1] = toPx(p1[0], p1[1]);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        p0 = tx(-3, k); p1 = tx(3, k);
        [x0, y0] = toPx(p0[0], p0[1]); [x1, y1] = toPx(p1[0], p1[1]);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }

      // Point x -> y
      const origPx = toPx(pt[0], pt[1]);
      const curPos = tx(pt[0], pt[1]);
      const curPx = toPx(curPos[0], curPos[1]);

      // Ghost dot at original x
      ctx.strokeStyle = "#94a3b8";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(origPx[0], origPx[1]);
      ctx.lineTo(curPx[0], curPx[1]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(148,163,184,0.5)";
      ctx.beginPath(); ctx.arc(origPx[0], origPx[1], 5, 0, Math.PI * 2); ctx.fill();

      // Current green point
      ctx.fillStyle = "#059669";
      ctx.beginPath(); ctx.arc(curPx[0], curPx[1], 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#065f46";
      ctx.font = "700 12.5px ui-monospace, monospace";
      const lbl = t > 0.5 ? `y = [${curPos[0].toFixed(2)}, ${curPos[1].toFixed(2)}]` : `x = [${curPos[0].toFixed(2)}, ${curPos[1].toFixed(2)}]`;
      ctx.fillText(lbl, curPx[0] + 10, curPx[1] - 6);

      stats.innerHTML =
        `<span class="stat-chip">Posición: <b>[${curPos[0].toFixed(2)}, ${curPos[1].toFixed(2)}]</b></span>` +
        `<span class="stat-chip">Estado: <b>${t > 0.5 ? "Transformado (W @ x)" : "Original (x)"}</b></span>`;
    }

    function animateTo(target) {
      if (animId) cancelAnimationFrame(animId);
      const from = curT;
      const start = performance.now();
      function step(ts) {
        const u = Math.min(1, (ts - start) / 650);
        const e = u * u * (3 - 2 * u);
        curT = from + (target - from) * e;
        draw(curT);
        if (u < 1) animId = requestAnimationFrame(step);
      }
      animId = requestAnimationFrame(step);
    }

    btnFwd.onclick = () => {
      btnFwd.classList.add("primary"); btnUndo.classList.remove("primary");
      animateTo(1);
    };
    btnUndo.onclick = () => {
      btnUndo.classList.add("primary"); btnFwd.classList.remove("primary");
      animateTo(0);
    };
    btnReset.onclick = () => {
      btnFwd.classList.remove("primary"); btnUndo.classList.remove("primary");
      curT = 0; draw(0);
    };

    window.addEventListener("resize", () => draw(curT));
    document.addEventListener("aim:slide", () => draw(curT));
    draw(0);
  }

  document.addEventListener("aim:ready", initSlide4);
})();
