// Interactive widgets for Chapter 18: Entropía, cross-entropy y bits
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  function binaryEntropy(p) {
    if (p <= 0 || p >= 1) return 0;
    return -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
  }

  // ============ SLIDE 3: Binary Coin Entropy H(p) ============
  function initSlide3() {
    const cv = document.getElementById("c18-s3-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 1, ymin: 0, ymax: 1.15, xlabel: "p(cara)", ylabel: "H(p) [bits]", aspect: 0.56, pad: { l: 46, r: 16, t: 16, b: 32 } });
    const sp = document.getElementById("c18-s3-p");
    const op = document.getElementById("c18-s3-p-out");
    const out = document.getElementById("c18-s3-out");

    function draw() {
      const prob = +sp.value;
      const H = binaryEntropy(prob);
      op.textContent = prob.toFixed(2);

      p.clear(); p.axes(0.2, 0.25);
      p.segment(0.5, 0, 0.5, 1.0, "rgba(113,113,122,0.35)", 1.4, [4, 4]);
      p.curve(binaryEntropy, C.x, 3.0);
      p.segment(prob, 0, prob, H, "rgba(37,99,235,0.35)", 1.5, [4, 3]);
      p.dot(prob, H, C.w, 7.5);
      p.label("máx = 1 bit", p.X(0.52), p.Y(1.03), "#71717a", "left", 11);

      const cls = H > 0.9 ? "warn" : (H < 0.35 ? "good" : "");
      const desc = H > 0.9 ? "Máxima incertidumbre" : (H < 0.35 ? "Casi predecible" : "Incertidumbre media");
      out.innerHTML = `<span class="stat-chip">p = <b class="c-x">${prob.toFixed(2)}</b> · (1−p) = <b>${(1 - prob).toFixed(2)}</b></span>
        <span class="stat-chip ${cls}">H(p) = <b>${H.toFixed(3)} bits</b> (${desc})</span>`;
    }

    sp.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 5: Cross-Entropy (-ln p) & BPB (-log2 p) Lab ============
  function initSlide5() {
    const cv = document.getElementById("c18-s5-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 1, ymin: 0, ymax: 7.5, xlabel: "p (prob. al token real)", ylabel: "pérdida", aspect: 0.58, pad: { l: 44, r: 16, t: 16, b: 32 } });
    const sp = document.getElementById("c18-s5-p");
    const op = document.getElementById("c18-s5-p-out");
    const out = document.getElementById("c18-s5-out");
    const presetBtns = Array.from(document.querySelectorAll("[data-p]"));

    function draw() {
      const prob = +sp.value;
      op.textContent = prob.toFixed(3);

      const ceNats = -Math.log(prob);
      const bpb = -Math.log2(prob);
      const ppl = 1 / prob;

      p.clear(); p.axes(0.2, 1.5);
      p.curve((x) => (x > 0.002 ? -Math.log2(x) : NaN), C.y, 2.5, [6, 4]);
      p.curve((x) => (x > 0.002 ? -Math.log(x) : NaN), C.e, 3.0);

      p.segment(prob, 0, prob, Math.min(7.4, bpb), "rgba(225,29,72,0.35)", 1.5, [4, 3]);
      if (bpb <= 7.4) p.dot(prob, bpb, C.y, 6.5);
      if (ceNats <= 7.4) p.dot(prob, ceNats, C.e, 7.5);

      p.label("BPB = −log₂(p) [bits]", p.X(0.32), p.Y(2.25), C.y, "left", 11.5);
      p.label("CE Loss = −ln(p) [nats]", p.X(0.32), p.Y(0.85), C.e, "left", 11.5);

      const cls = prob < 0.08 ? "warn" : (prob > 0.65 ? "good" : "");
      out.innerHTML = `<span class="stat-chip ${cls}">CE Loss: <b>${ceNats.toFixed(2)} nats</b></span>
        <span class="stat-chip good">BPB: <b>${bpb.toFixed(2)} bits</b></span>
        <span class="stat-chip">Perplexity: <b>${ppl.toFixed(1)}</b></span>`;
    }

    sp.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("primary"));
      draw();
    });
    presetBtns.forEach((b) => {
      b.onclick = () => {
        sp.value = b.dataset.p;
        presetBtns.forEach((x) => x.classList.toggle("primary", x === b));
        draw();
      };
    });

    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  // ============ SLIDE 8: InfoNCE Contrastive Softmax Probabilities ============
  function initSlide8() {
    const cv = document.getElementById("c18-s8-canvas"); if (!cv) return;
    const p = new Plot(cv, { xmin: 0, xmax: 4, ymin: 0, ymax: 1, pad: { l: 28, r: 16, t: 24, b: 30 }, aspect: 0.56 });

    const sPos = document.getElementById("c18-s8-pos"), oPos = document.getElementById("c18-s8-pos-out");
    const sNeg = document.getElementById("c18-s8-neg"), oNeg = document.getElementById("c18-s8-neg-out");
    const sTau = document.getElementById("c18-s8-tau"), oTau = document.getElementById("c18-s8-tau-out");
    const out = document.getElementById("c18-s8-out");

    const labels = ["Positivo k+", "Distr. 1", "Distr. 2", "Distr. 3"];
    const cols = [C.y, C.e, C.w, C.b];

    function draw() {
      const simPos = +sPos.value;
      const simNeg = +sNeg.value;
      const tau = +sTau.value;
      oPos.textContent = simPos.toFixed(2);
      oNeg.textContent = simNeg.toFixed(2);
      oTau.textContent = tau.toFixed(2);

      const sims = [simPos, simNeg, simNeg * 0.85, simNeg * 0.7];
      const logits = sims.map((s) => s / tau);
      const m = Math.max(...logits);
      const exps = logits.map((z) => Math.exp(z - m));
      const sumE = exps.reduce((a, b) => a + b, 0);
      const probs = exps.map((e) => e / sumE);
      const pPos = Math.max(1e-9, probs[0]);
      const lossNce = -Math.log(pPos);

      p.bars(labels, probs, cols, 1.08);
      p.label(`logits = sim / τ (τ = ${tau.toFixed(2)})`, p.pad.l + 4, 15, C.text, "left", 11);

      const cls = lossNce > 1.0 ? "warn" : "good";
      out.innerHTML = `<span class="stat-chip ${cls}">InfoNCE Loss = <b>${lossNce.toFixed(3)} nats</b></span>
        <span class="stat-chip good">p₊ = <b>${(pPos * 100).toFixed(1)}%</b></span>
        <span class="stat-chip">negativos: <b>solo en denominador</b></span>`;
    }

    sPos.addEventListener("input", draw);
    sNeg.addEventListener("input", draw);
    sTau.addEventListener("input", draw);
    resizers.push(() => { p.resize(); draw(); });
    draw();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-4");
    linkSymbols("#slide-10");
    initSlide3();
    initSlide5();
    initSlide8();
  });
})();
