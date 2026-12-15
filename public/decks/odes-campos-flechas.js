// Interactive 2D vector field & Euler integrator for ODEs chapter
(function () {
  function init() {
    const canvas = document.getElementById("ode-s3-canvas");
    const stats = document.getElementById("ode-s3-stats");
    const slider = document.getElementById("ode-dt");
    const dtVal = document.getElementById("ode-dt-val");
    if (!canvas || !slider) return;

    let startPt = [1.4, 0.2];

    function draw() {
      const dt = parseFloat(slider.value);
      dtVal.textContent = dt.toFixed(2);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth - 24 || 450;
      const cssH = 240;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(0, 0, cssW, cssH);

      const cx = cssW / 2, cy = cssH / 2, sc = 44;
      const toPx = (x, y) => [cx + x * sc, cy - y * sc];

      // Vector field: gentle vortex v(x, y) = (-y, x)
      ctx.strokeStyle = "rgba(100,116,139,0.35)";
      ctx.lineWidth = 1.2;
      for (let gx = -4; gx <= 4; gx += 0.8) {
        for (let gy = -2.4; gy <= 2.4; gy += 0.8) {
          const vx = -gy, vy = gx;
          const m = Math.hypot(vx, vy) || 1;
          const nx = (vx / m) * 0.28, ny = (vy / m) * 0.28;
          const [p0x, p0y] = toPx(gx, gy);
          const [p1x, p1y] = toPx(gx + nx, gy + ny);
          ctx.beginPath(); ctx.moveTo(p0x, p0y); ctx.lineTo(p1x, p1y); ctx.stroke();
        }
      }

      // True circular orbit (reference)
      const r0 = Math.hypot(startPt[0], startPt[1]);
      ctx.strokeStyle = "rgba(13, 148, 136, 0.45)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy, r0 * sc, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      // Euler integration for 40 steps
      let x = startPt[0], y = startPt[1];
      const pts = [[x, y]];
      const steps = Math.min(80, Math.round(6.3 / dt));
      for (let i = 0; i < steps; i++) {
        const vx = -y, vy = x;
        x += dt * vx;
        y += dt * vy;
        pts.push([x, y]);
      }

      ctx.strokeStyle = "#e05a47";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const [px, py] = toPx(p[0], p[1]);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      pts.forEach((p, idx) => {
        if (idx % 2 !== 0 && idx !== pts.length - 1) return;
        const [px, py] = toPx(p[0], p[1]);
        ctx.fillStyle = idx === 0 ? "#2563eb" : "#d97706";
        ctx.beginPath(); ctx.arc(px, py, idx === 0 ? 5.5 : 3, 0, Math.PI * 2); ctx.fill();
      });

      const rEnd = Math.hypot(x, y);
      const drift = ((rEnd / (r0 || 1) - 1) * 100).toFixed(0);
      stats.innerHTML =
        `<span class="stat-chip">Pasos: <b>${steps}</b></span>` +
        `<span class="stat-chip">Desvío tras 1 vuelta: <b>+${drift}%</b></span>`;
    }

    canvas.style.cursor = "crosshair";
    canvas.onclick = (ev) => {
      const rect = canvas.getBoundingClientRect();
      const cx = rect.width / 2, cy = rect.height / 2, sc = 44;
      startPt = [(ev.clientX - rect.left - cx) / sc, -(ev.clientY - rect.top - cy) / sc];
      draw();
    };

    slider.oninput = draw;
    window.addEventListener("resize", draw);
    document.addEventListener("aim:slide", draw);
    draw();
  }
  document.addEventListener("aim:ready", init);
})();
