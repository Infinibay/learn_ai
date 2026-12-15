// Interactive comparison of BatchNorm, LayerNorm, RMSNorm, QK-Norm
(function () {
  function init() {
    const btns = document.querySelectorAll("#norm-btns button");
    const desc = document.getElementById("norm-desc");
    const form = document.getElementById("norm-formula");
    const code = document.getElementById("norm-code");
    if (!btns.length || !desc) return;

    const DATA = {
      bn: {
        desc: '<div class="tag">📦 BatchNorm (Visión / CNNs)</div>Promedia <b>entre distintas fotos del batch</b> para cada canal. Genial en imágenes, pero problemático en LLMs porque depende del tamaño de batch y largos variables.',
        form: 'y = γ · (x − μ_batch) / √(σ²_batch + ε) + β',
        code: 'bn = nn.BatchNorm2d(num_features=64)\ny = bn(img_batch)   # usa media/var del batch',
      },
      ln: {
        desc: '<div class="tag">🧩 LayerNorm (Transformer 2017 / GPT-2)</div>Normaliza <b>adentro de cada token solo</b> (sobre sus D rasgos). Totalmente independiente del batch y del largo de frase!',
        form: 'y = γ · (x − μ_token) / √(σ²_token + ε) + β',
        code: 'ln = nn.LayerNorm(normalized_shape=768)\ny = ln(x)           # cada token se normaliza solo',
      },
      rms: {
        desc: '<div class="tag">🚀 RMSNorm (Llama, Qwen, Gemini, red/)</div>Igual que LayerNorm pero <b>NO resta la media</b>: solo divide por la raíz del promedio de cuadrados (RMS). 15–30% más rápido e igual de estable!',
        form: 'y = γ · x / √(mean(x²) + ε)',
        code: 'rms = nn.RMSNorm(normalized_shape=768)\ny = rms(x)          # más simple, más rápido, estándar 2025–2026!',
      },
      qk: {
        desc: '<div class="tag">🛡️ QK-Norm (estabilidad de Atención)</div>Aplica RMSNorm a <b>Q y K justo antes de Q @ Kᵀ</b>. Impide que los logits de atención exploten a +1000 en entrenamientos gigantes o contextos largos!',
        form: 'scores = RMSNorm(Q) @ RMSNorm(K)ᵀ / √d_k',
        code: 'q = self.q_norm(q)\nk = self.k_norm(k)\nout = F.scaled_dot_product_attention(q, k, v, is_causal=True)',
      },
    };

    function render(key) {
      const d = DATA[key];
      desc.innerHTML = d.desc;
      form.textContent = d.form;
      code.textContent = d.code;
    }

    btns.forEach((b) => {
      b.onclick = () => {
        btns.forEach((x) => x.classList.remove("primary"));
        b.classList.add("primary");
        render(b.dataset.n);
      };
    });
    render("bn");
  }
  document.addEventListener("aim:ready", init);
})();
