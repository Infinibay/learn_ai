window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-opt-vram");
  const sl = document.getElementById("sl-opt-b");
  const lbl = document.getElementById("lbl-opt-b");
  if (!cv || !sl) return;

  const ctx = cv.getContext("2d");
  const items = [
    { name: "AdamW (FP32)", bytes: 8, color: "#d9534f" },
    { name: "Lion (solo m)", bytes: 4, color: "#d97706" },
    { name: "8-bit AdamW", bytes: 2, color: "#2563eb" },
    { name: "Adafactor", bytes: 0.15, color: "#0d9488" },
  ];

  function draw() {
    const B = parseFloat(sl.value);
    lbl.textContent = `${B}B`;

    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);

    const maxGB = B * 8;
    const padL = 115, padR = 72, padT = 20, rowH = 46;

    items.forEach((it, idx) => {
      const gb = B * it.bytes;
      const y = padT + idx * rowH;
      const barW = Math.max(4, ((W - padL - padR) * gb) / maxGB);

      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 12.5px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(it.name, padL - 10, y + 20);

      ctx.fillStyle = it.color;
      ctx.beginPath();
      ctx.roundRect(padL, y + 4, barW, 24, 6);
      ctx.fill();

      ctx.fillStyle = "#334155";
      ctx.font = "bold 12px ui-monospace, monospace";
      ctx.textAlign = "left";
      ctx.fillText(`${gb.toFixed(1)} GB`, padL + barW + 8, y + 20);
    });
    ctx.textAlign = "start";
  }

  sl.addEventListener("input", draw);
  draw();
});
