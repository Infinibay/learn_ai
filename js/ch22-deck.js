// Interactive widgets for Chapter 22: El Transformer completo
(function () {
  const { C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  // ============ SLIDE 9: Interactive RoPE Rotation Canvas ============
  function initSlide9() {
    const cv = document.getElementById("c22-s7-canvas");
    const st = document.getElementById("c22-s7-t");
    const ss = document.getElementById("c22-s7-s");
    const ot = document.getElementById("c22-s7-t-out");
    const os = document.getElementById("c22-s7-s-out");
    const btnShift = document.getElementById("c22-s7-shift");
    const btnReset = document.getElementById("c22-s7-reset");
    const out = document.getElementById("c22-s7-out");
    if (!cv || !st || !ss) return;

    const ctx = cv.getContext("2d");
    let W = 440, H = 310;
    const STEP_DEG = 18; // 18 degrees per token position
    const STEP_RAD = (STEP_DEG * Math.PI) / 180;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      W = cv.clientWidth || 440;
      H = Math.max(250, Math.round(W * 0.68));
      cv.style.height = H + "px";
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawArrow(cx, cy, x2, y2, color, width) {
      const ang = Math.atan2(y2 - cy, x2 - cx);
      const head = 11;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x2 - Math.cos(ang) * head * 0.65, y2 - Math.sin(ang) * head * 0.65);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
      ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function draw() {
      const t = +st.value;
      const s = +ss.value;
      ot.textContent = `pos ${t} (${t * STEP_DEG}°)`;
      os.textContent = `pos ${s} (${s * STEP_DEG}°)`;

      ctx.clearRect(0, 0, W, H);
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.min(W, H) * 0.37;

      // Axes & unit circle
      ctx.save();
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - R - 22, cy); ctx.lineTo(cx + R + 22, cy);
      ctx.moveTo(cx, cy - R - 22); ctx.lineTo(cx, cy + R + 22);
      ctx.stroke();

      ctx.strokeStyle = "rgba(24,24,27,0.16)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Tick marks around circle (positions 0..19)
      for (let k = 0; k < 20; k++) {
        const a = -k * STEP_RAD; // counterclockwise in math coordinates
        const tx = cx + Math.cos(a) * R;
        const ty = cy + Math.sin(a) * R;
        ctx.fillStyle = "rgba(24,24,27,0.22)";
        ctx.beginPath();
        ctx.arc(tx, ty, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Base vectors q0 = (1, 0), k0 = (1, 0) rotated by t*theta and s*theta
      // Canvas Y goes down, so math angle +alpha is canvas angle -alpha
      const angQ = -t * STEP_RAD;
      const angK = -s * STEP_RAD;

      // Shaded relative angle wedge between k_s and q_t
      const relSteps = t - s;
      const relRad = relSteps * STEP_RAD;
      const relDeg = relSteps * STEP_DEG;

      ctx.fillStyle = "rgba(224, 90, 71, 0.14)";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      const startA = angK;
      const endA = angQ;
      const ccw = relSteps >= 0;
      ctx.arc(cx, cy, R * 0.48, startA, endA, ccw);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = C.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.48, startA, endA, ccw);
      ctx.stroke();

      // Vectors Q_t and K_s
      const qx = cx + Math.cos(angQ) * R;
      const qy = cy + Math.sin(angQ) * R;
      const kx = cx + Math.cos(angK) * R;
      const ky = cy + Math.sin(angK) * R;

      drawArrow(cx, cy, kx, ky, C.w, 3.2);
      drawArrow(cx, cy, qx, qy, C.x, 3.2);

      // Labels for Q_t and K_s
      ctx.font = "700 13px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = C.x;
      ctx.fillText(`q(t=${t})`, cx + Math.cos(angQ) * (R + 24), cy + Math.sin(angQ) * (R + 20));
      ctx.fillStyle = C.w;
      ctx.fillText(`k(s=${s})`, cx + Math.cos(angK) * (R + 24), cy + Math.sin(angK) * (R + 20));

      // Center origin dot
      ctx.fillStyle = C.ink;
      ctx.beginPath();
      ctx.arc(cx, cy, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const dot = Math.cos(relRad);
      out.innerHTML = `
        <span class="stat-chip">Distancia relativa <b>t − s = ${relSteps}</b></span>
        <span class="stat-chip">Ángulo <b>${relDeg}°</b></span>
        <span class="stat-chip good">Producto punto <b>qₜ · kₛ = ${dot.toFixed(3)}</b></span>`;
    }

    st.addEventListener("input", draw);
    ss.addEventListener("input", draw);
    btnShift.onclick = () => {
      let nt = +st.value + 3;
      let ns = +ss.value + 3;
      if (nt > 20 || ns > 20) {
        const diff = +st.value - +ss.value;
        if (diff >= 0) { ns = 0; nt = diff; }
        else { nt = 0; ns = -diff; }
      }
      st.value = nt;
      ss.value = ns;
      draw();
    };
    btnReset.onclick = () => { st.value = 7; ss.value = 4; draw(); };

    resizers.push(() => { resize(); draw(); });
    resize();
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-2");
    linkSymbols("#slide-5");
    linkSymbols("#slide-12");
    initSlide9();
  });
})();
