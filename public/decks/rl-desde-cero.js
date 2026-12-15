window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-ppo-clip");
  const slA = document.getElementById("sl-ppo-a");
  const slR = document.getElementById("sl-ppo-r");
  const lblA = document.getElementById("lbl-ppo-a");
  const lblR = document.getElementById("lbl-ppo-r");
  if (!cv || !slA || !slR) return;

  const ctx = cv.getContext("2d");
  const eps = 0.2;

  function draw() {
    const A = parseFloat(slA.value);
    const curR = parseFloat(slR.value);
    lblA.textContent = (A >= 0 ? "+" : "") + A.toFixed(1);
    lblR.textContent = curR.toFixed(2);

    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const padL = 42, padR = 18, padT = 26, padB = 28;
    const plotW = W - padL - padR, plotH = H - padT - padB;

    const rMin = 0.4, rMax = 1.8, yMin = -2.5, yMax = 2.5;
    const toX = (r) => padL + ((r - rMin) / (rMax - rMin)) * plotW;
    const toY = (y) => padT + plotH * (1 - (y - yMin) / (yMax - yMin));

    // Safe clip zone [0.8, 1.2]
    ctx.fillStyle = "rgba(37, 99, 235, 0.10)";
    ctx.fillRect(toX(1 - eps), padT, toX(1 + eps) - toX(1 - eps), plotH);

    // Axes
    ctx.strokeStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(padL, toY(0)); ctx.lineTo(W - padR, toY(0));
    ctx.moveTo(toX(1), padT); ctx.lineTo(toX(1), H - padB);
    ctx.stroke();

    // Unclipped dashed line
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "#d9534f";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(toX(rMin), toY(rMin * A));
    ctx.lineTo(toX(rMax), toY(rMax * A));
    ctx.stroke();
    ctx.setLineDash([]);

    // PPO clipped objective curve
    ctx.strokeStyle = "#0d9488";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const r = rMin + (i / 100) * (rMax - rMin);
      const c = Math.max(1 - eps, Math.min(1 + eps, r));
      const val = Math.min(r * A, c * A);
      if (i === 0) ctx.moveTo(toX(r), toY(val));
      else ctx.lineTo(toX(r), toY(val));
    }
    ctx.stroke();

    // Current point
    const cCur = Math.max(1 - eps, Math.min(1 + eps, curR));
    const yCur = Math.min(curR * A, cCur * A);
    ctx.beginPath();
    ctx.arc(toX(curR), toY(yCur), 6, 0, Math.PI * 2);
    ctx.fillStyle = "#0f172a";
    ctx.fill();

    ctx.font = "bold 11.5px system-ui, sans-serif";
    ctx.fillStyle = "#0d9488"; ctx.fillText(`● PPO Obj = ${yCur.toFixed(2)}`, padL + 6, 16);
    ctx.fillStyle = "#2563eb"; ctx.fillText("Zona segura [0.8, 1.2]", toX(0.82), H - 8);
  }

  slA.addEventListener("input", draw);
  slR.addEventListener("input", draw);
  draw();
});
