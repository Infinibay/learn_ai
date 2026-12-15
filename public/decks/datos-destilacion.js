window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-distill-temp");
  const sl = document.getElementById("sl-dist-T");
  const lbl = document.getElementById("lbl-dist-T");
  if (!cv || !sl) return;

  const ctx = cv.getContext("2d");
  const classes = [
    { name: "Perro (target)", logit: 5.2, color: "#0d9488" },
    { name: "Lobo (cerca)", logit: 3.1, color: "#2563eb" },
    { name: "Zorro (algo)", logit: 1.8, color: "#d97706" },
    { name: "Heladera (nada)", logit: -2.0, color: "#94a3b8" },
  ];

  function draw() {
    const T = parseFloat(sl.value);
    lbl.textContent = T.toFixed(2);

    const exps = classes.map((c) => Math.exp(c.logit / T));
    const sum = exps.reduce((a, b) => a + b, 0);
    const probs = exps.map((e) => e / sum);

    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);

    const padL = 122, padR = 64, padT = 18, rowH = 42;
    classes.forEach((c, i) => {
      const y = padT + i * rowH;
      const bw = Math.max(3, (W - padL - padR) * probs[i]);

      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(c.name, padL - 10, y + 18);

      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.roundRect(padL, y + 3, bw, 22, 5);
      ctx.fill();

      ctx.fillStyle = "#334155";
      ctx.font = "bold 12px ui-monospace, monospace";
      ctx.textAlign = "left";
      ctx.fillText(`${(probs[i] * 100).toFixed(1)}%`, padL + bw + 8, y + 18);
    });
    ctx.textAlign = "start";
  }

  sl.addEventListener("input", draw);
  draw();
});
