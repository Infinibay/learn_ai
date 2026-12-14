// Interactive visuals for Chapter 10D — Compresión y LoRA
(function () {
  function initSlide2() {
    const canvas = document.getElementById("c10d-s2-canvas");
    const stats = document.getElementById("c10d-s2-stats");
    const slider = document.getElementById("c10d-k");
    const kVal = document.getElementById("c10d-k-val");
    if (!canvas || !slider) return;

    const sigmas = [12.0, 6.5, 3.2, 1.5, 0.7, 0.35, 0.15, 0.05];
    const totalE = sigmas.reduce((acc, s) => acc + s * s, 0);

    function draw() {
      const k = parseInt(slider.value, 10);
      kVal.textContent = k;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth - 24 || 440;
      const cssH = 175;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(0, 0, cssW, cssH);

      const pad = 26, bw = (cssW - pad * 2) / sigmas.length - 8;
      const maxH = cssH - 52;
      sigmas.forEach((s, i) => {
        const h = (s / sigmas[0]) * maxH;
        const x = pad + i * (bw + 8);
        const y = cssH - 26 - h;
        const kept = i < k;
        ctx.fillStyle = kept ? "#059669" : "#cbd5e1";
        ctx.beginPath();
        ctx.roundRect(x, y, bw, h, 5);
        ctx.fill();
        ctx.fillStyle = kept ? "#065f46" : "#64748b";
        ctx.font = "700 11px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillText("σ" + (i + 1), x + bw / 2, cssH - 8);
        ctx.fillText(s.toFixed(1), x + bw / 2, y - 5);
      });

      const keptE = sigmas.slice(0, k).reduce((acc, s) => acc + s * s, 0);
      const pctE = (keptE / totalE) * 100;
      const pctMem = (k / sigmas.length) * 100;
      stats.innerHTML =
        `<span class="stat-chip" style="color:#047857">Energía conservada: <b>${pctE.toFixed(1)}%</b></span>` +
        `<span class="stat-chip">Memoria usada: <b>${pctMem.toFixed(0)}%</b></span>`;
    }

    slider.oninput = draw;
    window.addEventListener("resize", draw);
    document.addEventListener("aim:slide", draw);
    draw();
  }

  function initSlide7() {
    const dSlider = document.getElementById("c10d-d");
    const rSlider = document.getElementById("c10d-r");
    const dVal = document.getElementById("c10d-d-val");
    const rVal = document.getElementById("c10d-r-val");
    const box = document.getElementById("c10d-calc-box");
    if (!dSlider || !box) return;

    function update() {
      const d = parseInt(dSlider.value, 10);
      const r = parseInt(rSlider.value, 10);
      dVal.textContent = d;
      rVal.textContent = r;
      const full = d * d;
      const lora = 2 * d * r;
      const ratio = full / lora;
      const saved = (1 - lora / full) * 100;
      box.innerHTML =
        `<div>📦 <b>Full Fine-Tuning</b> (${d}×${d}): <code>${full.toLocaleString("es-AR")}</code> pesos</div>` +
        `<div>🪶 <b>LoRA</b> (${d}×${r} + ${r}×${d}): <code style="color:#047857">${lora.toLocaleString("es-AR")}</code> pesos</div>` +
        `<div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:#ecfdf5;color:#065f46;font-weight:700">` +
        `🚀 Ahorro: <b>${saved.toFixed(2)}%</b> (${ratio.toFixed(1)}× menos parámetros entrenables)</div>`;
    }

    dSlider.oninput = update;
    rSlider.oninput = update;
    update();
  }

  document.addEventListener("aim:ready", () => {
    initSlide2();
    initSlide7();
  });
})();
