window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-vit-patch");
  const sl = document.getElementById("sl-vit-p");
  const lbl = document.getElementById("lbl-vit-p");
  if (!cv || !sl) return;

  const ctx = cv.getContext("2d");
  const patchSizes = [8, 16, 32, 56];

  function draw() {
    const p = patchSizes[parseInt(sl.value, 10)] || 16;
    const grid = Math.round(224 / p);
    const tokens = grid * grid;
    lbl.textContent = `${p}×${p} px`;

    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);

    // Draw stylized image square on the left
    const size = 168, x0 = 26, y0 = 24;
    const grad = ctx.createLinearGradient(x0, y0, x0 + size, y0 + size);
    grad.addColorStop(0, "#fef3c7");
    grad.addColorStop(0.5, "#99f6e4");
    grad.addColorStop(1, "#bfdbfe");
    ctx.fillStyle = grad;
    ctx.fillRect(x0, y0, size, size);

    // Simple sun & mountain shapes inside the image
    ctx.fillStyle = "#d9534f";
    ctx.beginPath(); ctx.arc(x0 + 124, y0 + 44, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0d9488";
    ctx.beginPath();
    ctx.moveTo(x0, y0 + size); ctx.lineTo(x0 + 62, y0 + 78); ctx.lineTo(x0 + 132, y0 + size);
    ctx.closePath(); ctx.fill();

    // Patch grid overlay
    const step = size / grid;
    ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= grid; i++) {
      ctx.beginPath(); ctx.moveTo(x0 + i * step, y0); ctx.lineTo(x0 + i * step, y0 + size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x0, y0 + i * step); ctx.lineTo(x0 + size, y0 + i * step); ctx.stroke();
    }

    // Readout on the right
    const rx = 224;
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillText("Foto 224 × 224 px", rx, 46);
    ctx.font = "13px ui-monospace, monospace";
    ctx.fillStyle = "#0d9488";
    ctx.fillText(`Grilla: ${grid} × ${grid}`, rx, 76);
    ctx.fillStyle = "#2563eb";
    ctx.fillText(`Tokens (T): ${tokens}`, rx, 102);
    ctx.fillStyle = "#d9534f";
    ctx.fillText(`Atención (T²): ${(tokens * tokens).toLocaleString()}`, rx, 128);
    ctx.fillStyle = "#64748b";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillText(p <= 8 ? "Más detalle, muy caro en VRAM" : p === 16 ? "Estándar ViT-B/16 (equilibrio ideal)" : "Súper rápido, pierde detalle fino", rx, 164);
  }

  sl.addEventListener("input", draw);
  draw();
});
