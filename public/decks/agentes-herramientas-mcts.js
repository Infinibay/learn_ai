window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-agent-bon");
  const slP = document.getElementById("sl-bon-p");
  const slN = document.getElementById("sl-bon-n");
  const lblP = document.getElementById("lbl-bon-p");
  const lblN = document.getElementById("lbl-bon-n");
  if (!cv || !slP || !slN) return;

  const ctx = cv.getContext("2d");

  function draw() {
    const p = parseInt(slP.value, 10) / 100;
    const N = parseInt(slN.value, 10);
    lblP.textContent = `${Math.round(p * 100)}%`;
    lblN.textContent = String(N);

    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const padL = 42, padR = 18, padT = 28, padB = 26;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const toX = (k) => padL + ((k - 1) / 31) * plotW;
    const toY = (v) => padT + plotH * (1 - v);

    ctx.strokeStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(padL, padT); ctx.lineTo(padL, H - padB); ctx.lineTo(W - padR, H - padB);
    ctx.stroke();

    // Curve 1 - (1 - p)^k
    ctx.strokeStyle = "#0d9488";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let k = 1; k <= 32; k++) {
      const prob = 1 - Math.pow(1 - p, k);
      if (k === 1) ctx.moveTo(toX(k), toY(prob));
      else ctx.lineTo(toX(k), toY(prob));
    }
    ctx.stroke();

    const cur = 1 - Math.pow(1 - p, N);
    ctx.beginPath();
    ctx.arc(toX(N), toY(cur), 6, 0, Math.PI * 2);
    ctx.fillStyle = "#d9534f";
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 12px ui-monospace, monospace";
    ctx.fillText(`Pass@${N} = ${(cur * 100).toFixed(1)}%   (vs 1 intento: ${(p * 100).toFixed(0)}%)`, padL + 6, 17);
    ctx.fillStyle = "#64748b";
    ctx.font = "11px ui-monospace, monospace";
    ctx.fillText("100%", 6, padT + 6);
    ctx.fillText("0%", 18, H - padB + 4);
  }

  slP.addEventListener("input", draw);
  slN.addEventListener("input", draw);
  draw();
});
