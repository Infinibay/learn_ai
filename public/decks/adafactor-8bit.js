window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-vram-cmp");
  const sl = document.getElementById("sl-vram-b");
  const lbl = document.getElementById("lbl-vram-b");
  if (!cv || !sl) return;

  const ctx = cv.getContext("2d");
  const items = [
    { name: "AdamW (FP32)", bytes: 8, color: "#d9534f" },
    { name: "Lion (solo m)", bytes: 4, color: "#d97706" },
    { name: "8-bit AdamW", bytes: 2, color: "#2563eb" },
    { name: "Adafactor", bytes: 0.12, color: "#0d9488" },
  ];

  function draw() {
    const B = parseFloat(sl.value);
    lbl.textContent = `${B}B`;
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const maxGB = B * 8;
    const padL = 115, padR = 68, padT = 16, rowH = 42;

    items.forEach((it, idx) => {
      const gb = B * it.bytes;
      const y = padT + idx * rowH;
      const bw = Math.max(4, ((W - padL - padR) * gb) / maxGB);

      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(it.name, padL - 10, y + 18);

      ctx.fillStyle = it.color;
      ctx.beginPath();
      ctx.roundRect(padL, y + 3, bw, 22, 5);
      ctx.fill();

      ctx.fillStyle = "#334155";
      ctx.font = "bold 12px ui-monospace, monospace";
      ctx.textAlign = "left";
      ctx.fillText(`${gb.toFixed(1)} GB`, padL + bw + 8, y + 18);
    });
    ctx.textAlign = "start";
  }

  sl.addEventListener("input", draw);
  draw();
});
