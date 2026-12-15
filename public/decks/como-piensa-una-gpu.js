window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-gpu-roofline");
  if (!cv) return;
  const ctx = cv.getContext("2d");

  const W = cv.width, H = cv.height;
  ctx.clearRect(0, 0, W, H);
  const padL = 48, padR = 20, padT = 26, padB = 34;
  const plotW = W - padL - padR, plotH = H - padT - padB;

  // Log-like visual coordinates: ridge point at x = 0.52
  const toX = (u) => padL + u * plotW;
  const toY = (v) => padT + (1 - v) * plotH;

  // Shaded zones
  ctx.fillStyle = "rgba(217, 83, 79, 0.08)";
  ctx.fillRect(padL, padT, plotW * 0.52, plotH);
  ctx.fillStyle = "rgba(13, 148, 136, 0.08)";
  ctx.fillRect(padL + plotW * 0.52, padT, plotW * 0.48, plotH);

  // Axes
  ctx.strokeStyle = "#cbd5e1";
  ctx.beginPath();
  ctx.moveTo(padL, padT); ctx.lineTo(padL, H - padB); ctx.lineTo(W - padR, H - padB);
  ctx.stroke();

  // Roofline ceiling
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(toX(0.02), toY(0.08));
  ctx.lineTo(toX(0.52), toY(0.86));
  ctx.lineTo(toX(0.98), toY(0.86));
  ctx.stroke();

  // Ridge dashed line
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(toX(0.52), padT); ctx.lineTo(toX(0.52), H - padB);
  ctx.stroke();
  ctx.setLineDash([]);

  // Operations plotted
  const ops = [
    { u: 0.14, v: 0.26, name: "ReLU / RMSNorm", c: "#d9534f" },
    { u: 0.30, v: 0.51, name: "Decode (batch=1)", c: "#d97706" },
    { u: 0.68, v: 0.80, name: "FlashAttention", c: "#2563eb" },
    { u: 0.86, v: 0.84, name: "MatMul BF16 (GEMM)", c: "#0d9488" },
  ];
  ops.forEach((o) => {
    ctx.beginPath();
    ctx.arc(toX(o.u), toY(o.v), 6, 0, Math.PI * 2);
    ctx.fillStyle = o.c;
    ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.fillText(o.name, toX(o.u) - 34, toY(o.v) - 10);
  });

  ctx.font = "bold 11.5px system-ui, sans-serif";
  ctx.fillStyle = "#d9534f"; ctx.fillText("MEMORY-BOUND (HBM)", padL + 10, padT + 14);
  ctx.fillStyle = "#0d9488"; ctx.fillText("COMPUTE-BOUND (Tensor Cores)", toX(0.55), padT + 14);
  ctx.fillStyle = "#64748b";
  ctx.font = "11px ui-monospace, monospace";
  ctx.fillText("Intensidad Aritmética (FLOPs / Byte) →", padL + 85, H - 10);
});
