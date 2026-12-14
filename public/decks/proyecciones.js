// Interactive visuals for Proyecciones ortogonales (Slide 2 flashlight cinema + Slide 5 lab)
(function () {
  function initSlide2Flashlight() {
    const canvas = document.getElementById("c8g-s2-cinema");
    const playBtn = document.getElementById("c8g-s2-play");
    const sub = document.getElementById("c8g-s2-sub");
    if (!canvas) return;

    let playing = true;
    let phase = 0;
    let lastTs = performance.now();

    function frame(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) phase = (phase + dt * 0.55) % (Math.PI * 2);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth - 24 || 450;
      const cssH = 225;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(0, 0, cssW, cssH);

      // Smooth angle oscillation between 15 deg and 78 deg
      const deg = 46 + 31 * Math.sin(phase);
      const rad = (deg * Math.PI) / 180;
      const ox = cssW * 0.28;
      const oy = cssH - 42;
      const len = Math.min(135, cssW * 0.34);

      const tipX = ox + len * Math.cos(rad);
      const tipY = oy - len * Math.sin(rad);
      const shadX = tipX; // exact orthogonal projection onto horizontal baseline!
      const shadY = oy;

      // Overhead lamp centered directly over the arrow's midpoint/tip so rays are strictly vertical (90 deg)
      const lampX = (ox + tipX) / 2 + 12;
      const lampY = 22;

      // Soft vertical parallel light rays from lamp strictly downward at 90 degrees
      const grad = ctx.createLinearGradient(0, lampY + 18, 0, oy);
      grad.addColorStop(0, "rgba(251, 191, 36, 0.34)");
      grad.addColorStop(1, "rgba(251, 191, 36, 0.04)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ox - 12, lampY + 20);
      ctx.lineTo(tipX + 18, lampY + 20);
      ctx.lineTo(tipX + 18, oy);
      ctx.lineTo(ox - 12, oy);
      ctx.closePath();
      ctx.fill();

      // Thin parallel ray lines strictly vertical
      ctx.strokeStyle = "rgba(217, 119, 6, 0.28)";
      ctx.lineWidth = 1.2;
      const rayCount = 5;
      for (let i = 0; i < rayCount; i++) {
        const rx = ox + (i / (rayCount - 1)) * (tipX - ox);
        ctx.beginPath();
        ctx.moveTo(rx, lampY + 22);
        ctx.lineTo(rx, oy - 4);
        ctx.stroke();
      }

      // Draw sleek overhead flashlight / linear lamp tracking the arrow
      const barLeft = Math.min(ox - 16, lampX - 42);
      const barRight = Math.max(tipX + 16, lampX + 42);
      const barW = barRight - barLeft;
      ctx.fillStyle = "#d97706";
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(barLeft, lampY, barW, 16, 6);
      ctx.fill();
      ctx.stroke();
      // Glowing bulb strip underneath
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.roundRect(barLeft + 6, lampY + 14, barW - 12, 6, 3);
      ctx.fill();
      // Small handle on top
      ctx.fillStyle = "#b45309";
      ctx.fillRect((barLeft + barRight) / 2 - 10, lampY - 8, 20, 8);

      // Horizontal baseline
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(20, oy);
      ctx.lineTo(cssW - 20, oy);
      ctx.stroke();

      // Exact vertical dotted drop line from tip to shadow
      ctx.strokeStyle = "#e11d48";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(shadX, shadY);
      ctx.stroke();
      ctx.setLineDash([]);

      // 90-degree square marker
      const sq = 10;
      ctx.strokeStyle = "#e11d48";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(shadX - sq, shadY - sq, sq, sq);

      function drawArrow(x0, y0, x1, y1, color, w) {
        const dx = x1 - x0, dy = y1 - y0;
        if (Math.hypot(dx, dy) < 4) return;
        const ang = Math.atan2(dy, dx);
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1 - Math.cos(ang) * 9, y1 - Math.sin(ang) * 9);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 - Math.cos(ang - 0.4) * 12, y1 - Math.sin(ang - 0.4) * 12);
        ctx.lineTo(x1 - Math.cos(ang + 0.4) * 12, y1 - Math.sin(ang + 0.4) * 12);
        ctx.closePath();
        ctx.fill();
      }

      // Glowing teal shadow strictly from ox to shadX
      drawArrow(ox, oy, shadX, shadY, "#059669", 4.5);
      // Cobalt-blue vector x
      drawArrow(ox, oy, tipX, tipY, "#2563eb", 4);

      // Clean labels
      ctx.font = "700 12px ui-monospace, monospace";
      ctx.fillStyle = "#1d4ed8";
      ctx.fillText("x", tipX + 8, tipY - 4);
      ctx.fillStyle = "#047857";
      ctx.fillText("sombra (Px)", (ox + shadX) / 2 - 28, oy + 20);
      ctx.fillStyle = "#be123c";
      ctx.fillText("90°", shadX + 8, shadY - 12);

      if (sub) {
        sub.textContent = `Ángulo: ${deg.toFixed(0)}° · Sombra = ${(Math.cos(rad) * 100).toFixed(0)}% del largo`;
      }
      requestAnimationFrame(frame);
    }

    playBtn.onclick = () => {
      playing = !playing;
      playBtn.textContent = playing ? "⏸ Pausar" : "▶ Reanudar";
    };
    requestAnimationFrame(frame);
  }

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

      ctx.strokeStyle = "rgba(148,163,184,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(cssW, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, cssH); ctx.stroke();

      const pL0 = toPx([-5 * u[0], -5 * u[1]]);
      const pL1 = toPx([5 * u[0], 5 * u[1]]);
      ctx.strokeStyle = "rgba(124, 58, 237, 0.45)";
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(pL0[0], pL0[1]); ctx.lineTo(pL1[0], pL1[1]); ctx.stroke();
      ctx.setLineDash([]);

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

  document.addEventListener("aim:ready", () => {
    initSlide2Flashlight();
    initSlide5();
  });
})();
