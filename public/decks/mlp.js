// Interactive widgets for Chapter 12: Una red completa: forward y backprop
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  const XOR_PTS = [
    { x: 0, y: 0, lbl: 0 },
    { x: 1, y: 1, lbl: 0 },
    { x: 0, y: 1, lbl: 1 },
    { x: 1, y: 0, lbl: 1 },
  ];

  // ============ SLIDE 3: Try to separate XOR with 1 straight line ============
  function initSlide3() {
    const cv = document.getElementById("c12-s3-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -0.35, xmax: 1.35, ymin: -0.35, ymax: 1.35, xlabel: "x₁", ylabel: "x₂", aspect: 0.68 });
    const sang = document.getElementById("c12-s3-ang"), oang = document.getElementById("c12-s3-ang-out");
    const sb = document.getElementById("c12-s3-b"), ob = document.getElementById("c12-s3-b-out");
    const status = document.getElementById("c12-s3-status");

    function draw() {
      const deg = +sang.value;
      const b = +sb.value;
      oang.textContent = deg + "°";
      ob.textContent = b.toFixed(2);

      const rad = (deg * Math.PI) / 180;
      const w1 = Math.cos(rad), w2 = Math.sin(rad);

      p.clear();

      // Shade positive half-plane softly
      p.clip((c) => {
        const res = 40;
        const dx = (p.xmax - p.xmin) / res;
        const dy = (p.ymax - p.ymin) / res;
        for (let i = 0; i < res; i++) {
          for (let j = 0; j < res; j++) {
            const x = p.xmin + (i + 0.5) * dx;
            const y = p.ymin + (j + 0.5) * dy;
            const s = w1 * x + w2 * y + b;
            c.fillStyle = s >= 0 ? "rgba(5,150,105,0.12)" : "rgba(225,29,72,0.10)";
            const px = p.X(p.xmin + i * dx);
            const py = p.Y(p.ymin + (j + 1) * dy);
            const pw = p.X(p.xmin + (i + 1) * dx) - px + 0.6;
            const ph = p.Y(p.ymin + j * dy) - py + 0.6;
            c.fillRect(px, py, pw, ph);
          }
        }
      });

      p.axes(0.5, 0.5);

      // Decision line w1*x + w2*y + b = 0
      p.clip((c) => {
        c.strokeStyle = C.w;
        c.lineWidth = 3;
        c.beginPath();
        if (Math.abs(w2) > 0.05) {
          const yA = (-w1 * p.xmin - b) / w2;
          const yB = (-w1 * p.xmax - b) / w2;
          c.moveTo(p.X(p.xmin), p.Y(yA));
          c.lineTo(p.X(p.xmax), p.Y(yB));
        } else {
          const x0 = -b / w1;
          c.moveTo(p.X(x0), p.Y(p.ymin));
          c.lineTo(p.X(x0), p.Y(p.ymax));
        }
        c.stroke();
      });

      let correct = 0;
      XOR_PTS.forEach((pt) => {
        const pred = w1 * pt.x + w2 * pt.y + b >= 0 ? 1 : 0;
        if (pred === pt.lbl) correct++;
        p.dot(pt.x, pt.y, pt.lbl === 1 ? C.y : C.e, 10);
        p.label(pt.lbl === 1 ? "1" : "0", p.X(pt.x), p.Y(pt.y) + 4, "#ffffff", "center", 12);
      });

      status.className = "stat-chip warn";
      status.innerHTML = `Aciertos con 1 recta: <b>${correct} / 4</b> (${correct * 25}%). Por más que la muevas, ¡nunca llega a 4/4!`;
    }

    sang.addEventListener("input", draw);
    sb.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 4: Live 2-layer MLP solving XOR ============
  function initSlide4() {
    const cv = document.getElementById("c12-s4-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -0.35, xmax: 1.35, ymin: -0.35, ymax: 1.35, xlabel: "x₁", ylabel: "x₂", aspect: 0.68 });
    const btnRun = document.getElementById("c12-s4-run");
    const btnStep = document.getElementById("c12-s4-step");
    const btnRst = document.getElementById("c12-s4-rst");
    const stats = document.getElementById("c12-s4-stats");

    const H = 6;
    const sig = (z) => 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, z))));
    let W1, b1, W2, b2, epoch, timer = null;

    function randn() {
      let u = 0, v = 0;
      while (u === 0) u = Math.random();
      while (v === 0) v = Math.random();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    }

    function initWeights() {
      stop();
      W1 = Array.from({ length: 2 }, () => Array.from({ length: H }, () => randn() * 1.1));
      b1 = Array.from({ length: H }, () => randn() * 0.3);
      W2 = Array.from({ length: H }, () => randn() * 1.1);
      b2 = 0;
      epoch = 0;
      draw();
    }

    function forwardOne(x1, x2) {
      const h = new Array(H);
      for (let j = 0; j < H; j++) {
        const z = x1 * W1[0][j] + x2 * W1[1][j] + b1[j];
        h[j] = Math.tanh(z);
      }
      let z2 = b2;
      for (let j = 0; j < H; j++) z2 += h[j] * W2[j];
      return { h, prob: sig(z2) };
    }

    function trainSteps(nSteps) {
      const lr = 0.35;
      for (let s = 0; s < nSteps; s++) {
        const dW1 = [new Array(H).fill(0), new Array(H).fill(0)];
        const db1 = new Array(H).fill(0);
        const dW2 = new Array(H).fill(0);
        let db2 = 0;

        for (let i = 0; i < 4; i++) {
          const { x, y, lbl } = XOR_PTS[i];
          const { h, prob } = forwardOne(x, y);
          // BCE gradient wrt z2 is simply (prob - lbl) / 4
          const dz2 = (prob - lbl) / 4;
          db2 += dz2;
          for (let j = 0; j < H; j++) {
            dW2[j] += dz2 * h[j];
            const dh = dz2 * W2[j];
            const dz1 = dh * (1 - h[j] * h[j]);
            db1[j] += dz1;
            dW1[0][j] += dz1 * x;
            dW1[1][j] += dz1 * y;
          }
        }

        b2 -= lr * db2;
        for (let j = 0; j < H; j++) {
          W2[j] -= lr * dW2[j];
          b1[j] -= lr * db1[j];
          W1[0][j] -= lr * dW1[0][j];
          W1[1][j] -= lr * dW1[1][j];
        }
        epoch++;
      }
    }

    function evaluate() {
      let loss = 0, acc = 0;
      for (let i = 0; i < 4; i++) {
        const { x, y, lbl } = XOR_PTS[i];
        const { prob } = forwardOne(x, y);
        const pc = Math.max(1e-6, Math.min(1 - 1e-6, prob));
        loss += -(lbl * Math.log(pc) + (1 - lbl) * Math.log(1 - pc));
        if ((prob >= 0.5 ? 1 : 0) === lbl) acc++;
      }
      return { loss: loss / 4, acc };
    }

    function draw() {
      p.clear();

      // Paint 2D probability heatmap
      p.clip((c) => {
        const res = 38;
        const dx = (p.xmax - p.xmin) / res;
        const dy = (p.ymax - p.ymin) / res;
        for (let i = 0; i < res; i++) {
          for (let j = 0; j < res; j++) {
            const x = p.xmin + (i + 0.5) * dx;
            const y = p.ymin + (j + 0.5) * dy;
            const { prob } = forwardOne(x, y);
            // Smooth blend from rose (0) -> neutral cream (0.5) -> emerald (1)
            let r, g, b, a;
            if (prob >= 0.5) {
              const t = (prob - 0.5) * 2;
              r = 5; g = 150; b = 105; a = 0.08 + 0.42 * t;
            } else {
              const t = (0.5 - prob) * 2;
              r = 225; g = 29; b = 72; a = 0.08 + 0.42 * t;
            }
            c.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
            const px = p.X(p.xmin + i * dx);
            const py = p.Y(p.ymin + (j + 1) * dy);
            const pw = p.X(p.xmin + (i + 1) * dx) - px + 0.8;
            const ph = p.Y(p.ymin + j * dy) - py + 0.8;
            c.fillRect(px, py, pw, ph);
          }
        }
      });

      p.axes(0.5, 0.5);

      XOR_PTS.forEach((pt) => {
        const { prob } = forwardOne(pt.x, pt.y);
        p.dot(pt.x, pt.y, pt.lbl === 1 ? C.y : C.e, 11);
        p.label(pt.lbl === 1 ? "1" : "0", p.X(pt.x), p.Y(pt.y) + 4, "#ffffff", "center", 12);
        p.label(`p=${prob.toFixed(2)}`, p.X(pt.x), p.Y(pt.y) - 16, C.ink, "center", 11);
      });

      const { loss, acc } = evaluate();
      const cls = acc === 4 && loss < 0.15 ? " good" : "";
      stats.innerHTML = `
        <span class="stat-chip">Época: <b>${epoch}</b></span>
        <span class="stat-chip">Loss: <b>${loss.toFixed(3)}</b></span>
        <span class="stat-chip${cls}">Aciertos: <b>${acc} / 4</b></span>`;
    }

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
      if (btnRun) btnRun.textContent = "▶ Entrenar MLP en XOR";
    }

    btnRun.onclick = () => {
      if (timer) return stop();
      btnRun.textContent = "⏸ Pausar";
      timer = setInterval(() => {
        trainSteps(15);
        draw();
        const { loss } = evaluate();
        if (loss < 0.02 || epoch >= 1200) stop();
      }, 45);
    };
    btnStep.onclick = () => { stop(); trainSteps(20); draw(); };
    btnRst.onclick = initWeights;
    resizers.push(() => { p.resize(); draw(); });
    initWeights();
  }

  // ============ SLIDE 6: Backprop visual pipeline ============
  function initSlide6() {
    const cv = document.getElementById("c12-s6-canvas");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const desc = document.getElementById("c12-s6-desc");
    const formEl = document.getElementById("c12-s6-formula");

    const STAGES = [
      {
        title: "1. El error le echa la culpa a la salida ŷ",
        text: "Arrancamos al final de todo: comparamos la predicción <code>ŷ</code> con el valor real <code>y</code>. Si nos pasamos por arriba, el gradiente es positivo y empuja <code>ŷ</code> hacia abajo.",
        formula: "dL/dŷ = 2·(ŷ − y) / N",
      },
      {
        title: "2. Repartir la culpa en la Capa 2 (W₂ y b₂)",
        text: "Multiplicamos <code>hᵀ (8,4) @ dL/dŷ (4,1) → (8,1)</code> para que coincida con el shape de <code>W₂</code>, y pasamos la culpa hacia atrás a <code>h</code> con <code>dL/dŷ (4,1) @ W₂ᵀ (1,8) → (4,8)</code>.",
        formula: "dW₂ = hᵀ · dL/dŷ   |   dL/dh = dL/dŷ · W₂ᵀ",
      },
      {
        title: "3. La compuerta ReLU filtra el gradiente",
        text: "Acá se usa el <code>z₁</code> guardado: si la neurona estaba encendida (<code>z₁ &gt; 0</code>), el gradiente pasa intacto (×1). Si estaba apagada (<code>z₁ ≤ 0</code>), se bloquea (×0).",
        formula: "dL/dz₁ = dL/dh ⊙ (z₁ > 0)",
      },
      {
        title: "4. Actualizar la Capa 1 (W₁ y b₁)",
        text: "Mismo truco de shapes: <code>xᵀ (2,4) @ dL/dz₁ (4,8) → (2,8)</code>, exacto como <code>W₁</code>. ¡Listo! Ya tenés todos los gradientes para que el optimizador actualice los pesos.",
        formula: "dW₁ = xᵀ · dL/dz₁   |   db₁ = sum(dL/dz₁)",
      },
    ];

    let active = 0;

    function draw() {
      const dpr = window.devicePixelRatio || 1;
      const W = cv.clientWidth || 500;
      const H = Math.round(W * 0.56);
      cv.style.height = H + "px";
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const nodes = [
        { label: "x", sub: "entrada", x: W * 0.10 },
        { label: "z₁", sub: "W₁x+b₁", x: W * 0.30 },
        { label: "h", sub: "ReLU", x: W * 0.50 },
        { label: "ŷ", sub: "W₂h+b₂", x: W * 0.70 },
        { label: "L", sub: "Loss", x: W * 0.90 },
      ];
      const cy = H * 0.44;
      const r = Math.min(28, W * 0.056);

      // Forward arrows (top, muted)
      ctx.strokeStyle = "rgba(24,24,27,0.22)";
      ctx.lineWidth = 2;
      for (let i = 0; i < nodes.length - 1; i++) {
        ctx.beginPath();
        ctx.moveTo(nodes[i].x + r + 3, cy - 8);
        ctx.lineTo(nodes[i + 1].x - r - 6, cy - 8);
        ctx.stroke();
      }
      ctx.fillStyle = C.text;
      ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Forward (guarda caché) →", W * 0.5, cy - r - 18);

      // Backward arrow highlighting current stage (from right to left)
      // Stage 0: L -> y_hat (idx 4 -> 3)
      // Stage 1: y_hat -> h (idx 3 -> 2)
      // Stage 2: h -> z1 (idx 2 -> 1)
      // Stage 3: z1 -> x (idx 1 -> 0)
      const fromIdx = 4 - active;
      const toIdx = 3 - active;

      for (let k = 0; k < 4; k++) {
        const a = 4 - k, b = 3 - k;
        const done = k <= active;
        const curr = k === active;
        ctx.strokeStyle = curr ? C.e : (done ? "rgba(225,29,72,0.45)" : "rgba(24,24,27,0.12)");
        ctx.lineWidth = curr ? 4 : 2.2;
        ctx.beginPath();
        ctx.moveTo(nodes[a].x - r - 4, cy + 12);
        ctx.lineTo(nodes[b].x + r + 6, cy + 12);
        ctx.stroke();

        // Arrowhead pointing left
        const hx = nodes[b].x + r + 6, hy = cy + 12;
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.moveTo(hx - 6, hy);
        ctx.lineTo(hx + 5, hy - 5);
        ctx.lineTo(hx + 5, hy + 5);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = C.e;
      ctx.font = "700 12px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText("← Backprop (propaga el gradiente)", W * 0.5, cy + r + 34);

      // Draw nodes
      nodes.forEach((n, idx) => {
        const isHi = idx === fromIdx || idx === toIdx;
        ctx.fillStyle = isHi ? "#fff1f2" : "#ffffff";
        ctx.strokeStyle = isHi ? C.e : "rgba(24,24,27,0.28)";
        ctx.lineWidth = isHi ? 3 : 1.8;
        ctx.beginPath();
        ctx.arc(n.x, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isHi ? C.e : C.ink;
        ctx.font = "700 15px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(n.label, n.x, cy + 5);

        ctx.fillStyle = C.text;
        ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(n.sub, n.x, cy + r + 16);
      });

      const st = STAGES[active];
      desc.innerHTML = `<div style="font-size:15px;font-weight:800;margin-bottom:4px">${st.title}</div>
        <p style="font-size:14px;color:var(--muted);margin:0">${st.text}</p>`;
      formEl.textContent = st.formula;
    }

    document.querySelectorAll("#c12-s6-btns [data-bp]").forEach((btn) => {
      btn.onclick = () => {
        active = +btn.dataset.bp;
        document.querySelectorAll("#c12-s6-btns button").forEach((b) => b.classList.remove("primary"));
        btn.classList.add("primary");
        draw();
      };
    });
    resizers.push(draw);
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-3");
    linkSymbols("#slide-8");
    linkSymbols("#slide-9");
    initSlide3();
    initSlide4();
    initSlide6();
  });
})();
