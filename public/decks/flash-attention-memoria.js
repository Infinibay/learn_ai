// Animated FlashAttention HBM -> SRAM tile streaming diagram
(function () {
  function init() {
    const canvas = document.getElementById("flash-s2-cinema");
    const playBtn = document.getElementById("flash-s2-play");
    const sub = document.getElementById("flash-s2-sub");
    if (!canvas) return;

    let playing = true;
    let t = 0;
    let lastTs = performance.now();

    function frame(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) t = (t + dt * 0.55) % 4;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth - 24 || 440;
      const cssH = 180;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(0, 0, cssW, cssH);

      const tileIdx = Math.floor(t);
      const frac = t - tileIdx;

      // Left box: HBM (slow VRAM)
      ctx.fillStyle = "#f1f5f9";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(14, 24, 126, 134, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#475569";
      ctx.font = "700 11.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("VRAM / HBM (lenta)", 77, 16);

      // 4 tiles in HBM
      for (let i = 0; i < 4; i++) {
        const y = 34 + i * 29;
        const active = i === tileIdx;
        ctx.fillStyle = active ? "#dbeafe" : "#ffffff";
        ctx.strokeStyle = active ? "#2563eb" : "#cbd5e1";
        ctx.lineWidth = active ? 2 : 1.1;
        ctx.beginPath();
        ctx.roundRect(26, y, 102, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = active ? "#1d4ed8" : "#64748b";
        ctx.font = "700 11px ui-monospace, monospace";
        ctx.fillText(`Bloque K/V #${i + 1}`, 77, y + 15);
      }

      // Right box: SRAM (on-chip fast cache)
      const sramX = cssW - 156;
      ctx.fillStyle = "#ecfdf5";
      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(sramX, 24, 142, 134, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#047857";
      ctx.font = "700 11.5px system-ui, sans-serif";
      ctx.fillText("SRAM en chip (10×)", sramX + 71, 16);

      // Inside SRAM: fused QK^T + Online Softmax + V
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#6ee7b7";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(sramX + 12, 42, 118, 44, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#065f46";
      ctx.font = "700 11px ui-monospace, monospace";
      ctx.fillText("Q @ K_tileᵀ", sramX + 71, 60);
      ctx.fillText("+ Online Softmax", sramX + 71, 76);

      // Output accumulator bar
      ctx.fillStyle = "#fef3c7";
      ctx.strokeStyle = "#d97706";
      ctx.beginPath();
      ctx.roundRect(sramX + 12, 100, 118, 42, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#92400e";
      ctx.fillText(`Acumulador O`, sramX + 71, 118);
      ctx.fillText(`(${tileIdx + 1}/4 bloques)`, sramX + 71, 134);

      // Flying tile packet from HBM -> SRAM
      const startX = 132, endX = sramX - 28;
      const eased = frac < 0.5 ? frac * 2 : 1;
      const fx = startX + (endX - startX) * eased;
      const fy = 45 + tileIdx * 29 + (64 - (45 + tileIdx * 29)) * eased;
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.roundRect(fx, fy - 11, 34, 22, 6);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 10px ui-monospace, monospace";
      ctx.fillText(`#${tileIdx + 1}`, fx + 17, fy + 4);

      if (sub) {
        sub.textContent = `Procesando bloque #${tileIdx + 1}/4 en SRAM — ¡cero matriz T×T en VRAM!`;
      }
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
