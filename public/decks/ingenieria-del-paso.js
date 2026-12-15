window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-step-eng");
  const slC = document.getElementById("sl-clip-c");
  const slB = document.getElementById("sl-ema-b");
  const lblC = document.getElementById("lbl-clip-c");
  const lblB = document.getElementById("lbl-ema-b");
  if (!cv || !slC || !slB) return;

  const ctx = cv.getContext("2d");
  // Deterministic noisy gradient norms with 2 huge spikes
  const raw = [
    0.9, 1.1, 0.8, 1.2, 0.7, 3.8, 0.9, 1.0, 0.85, 0.75,
    1.1, 0.9, 0.7, 3.5, 0.8, 0.65, 0.9, 0.75, 0.6, 0.8,
    0.7, 0.65, 0.85, 0.6, 0.55,
  ];

  function draw() {
    const clip = parseFloat(slC.value);
    const beta = parseFloat(slB.value);
    lblC.textContent = clip.toFixed(1);
    lblB.textContent = beta.toFixed(2);

    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const padL = 36, padR = 16, padT = 28, padB = 26;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const yMax = 4.2;
    const toX = (i) => padL + (i / (raw.length - 1)) * plotW;
    const toY = (v) => padT + plotH * (1 - Math.min(yMax, v) / yMax);

    // Axes
    ctx.strokeStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(padL, padT); ctx.lineTo(padL, H - padB); ctx.lineTo(W - padR, H - padB);
    ctx.stroke();

    // Clip ceiling line
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(padL, toY(clip)); ctx.lineTo(W - padR, toY(clip));
    ctx.stroke();
    ctx.setLineDash([]);

    // Raw spikes (faded coral)
    ctx.strokeStyle = "rgba(217, 83, 79, 0.45)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    raw.forEach((v, i) => {
      if (i === 0) ctx.moveTo(toX(i), toY(v));
      else ctx.lineTo(toX(i), toY(v));
    });
    ctx.stroke();

    // Clipped + EMA curve (teal)
    const ema = [];
    let acc = Math.min(clip, raw[0]);
    for (let i = 0; i < raw.length; i++) {
      const cVal = Math.min(clip, raw[i]);
      acc = beta * acc + (1 - beta) * cVal;
      ema.push(acc);
    }

    ctx.strokeStyle = "#0d9488";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ema.forEach((v, i) => {
      if (i === 0) ctx.moveTo(toX(i), toY(v));
      else ctx.lineTo(toX(i), toY(v));
    });
    ctx.stroke();

    ctx.font = "bold 11.5px system-ui, sans-serif";
    ctx.fillStyle = "#d9534f"; ctx.fillText("● Crudo (con spikes)", padL + 6, 16);
    ctx.fillStyle = "#2563eb"; ctx.fillText(`--- Tope (${clip.toFixed(1)})`, padL + 150, 16);
    ctx.fillStyle = "#0d9488"; ctx.fillText("● Clipped + EMA", padL + 265, 16);
  }

  slC.addEventListener("input", draw);
  slB.addEventListener("input", draw);
  draw();
});
