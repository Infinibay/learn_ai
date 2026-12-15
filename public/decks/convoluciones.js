// Animated 3x3 sliding window convolution over 5x5 input grid -> 3x3 output
(function () {
  function init() {
    const canvas = document.getElementById("conv-s2-canvas");
    const playBtn = document.getElementById("conv-s2-play");
    const sub = document.getElementById("conv-s2-sub");
    if (!canvas) return;

    const IMG = [
      [0, 1, 1, 0, 0],
      [0, 1, 1, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 1, 1, 0],
      [0, 0, 0, 1, 0],
    ];
    let playing = true;
    let step = 0;
    let acc = 0;
    let lastTs = performance.now();

    function frame(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) {
        acc += dt;
        if (acc >= 0.85) {
          acc = 0;
          step = (step + 1) % 9;
        }
      }

      const or = Math.floor(step / 3), oc = step % 3;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth - 24 || 440;
      const cssH = 195;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(0, 0, cssW, cssH);

      const cs = 28, gap = 3;
      const lx = 22, ly = 26;
      ctx.fillStyle = "#64748b";
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Entrada 5×5 + Lupa 3×3", lx + 2.5 * (cs + gap), 16);

      let sum = 0;
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const inWin = r >= or && r < or + 3 && c >= oc && c < oc + 3;
          if (inWin) sum += IMG[r][c];
          const x = lx + c * (cs + gap), y = ly + r * (cs + gap);
          ctx.fillStyle = inWin ? "#fef3c7" : IMG[r][c] ? "#e2e8f0" : "#ffffff";
          ctx.strokeStyle = inWin ? "#d97706" : "#cbd5e1";
          ctx.lineWidth = inWin ? 1.8 : 1;
          ctx.beginPath(); ctx.roundRect(x, y, cs, cs, 5); ctx.fill(); ctx.stroke();
          ctx.fillStyle = inWin ? "#92400e" : "#475569";
          ctx.font = "700 12px ui-monospace, monospace";
          ctx.fillText(String(IMG[r][c]), x + cs / 2, y + 18);
        }
      }

      // Arrow
      const rx = cssW - 134, ry = 54;
      ctx.fillStyle = "#64748b";
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.fillText("Salida 3×3", rx + 1.5 * (cs + gap), 42);

      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const isCur = r === or && c === oc;
          let val = 0;
          for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) val += IMG[r + dr][c + dc];
          const x = rx + c * (cs + gap), y = ry + r * (cs + gap);
          ctx.fillStyle = isCur ? "#fff1f0" : "#ecfdf5";
          ctx.strokeStyle = isCur ? "#e05a47" : "#6ee7b7";
          ctx.lineWidth = isCur ? 2.2 : 1.2;
          ctx.beginPath(); ctx.roundRect(x, y, cs, cs, 5); ctx.fill(); ctx.stroke();
          ctx.fillStyle = isCur ? "#be123c" : "#047857";
          ctx.font = "800 12px ui-monospace, monospace";
          ctx.fillText(String(val), x + cs / 2, y + 18);
        }
      }

      if (sub) sub.textContent = `Parada (${or}, ${oc}) → suma 3×3 = ${sum}`;
      requestAnimationFrame(frame);
    }

    playBtn.onclick = () => {
      playing = !playing;
      playBtn.textContent = playing ? "⏸ Pausar" : "▶ Reanudar";
    };
    requestAnimationFrame(frame);
  }
  document.addEventListener("aim:ready", init);
})();
