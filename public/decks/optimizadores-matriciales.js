window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-muon-ortho");
  const btnStep = document.getElementById("btn-muon-step");
  const btnReset = document.getElementById("btn-muon-reset");
  const lbl = document.getElementById("lbl-muon-it");
  if (!cv || !btnStep) return;

  const ctx = cv.getContext("2d");
  // Singular values start skewed: s1 = 0.95, s2 = 0.14
  let s1 = 0.95, s2 = 0.14, it = 0;
  const a = 3.4445, b = -4.7750, c = 2.0315;

  function poly(s) {
    return a * s + b * Math.pow(s, 3) + c * Math.pow(s, 5);
  }

  function draw() {
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    const R = 86;

    // Unit circle target (dashed)
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Axes
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - R - 25, cy); ctx.lineTo(cx + R + 25, cy);
    ctx.moveTo(cx, cy - R - 18); ctx.lineTo(cx, cy + R + 18);
    ctx.stroke();

    // Rotated ellipse representing singular values s1, s2
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.45);
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.min(1.4, Math.abs(s1)) * R, Math.min(1.4, Math.abs(s2)) * R, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(13, 148, 136, 0.14)";
    ctx.fill();
    ctx.strokeStyle = "#0d9488";
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Principal axes arrows
    ctx.strokeStyle = "#d9534f";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s1 * R, 0); ctx.stroke();
    ctx.strokeStyle = "#2563eb";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s2 * R); ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 12px ui-monospace, monospace";
    ctx.fillText(`σ₁ = ${s1.toFixed(3)}`, 14, 22);
    ctx.fillText(`σ₂ = ${s2.toFixed(3)}`, 14, 40);
    ctx.fillStyle = "#0d9488";
    ctx.fillText(`κ = σ₁/σ₂ = ${(s1 / Math.max(1e-4, s2)).toFixed(2)}`, W - 155, 22);

    lbl.textContent = `Iteración ${it} / 5`;
  }

  btnStep.addEventListener("click", () => {
    if (it >= 5) return;
    s1 = poly(s1);
    s2 = poly(s2);
    it += 1;
    draw();
  });

  btnReset.addEventListener("click", () => {
    s1 = 0.95; s2 = 0.14; it = 0;
    draw();
  });

  draw();
});
