// Interactive widgets for Chapter 5: La regla de la cadena y el grafo de cómputo
(function () {
  const { C, linkSymbols } = window.AIMPlot;

  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((fn) => fn()));

  function setupHiDPI(cv, aspect) {
    const dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth || 560;
    const h = Math.round(w * aspect);
    cv.style.height = h + "px";
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, W: w, H: h };
  }

  // ============ SLIDE 3: Interactive 3-Gear Chain ============
  function initSlide3() {
    const cv = document.getElementById("c5-s3-canvas");
    if (!cv) return;
    const r1El = document.getElementById("c5-s3-r1");
    const r2El = document.getElementById("c5-s3-r2");
    const daEl = document.getElementById("c5-s3-da");
    const r1O = document.getElementById("c5-s3-r1o");
    const r2O = document.getElementById("c5-s3-r2o");
    const daO = document.getElementById("c5-s3-dao");
    const out = document.getElementById("c5-s3-out");
    const btnSpin = document.getElementById("c5-s3-spin");
    const btnRst = document.getElementById("c5-s3-rst");

    let animId = null;

    function drawGear(ctx, cx, cy, radius, teeth, angle, color, label, sub) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      const outer = radius + 7;
      const inner = radius - 3;
      ctx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const a0 = (i / teeth) * Math.PI * 2;
        const a1 = ((i + 0.22) / teeth) * Math.PI * 2;
        const a2 = ((i + 0.50) / teeth) * Math.PI * 2;
        const a3 = ((i + 0.72) / teeth) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
        else ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
        ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
        ctx.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
        ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
      }
      ctx.closePath();
      ctx.fillStyle = color + "22";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.fill();
      ctx.stroke();

      // Reference spoke so rotation is unmistakable
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(radius - 6, 0);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Center hub
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(15, radius * 0.44), 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Upright labels
      ctx.fillStyle = color;
      ctx.font = "800 16px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, cx, cy);

      ctx.fillStyle = C.ink;
      ctx.font = "700 12px 'JetBrains Mono', monospace";
      ctx.fillText(sub, cx, cy + radius + 24);
    }

    function draw() {
      const { ctx, W, H } = setupHiDPI(cv, 0.46);
      const r1 = +r1El.value;
      const r2 = +r2El.value;
      const da = +daEl.value;
      const db = da * r1;
      const dc = db * r2;

      r1O.textContent = r1.toFixed(1);
      r2O.textContent = r2.toFixed(1);
      daO.textContent = (da >= 0 ? "+" : "") + da.toFixed(2);

      ctx.clearRect(0, 0, W, H);

      const cy = H * 0.47;
      const x1 = W * 0.19;
      const x2 = W * 0.50;
      const x3 = W * 0.81;
      const rad = Math.min(46, W * 0.095);

      // Connecting multiplier badges between gears
      function linkBadge(xa, xb, txt, col) {
        const mx = (xa + xb) / 2;
        ctx.strokeStyle = "rgba(24,24,27,0.16)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(xa + rad + 10, cy);
        ctx.lineTo(xb - rad - 10, cy);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(mx - 26, cy - 13, 52, 26, 8);
        else ctx.rect(mx - 26, cy - 13, 52, 26);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = col;
        ctx.font = "800 12.5px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(txt, mx, cy);
      }

      linkBadge(x1, x2, `×${r1.toFixed(1)}`, C.w);
      linkBadge(x2, x3, `×${r2.toFixed(1)}`, C.b);

      drawGear(ctx, x1, cy, rad, 12, da * 0.9, C.w, "A", `ΔA = ${da >= 0 ? "+" : ""}${da.toFixed(1)}`);
      drawGear(ctx, x2, cy, rad, 12, -db * 0.9, C.b, "B", `ΔB = ${db >= 0 ? "+" : ""}${db.toFixed(1)}`);
      drawGear(ctx, x3, cy, rad, 12, dc * 0.9, C.y, "C", `ΔC = ${dc >= 0 ? "+" : ""}${dc.toFixed(1)}`);

      out.innerHTML = `
        <span class="stat-chip">dB/dA = <b class="c-w">${r1.toFixed(1)}</b></span>
        <span class="stat-chip">dC/dB = <b class="c-b">${r2.toFixed(1)}</b></span>
        <span class="stat-chip good">dC/dA = <b>${r1.toFixed(1)} × ${r2.toFixed(1)} = ${(r1 * r2).toFixed(1)}</b></span>
      `;
    }

    function stopAnim() { if (animId) cancelAnimationFrame(animId); animId = null; }

    btnSpin.onclick = () => {
      stopAnim();
      const start = +daEl.value;
      const target = Math.min(2, start + 1.0);
      const t0 = performance.now();
      const dur = 650;
      function frame(now) {
        const u = Math.min(1, (now - t0) / dur);
        const ease = 1 - Math.pow(1 - u, 3);
        daEl.value = (start + (target - start) * ease).toFixed(2);
        draw();
        if (u < 1) animId = requestAnimationFrame(frame);
        else animId = null;
      }
      animId = requestAnimationFrame(frame);
    };

    btnRst.onclick = () => {
      stopAnim();
      r1El.value = 3; r2El.value = 2; daEl.value = 0;
      draw();
    };

    [r1El, r2El, daEl].forEach((el) => el.addEventListener("input", () => { stopAnim(); draw(); }));
    resizers.push(draw);
    draw();
  }

  // ============ SLIDE 4 (+0.01 domino nudge) & SLIDE 6 (Symbol-to-code hover) ============
  function initSlide4() {
    linkSymbols("#slide-6");
    const box = document.getElementById("c5-s4-chain");
    const btn = document.getElementById("c5-s4-nudge");
    const rst = document.getElementById("c5-s4-reset");
    if (!box || !btn || !rst) return;

    function render(nudged) {
      const w = nudged ? 1.01 : 1.0;
      const yh = w * 3 + 2;
      const L = (yh - 7) ** 2;
      const dw = nudged ? "  (+0.01)" : "";
      const dyh = nudged ? "  (+0.03 = ×3)" : "";
      const dL = nudged ? `  (${(L - 4).toFixed(4)} ≈ −0.12 = ×−4)` : "";
      box.innerHTML = `
        <div class="stat-chip" style="justify-content:flex-start;padding:10px 14px">
          1. Perilla&nbsp;<b class="c-w">w</b>&nbsp;=&nbsp;<b>${w.toFixed(2)}</b><span class="c-w">${dw}</span>
        </div>
        <div style="text-align:center;color:var(--muted);font-size:12px">↓ &nbsp;ŷ = w × 3 + 2</div>
        <div class="stat-chip" style="justify-content:flex-start;padding:10px 14px">
          2. Predicción&nbsp;<b class="c-yh">ŷ</b>&nbsp;=&nbsp;<b>${yh.toFixed(2)}</b><span class="c-yh">${dyh}</span>
        </div>
        <div style="text-align:center;color:var(--muted);font-size:12px">↓ &nbsp;L = (ŷ − 7)²</div>
        <div class="stat-chip ${nudged ? "good" : ""}" style="justify-content:flex-start;padding:10px 14px">
          3. Error&nbsp;<b class="c-e">L</b>&nbsp;=&nbsp;<b>${L.toFixed(4)}</b><span>${dL}</span>
        </div>`;
    }
    btn.onclick = () => render(true);
    rst.onclick = () => render(false);
    render(false);

    // Slide 7: step-by-step backward currency chain (Bitcoin -> Oro -> Euro -> Real -> Pesos)
    const belt = document.getElementById("c5-s7-belt");
    const bStep = document.getElementById("c5-s7-step");
    const bRst = document.getElementById("c5-s7-rst");
    if (belt && bStep && bRst) {
      let st = 0;
      function drawBelt() {
        const rows = [
          { on: st >= 0, cls: "warn", txt: `5. Pesos (= Error L):  1 Peso = 1 Peso  (arrancamos en 1)` },
          { on: st >= 1, cls: st === 1 ? "good" : "", txt: `4. Real (×200):   1 × 200 = 200 Pesos  ✓ (1 cuenta)` },
          { on: st >= 2, cls: st === 2 ? "good" : "", txt: `3. Euro (×5):     200 × 5 = 1.000 Pesos  ✓ (reusa 200!)` },
          { on: st >= 3, cls: st === 3 ? "good" : "", txt: `2. Oro (×2):      1.000 × 2 = 2.000 Pesos  ✓ (reusa 1.000!)` },
          { on: st >= 4, cls: st === 4 ? "good" : "", txt: `1. Bitcoin (×10): 2.000 × 10 = 20.000 Pesos  ✓ (reusa 2.000!)` },
        ];
        belt.innerHTML = rows.map((r) =>
          `<div class="stat-chip ${r.on ? r.cls : ""}" style="justify-content:flex-start;padding:9px 12px;opacity:${r.on ? 1 : 0.28}">${r.txt}</div>`
        ).join("");
        bStep.textContent = st < 4 ? "◀ Ir hacia atrás (1 paso)" : "✓ ¡Todas listas en 4 cuentas!";
      }
      bStep.onclick = () => { if (st < 4) { st++; drawBelt(); } };
      bRst.onclick = () => { st = 0; drawBelt(); };
      drawBelt();
    }
  }

  // ============ SLIDE 6: Interactive Step-by-Step Compute Graph ============
  // Expression: L = (w * x + b - y)^2
  // Forward stages (1..4):
  //   1: p = w * x
  //   2: yh = p + b
  //   3: e = yh - y
  //   4: L = e^2
  // Backward stages (5..9):
  //   5: dL/dL = 1
  //   6: dL/de = 2 * e
  //   7: dL/dyh = dL/de * (+1), dL/dy = dL/de * (-1)
  //   8: dL/dp = dL/dyh * 1,   dL/db = dL/dyh * 1
  //   9: dL/dw = dL/dp * x,    dL/dx = dL/dp * w
  function initSlide6() {
    const cv = document.getElementById("c5-s6-canvas");
    if (!cv) return;
    const sw = document.getElementById("c5-s6-w");
    const sx = document.getElementById("c5-s6-x");
    const sb = document.getElementById("c5-s6-b");
    const sy = document.getElementById("c5-s6-y");
    const ow = document.getElementById("c5-s6-wo");
    const ox = document.getElementById("c5-s6-xo");
    const ob = document.getElementById("c5-s6-bo");
    const oy = document.getElementById("c5-s6-yo");
    const msg = document.getElementById("c5-s6-msg");

    const btnFwd = document.getElementById("c5-s6-fwd");
    const btnBwd = document.getElementById("c5-s6-bwd");
    const btnStep = document.getElementById("c5-s6-step");
    const btnRst = document.getElementById("c5-s6-rst");

    let stage = 0; // 0=inputs only, 1..4=forward, 5..9=backward
    let timer = null;

    function stop() { if (timer) clearInterval(timer); timer = null; }

    function fmt(v) {
      return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/\.?0+$/, "");
    }

    function compute() {
      const w = +sw.value, x = +sx.value, b = +sb.value, y = +sy.value;
      const p = w * x;
      const yh = p + b;
      const e = yh - y;
      const L = e * e;

      const gL = 1;
      const ge = 2 * e * gL;
      const gyh = 1 * ge;
      const gy = -1 * ge;
      const gp = 1 * gyh;
      const gb = 1 * gyh;
      const gw = x * gp;
      const gx = w * gp;

      return { w, x, b, y, p, yh, e, L, gL, ge, gyh, gy, gp, gb, gw, gx };
    }

    function stageMessage(s, d) {
      switch (s) {
        case 0:
          return `Ajustá w, x, b, y o apretá <b>▶ Forward →</b> para calcular el grafo de izquierda a derecha.`;
        case 1:
          return `<b>Forward 1/4:</b> nodo <code>×</code> calcula <code>p = w · x = ${fmt(d.w)} × ${fmt(d.x)} = ${fmt(d.p)}</code>.`;
        case 2:
          return `<b>Forward 2/4:</b> nodo <code>+</code> calcula <code>ŷ = p + b = ${fmt(d.p)} + ${fmt(d.b)} = ${fmt(d.yh)}</code>.`;
        case 3:
          return `<b>Forward 3/4:</b> nodo <code>−</code> calcula cuánto le erramos: <code>err = ŷ − y = ${fmt(d.yh)} − ${fmt(d.y)} = ${fmt(d.e)}</code>.`;
        case 4:
          return `<b>Forward 4/4 (listo):</b> nodo <code>²</code> eleva al cuadrado (MSE, Cap. 01): <code>L = err² = (${fmt(d.e)})² = ${fmt(d.L)}</code>. Ahora apretá <b>◀ Backward</b>.`;
        case 5:
          return `<b>Backward 1/5:</b> arrancamos en la salida con <code>dL/dL = 1</code>.`;
        case 6:
          return `<b>Backward 2/5:</b> nodo <code>²</code> multiplica por <code>2·err = ${fmt(2 * d.e)}</code> → <code>grad(err) = ${fmt(d.ge)}</code>.`;
        case 7:
          return `<b>Backward 3/5:</b> nodo <code>−</code> pasa <code>×(+1)</code> a <code>ŷ</code> (<code>${fmt(d.gyh)}</code>) y <code>×(−1)</code> a <code>y</code> (<code>${fmt(d.gy)}</code>).`;
        case 8:
          return `<b>Backward 4/5:</b> nodo <code>+</code> reparte igual (<code>×1</code>) a <code>p</code> y a <code>b</code> → <code>grad(b) = ${fmt(d.gb)}</code>.`;
        case 9:
          return `<b>Backward 5/5 (¡completo!):</b> nodo <code>×</code> cruza valores → <code>grad(w) = ${fmt(d.gp)} × x(${fmt(d.x)}) = ${fmt(d.gw)}</code> y <code>grad(b) = ${fmt(d.gb)}</code>.`;
        default:
          return "";
      }
    }

    function draw() {
      const { ctx, W, H } = setupHiDPI(cv, 0.36);
      const d = compute();
      ow.textContent = d.w.toFixed(1);
      ox.textContent = d.x.toFixed(1);
      ob.textContent = d.b.toFixed(1);
      oy.textContent = d.y.toFixed(1);

      ctx.clearRect(0, 0, W, H);

      // Node positions (normalized to W, H)
      const nodes = {
        w:  { x: W * 0.08, y: H * 0.24, label: "w",  op: null, val: d.w,  grad: d.gw,  col: C.w,  fStage: 0, bStage: 9 },
        x:  { x: W * 0.08, y: H * 0.60, label: "x",  op: null, val: d.x,  grad: d.gx,  col: C.x,  fStage: 0, bStage: 9 },
        p:  { x: W * 0.27, y: H * 0.42, label: "p",  op: "×",  val: d.p,  grad: d.gp,  col: "#475569", fStage: 1, bStage: 8 },
        b:  { x: W * 0.27, y: H * 0.80, label: "b",  op: null, val: d.b,  grad: d.gb,  col: C.b,  fStage: 0, bStage: 8 },
        yh: { x: W * 0.49, y: H * 0.56, label: "ŷ",  op: "+",  val: d.yh, grad: d.gyh, col: C.yh, fStage: 2, bStage: 7 },
        y:  { x: W * 0.49, y: H * 0.86, label: "y",  op: null, val: d.y,  grad: d.gy,  col: C.y,  fStage: 0, bStage: 7 },
        e:  { x: W * 0.71, y: H * 0.64, label: "err", op: "−", val: d.e, grad: d.ge, col: C.e, fStage: 3, bStage: 6 },
        L:  { x: W * 0.91, y: H * 0.64, label: "L",  op: "²",  val: d.L,  grad: d.gL,  col: C.ink, fStage: 4, bStage: 5 },
      };

      const edges = [
        { from: "w",  to: "p",  fStage: 1, bStage: 9, bMul: `×x (${fmt(d.x)})` },
        { from: "x",  to: "p",  fStage: 1, bStage: 9, bMul: `×w (${fmt(d.w)})` },
        { from: "p",  to: "yh", fStage: 2, bStage: 8, bMul: "×1" },
        { from: "b",  to: "yh", fStage: 2, bStage: 8, bMul: "×1" },
        { from: "yh", to: "e",  fStage: 3, bStage: 7, bMul: "×(+1)" },
        { from: "y",  to: "e",  fStage: 3, bStage: 7, bMul: "×(−1)" },
        { from: "e",  to: "L",  fStage: 4, bStage: 6, bMul: `×2·err (${fmt(2 * d.e)})` },
      ];

      const boxW = Math.min(92, W * 0.135);
      const boxH = Math.min(54, H * 0.24);

      // Draw edges first
      edges.forEach((ed) => {
        const a = nodes[ed.from], b = nodes[ed.to];
        const fwdOn = stage >= ed.fStage;
        const bwdOn = stage >= ed.bStage;
        const isActiveBwd = stage === ed.bStage;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(a.x + boxW * 0.45, a.y);
        ctx.lineTo(b.x - boxW * 0.45, b.y);
        ctx.strokeStyle = bwdOn ? C.e : (fwdOn ? "#0d9488" : "rgba(24,24,27,0.16)");
        ctx.lineWidth = isActiveBwd ? 3.2 : (bwdOn || fwdOn ? 2.3 : 1.6);
        ctx.stroke();

        // Direction arrowhead (forward -> or backward <-)
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const dirAng = bwdOn ? ang + Math.PI : ang;
        ctx.fillStyle = bwdOn ? C.e : (fwdOn ? "#0d9488" : "rgba(24,24,27,0.22)");
        ctx.beginPath();
        ctx.moveTo(mx + Math.cos(dirAng) * 6, my + Math.sin(dirAng) * 6);
        ctx.lineTo(mx + Math.cos(dirAng + 2.4) * 6, my + Math.sin(dirAng + 2.4) * 6);
        ctx.lineTo(mx + Math.cos(dirAng - 2.4) * 6, my + Math.sin(dirAng - 2.4) * 6);
        ctx.closePath();
        ctx.fill();

        // Local derivative pill during backward pass
        if (bwdOn) {
          ctx.font = "700 10.5px 'JetBrains Mono', monospace";
          const tw = ctx.measureText(ed.bMul).width + 10;
          ctx.fillStyle = isActiveBwd ? "#ffe4e6" : "#fff1f2";
          ctx.strokeStyle = C.e;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(mx - tw / 2, my - 22, tw, 17, 5);
          else ctx.rect(mx - tw / 2, my - 22, tw, 17);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#be123c";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(ed.bMul, mx, my - 13.5);
        }
        ctx.restore();
      });

      // Draw nodes
      Object.values(nodes).forEach((n) => {
        const fwdDone = stage >= n.fStage;
        const bwdDone = stage >= n.bStage;
        const activeNow = (stage > 0 && stage === n.fStage) || stage === n.bStage;

        ctx.save();
        const x0 = n.x - boxW / 2;
        const y0 = n.y - boxH / 2;

        // Glow ring if active step
        if (activeNow) {
          ctx.shadowColor = stage >= 5 ? "rgba(225,29,72,0.35)" : "rgba(13,148,136,0.35)";
          ctx.shadowBlur = 12;
        }
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = bwdDone ? C.e : (fwdDone ? n.col : "rgba(24,24,27,0.2)");
        ctx.lineWidth = activeNow ? 2.8 : 1.8;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x0, y0, boxW, boxH, 10);
        else ctx.rect(x0, y0, boxW, boxH);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Top header: variable name & op badge
        ctx.fillStyle = n.col;
        ctx.font = "800 12px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText(n.op ? `${n.label} (${n.op})` : n.label, x0 + 8, y0 + 5);

        // Forward value
        ctx.fillStyle = fwdDone ? C.ink : "#a1a1aa";
        ctx.font = "700 11.5px 'JetBrains Mono', monospace";
        ctx.fillText(fwdDone ? `val: ${fmt(n.val)}` : "val: ?", x0 + 8, y0 + 21);

        // Backward gradient
        ctx.fillStyle = bwdDone ? C.e : "#d4d4d8";
        ctx.font = "700 11px 'JetBrains Mono', monospace";
        ctx.fillText(bwdDone ? `grad:${fmt(n.grad)}` : "grad: —", x0 + 8, y0 + 36);
      });

      msg.className = stage >= 5 ? "stat-chip warn" : (stage === 4 ? "stat-chip good" : "stat-chip");
      msg.innerHTML = stageMessage(stage, d);
    }

    function animateRange(fromStage, toStage) {
      stop();
      stage = fromStage;
      draw();
      timer = setInterval(() => {
        if (stage >= toStage) { stop(); return; }
        stage++;
        draw();
      }, 480);
    }

    btnFwd.onclick = () => animateRange(1, 4);
    btnBwd.onclick = () => animateRange(stage < 4 ? 4 : 5, 9);
    btnStep.onclick = () => {
      stop();
      stage = stage >= 9 ? 0 : stage + 1;
      draw();
    };
    btnRst.onclick = () => { stop(); stage = 0; draw(); };

    [sw, sx, sb, sy].forEach((el) => el.addEventListener("input", () => { stop(); draw(); }));
    resizers.push(draw);
    draw();
  }

  document.addEventListener("aim:ready", () => {
    initSlide3();
    initSlide4();
    initSlide6();
  });
})();
