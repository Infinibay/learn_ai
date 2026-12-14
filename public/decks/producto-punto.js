// Interactive widgets for Chapter 07: Producto punto y similitud
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  // ============ SLIDE 3: 360-degree Dot Product Playground ============
  function initSlide3() {
    const cv = document.getElementById("c7-s3-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -3.2, xmax: 3.2, ymin: -2.6, ymax: 2.6, xlabel: "x₁", ylabel: "x₂", aspect: 0.72 });
    const slider = document.getElementById("c7-s3-ang");
    const angOut = document.getElementById("c7-s3-ang-out");
    const stats = document.getElementById("c7-s3-stats");
    const btns = document.querySelectorAll("#slide-3 [data-ang]");

    const A = [2.2, 0.0];
    const B_LEN = 2.0;
    let deg = 90;
    let dragging = false;

    function draw() {
      angOut.textContent = `${Math.round(deg)}°`;
      const rad = (deg * Math.PI) / 180;
      const B = [B_LEN * Math.cos(rad), B_LEN * Math.sin(rad)];
      const dot = A[0] * B[0] + A[1] * B[1];
      const cos = Math.cos(rad);
      const projX = B[0];

      p.clear();
      p.axes(1, 1);

      p.clip((c) => {
        c.strokeStyle = "rgba(124,58,237,0.16)";
        c.lineWidth = 1.5;
        c.setLineDash([4, 4]);
        const rx = Math.abs(p.X(B_LEN) - p.X(0));
        const ry = Math.abs(p.Y(0) - p.Y(B_LEN));
        c.beginPath();
        c.ellipse(p.X(0), p.Y(0), rx, ry, 0, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);

        const arcR = 30;
        c.strokeStyle = C.w;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(p.X(0), p.Y(0), arcR, 0, -rad, true);
        c.stroke();
      });

      const projCol = Math.abs(dot) < 0.12 ? C.w : dot > 0 ? C.y : C.e;
      p.segment(B[0], B[1], projX, 0, "rgba(24,24,27,0.28)", 1.6, [4, 3]);
      if (Math.abs(projX) > 0.08) {
        p.segment(0, 0, projX, 0, projCol, 5.5);
      }

      p.arrow(0, 0, A[0], A[1], C.x, 3.2);
      p.arrow(0, 0, B[0], B[1], C.b, 3.2);
      p.dot(B[0], B[1], C.b, 7.5);

      p.label("a", p.X(A[0]) + 8, p.Y(A[1]) + 4, C.x, "left", 13);
      p.label("b", p.X(B[0]) + (B[0] >= 0 ? 10 : -14), p.Y(B[1]) + (B[1] >= 0 ? -8 : 14), C.b, "left", 13);

      const badge = Math.abs(dot) < 0.12
        ? `<span class="stat-chip">🟡 <b>Perpendiculares (0)</b></span>`
        : dot > 0
        ? `<span class="stat-chip good">🟢 <b>Alineados (+)</b></span>`
        : `<span class="stat-chip warn">🔴 <b>Opuestos (−)</b></span>`;

      stats.innerHTML = `<span class="stat-chip">a · b = <b>${dot.toFixed(2)}</b></span>
        <span class="stat-chip">cos(θ) = <b>${cos.toFixed(2)}</b></span>
        ${badge}`;
    }

    slider.addEventListener("input", () => {
      deg = +slider.value;
      btns.forEach((b) => b.classList.remove("primary"));
      draw();
    });
    btns.forEach((b) => {
      b.onclick = () => {
        btns.forEach((x) => x.classList.remove("primary"));
        b.classList.add("primary");
        deg = +b.dataset.ang;
        slider.value = deg;
        draw();
      };
    });

    function setAngleFromEvent(e) {
      const r = cv.getBoundingClientRect();
      const mx = p.invX(e.clientX - r.left);
      const my = p.invY(e.clientY - r.top);
      let a = (Math.atan2(my, mx) * 180) / Math.PI;
      if (a < 0) a += 360;
      deg = Math.round(a);
      slider.value = deg;
      btns.forEach((b) => b.classList.remove("primary"));
      draw();
    }
    cv.addEventListener("pointerdown", (e) => { dragging = true; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; setAngleFromEvent(e); });
    cv.addEventListener("pointermove", (e) => { if (dragging) setAngleFromEvent(e); });
    const stop = () => { dragging = false; cv.style.cursor = "grab"; };
    cv.addEventListener("pointerup", stop);
    cv.addEventListener("pointercancel", stop);

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 5: Dot Product vs Cosine Similarity (Length Scaling) ============
  function initSlide5() {
    const cv = document.getElementById("c7-s5-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -3.8, xmax: 4.0, ymin: -1.0, ymax: 3.8, xlabel: "x₁", ylabel: "x₂", aspect: 0.62 });
    const sLen = document.getElementById("c7-s5-len");
    const sAng = document.getElementById("c7-s5-ang");
    const oLen = document.getElementById("c7-s5-len-out");
    const oAng = document.getElementById("c7-s5-ang-out");
    const stats = document.getElementById("c7-s5-stats");

    const A = [2.0, 0.0];

    function draw() {
      const len = +sLen.value;
      const deg = +sAng.value;
      oLen.textContent = `${len.toFixed(1)}×`;
      oAng.textContent = `${deg}°`;
      const rad = (deg * Math.PI) / 180;
      const B = [len * Math.cos(rad), len * Math.sin(rad)];
      const dot = A[0] * B[0] + A[1] * B[1];
      const cos = Math.cos(rad);

      p.clear();
      p.axes(1, 1);

      p.clip((c) => {
        c.strokeStyle = "rgba(5,150,105,0.28)";
        c.lineWidth = 1.5;
        c.setLineDash([4, 4]);
        const rx = Math.abs(p.X(1) - p.X(0));
        const ry = Math.abs(p.Y(0) - p.Y(1));
        c.beginPath();
        c.ellipse(p.X(0), p.Y(0), rx, ry, 0, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
      });

      p.arrow(0, 0, A[0], A[1], C.x, 3.0);
      p.arrow(0, 0, B[0], B[1], C.b, 3.0);
      p.arrow(0, 0, 1, 0, C.y, 3.4);
      p.arrow(0, 0, Math.cos(rad), Math.sin(rad), C.y, 3.4);

      p.label("a (largo 2)", p.X(A[0]) + 6, p.Y(A[1]) + 15, C.x, "left", 12);
      p.label(`b (largo ${len.toFixed(1)})`, p.X(B[0]) + 8, p.Y(B[1]) - 6, C.b, "left", 12);

      stats.innerHTML = `<span class="stat-chip">a · b = <b>${dot.toFixed(2)}</b> <span style="color:var(--muted)">(cambia con el largo)</span></span>
        <span class="stat-chip good">cos(θ) = <b>${cos.toFixed(2)}</b> <span style="color:var(--muted)">(inmune al largo)</span></span>`;
    }

    sLen.addEventListener("input", draw);
    sAng.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 6: Welch Bound & NTM Content-Based Addressing ============
  function initSlide6Welch() {
    const cv = document.getElementById("c7-s6-welch-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 512, ymin: 0, ymax: 0.55, pad: { l: 46, r: 16, t: 24, b: 36 }, xlabel: "Claves N", ylabel: "Cota Welch", aspect: 0.58 });
    const dSlider = document.getElementById("c7-s6-d");
    const nSlider = document.getElementById("c7-s6-n");
    const dOut = document.getElementById("c7-s6-d-out");
    const nOut = document.getElementById("c7-s6-n-out");
    const stats = document.getElementById("c7-s6-welch-stats");
    const btns = Array.from(document.querySelectorAll("#c7-s6-presets [data-d]"));

    function welch(N, d) {
      if (N <= d || N <= 1) return 0;
      return Math.sqrt((N - d) / (d * (N - 1)));
    }

    function draw() {
      const d = +dSlider.value;
      const N = +nSlider.value;
      dOut.textContent = d;
      nOut.textContent = N;

      const wVal = welch(N, d);
      const asym = 1 / Math.sqrt(d);

      p.resize();
      p.clear();
      p.axes(128, 0.1);

      // Horizontal asymptote 1 / sqrt(d)
      if (asym <= p.ymax) {
        p.segment(0, asym, 512, asym, "rgba(5,150,105,0.55)", 1.8, [5, 4]);
        p.label(`1/√d = ${asym.toFixed(3)}`, p.X(504), p.Y(asym) - 6, C.y, "right", 11);
      }

      // Welch bound curve as N varies for fixed d
      p.curve((x) => {
        const w = welch(Math.max(2, x), d);
        return Math.min(p.ymax, w);
      }, C.x, 2.8);

      // Exact N=d vertical marker
      if (d <= 512) {
        p.segment(d, 0, d, p.ymax * 0.9, "rgba(217,119,6,0.35)", 1.4, [3, 3]);
        p.label(`N=d=${d}`, p.X(d) + 4, p.pad.t + 14, C.w, "left", 10.5);
      }

      // Current (N, welch) dot
      const yDot = Math.min(p.ymax, wVal);
      p.dot(N, yDot, wVal === 0 ? C.y : C.e, 7);
      p.label(`(${N}, ${wVal.toFixed(3)})`, p.X(N) + (N > 360 ? -10 : 10), p.Y(yDot) - 8, wVal === 0 ? C.y : C.e, N > 360 ? "right" : "left", 11.5);

      const chip = wVal === 0
        ? `<span class="stat-chip good">N ≤ d: caben ortogonales exactos (0 interferencia)</span>`
        : `<span class="stat-chip warn">Piso Welch: ≥ <b>${wVal.toFixed(4)}</b> (vs 1/√d = ${asym.toFixed(4)})</span>`;
      stats.innerHTML = chip + `<span class="stat-chip">d=${d}, N=${N}</span>`;
    }

    dSlider.addEventListener("input", () => {
      btns.forEach((b) => b.classList.remove("primary"));
      draw();
    });
    nSlider.addEventListener("input", () => {
      btns.forEach((b) => b.classList.remove("primary"));
      draw();
    });
    btns.forEach((b) => {
      b.onclick = () => {
        dSlider.value = b.dataset.d;
        nSlider.value = b.dataset.n;
        btns.forEach((x) => x.classList.toggle("primary", x === b));
        draw();
      };
    });

    resizers.push(draw);
    draw();
  }

  // ============ SLIDE 7: Word Vector Arithmetic ("rey - hombre + mujer ≈ reina") ============
  function initSlide7() {
    const cv = document.getElementById("c7-s7-canvas");
    if (!cv) return;
    const p = new Plot(cv, { xmin: -0.6, xmax: 4.8, ymin: -0.4, ymax: 4.2, xlabel: "eje semántico 1", ylabel: "eje semántico 2", aspect: 0.72 });
    const stats = document.getElementById("c7-s7-stats");
    const btns = document.querySelectorAll("#slide-8 [data-ana]");

    const CASES = [
      {
        a: { name: "rey",    v: [1.4, 3.2] },
        b: { name: "hombre", v: [1.2, 1.1] },
        c: { name: "mujer",  v: [3.5, 1.3] },
        target: { name: "reina", v: [3.7, 3.4] },
        others: [
          { name: "príncipe", v: [1.9, 2.7] },
          { name: "niña",     v: [3.3, 0.5] },
        ],
        axisX: "masculino → femenino",
        axisY: "común → realeza",
      },
      {
        a: { name: "París",        v: [1.3, 3.3] },
        b: { name: "Francia",      v: [1.1, 1.1] },
        c: { name: "Argentina",    v: [3.6, 1.2] },
        target: { name: "Buenos Aires", v: [3.8, 3.4] },
        others: [
          { name: "Madrid", v: [2.2, 3.1] },
          { name: "Córdoba", v: [3.2, 2.4] },
        ],
        axisX: "Europa → Sudamérica",
        axisY: "país → capital",
      },
      {
        a: { name: "programar", v: [1.2, 3.2] },
        b: { name: "código",    v: [1.0, 1.0] },
        c: { name: "pincel",    v: [3.5, 1.1] },
        target: { name: "pintar", v: [3.7, 3.3] },
        others: [
          { name: "diseñar", v: [2.8, 2.7] },
          { name: "teclado", v: [1.6, 0.6] },
        ],
        axisX: "software → arte",
        axisY: "herramienta → verbo",
      },
    ];

    let cur = 0;

    function cosSim(u, v) {
      const d = u[0] * v[0] + u[1] * v[1];
      return d / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]));
    }

    function draw() {
      const cs = CASES[cur];
      p.xlabel = cs.axisX;
      p.ylabel = cs.axisY;
      p.clear();
      p.axes(1, 1);

      const res = [
        cs.a.v[0] - cs.b.v[0] + cs.c.v[0],
        cs.a.v[1] - cs.b.v[1] + cs.c.v[1],
      ];

      p.arrow(cs.b.v[0], cs.b.v[1], cs.c.v[0], cs.c.v[1], C.b, 2.4);
      p.arrow(cs.a.v[0], cs.a.v[1], res[0], res[1], C.w, 2.8);
      p.segment(cs.b.v[0], cs.b.v[1], cs.a.v[0], cs.a.v[1], "rgba(24,24,27,0.22)", 1.5, [4, 4]);
      p.segment(cs.c.v[0], cs.c.v[1], res[0], res[1], "rgba(24,24,27,0.22)", 1.5, [4, 4]);

      cs.others.forEach((o) => {
        p.dot(o.v[0], o.v[1], "#a1a1aa", 5);
        p.label(o.name, p.X(o.v[0]), p.Y(o.v[1]) - 9, "#71717a", "center", 11);
      });

      p.dot(cs.a.v[0], cs.a.v[1], C.x, 7);
      p.label(cs.a.name, p.X(cs.a.v[0]), p.Y(cs.a.v[1]) - 11, C.x, "center", 12.5);

      p.dot(cs.b.v[0], cs.b.v[1], C.b, 7);
      p.label(cs.b.name, p.X(cs.b.v[0]), p.Y(cs.b.v[1]) + 17, C.b, "center", 12.5);

      p.dot(cs.c.v[0], cs.c.v[1], C.b, 7);
      p.label(cs.c.name, p.X(cs.c.v[0]), p.Y(cs.c.v[1]) + 17, C.b, "center", 12.5);

      p.dot(cs.target.v[0], cs.target.v[1], C.y, 9);
      p.dot(res[0], res[1], C.w, 5);
      p.label(`★ ${cs.target.name}`, p.X(cs.target.v[0]), p.Y(cs.target.v[1]) - 13, C.y, "center", 13.5);

      const simTarget = cosSim(res, cs.target.v);
      const simOther = cosSim(res, cs.others[0].v);
      stats.innerHTML = `<span class="stat-chip good">Vecino más cercano: <b>${cs.target.name}</b> (cos = ${simTarget.toFixed(3)})</span>
        <span class="stat-chip">2° lugar: ${cs.others[0].name} (cos = ${simOther.toFixed(3)})</span>`;
    }

    btns.forEach((b) => {
      b.onclick = () => {
        btns.forEach((x) => x.classList.remove("primary"));
        b.classList.add("primary");
        cur = +b.dataset.ana;
        draw();
      };
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 8: Mini LLM Attention Bar Chart ============
  function initSlide8() {
    const cv = document.getElementById("c7-s8-canvas");
    const wordRow = document.getElementById("c7-s8-words");
    const stats = document.getElementById("c7-s8-stats");
    if (!cv || !wordRow) return;

    const p = new Plot(cv, { pad: { l: 24, r: 16, t: 24, b: 30 }, aspect: 0.56 });
    const TOKENS = ["El", "gato", "negro", "durmió", "en", "la", "alfombra", "estaba", "cansado"];

    // Pesos porcentuales normalizados (suman 100%; la fórmula de conversión viene en Cap. 17)
    const ATTN = {
      estaba:  [0.03, 0.58, 0.10, 0.08, 0.02, 0.02, 0.05, 0.04, 0.08],
      cansado: [0.02, 0.49, 0.06, 0.21, 0.01, 0.01, 0.04, 0.11, 0.05],
      negro:   [0.08, 0.68, 0.06, 0.04, 0.02, 0.02, 0.05, 0.02, 0.03],
      durmió:  [0.04, 0.42, 0.05, 0.07, 0.06, 0.03, 0.24, 0.04, 0.05],
    };
    const QUERIES = ["estaba", "cansado", "negro", "durmió"];
    let curQ = "estaba";

    QUERIES.forEach((q) => {
      const b = document.createElement("button");
      b.className = "btn" + (q === curQ ? " primary" : "");
      b.textContent = `"${q}"`;
      b.onclick = () => {
        curQ = q;
        wordRow.querySelectorAll("button").forEach((x) => x.classList.remove("primary"));
        b.classList.add("primary");
        draw();
      };
      wordRow.appendChild(b);
    });

    function draw() {
      const weights = ATTN[curQ];
      const maxVal = Math.max(...weights);
      const bestIdx = weights.indexOf(maxVal);
      const colors = weights.map((v, i) => (i === bestIdx ? C.accent : v > 0.15 ? C.x : "#cbd5e1"));
      p.bars(TOKENS, weights, colors, 0.78);

      stats.innerHTML = `<span class="stat-chip good">Query <b>"${curQ}"</b> → mayor producto punto con <b>"${TOKENS[bestIdx]}"</b> (${(maxVal * 100).toFixed(0)}%)</span>`;
    }

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-2");
    initSlide3();
    initSlide5();
    initSlide6Welch();
    initSlide7();
    initSlide8();
  });
})();
