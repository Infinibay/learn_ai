// Animated Mixture of Experts (MoE) Top-2 Router diagram
(function () {
  function init() {
    const canvas = document.getElementById("moe-s2-cinema");
    const playBtn = document.getElementById("moe-s2-play");
    const sub = document.getElementById("moe-s2-sub");
    if (!canvas) return;

    const TOKENS = [
      { word: '"def"', experts: [1, 4], desc: 'Token "def" → activa Experto #2 (Python) + #5 (Sintaxis)' },
      { word: '"reina"', experts: [0, 3], desc: 'Token "reina" → activa Experto #1 (Historia) + #4 (Lengua)' },
      { word: '"∑ x²"', experts: [2, 5], desc: 'Token "∑ x²" → activa Experto #3 (Cálculo) + #6 (Álgebra)' },
    ];

    let playing = true;
    let t = 0;
    let lastTs = performance.now();

    function frame(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) t = (t + dt * 0.42) % TOKENS.length;

      const idx = Math.floor(t);
      const frac = t - idx;
      const tok = TOKENS[idx];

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

      const tokX = 54, tokY = cssH / 2;
      const rtrX = 165, rtrY = cssH / 2;
      const expX = cssW - 110;

      // Wire token -> router
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(tokX + 34, tokY); ctx.lineTo(rtrX - 24, rtrY); ctx.stroke();

      // 6 experts on the right
      for (let e = 0; e < 6; e++) {
        const ey = 22 + e * 30;
        const active = tok.experts.includes(e);

        // Wire router -> expert
        ctx.strokeStyle = active ? (e === tok.experts[0] ? "#0d9488" : "#d97706") : "rgba(148,163,184,0.28)";
        ctx.lineWidth = active ? 2.6 : 1;
        ctx.beginPath();
        ctx.moveTo(rtrX + 24, rtrY);
        ctx.quadraticCurveTo((rtrX + expX) / 2, ey, expX - 42, ey);
        ctx.stroke();

        // Moving pulse dot on active wires
        if (active) {
          const u = Math.min(1, frac * 1.5);
          const px = rtrX + 24 + (expX - 42 - (rtrX + 24)) * u;
          const py = rtrY + (ey - rtrY) * u;
          ctx.fillStyle = e === tok.experts[0] ? "#0d9488" : "#d97706";
          ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
        }

        // Expert pill
        ctx.fillStyle = active ? (e === tok.experts[0] ? "#ecfdf5" : "#fef3c7") : "#ffffff";
        ctx.strokeStyle = active ? (e === tok.experts[0] ? "#059669" : "#d97706") : "#cbd5e1";
        ctx.lineWidth = active ? 2 : 1;
        ctx.beginPath();
        ctx.roundRect(expX - 42, ey - 11, 88, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = active ? "#1e293b" : "#94a3b8";
        ctx.font = "700 11px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillText(`Experto #${e + 1}`, expX + 2, ey + 4);
      }

      // Router diamond
      ctx.fillStyle = "#eff6ff";
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(rtrX, rtrY - 24);
      ctx.lineTo(rtrX + 26, rtrY);
      ctx.lineTo(rtrX, rtrY + 24);
      ctx.lineTo(rtrX - 26, rtrY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1d4ed8";
      ctx.font = "800 10px system-ui, sans-serif";
      ctx.fillText("Router", rtrX, rtrY + 4);

      // Token pill
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.roundRect(tokX - 36, tokY - 16, 72, 32, 8);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 12px ui-monospace, monospace";
      ctx.fillText(tok.word, tokX, tokY + 4);

      if (sub) sub.textContent = tok.desc;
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
