// Interactive visuals for Chapter 08F — Matrices ortogonales
(function () {
  function initSlide4() {
    const canvas = document.getElementById("c8f-s4-canvas");
    const stats = document.getElementById("c8f-s4-stats");
    const slider = document.getElementById("c8f-ang");
    const angVal = document.getElementById("c8f-ang-val");
    if (!canvas || !slider) return;

    const xVec = [2.0, 0.5];
    const yVec = [0.4, 1.8];

    function draw() {
      const deg = parseFloat(slider.value);
      angVal.textContent = deg + "°";
      const rad = (deg * Math.PI) / 180;
      const c = Math.cos(rad), s = Math.sin(rad);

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
      const toPx = (x, y) => [cx + x * sc, cy - y * sc];
      const rot = (v) => [c * v[0] - s * v[1], s * v[0] + c * v[1]];

      // Circle orbit guides
      const lx = Math.hypot(xVec[0], xVec[1]);
      const ly = Math.hypot(yVec[0], yVec[1]);
      ctx.strokeStyle = "rgba(148,163,184,0.35)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(cx, cy, lx * sc, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, ly * sc, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      // Axes
      ctx.strokeStyle = "rgba(100,116,139,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(cssW, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, cssH); ctx.stroke();

      function arrow(vec, color, alpha, label) {
        const o = toPx(0, 0);
        const p = toPx(vec[0], vec[1]);
        const ang = Math.atan2(p[1] - o[1], p[0] - o[0]);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 3;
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
        ctx.restore();
      }

      // Ghost original vectors
      arrow(xVec, "#2563eb", 0.25, "x");
      arrow(yVec, "#059669", 0.25, "y");

      // Rotated vectors
      const qx = rot(xVec);
      const qy = rot(yVec);
      arrow(qx, "#2563eb", 1, "Qx");
      arrow(qy, "#059669", 1, "Qy");

      const lqx = Math.hypot(qx[0], qx[1]);
      const dotOrig = xVec[0] * yVec[0] + xVec[1] * yVec[1];
      const dotRot = qx[0] * qy[0] + qx[1] * qy[1];

      stats.innerHTML =
        `<span class="stat-chip">‖Qx‖ = <b>${lqx.toFixed(2)}</b> (orig: ${lx.toFixed(2)})</span>` +
        `<span class="stat-chip">(Qx)·(Qy) = <b>${dotRot.toFixed(2)}</b> (orig: ${dotOrig.toFixed(2)})</span>`;
    }

    slider.oninput = draw;
    window.addEventListener("resize", draw);
    document.addEventListener("aim:slide", draw);
    draw();
  }

  document.addEventListener("aim:ready", initSlide4);
})();
