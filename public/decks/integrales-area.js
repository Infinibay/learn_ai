// Interactive Riemann sum bar visualizer for Integrales chapter
(function () {
  function init() {
    const canvas = document.getElementById("int-s3-canvas");
    const stats = document.getElementById("int-s3-stats");
    const slider = document.getElementById("int-n");
    const nVal = document.getElementById("int-n-val");
    if (!canvas || !slider) return;

    function draw() {
      const N = parseInt(slider.value, 10);
      nVal.textContent = String(N);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth - 24 || 450;
      const cssH = 230;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(0, 0, cssW, cssH);

      const padL = 36, padR = 20, padT = 20, padB = 30;
      const w = cssW - padL - padR;
      const h = cssH - padT - padB;
      const toX = (x) => padL + (x / 2.1) * w;
      const toY = (y) => padT + h - (y / 4.4) * h;

      // Axes
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(padL, toY(0)); ctx.lineTo(cssW - padR, toY(0)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, toY(0)); ctx.stroke();

      // Bars (midpoint rule for crisp accuracy)
      const dx = 2.0 / N;
      let area = 0;
      for (let i = 0; i < N; i++) {
        const x0 = i * dx;
        const xm = x0 + dx * 0.5;
        const y = xm * xm;
        area += y * dx;
        const px0 = toX(x0), px1 = toX(x0 + dx);
        const py = toY(y), py0 = toY(0);
        ctx.fillStyle = "rgba(13, 148, 136, 0.28)";
        ctx.strokeStyle = "rgba(13, 148, 136, 0.8)";
        ctx.lineWidth = N > 30 ? 0.6 : 1.2;
        ctx.fillRect(px0, py, px1 - px0, py0 - py);
        ctx.strokeRect(px0, py, px1 - px0, py0 - py);
      }

      // Exact curve y = x^2
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const x = (i / 100) * 2.05;
        const px = toX(x), py = toY(x * x);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      const exact = 8 / 3;
      const err = Math.abs(area - exact);
      stats.innerHTML =
        `<span class="stat-chip">Suma de ${N} barras: <b>${area.toFixed(4)}</b></span>` +
        `<span class="stat-chip">Exacta (8/3): <b>${exact.toFixed(4)}</b></span>` +
        `<span class="stat-chip">Error: <b>${err.toFixed(4)}</b></span>`;
    }

    slider.oninput = draw;
    window.addEventListener("resize", draw);
    document.addEventListener("aim:slide", draw);
    draw();
  }
  document.addEventListener("aim:ready", init);
})();
