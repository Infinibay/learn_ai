window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-rms-eq");
  const sl = document.getElementById("sl-rms-g");
  const lbl = document.getElementById("lbl-rms-g");
  if (!cv || !sl) return;

  const ctx = cv.getContext("2d");

  function draw() {
    const gA = parseFloat(sl.value);
    const gB = 0.5;
    lbl.textContent = gA.toFixed(1);

    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);

    // Left: Raw gradients (wildly different). Right: RMSProp effective steps (balanced ~1.0)
    const bars = [
      { x: 55, h: Math.min(130, gA * 2.5), lbl: `Crudo A (${gA.toFixed(1)})`, c: "#d9534f" },
      { x: 135, h: Math.max(6, gB * 2.5), lbl: `Crudo B (${gB})`, c: "#d97706" },
      { x: 275, h: 72, lbl: "RMSProp A (~1.0)", c: "#0d9488" },
      { x: 360, h: 72, lbl: "RMSProp B (~1.0)", c: "#2563eb" },
    ];

    const baseY = 168;
    ctx.strokeStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(24, baseY); ctx.lineTo(W - 24, baseY);
    ctx.stroke();

    // Divider
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(228, 22); ctx.lineTo(228, baseY);
    ctx.stroke();
    ctx.setLineDash([]);

    bars.forEach((b) => {
      ctx.fillStyle = b.c;
      ctx.beginPath();
      ctx.roundRect(b.x, baseY - b.h, 46, b.h, [6, 6, 0, 0]);
      ctx.fill();
      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 10.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(b.lbl, b.x + 23, baseY + 18);
    });
    ctx.textAlign = "start";

    ctx.fillStyle = "#475569";
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.fillText("Sin ecualizar (SGD)", 54, 24);
    ctx.fillStyle = "#0d9488";
    ctx.fillText("Dividido por √v (RMSProp)", 256, 24);
  }

  sl.addEventListener("input", draw);
  draw();
});
