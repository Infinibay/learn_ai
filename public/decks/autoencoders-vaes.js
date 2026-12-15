window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-vae-space");
  const btnAE = document.getElementById("btn-vae-ae");
  const btnVAE = document.getElementById("btn-vae-vae");
  if (!cv || !btnAE || !btnVAE) return;

  const ctx = cv.getContext("2d");
  let mode = "ae";

  function draw() {
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;

    if (mode === "ae") {
      // Three isolated islands with huge empty holes
      const clusters = [
        { x: 95, y: 65, r: 28, c: "#d9534f", lbl: "Gatos" },
        { x: 360, y: 72, r: 26, c: "#2563eb", lbl: "Perros" },
        { x: 245, y: 175, r: 28, c: "#0d9488", lbl: "Autos" },
      ];
      clusters.forEach((cl) => {
        ctx.beginPath();
        ctx.arc(cl.x, cl.y, cl.r, 0, Math.PI * 2);
        ctx.fillStyle = cl.c + "33";
        ctx.fill();
        ctx.strokeStyle = cl.c;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = cl.c;
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(cl.lbl, cl.x, cl.y + 4);
      });
      // Hole warning in center
      ctx.beginPath();
      ctx.arc(cx, cy - 10, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#1e293b";
      ctx.fill();
      ctx.fillStyle = "#d9534f";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText("❌ Agujero vacío → imagen rota", cx, cy + 16);
    } else {
      // Smooth overlapping Gaussian cloud centered at origin
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 95);
      grad.addColorStop(0, "rgba(13, 148, 136, 0.28)");
      grad.addColorStop(1, "rgba(13, 148, 136, 0.02)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 95, 0, Math.PI * 2);
      ctx.fill();

      const clusters = [
        { x: cx - 42, y: cy - 22, r: 42, c: "#d9534f", lbl: "Gatos" },
        { x: cx + 42, y: cy - 18, r: 42, c: "#2563eb", lbl: "Perros" },
        { x: cx, y: cy + 36, r: 42, c: "#0d9488", lbl: "Autos" },
      ];
      clusters.forEach((cl) => {
        ctx.beginPath();
        ctx.arc(cl.x, cl.y, cl.r, 0, Math.PI * 2);
        ctx.fillStyle = cl.c + "26";
        ctx.fill();
        ctx.strokeStyle = cl.c;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = cl.c;
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(cl.lbl, cl.x, cl.y + 4);
      });
      ctx.beginPath();
      ctx.arc(cx, cy - 4, 6, 0, Math.PI * 2);
      ctx.fillStyle = "#0f172a";
      ctx.fill();
      ctx.fillStyle = "#0d9488";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText("✅ Transición suave (sin agujeros)", cx, H - 12);
    }
    ctx.textAlign = "start";
  }

  btnAE.addEventListener("click", () => {
    mode = "ae";
    btnAE.className = "btn primary";
    btnVAE.className = "btn ghost";
    draw();
  });
  btnVAE.addEventListener("click", () => {
    mode = "vae";
    btnVAE.className = "btn primary";
    btnAE.className = "btn ghost";
    draw();
  });
  draw();
});
