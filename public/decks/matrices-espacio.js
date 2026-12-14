// Interactive visuals for Chapter 08C — Matrices como movimiento del espacio
(function () {
  function drawGridTransform(canvas, a, b, c, d, t) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.parentElement.clientWidth - 24 || 460;
    const cssH = 265;
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    // Interpolate from Identity I to W = [[a, b], [c, d]]
    const ma = 1 + (a - 1) * t;
    const mb = 0 + (b - 0) * t;
    const mc = 0 + (c - 0) * t;
    const md = 1 + (d - 1) * t;

    const cx = cssW / 2;
    const cy = cssH / 2;
    const scale = 38;

    const toPx = (x, y) => [cx + x * scale, cy - y * scale];
    const tx = (x, y) => [ma * x + mb * y, mc * x + md * y];

    // Background cream
    ctx.fillStyle = "#faf7f2";
    ctx.fillRect(0, 0, cssW, cssH);

    // 1. Original faint grid
    ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
    ctx.lineWidth = 1;
    for (let k = -5; k <= 5; k++) {
      let [x0, y0] = toPx(k, -4);
      let [x1, y1] = toPx(k, 4);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      [x0, y0] = toPx(-5, k);
      [x1, y1] = toPx(5, k);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }

    // 2. Transformed grid
    ctx.strokeStyle = "rgba(37, 99, 235, 0.25)";
    ctx.lineWidth = 1.25;
    for (let k = -4; k <= 4; k++) {
      let p0 = tx(k, -4), p1 = tx(k, 4);
      let [x0, y0] = toPx(p0[0], p0[1]);
      let [x1, y1] = toPx(p1[0], p1[1]);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();

      p0 = tx(-4, k); p1 = tx(4, k);
      [x0, y0] = toPx(p0[0], p0[1]);
      [x1, y1] = toPx(p1[0], p1[1]);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }

    // 3. Transformed axes
    ctx.strokeStyle = "rgba(51, 65, 85, 0.55)";
    ctx.lineWidth = 1.6;
    let p0 = tx(-4, 0), p1 = tx(4, 0);
    let [ax0, ay0] = toPx(p0[0], p0[1]), [ax1, ay1] = toPx(p1[0], p1[1]);
    ctx.beginPath(); ctx.moveTo(ax0, ay0); ctx.lineTo(ax1, ay1); ctx.stroke();
    p0 = tx(0, -4); p1 = tx(0, 4);
    [ax0, ay0] = toPx(p0[0], p0[1]); [ax1, ay1] = toPx(p1[0], p1[1]);
    ctx.beginPath(); ctx.moveTo(ax0, ay0); ctx.lineTo(ax1, ay1); ctx.stroke();

    // 4. Shaded unit square -> parallelogram
    const o = toPx(0, 0);
    const pi = toPx(ma, mc);
    const pj = toPx(mb, md);
    const pij = toPx(ma + mb, mc + md);
    const det = ma * md - mb * mc;
    ctx.fillStyle = Math.abs(det) < 0.05
      ? "rgba(225, 29, 72, 0.22)"
      : det < 0
      ? "rgba(244, 63, 94, 0.22)"
      : "rgba(251, 191, 36, 0.30)";
    ctx.beginPath();
    ctx.moveTo(o[0], o[1]);
    ctx.lineTo(pi[0], pi[1]);
    ctx.lineTo(pij[0], pij[1]);
    ctx.lineTo(pj[0], pj[1]);
    ctx.closePath();
    ctx.fill();

    // Helper for arrows
    function drawArrow(from, to, color) {
      const dx = to[0] - from[0], dy = to[1] - from[1];
      const len = Math.hypot(dx, dy);
      if (len < 2) return;
      const ang = Math.atan2(dy, dx);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(from[0], from[1]);
      ctx.lineTo(to[0] - Math.cos(ang) * 7, to[1] - Math.sin(ang) * 7);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(to[0], to[1]);
      ctx.lineTo(to[0] - Math.cos(ang - 0.42) * 11, to[1] - Math.sin(ang - 0.42) * 11);
      ctx.lineTo(to[0] - Math.cos(ang + 0.42) * 11, to[1] - Math.sin(ang + 0.42) * 11);
      ctx.closePath();
      ctx.fill();
    }

    drawArrow(o, pi, "#2563eb");
    drawArrow(o, pj, "#e05a47");

    // Origin dot
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(o[0], o[1], 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // ==================== SLIDE 2: SMOOTH LOOP ANIMATION ====================
  function initSlide2() {
    const canvas = document.getElementById("c8c-s2-canvas");
    const toggleBtn = document.getElementById("c8c-s2-toggle");
    const replayBtn = document.getElementById("c8c-s2-replay");
    if (!canvas) return;

    let playing = true;
    let phase = 0;
    let lastTs = performance.now();

    function frame(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) phase = (phase + dt * 0.45) % 2;
      const raw = phase <= 1 ? phase : 2 - phase;
      const eased = raw * raw * (3 - 2 * raw);
      drawGridTransform(canvas, 1.8, 0.9, 0.3, 1.2, eased);
      requestAnimationFrame(frame);
    }

    toggleBtn.onclick = () => {
      playing = !playing;
      toggleBtn.textContent = playing ? "⏸ Pausar" : "▶ Reanudar";
    };
    replayBtn.onclick = () => {
      phase = 0;
      playing = true;
      toggleBtn.textContent = "⏸ Pausar";
    };
    requestAnimationFrame(frame);
  }

  // ==================== SLIDE 5: INTERACTIVE LAB ====================
  function initSlide5() {
    const canvas = document.getElementById("c8c-s5-canvas");
    const stats = document.getElementById("c8c-s5-stats");
    const presets = document.querySelectorAll("#c8c-presets button");
    const sa = document.getElementById("c8c-a");
    const sb = document.getElementById("c8c-b");
    const sc = document.getElementById("c8c-c");
    const sd = document.getElementById("c8c-d");
    const va = document.getElementById("c8c-va");
    const vb = document.getElementById("c8c-vb");
    const vc = document.getElementById("c8c-vc");
    const vd = document.getElementById("c8c-vd");
    if (!canvas || !sa) return;

    let animT = 1;
    let animId = null;

    function render() {
      const a = parseFloat(sa.value);
      const b = parseFloat(sb.value);
      const c = parseFloat(sc.value);
      const d = parseFloat(sd.value);
      va.textContent = a.toFixed(1);
      vb.textContent = b.toFixed(1);
      vc.textContent = c.toFixed(1);
      vd.textContent = d.toFixed(1);
      drawGridTransform(canvas, a, b, c, d, animT);

      const det = a * d - b * c;
      const detTag = Math.abs(det) < 0.05
        ? "💥 0.0 (¡aplastada!)"
        : det < 0
        ? `${det.toFixed(2)} (espejada)`
        : `${det.toFixed(2)}`;
      stats.innerHTML =
        `<span class="stat-chip" style="color:#2563eb">î → <b>[${a.toFixed(1)}, ${c.toFixed(1)}]</b></span>` +
        `<span class="stat-chip" style="color:#e05a47">ĵ → <b>[${b.toFixed(1)}, ${d.toFixed(1)}]</b></span>` +
        `<span class="stat-chip">det(W) = <b>${detTag}</b></span>`;
    }

    function animateToCurrent() {
      if (animId) cancelAnimationFrame(animId);
      animT = 0;
      const start = performance.now();
      function step(ts) {
        const u = Math.min(1, (ts - start) / 700);
        animT = u * u * (3 - 2 * u);
        render();
        if (u < 1) animId = requestAnimationFrame(step);
      }
      animId = requestAnimationFrame(step);
    }

    presets.forEach((btn) => {
      btn.onclick = () => {
        presets.forEach((x) => x.classList.remove("primary"));
        btn.classList.add("primary");
        const [a, b, c, d] = btn.dataset.m.split(",").map(Number);
        sa.value = a; sb.value = b; sc.value = c; sd.value = d;
        animateToCurrent();
      };
    });

    [sa, sb, sc, sd].forEach((sl) => {
      sl.oninput = () => { animT = 1; render(); };
    });

    window.addEventListener("resize", render);
    document.addEventListener("aim:slide", render);
    render();
  }

  document.addEventListener("aim:ready", () => {
    initSlide2();
    initSlide5();
  });
})();
