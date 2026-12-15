window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-par-3d");
  const btns = document.querySelectorAll(".par-btn");
  const tag = document.getElementById("par-tag");
  const text = document.getElementById("par-text");
  if (!cv || !btns.length) return;

  const ctx = cv.getContext("2d");
  let mode = "ddp";

  const copy = {
    ddp: {
      tag: "DDP (Data Parallelism)",
      text: "Cada GPU tiene una copia ENTERA del modelo y procesa un batch distinto. Al terminar backward(), hacen All-Reduce para promediar gradientes.",
    },
    fsdp: {
      tag: "FSDP / ZeRO-3 (Sharded Data Parallel)",
      text: "Cada GPU guarda solo 1/4 de los pesos y del optimizador. Reconstruyen cada capa justo antes de usarla (All-Gather) y liberan la memoria al instante.",
    },
    tp: {
      tag: "Tensor Parallelism (TP)",
      text: "Corta CADA matriz W en 4 tiras (1 por GPU). Todas trabajan juntas en el mismo batch; requiere NVLink rapidísimo dentro del mismo servidor.",
    },
    pp: {
      tag: "Pipeline Parallelism (PP)",
      text: "GPU 0 tiene las capas 1–8, GPU 1 las 9–16, GPU 2 las 17–24 y GPU 3 las 25–32. El micro-batch fluye como línea de ensamblaje.",
    },
  };

  function draw() {
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const colors = ["#0d9488", "#2563eb", "#d97706", "#d9534f"];
    const boxW = 92, boxH = 148, gap = 16, startX = 22, y0 = 42;

    for (let g = 0; g < 4; g++) {
      const x = startX + g * (boxW + gap);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.6;
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.roundRect(x, y0, boxW, boxH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 12px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`GPU ${g}`, x + boxW / 2, y0 - 10);

      if (mode === "ddp") {
        // Full 4 layers inside each GPU
        for (let l = 0; l < 4; l++) {
          ctx.fillStyle = colors[l];
          ctx.fillRect(x + 10, y0 + 14 + l * 31, boxW - 20, 23);
        }
        ctx.fillStyle = "#475569";
        ctx.font = "11px system-ui, sans-serif";
        ctx.fillText(`Batch #${g + 1}`, x + boxW / 2, y0 + boxH + 18);
      } else if (mode === "fsdp") {
        // Only 1 shard resident permanently, rest dashed
        for (let l = 0; l < 4; l++) {
          if (l === g) {
            ctx.fillStyle = colors[l];
            ctx.fillRect(x + 10, y0 + 14 + l * 31, boxW - 20, 23);
          } else {
            ctx.strokeStyle = "#cbd5e1";
            ctx.setLineDash([3, 3]);
            ctx.strokeRect(x + 10, y0 + 14 + l * 31, boxW - 20, 23);
            ctx.setLineDash([]);
          }
        }
        ctx.fillStyle = "#0d9488";
        ctx.font = "11px system-ui, sans-serif";
        ctx.fillText(`1/4 VRAM`, x + boxW / 2, y0 + boxH + 18);
      } else if (mode === "tp") {
        // Vertical slice of every layer
        for (let l = 0; l < 4; l++) {
          ctx.fillStyle = colors[l];
          ctx.fillRect(x + 10 + g * 16, y0 + 14 + l * 31, 18, 23);
        }
        ctx.fillStyle = "#2563eb";
        ctx.font = "11px system-ui, sans-serif";
        ctx.fillText(`Tira W[:,${g}]`, x + boxW / 2, y0 + boxH + 18);
      } else {
        // Pipeline: one big block of layers per GPU
        ctx.fillStyle = colors[g];
        ctx.fillRect(x + 10, y0 + 22, boxW - 20, 102);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11.5px system-ui, sans-serif";
        ctx.fillText(`Capas`, x + boxW / 2, y0 + 66);
        ctx.fillText(`${g * 8 + 1}–${(g + 1) * 8}`, x + boxW / 2, y0 + 84);
      }
    }
    ctx.textAlign = "start";
  }

  btns.forEach((b) => {
    b.addEventListener("click", () => {
      mode = b.getAttribute("data-mode") || "ddp";
      btns.forEach((x) => (x.className = "btn ghost par-btn"));
      b.className = "btn primary par-btn";
      tag.textContent = copy[mode].tag;
      text.textContent = copy[mode].text;
      draw();
    });
  });

  draw();
});
