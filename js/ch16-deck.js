// Interactive visuals for Chapter 10A — Autovectores y Autovalores
(function () {
  function initSlide4() {
    const canvas = document.getElementById("c10a-s4-canvas");
    const stats = document.getElementById("c10a-s4-stats");
    const slider = document.getElementById("c10a-ang");
    const angVal = document.getElementById("c10a-ang-val");
    const snap1 = document.getElementById("c10a-snap1");
    const snap2 = document.getElementById("c10a-snap2");
    if (!canvas || !slider) return;

    function draw() {
      const deg = parseFloat(slider.value);
      angVal.textContent = deg + "°";
      const rad = (deg * Math.PI) / 180;
      const x = [Math.cos(rad), Math.sin(rad)];
      // W = [[2, 1], [1, 2]]
      const wx = [2 * x[0] + 1 * x[1], 1 * x[0] + 2 * x[1]];
      const lenWx = Math.hypot(wx[0], wx[1]);
      const cosAng = (x[0] * wx[0] + x[1] * wx[1]) / (lenWx || 1);
      const diffDeg = (Math.acos(Math.max(-1, Math.min(1, cosAng))) * 180) / Math.PI;
      const isEigen = diffDeg < 2.2;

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

      const cx = cssW / 2, cy = cssH / 2, sc = 36;
      const toPx = (v) => [cx + v[0] * sc, cy - v[1] * sc];

      // Faint axes & unit circle
      ctx.strokeStyle = "rgba(148,163,184,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(cssW, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, cssH); ctx.stroke();
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(cx, cy, sc, 0, Math.PI * 2); ctx.stroke();

      // Eigen lines (45 deg and -45 deg)
      ctx.strokeStyle = "rgba(217, 119, 6, 0.35)";
      let p0 = toPx([-4, -4]), p1 = toPx([4, 4]);
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      p0 = toPx([-4, 4]); p1 = toPx([4, -4]);
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      ctx.setLineDash([]);

      function arrow(vec, color, width, label) {
        const o = toPx([0, 0]);
        const p = toPx(vec);
        const ang = Math.atan2(p[1] - o[1], p[0] - o[0]);
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(o[0], o[1]);
        ctx.lineTo(p[0] - Math.cos(ang) * 7, p[1] - Math.sin(ang) * 7);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        ctx.lineTo(p[0] - Math.cos(ang - 0.4) * 10, p[1] - Math.sin(ang - 0.4) * 10);
        ctx.lineTo(p[0] - Math.cos(ang + 0.4) * 10, p[1] - Math.sin(ang + 0.4) * 10);
        ctx.closePath();
        ctx.fill();
        if (label) {
          ctx.font = "700 12px ui-monospace, monospace";
          ctx.fillText(label, p[0] + 8, p[1] - 6);
        }
      }

      arrow(wx, isEigen ? "#d97706" : "#e05a47", isEigen ? 4.2 : 3, "Wx");
      arrow(x, "#2563eb", 3.2, "x");

      stats.innerHTML =
        `<span class="stat-chip">Desvío: <b>${diffDeg.toFixed(1)}°</b></span>` +
        `<span class="stat-chip">Estiramiento: <b>×${lenWx.toFixed(2)}</b></span>` +
        (isEigen
          ? `<span class="stat-chip" style="background:#fef3c7;color:#92400e">✨ ¡AUTOVECTOR! (λ ≈ ${lenWx.toFixed(1)})</span>`
          : `<span class="stat-chip">Se torció</span>`);
    }

    slider.oninput = draw;
    snap1.onclick = () => { slider.value = 45; draw(); };
    snap2.onclick = () => { slider.value = -45; draw(); };
    window.addEventListener("resize", draw);
    document.addEventListener("aim:slide", draw);
    draw();
  }

  document.addEventListener("aim:ready", initSlide4);
})();
