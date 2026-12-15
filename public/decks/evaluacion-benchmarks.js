window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-eval-niah");
  const btnLost = document.getElementById("btn-niah-lost");
  const btnGood = document.getElementById("btn-niah-good");
  if (!cv || !btnLost || !btnGood) return;

  const ctx = cv.getContext("2d");
  let mode = "lost";

  function draw() {
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const cols = 8, rows = 5;
    const padL = 54, padT = 22, cellW = 46, cellH = 26;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let score = 0.98;
        if (mode === "lost") {
          const midDist = Math.abs(r - 2) / 2; // 0 in middle, 1 at edges
          const lenPen = c / (cols - 1);
          score = Math.max(0.15, 0.98 - lenPen * (0.72 * (1 - midDist * 0.7)));
        } else {
          score = c === cols - 1 && r === 2 ? 0.91 : 0.98;
        }
        const red = Math.round(217 * (1 - score) + 13 * score);
        const grn = Math.round(83 * (1 - score) + 148 * score);
        const blu = Math.round(79 * (1 - score) + 136 * score);

        const x = padL + c * cellW;
        const y = padT + r * cellH;
        ctx.fillStyle = `rgb(${red},${grn},${blu})`;
        ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
      }
    }

    ctx.fillStyle = "#475569";
    ctx.font = "11px ui-monospace, monospace";
    ctx.fillText("Inicio", 8, padT + 17);
    ctx.fillText("Medio", 10, padT + 2 * cellH + 17);
    ctx.fillText("Final", 12, padT + 4 * cellH + 17);
    ctx.fillText("4K", padL + 10, H - 10);
    ctx.fillText("32K", padL + 3 * cellW + 8, H - 10);
    ctx.fillText("128K tokens →", padL + 5.6 * cellW, H - 10);
  }

  btnLost.addEventListener("click", () => {
    mode = "lost";
    btnLost.className = "btn primary";
    btnGood.className = "btn ghost";
    draw();
  });
  btnGood.addEventListener("click", () => {
    mode = "good";
    btnGood.className = "btn primary";
    btnLost.className = "btn ghost";
    draw();
  });
  draw();
});
