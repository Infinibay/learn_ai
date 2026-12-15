window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-steer-dial");
  const sl = document.getElementById("sl-steer-a");
  const lbl = document.getElementById("lbl-steer-a");
  if (!cv || !sl) return;

  const ctx = cv.getContext("2d");

  function draw() {
    const a = parseFloat(sl.value);
    lbl.textContent = (a >= 0 ? "+" : "") + a.toFixed(1);

    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const ox = 75, oy = 148;

    // Target zones
    ctx.fillStyle = "rgba(13, 148, 136, 0.12)";
    ctx.fillRect(280, 22, 160, 56);
    ctx.fillStyle = "#0d9488";
    ctx.font = "bold 11.5px system-ui, sans-serif";
    ctx.fillText("Zona Concepto (+α)", 292, 46);

    ctx.fillStyle = "rgba(217, 83, 79, 0.12)";
    ctx.fillRect(280, 146, 160, 44);
    ctx.fillStyle = "#d9534f";
    ctx.fillText("Opuesto / Riesgo (-α)", 292, 172);

    // Base vector h
    const hx = ox + 175, hy = oy - 35;
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ox, oy); ctx.lineTo(hx, hy);
    ctx.stroke();

    // Steering vector alpha * v
    const vx = 20 * a;
    const vy = -38 * a;
    const fx = hx + vx, fy = hy + vy;

    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(hx, hy); ctx.lineTo(fx, fy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Resulting steered vector
    ctx.strokeStyle = "#0d9488";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(ox, oy); ctx.lineTo(fx, fy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(fx, fy, 6, 0, Math.PI * 2);
    ctx.fillStyle = Math.abs(a) > 2.3 ? "#d9534f" : "#0d9488";
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 12px system-ui, sans-serif";
    const status =
      a > 2.3 ? "⚠️ Demasiado α: el modelo repite el concepto sin coherencia"
      : a > 0.6 ? "✅ Respuesta guiada suavemente hacia el concepto"
      : a < -0.6 ? "↩️ Concepto suprimido (dirección opuesta)"
      : "● Comportamiento base normal (h sin steering)";
    ctx.fillText(status, 14, 19);
  }

  sl.addEventListener("input", draw);
  draw();
});
