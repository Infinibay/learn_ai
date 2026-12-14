// Interactive visuals for Chapter 10F — FastPolar-4 y Rank-2
(function () {
  function initSlide3() {
    const canvas = document.getElementById("c10f-s3-canvas");
    const stats = document.getElementById("c10f-s3-stats");
    const btns = document.querySelectorAll("#c10f-steps button");
    if (!canvas || !btns.length) return;

    const a = 3.4445, b = -4.7750, c = 2.0315;
    const initSigmas = [1.0, 0.65, 0.35, 0.15, 0.05];

    function stepVals(steps) {
      let arr = initSigmas.slice();
      for (let k = 0; k < steps; k++) {
        arr = arr.map((s) => {
          const s2 = s * s;
          return a * s + b * s2 * s + c * s2 * s2 * s;
        });
      }
      return arr;
    }

    function draw(st) {
      const vals = stepVals(st);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth - 24 || 460;
      const cssH = 225;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(0, 0, cssW, cssH);

      const pad = 34, maxV = 1.35;
      const baseY = cssH - 30;
      const chartH = cssH - 64;
      const yOf = (v) => baseY - (v / maxV) * chartH;

      // Target line y = 1.0
      const y1 = yOf(1.0);
      ctx.strokeStyle = "#059669";
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(16, y1); ctx.lineTo(cssW - 16, y1); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#047857";
      ctx.font = "700 11px ui-monospace, monospace";
      ctx.textAlign = "right";
      ctx.fillText("objetivo = 1.0", cssW - 18, y1 - 5);

      const bw = (cssW - pad * 2) / vals.length - 14;
      vals.forEach((v, i) => {
        const x = pad + i * (bw + 14);
        const y = yOf(v);
        const h = baseY - y;
        ctx.fillStyle = Math.abs(v - 1) < 0.15 ? "#059669" : "#2563eb";
        ctx.beginPath();
        ctx.roundRect(x, y, bw, Math.max(4, h), 6);
        ctx.fill();

        ctx.textAlign = "center";
        ctx.fillStyle = "#1e293b";
        ctx.font = "700 11.5px ui-monospace, monospace";
        ctx.fillText(v.toFixed(2), x + bw / 2, y - 6);
        ctx.fillStyle = "#64748b";
        ctx.fillText("σ" + (i + 1), x + bw / 2, cssH - 10);
      });

      const mx = Math.max(...vals);
      const mn = Math.min(...vals);
      const kappa = mx / (mn || 1e-6);
      stats.innerHTML =
        `<span class="stat-chip">Paso: <b>${st} / 4</b></span>` +
        `<span class="stat-chip">κ = σ_max/σ_min: <b>${kappa.toFixed(2)}</b></span>`;
    }

    btns.forEach((btn) => {
      btn.onclick = () => {
        btns.forEach((x) => x.classList.remove("primary"));
        btn.classList.add("primary");
        draw(parseInt(btn.dataset.st, 10));
      };
    });
    window.addEventListener("resize", () => {
      const act = document.querySelector("#c10f-steps button.primary");
      draw(act ? parseInt(act.dataset.st, 10) : 0);
    });
    document.addEventListener("aim:slide", () => {
      const act = document.querySelector("#c10f-steps button.primary");
      draw(act ? parseInt(act.dataset.st, 10) : 0);
    });
    draw(0);
  }

  document.addEventListener("aim:ready", initSlide3);
})();
