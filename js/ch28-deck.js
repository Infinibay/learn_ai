// Interactive widgets for Chapter 17: Softmax: de puntajes a probabilidades
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  function stableSoftmax(logits, temp) {
    const scaled = logits.map((z) => z / temp);
    const m = Math.max(...scaled);
    const exps = scaled.map((s) => Math.exp(s - m));
    const total = exps.reduce((a, b) => a + b, 0);
    return exps.map((e) => e / total);
  }

  // ============ SLIDE 4: Softmax + Temperature Interactive Studio ============
  function initSlide4() {
    const cv = document.getElementById("c17-s4-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 4, ymin: 0, ymax: 1, pad: { l: 28, r: 16, t: 22, b: 30 }, aspect: 0.56 });

    const words = ["techo", "árbol", "auto", "luna"];
    const cols = [C.y, C.x, C.w, C.b];
    const sliders = [0, 1, 2, 3].map((i) => document.getElementById(`c17-z${i}`));
    const outs = [0, 1, 2, 3].map((i) => document.getElementById(`c17-z${i}-out`));
    const st = document.getElementById("c17-t");
    const ot = document.getElementById("c17-t-out");
    const out = document.getElementById("c17-s4-out");
    const presetBtns = Array.from(document.querySelectorAll("[data-temp]"));

    function draw() {
      const logits = sliders.map((s, i) => {
        const v = +s.value;
        outs[i].textContent = v.toFixed(1);
        return v;
      });
      const T = +st.value;
      ot.textContent = T.toFixed(2);

      const probs = stableSoftmax(logits, T);
      p.bars(words, probs, cols, 1.05);

      const maxP = Math.max(...probs);
      const winI = probs.indexOf(maxP);
      const sumP = probs.reduce((a, b) => a + b, 0);

      let regime = "⚖️ Balanceado";
      if (T <= 0.35) regime = "🧊 Casi argmax (determinista)";
      else if (T >= 1.7) regime = "🔥 Muy plano (creativo / azaroso)";

      out.innerHTML = `<span class="stat-chip good">Ganador: <b>"${words[winI]}"</b> (${(maxP * 100).toFixed(1)}%)</span>
        <span class="stat-chip">Σ probs = <b>${sumP.toFixed(3)}</b></span>
        <span class="stat-chip">${regime}</span>`;
    }

    sliders.forEach((s) => s.addEventListener("input", draw));
    st.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("primary"));
      draw();
    });
    presetBtns.forEach((b) => {
      b.onclick = () => {
        st.value = b.dataset.temp;
        presetBtns.forEach((x) => x.classList.toggle("primary", x === b));
        draw();
      };
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 8: Null-Sink Logit inside Softmax ============
  function initSlide8() {
    const cv = document.getElementById("c17-s8-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 4, ymin: 0, ymax: 1, pad: { l: 28, r: 16, t: 24, b: 30 }, aspect: 0.56 });

    const sSim = document.getElementById("c17-s8-sim"), oSim = document.getElementById("c17-s8-sim-out");
    const sTh = document.getElementById("c17-s8-th"), oTh = document.getElementById("c17-s8-th-out");
    const sTau = document.getElementById("c17-s8-tau"), oTau = document.getElementById("c17-s8-tau-out");
    const out = document.getElementById("c17-s8-out");
    const presetBtns = Array.from(document.querySelectorAll("[data-null-preset]"));

    const labels = ["Null-Sink", "Slot 1", "Slot 2", "Slot 3"];
    const cols = [C.e, C.y, C.x, C.w];

    function draw() {
      const sim1 = +sSim.value;
      const th = +sTh.value;
      const tauInv = +sTau.value;
      oSim.textContent = sim1.toFixed(2);
      oTh.textContent = th.toFixed(2);
      oTau.textContent = tauInv.toFixed(0);

      const sims = [sim1, 0.11, -0.04];
      const logits = [th * tauInv, ...sims.map((s) => s * tauInv)];
      const probs = stableSoftmax(logits, 1.0);
      const alphaNull = probs[0];
      const evidence = Math.max(0, Math.min(1, 1.0 - alphaNull));

      p.bars(labels, probs, cols, 1.08);
      p.label(`z_null = ${(th * tauInv).toFixed(1)} vs z₁ = ${(sim1 * tauInv).toFixed(1)}`, p.pad.l + 4, 15, C.text, "left", 11);

      const cls = alphaNull > 0.5 ? "warn" : "good";
      const status = alphaNull > 0.5 ? "🚫 Abstención (descarta ruido)" : "✅ Evidencia real aceptada";
      out.innerHTML = `<span class="stat-chip ${cls}">α_null = <b>${(alphaNull * 100).toFixed(1)}%</b></span>
        <span class="stat-chip good">evidence = 1 − α_null = <b>${(evidence * 100).toFixed(1)}%</b></span>
        <span class="stat-chip">${status}</span>`;
    }

    function onSlideInput() {
      presetBtns.forEach((b) => b.classList.remove("primary"));
      draw();
    }
    sSim.addEventListener("input", onSlideInput);
    sTh.addEventListener("input", onSlideInput);
    sTau.addEventListener("input", onSlideInput);

    presetBtns.forEach((b) => {
      b.onclick = () => {
        if (b.dataset.nullPreset === "wrong") {
          sSim.value = "0.18"; sTh.value = "0.50"; sTau.value = "12";
        } else {
          sSim.value = "0.82"; sTh.value = "0.50"; sTau.value = "12";
        }
        presetBtns.forEach((x) => x.classList.toggle("primary", x === b));
        draw();
      };
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-3");
    linkSymbols("#slide-7");
    initSlide4();
    initSlide8();
  });
})();
