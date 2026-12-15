window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-adam-vram");
  const sl = document.getElementById("sl-adam-b");
  const lbl = document.getElementById("lbl-adam-b");
  if (!cv || !sl) return;

  const ctx = cv.getContext("2d");
  const parts = [
    { name: "Pesos (BF16)", bytes: 2, color: "#0d9488" },
    { name: "Gradientes (BF16)", bytes: 2, color: "#2563eb" },
    { name: "Copia maestra FP32", bytes: 4, color: "#d97706" },
    { name: "Estado AdamW (m+v)", bytes: 8, color: "#d9534f" },
  ];

  function draw() {
    const B = parseFloat(sl.value);
    lbl.textContent = `${B}B`;
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);

    const maxGB = B * 8;
    const padL = 140, padR = 68, padT = 16, rowH = 40;
    parts.forEach((p, idx) => {
      const gb = B * p.bytes;
      const y = padT + idx * rowH;
      const bw = Math.max(4, ((W - padL - padR) * gb) / maxGB);

      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 11.5px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(p.name, padL - 10, y + 17);

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.roundRect(padL, y + 3, bw, 20, 5);
      ctx.fill();

      ctx.fillStyle = "#334155";
      ctx.font = "bold 11.5px ui-monospace, monospace";
      ctx.textAlign = "left";
      ctx.fillText(`${gb.toFixed(0)} GB`, padL + bw + 8, y + 17);
    });
    ctx.textAlign = "start";
  }

  sl.addEventListener("input", draw);
  draw();
});
