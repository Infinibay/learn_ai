window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-rope-clocks");
  const slM = document.getElementById("sl-rope-m");
  const slN = document.getElementById("sl-rope-n");
  const lblM = document.getElementById("lbl-rope-m");
  const lblN = document.getElementById("lbl-rope-n");
  if (!cv || !slM || !slN) return;

  const ctx = cv.getContext("2d");

  function drawClock(cx, cy, r, angQ, angK, title) {
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Arc between Q and K
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r * 0.45, Math.min(angQ, angK), Math.max(angQ, angK));
    ctx.closePath();
    ctx.fillStyle = "rgba(217, 119, 6, 0.22)";
    ctx.fill();

    // Q hand (teal)
    ctx.strokeStyle = "#0d9488";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + r * 0.85 * Math.cos(angQ), cy + r * 0.85 * Math.sin(angQ));
    ctx.stroke();

    // K hand (coral)
    ctx.strokeStyle = "#d9534f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + r * 0.85 * Math.cos(angK), cy + r * 0.85 * Math.sin(angK));
    ctx.stroke();

    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 11.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, cx, cy + r + 18);
    ctx.textAlign = "start";
  }

  function draw() {
    const m = parseInt(slM.value, 10);
    const n = parseInt(slN.value, 10);
    lblM.textContent = String(m);
    lblN.textContent = String(n);

    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);

    const freqs = [
      { w: 0.55, label: "Par rápido (segundero)" },
      { w: 0.18, label: "Par medio (minutero)" },
      { w: 0.05, label: "Par lento (horas)" },
    ];
    const xs = [85, 230, 375];
    freqs.forEach((f, i) => {
      drawClock(xs[i], 102, 54, -Math.PI / 2 + m * f.w, -Math.PI / 2 + n * f.w, f.label);
    });

    const diff = m - n;
    const cosSim = Math.cos(diff * 0.18);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 12.5px ui-monospace, monospace";
    ctx.fillText(`Distancia relativa (m - n) = ${diff}   |   cos(Δθ_medio) = ${cosSim.toFixed(2)}`, 24, 24);
    ctx.fillStyle = "#0d9488";
    ctx.fillText("● Q (pos m)", 24, H - 10);
    ctx.fillStyle = "#d9534f";
    ctx.fillText("● K (pos n)", 130, H - 10);
  }

  slM.addEventListener("input", draw);
  slN.addEventListener("input", draw);
  draw();
});
