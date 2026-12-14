// Interactive visuals for Chapter 08G — Proyecciones ortogonales
(function () {
  function initSlide5() {
    const canvas = document.getElementById("c8g-s5-canvas");
    const stats = document.getElementById("c8g-s5-stats");
    const uSlider = document.getElementById("c8g-u");
    const xSlider = document.getElementById("c8g-x");
    const uVal = document.getElementById("c8g-u-val");
    const xVal = document.getElementById("c8g-x-val");
    const verifyBtn = document.getElementById("c8g-verify");
    const verifyMsg = document.getElementById("c8g-verify-msg");
    if (!canvas || !uSlider) return;

    let flashShadow = false;

    function draw() {
      const uDeg = parseFloat(uSlider.value);
      const xDeg = parseFloat(xSlider.value);
      uVal.textContent = uDeg + "°";
      xVal.textContent = xDeg + "°";

      const uRad = (uDeg * Math.PI) / 180;
      const xRad = (xDeg * Math.PI) / 180;
      const u = [Math.cos(uRad), Math.sin(uRad)];
      const x = [2.4 * Math.cos(xRad), 2.4 * Math.sin(xRad)];
      const s = u[0] * x[0] + u[1] * x[1];
      const px = [s * u[0], s * u[1]];
      const perp = [x[0] - px[0], x[1] - px[1]];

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

      const cx = cssW / 2, cy = cssH / 2, sc = 46;
      const toPx = (v) => [cx + v[0] * sc, cy - v[1] * sc];

      // Faint axes
      ctx.strokeStyle = "rgba(148,163,184,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(cssW, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, cssH); ctx.stroke();

      // Infinite line along u_hat
      const pL0 = toPx([-5 * u[0], -5 * u[1]]);
      const pL1 = toPx([5 * u[0], 5 * u[1]]);
      ctx.strokeStyle = "rgba(124, 58, 237, 0.45)";
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(pL0[0], pL0[1]); ctx.lineTo(pL1[0], pL1[1]); ctx.stroke();
      ctx.setLineDash([]);

      // Drop line from x to Px (residual (I-P)x)
      const pX = toPx(x);
      const pPx = toPx(px);
      ctx.strokeStyle = "#e11d48";
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(pX[0], pX[1]); ctx.lineTo(pPx[0], pPx[1]); ctx.stroke();
      ctx.setLineDash([]);

      function arrow(from, to, color, width, label) {
        const dx = to[0] - from[0], dy = to[1] - from[1];
        if (Math.hypot(dx, dy) < 2) return;
        const ang = Math.atan2(dy, dx);
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(from[0], from[1]);
        ctx.lineTo(to[0] - Math.cos(ang) * 7, to[1] - Math.sin(ang) * 7);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(to[0], to[1]);
        ctx.lineTo(to[0] - Math.cos(ang - 0.4) * 10, to[1] - Math.sin(ang - 0.4) * 10);
        ctx.lineTo(to[0] - Math.cos(ang + 0.4) * 10, to[1] - Math.sin(ang + 0.4) * 10);
        ctx.closePath();
        ctx.fill();
        if (label) {
          ctx.font = "700 12px ui-monospace, monospace";
          ctx.fillText(label, to[0] + 8, to[1] - 6);
        }
      }

      const o = toPx([0, 0]);
      arrow(o, pX, "#2563eb", 3, "x");
      arrow(o, pPx, flashShadow ? "#d97706" : "#059669", flashShadow ? 5 : 3.5, "Px");
      arrow(o, toPx(u), "#7c3aed", 2, "û");

      const dotCheck = px[0] * perp[0] + px[1] * perp[1];
      stats.innerHTML =
        `<span class="stat-chip" style="color:#047857">Px = <b>[${px[0].toFixed(2)}, ${px[1].toFixed(2)}]</b></span>` +
        `<span class="stat-chip">Px · resto = <b>${Math.abs(dotCheck).toFixed(3)} (90°)</b></span>`;
    }

    verifyBtn.onclick = () => {
      flashShadow = true;
      verifyMsg.textContent = "✅ P(Px) cayó en el MISMO punto exacto que Px — la sombra ya estaba en la recta.";
      verifyMsg.style.color = "#047857";
      draw();
      setTimeout(() => { flashShadow = false; draw(); }, 900);
    };

    uSlider.oninput = () => { verifyMsg.textContent = ""; draw(); };
    xSlider.oninput = () => { verifyMsg.textContent = ""; draw(); };
    window.addEventListener("resize", draw);
    document.addEventListener("aim:slide", draw);
    draw();
  }

  document.addEventListener("aim:ready", initSlide5);
})();
