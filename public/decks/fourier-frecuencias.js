// Interactive 3-frequency Fourier synthesizer & spectrum visualizer
(function () {
  function init() {
    const canvas = document.getElementById("fft-s3-canvas");
    const s1 = document.getElementById("fft-a1");
    const s2 = document.getElementById("fft-a2");
    const s3 = document.getElementById("fft-a3");
    const v1 = document.getElementById("fft-a1-val");
    const v2 = document.getElementById("fft-a2-val");
    const v3 = document.getElementById("fft-a3-val");
    if (!canvas || !s1) return;

    function draw() {
      const a1 = parseFloat(s1.value), a2 = parseFloat(s2.value), a3 = parseFloat(s3.value);
      v1.textContent = a1.toFixed(1);
      v2.textContent = a2.toFixed(1);
      v3.textContent = a3.toFixed(1);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth - 24 || 450;
      const cssH = 245;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(0, 0, cssW, cssH);

      // Top half: composite wave
      const midY = 74, ampSc = 28;
      ctx.strokeStyle = "rgba(148,163,184,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(16, midY); ctx.lineTo(cssW - 16, midY); ctx.stroke();

      ctx.strokeStyle = "#18181b";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const u = i / 200;
        const th = u * Math.PI * 2;
        const y = a1 * Math.sin(th) + a2 * Math.sin(3 * th) + a3 * Math.sin(7 * th);
        const px = 16 + u * (cssW - 32);
        const py = midY - y * ampSc;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Bottom half: spectrum bars
      const baseY = cssH - 26;
      const bars = [
        { lbl: "1× (grave)", val: a1, col: "#2563eb" },
        { lbl: "3× (media)", val: a2, col: "#0d9488" },
        { lbl: "7× (aguda)", val: a3, col: "#e05a47" },
      ];
      const bw = 64, gap = 34;
      const startX = (cssW - (3 * bw + 2 * gap)) / 2;
      bars.forEach((b, i) => {
        const x = startX + i * (bw + gap);
        const h = (b.val / 1.5) * 68;
        ctx.fillStyle = b.col;
        ctx.beginPath();
        ctx.roundRect(x, baseY - h, bw, Math.max(3, h), 6);
        ctx.fill();
        ctx.textAlign = "center";
        ctx.fillStyle = "#334155";
        ctx.font = "700 11px ui-monospace, monospace";
        ctx.fillText(b.lbl, x + bw / 2, cssH - 8);
        ctx.fillText(b.val.toFixed(1), x + bw / 2, baseY - h - 5);
      });
    }

    [s1, s2, s3].forEach((s) => (s.oninput = draw));
    window.addEventListener("resize", draw);
    document.addEventListener("aim:slide", draw);
    draw();
  }
  document.addEventListener("aim:ready", init);
})();
