// Interactive visuals for Chapter 10C — SVD en 3 pasos
(function () {
  function initSlide3() {
    const canvas = document.getElementById("c10c-s3-canvas");
    const stats = document.getElementById("c10c-s3-stats");
    const msg = document.getElementById("c10c-msg");
    const btns = document.querySelectorAll("#c10c-acts button");
    const playBtn = document.getElementById("c10c-play");
    if (!canvas || !btns.length) return;

    // 3 acts: V^T (rot -30 deg), Sigma (scale 2.1, 0.7), U (rot +40 deg)
    const th1 = (-30 * Math.PI) / 180;
    const s1 = 2.1, s2 = 0.7;
    const th2 = (40 * Math.PI) / 180;

    const MSGS = [
      '<div class="tag">Acto 0 · Círculo original</div>Arrancamos con un círculo de radio 1 y dos flechas perpendiculares (azul y coral) listas para ser transformadas.',
      '<div class="tag">Acto 1 · Rotar con Vᵀ</div>La matriz ortogonal Vᵀ gira el círculo rígidamente (−30°) para alinear sus ejes secretos con la horizontal y la vertical. Nada se estiró todavía.',
      '<div class="tag">Acto 2 · Estirar con Σ</div>Ahora Σ estira la horizontal ×2.1 (σ₁) y encoge la vertical ×0.7 (σ₂). ¡El círculo se convirtió en una elipse!',
      '<div class="tag">Acto 3 · Rotar con U</div>Por último, U gira la elipse entera (+40°) a su orientación final. ¡El resultado es idéntico a multiplicar directo por W!',
    ];

    let curStage = 0; // continuous 0..3
    let animId = null;

    function applyPoint(x, y, stage) {
      // Stage 0->1: rot by th1
      const t1 = Math.max(0, Math.min(1, stage));
      const a1 = th1 * t1;
      let px = Math.cos(a1) * x - Math.sin(a1) * y;
      let py = Math.sin(a1) * x + Math.cos(a1) * y;

      // Stage 1->2: scale by (s1, s2)
      const t2 = Math.max(0, Math.min(1, stage - 1));
      px *= 1 + (s1 - 1) * t2;
      py *= 1 + (s2 - 1) * t2;

      // Stage 2->3: rot by th2
      const t3 = Math.max(0, Math.min(1, stage - 2));
      const a2 = th2 * t3;
      const fx = Math.cos(a2) * px - Math.sin(a2) * py;
      const fy = Math.sin(a2) * px + Math.cos(a2) * py;
      return [fx, fy];
    }

    function draw(stage) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth - 24 || 460;
      const cssH = 255;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(0, 0, cssW, cssH);

      const cx = cssW / 2, cy = cssH / 2, sc = 48;
      const toPx = (p) => [cx + p[0] * sc, cy - p[1] * sc];

      // Axes
      ctx.strokeStyle = "rgba(148,163,184,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(cssW, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, cssH); ctx.stroke();

      // Transformed circle -> ellipse
      ctx.fillStyle = "rgba(37, 99, 235, 0.10)";
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const p = toPx(applyPoint(Math.cos(a), Math.sin(a), stage));
        if (i === 0) ctx.moveTo(p[0], p[1]);
        else ctx.lineTo(p[0], p[1]);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Right singular vectors v1, v2 (aligned at +30 deg so V^T aligns them to X, Y!)
      const v1 = [Math.cos(-th1), Math.sin(-th1)];
      const v2 = [-Math.sin(-th1), Math.cos(-th1)];
      const p1 = applyPoint(v1[0], v1[1], stage);
      const p2 = applyPoint(v2[0], v2[1], stage);

      function arrow(vec, color, label) {
        const o = toPx([0, 0]);
        const p = toPx(vec);
        const ang = Math.atan2(p[1] - o[1], p[0] - o[0]);
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(o[0], o[1]);
        ctx.lineTo(p[0] - Math.cos(ang) * 7, p[1] - Math.sin(ang) * 7);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        ctx.lineTo(p[0] - Math.cos(ang - 0.4) * 10, p[1] - Math.sin(ang - 0.4) * 10);
        ctx.lineTo(p[0] - Math.cos(ang + 0.4) * 10, p[1] - Math.sin(ang + 0.4) * 10);
        ctx.closePath();
        ctx.fill();
        ctx.font = "700 12px ui-monospace, monospace";
        ctx.fillText(label, p[0] + 8, p[1] - 6);
      }

      arrow(p1, "#2563eb", stage < 1.5 ? "v₁" : "σ₁u₁");
      arrow(p2, "#e05a47", stage < 1.5 ? "v₂" : "σ₂u₂");

      const l1 = Math.hypot(p1[0], p1[1]);
      const l2 = Math.hypot(p2[0], p2[1]);
      stats.innerHTML =
        `<span class="stat-chip" style="color:#2563eb">Eje 1: <b>${l1.toFixed(2)}</b> (σ₁=2.1)</span>` +
        `<span class="stat-chip" style="color:#e05a47">Eje 2: <b>${l2.toFixed(2)}</b> (σ₂=0.7)</span>`;
    }

    function setAct(act) {
      btns.forEach((b) => b.classList.toggle("primary", parseInt(b.dataset.act, 10) === act));
      msg.innerHTML = MSGS[act];
    }

    function animateTo(target, duration = 700, onDone = null) {
      if (animId) cancelAnimationFrame(animId);
      const from = curStage;
      const start = performance.now();
      function step(ts) {
        const u = Math.min(1, (ts - start) / duration);
        const e = u * u * (3 - 2 * u);
        curStage = from + (target - from) * e;
        draw(curStage);
        if (u < 1) animId = requestAnimationFrame(step);
        else if (onDone) onDone();
      }
      animId = requestAnimationFrame(step);
    }

    btns.forEach((b) => {
      b.onclick = () => {
        const act = parseInt(b.dataset.act, 10);
        setAct(act);
        animateTo(act, 650);
      };
    });

    playBtn.onclick = () => {
      curStage = 0; setAct(0); draw(0);
      setTimeout(() => {
        setAct(1);
        animateTo(1, 900, () => setTimeout(() => {
          setAct(2);
          animateTo(2, 900, () => setTimeout(() => {
            setAct(3);
            animateTo(3, 900);
          }, 450));
        }, 450));
      }, 250);
    };

    window.addEventListener("resize", () => draw(curStage));
    document.addEventListener("aim:slide", () => draw(curStage));
    setAct(0);
    draw(0);
  }

  document.addEventListener("aim:ready", initSlide3);
})();
