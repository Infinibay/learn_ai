window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-res-flow");
  const slL = document.getElementById("sl-res-L");
  const slG = document.getElementById("sl-res-g");
  const lblL = document.getElementById("lbl-res-L");
  const lblG = document.getElementById("lbl-res-g");
  if (!cv || !slL || !slG) return;

  const ctx = cv.getContext("2d");

  function draw() {
    const L = parseInt(slL.value, 10);
    const g = parseFloat(slG.value);
    lblL.textContent = String(L);
    lblG.textContent = g.toFixed(2);

    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);

    const padL = 46, padR = 20, padT = 28, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    // Axes
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, H - padB);
    ctx.lineTo(W - padR, H - padB);
    ctx.stroke();

    // Baseline y = 1.0
    const yMax = 2.0;
    const toY = (v) => padT + plotH * (1 - Math.min(yMax, Math.max(0, v)) / yMax);
    const toX = (i) => padL + (i / L) * plotW;

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(padL, toY(1));
    ctx.lineTo(W - padR, toY(1));
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#64748b";
    ctx.font = "11px ui-monospace, monospace";
    ctx.fillText("1.0", 14, toY(1) + 4);
    ctx.fillText("0.0", 14, toY(0) + 4);
    ctx.fillText("Capa final", padL, H - 10);
    ctx.fillText("Capa 1 (base)", W - 104, H - 10);

    // Plain network curve: g^i
    ctx.strokeStyle = "#d9534f";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i <= L; i++) {
      const val = Math.pow(g, i);
      const x = toX(i), y = toY(val);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Residual network curve: (1 + 0.05*(g - 1))^i stays near 1.0
    ctx.strokeStyle = "#0d9488";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let i = 0; i <= L; i++) {
      const step = 1 + 0.08 * (g - 1);
      const val = Math.pow(step, i);
      const x = toX(i), y = toY(val);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Legend + readout
    const plainEnd = Math.pow(g, L);
    const resEnd = Math.pow(1 + 0.08 * (g - 1), L);
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.fillStyle = "#0d9488";
    ctx.fillText(`● Con Residual: ${resEnd.toFixed(2)}`, padL + 8, 18);
    ctx.fillStyle = "#d9534f";
    ctx.fillText(`● Sin Residual: ${plainEnd < 0.001 ? plainEnd.toExponential(1) : plainEnd.toFixed(3)}`, padL + 185, 18);
  }

  slL.addEventListener("input", draw);
  slG.addEventListener("input", draw);
  draw();
});
