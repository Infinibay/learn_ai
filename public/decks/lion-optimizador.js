window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-lion-sign");
  const sl = document.getElementById("sl-lion-c");
  const lbl = document.getElementById("lbl-lion-c");
  if (!cv || !sl) return;

  const ctx = cv.getContext("2d");

  function draw() {
    const c = parseFloat(sl.value);
    lbl.textContent = (c >= 0 ? "+" : "") + c.toFixed(2);
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    const padX = 36, padY = 24;
    const toX = (x) => cx + (x / 3.0) * (W / 2 - padX);
    const toY = (y) => cy - (y / 2.2) * (H / 2 - padY);

    // Axes
    ctx.strokeStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(padX, cy); ctx.lineTo(W - padX, cy);
    ctx.moveTo(cx, padY); ctx.lineTo(cx, H - padY);
    ctx.stroke();

    // Linear step (dashed coral)
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "#d9534f";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(toX(-2.2), toY(-2.2));
    ctx.lineTo(toX(2.2), toY(2.2));
    ctx.stroke();
    ctx.setLineDash([]);

    // Sign step function (teal)
    ctx.strokeStyle = "#0d9488";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(toX(-3.0), toY(-1.0));
    ctx.lineTo(toX(0), toY(-1.0));
    ctx.lineTo(toX(0), toY(1.0));
    ctx.lineTo(toX(3.0), toY(1.0));
    ctx.stroke();

    // Current point
    const s = c > 0 ? 1 : c < 0 ? -1 : 0;
    ctx.beginPath();
    ctx.arc(toX(c), toY(s), 6.5, 0, Math.PI * 2);
    ctx.fillStyle = "#0f172a";
    ctx.fill();

    ctx.font = "bold 11.5px system-ui, sans-serif";
    ctx.fillStyle = "#0d9488"; ctx.fillText(`● Lion sign(c) = ${s > 0 ? "+1" : s < 0 ? "-1" : "0"}`, 16, 18);
    ctx.fillStyle = "#d9534f"; ctx.fillText("--- Paso proporcional (c)", 215, 18);
  }

  sl.addEventListener("input", draw);
  draw();
});
