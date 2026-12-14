// Interactive visuals for Chapter 10E — Número de condición κ
(function () {
  function initSlide3() {
    const canvas = document.getElementById("c10e-s3-canvas");
    const stats = document.getElementById("c10e-s3-stats");
    const slider = document.getElementById("c10e-k");
    const kVal = document.getElementById("c10e-k-val");
    if (!canvas || !slider) return;

    function draw() {
      const kappa = parseFloat(slider.value);
      kVal.textContent = kappa.toFixed(1);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth - 24 || 460;
      const cssH = 250;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(0, 0, cssW, cssH);

      const cx = cssW / 2, cy = cssH / 2, sc = 56;
      const toPx = (x, y) => [cx + x * sc, cy - y * sc];

      // Ellipses for f(x, y) = 0.5 * (x^2 + kappa * y^2)
      const levels = [0.4, 1.2, 2.5, 4.5];
      levels.forEach((L) => {
        const rx = Math.sqrt(2 * L) * sc;
        const ry = Math.sqrt((2 * L) / kappa) * sc;
        ctx.strokeStyle = kappa > 6 ? "rgba(225,29,72,0.32)" : "rgba(13,148,136,0.35)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Center minimum
      ctx.fillStyle = "#059669";
      ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();

      // Gradient descent: lr = 1.85 / kappa (just below stability limit 2/kappa!)
      const lr = 1.82 / (kappa + 0.15);
      let x = -2.4, y = 0.9;
      const pts = [[x, y]];
      for (let i = 0; i < 12; i++) {
        const gx = x;
        const gy = kappa * y;
        x -= lr * gx;
        y -= lr * gy;
        pts.push([x, y]);
      }

      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const [px, py] = toPx(p[0], p[1]);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      pts.forEach((p, idx) => {
        const [px, py] = toPx(p[0], p[1]);
        ctx.fillStyle = idx === 0 ? "#2563eb" : "#d97706";
        ctx.beginPath(); ctx.arc(px, py, idx === 0 ? 5 : 3.2, 0, Math.PI * 2); ctx.fill();
      });

      const dist = Math.hypot(x, y);
      stats.innerHTML =
        `<span class="stat-chip">κ = <b>${kappa.toFixed(1)}</b></span>` +
        `<span class="stat-chip">Distancia tras 12 pasos: <b>${dist.toFixed(2)}</b></span>` +
        `<span class="stat-chip">${kappa <= 2 ? "✅ Baja recto" : kappa <= 6 ? "⚠️ Zigzag moderado" : "🔥 Zigzag violento"}</span>`;
    }

    slider.oninput = draw;
    window.addEventListener("resize", draw);
    document.addEventListener("aim:slide", draw);
    draw();
  }

  document.addEventListener("aim:ready", initSlide3);
})();
