window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-flow-match");
  const sl = document.getElementById("sl-flow-t");
  const lbl = document.getElementById("lbl-flow-t");
  const btn = document.getElementById("btn-flow-play");
  if (!cv || !sl || !btn) return;

  const ctx = cv.getContext("2d");
  // Deterministic 40 particles: noise (x0,y0) -> star/diamond target (x1,y1)
  const N = 42;
  const pts = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const rad = i % 2 === 0 ? 74 : 38;
    const x1 = 230 + rad * Math.cos(a - Math.PI / 2);
    const y1 = 110 + rad * Math.sin(a - Math.PI / 2);
    // Pseudo-random deterministic noise spread
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const s2 = Math.sin(i * 78.233) * 43758.5453;
    const rx = s1 - Math.floor(s1);
    const ry = s2 - Math.floor(s2);
    const x0 = 30 + rx * 400;
    const y0 = 20 + ry * 180;
    pts.push({ x0, y0, x1, y1 });
  }

  let animId = null;

  function draw() {
    const t = parseFloat(sl.value);
    lbl.textContent = t.toFixed(2);
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);

    // Faint straight flow trails
    ctx.strokeStyle = "rgba(13, 148, 136, 0.14)";
    ctx.lineWidth = 1;
    pts.forEach((p) => {
      ctx.beginPath();
      ctx.moveTo(p.x0, p.y0);
      ctx.lineTo(p.x1, p.y1);
      ctx.stroke();
    });

    // Interpolated particles
    pts.forEach((p, idx) => {
      const x = (1 - t) * p.x0 + t * p.x1;
      const y = (1 - t) * p.y0 + t * p.y1;
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = idx % 2 === 0 ? "#0d9488" : "#d9534f";
      ctx.fill();
    });

    ctx.fillStyle = "#475569";
    ctx.font = "bold 11.5px ui-monospace, monospace";
    ctx.fillText(t < 0.05 ? "t = 0.00 (ruido puro x₀)" : t > 0.95 ? "t = 1.00 (dato real x₁)" : `x_t = ${(1 - t).toFixed(2)}·x₀ + ${t.toFixed(2)}·x₁`, 14, 20);
  }

  sl.addEventListener("input", () => {
    if (animId) { cancelAnimationFrame(animId); animId = null; btn.textContent = "▶ Animar"; }
    draw();
  });

  btn.addEventListener("click", () => {
    if (animId) {
      cancelAnimationFrame(animId);
      animId = null;
      btn.textContent = "▶ Animar";
      return;
    }
    let val = parseFloat(sl.value);
    if (val >= 0.99) val = 0;
    btn.textContent = "⏸ Pausar";
    function tick() {
      val += 0.012;
      if (val >= 1) {
        sl.value = "1";
        draw();
        animId = null;
        btn.textContent = "▶ Animar";
        return;
      }
      sl.value = val.toFixed(3);
      draw();
      animId = requestAnimationFrame(tick);
    }
    animId = requestAnimationFrame(tick);
  });

  draw();
});
