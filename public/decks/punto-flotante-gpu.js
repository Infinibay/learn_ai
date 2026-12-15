// Interactive bit-layout visualizer for FP32, FP16, BF16, FP8
(function () {
  function init() {
    const btns = document.querySelectorAll("#flt-btns button");
    const title = document.getElementById("flt-title");
    const bitsEl = document.getElementById("flt-bits");
    const desc = document.getElementById("flt-desc");
    if (!btns.length || !bitsEl) return;

    const FMTS = {
      fp32: {
        name: "FP32 — 1 Signo · 8 Exponente · 23 Mantisa",
        e: 8, m: 23,
        info: '<div class="tag">✅ Estándar de oro (lento, pesado)</div>Rango gigante hasta ±3.4×10³⁸ y ~7 dígitos decimales. Ideal para acumular pesos maestros, pérdidas y RoPE.',
      },
      fp16: {
        name: "FP16 — 1 Signo · 5 Exponente · 10 Mantisa",
        e: 5, m: 10,
        info: '<div class="tag" style="color:#be123c">⚠️ Peligro de overflow!</div>Con solo 5 bits de exponente, el número máximo es apenas <b>65.504</b>. Cualquier gradiente grande se vuelve <code>inf → NaN</code> (exige GradScaler).',
      },
      bf16: {
        name: "BF16 (Brain Float 16) — 1 Signo · 8 Exponente · 7 Mantisa",
        e: 8, m: 7,
        info: '<div class="tag">🚀 Rey del entrenamiento de LLMs</div>Conserva exactamente los <b>8 bits de exponente de FP32</b> (mismo rango ±3.4×10³⁸!): nunca hace overflow y corre 2×–4× más rápido!',
      },
      fp8: {
        name: "FP8 (E4M3) — 1 Signo · 4 Exponente · 3 Mantisa",
        e: 4, m: 3,
        info: '<div class="tag">⚡ Frontera Hopper / Blackwell</div>Solo 1 byte por número (máximo 448). Exige guardar factores de escala dinámicos por tensor o por bloque de 16–32 floats.',
      },
    };

    function render(key) {
      const f = FMTS[key];
      title.textContent = f.name;
      let html = '<span class="bit-box bit-s">S</span>';
      for (let i = 0; i < f.e; i++) html += '<span class="bit-box bit-e">E</span>';
      for (let i = 0; i < f.m; i++) html += '<span class="bit-box bit-m">M</span>';
      bitsEl.innerHTML = html;
      desc.innerHTML = f.info;
    }

    btns.forEach((b) => {
      b.onclick = () => {
        btns.forEach((x) => x.classList.remove("primary"));
        b.classList.add("primary");
        render(b.dataset.fmt);
      };
    });
    render("fp32");
  }
  document.addEventListener("aim:ready", init);
})();
