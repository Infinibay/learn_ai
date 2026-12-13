// Interactive widgets for Chapter 19: Texto como números: bytes, tokens y embeddings
(function () {
  const { Plot, C, linkSymbols } = window.AIMPlot;
  const resizers = [];
  window.addEventListener("resize", () => resizers.forEach((f) => f()));

  const PALETTE = [
    "#dbeafe", "#fef3c7", "#d1fae5", "#ede9fe", "#ffe4e6", "#cffafe", "#ffedd5"
  ];

  // Deterministic pseudo-vocab ID for simulated BPE chunks
  function fakeBpeId(chunk) {
    let h = 2166136261;
    for (let i = 0; i < chunk.length; i++) {
      h ^= chunk.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 256 + (Math.abs(h) % 49700);
  }

  // Educational BPE-like chunker for Spanish/English/Python
  const SUFFIXES = ["mente", "ción", "ando", "endo", "idad", "ista", "ing", "tion", "ed", "er"];
  function bpeChunks(text) {
    const raw = text.match(/\s?[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+|\s?\d+|\s?[^\sA-Za-zÁÉÍÓÚÜÑáéíóúüñ\d]/gu) || [];
    const out = [];
    for (const piece of raw) {
      const clean = piece.trim();
      if (clean.length >= 10) {
        let splitDone = false;
        for (const suf of SUFFIXES) {
          if (clean.toLowerCase().endsWith(suf) && clean.length > suf.length + 3) {
            const cut = piece.length - suf.length;
            out.push(piece.slice(0, cut), piece.slice(cut));
            splitDone = true;
            break;
          }
        }
        if (!splitDone) {
          const mid = Math.ceil(piece.length / 2);
          out.push(piece.slice(0, mid), piece.slice(mid));
        }
      } else {
        out.push(piece);
      }
    }
    return out;
  }

  function escHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // ============ SLIDE 5: Live Tokenizer Widget ============
  function initSlide5() {
    const input = document.getElementById("c19-s4-input");
    const bytesBox = document.getElementById("c19-s4-bytes");
    const subBox = document.getElementById("c19-s4-subwords");
    const bCount = document.getElementById("c19-s4-bcount");
    const sCount = document.getElementById("c19-s4-scount");
    const stats = document.getElementById("c19-s4-stats");
    if (!input || !bytesBox || !subBox) return;

    const encoder = new TextEncoder();

    function render() {
      const text = input.value || "";
      const chars = Array.from(text);
      let byteChips = "";
      let totalBytes = 0;

      chars.forEach((ch, ci) => {
        const b = encoder.encode(ch);
        const bg = PALETTE[ci % PALETTE.length];
        const multi = b.length > 1;
        for (let j = 0; j < b.length; j++) {
          totalBytes++;
          const label = ch === " " ? "␣" : (multi ? `${escHtml(ch)}[${j + 1}/${b.length}]` : escHtml(ch));
          const border = multi ? "border-color:#d97706" : "";
          byteChips += `<span class="tok-chip" style="background:${bg};${border}"><span class="txt">${label}</span><span class="id">${b[j]}</span></span>`;
        }
      });
      bytesBox.innerHTML = byteChips || `<span style="color:var(--muted);font-size:13px">Escribí algo arriba...</span>`;

      const chunks = bpeChunks(text);
      let subChips = "";
      chunks.forEach((ck, i) => {
        const bg = PALETTE[(i + 2) % PALETTE.length];
        const vis = escHtml(ck).replace(/ /g, "·");
        subChips += `<span class="tok-chip" style="background:${bg}"><span class="txt">${vis}</span><span class="id">${fakeBpeId(ck)}</span></span>`;
      });
      subBox.innerHTML = subChips || `<span style="color:var(--muted);font-size:13px">Escribí algo arriba...</span>`;

      bCount.innerHTML = `Largo T = <b>${totalBytes}</b>`;
      sCount.innerHTML = `Largo T = <b>${chunks.length}</b>`;
      const ratio = chunks.length > 0 ? (totalBytes / chunks.length).toFixed(2) : "—";
      const phi = totalBytes > 0 ? (chunks.length / totalBytes).toFixed(2) : "—";
      stats.innerHTML = `
        <span class="stat-chip">Caracteres Unicode: <b>${chars.length}</b></span>
        <span class="stat-chip">Bytes UTF-8: <b class="c-x">${totalBytes}</b></span>
        <span class="stat-chip">Subwords BPE: <b class="c-w">${chunks.length}</b></span>
        <span class="stat-chip good">Fertilidad φ = <b>${phi}</b> (${ratio}× compresión)</span>`;
    }

    input.addEventListener("input", render);
    document.querySelectorAll("#slide-5 [data-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        input.value = btn.dataset.sample;
        render();
      });
    });
    render();
  }

  // ============ SLIDE 10: Interactive Embedding Table + 2D Map ============
  function initSlide10() {
    const tableEl = document.getElementById("c19-s7-table");
    const cv = document.getElementById("c19-s7-canvas");
    const simEl = document.getElementById("c19-s7-sim");
    const infoEl = document.getElementById("c19-s7-info");
    if (!tableEl || !cv) return;

    const TOKENS = [
      { id: 42,   word: "gato",   cat: "Animales", color: C.y,  vec: [ 0.88,  0.76, -0.20,  0.15, -0.60,  0.30], xy: [ 2.8,  2.4] },
      { id: 109,  word: "perro",  cat: "Animales", color: C.y,  vec: [ 0.84,  0.80, -0.15,  0.22, -0.55,  0.25], xy: [ 3.3,  1.8] },
      { id: 512,  word: "rey",    cat: "Realeza",  color: C.w,  vec: [-0.70,  0.65,  0.85, -0.10,  0.40,  0.50], xy: [-2.6,  2.6] },
      { id: 518,  word: "reina",  cat: "Realeza",  color: C.w,  vec: [-0.66,  0.70,  0.80, -0.14,  0.45,  0.44], xy: [-2.1,  3.1] },
      { id: 904,  word: "python", cat: "Código",   color: C.x,  vec: [ 0.15, -0.82,  0.10,  0.90,  0.72, -0.40], xy: [ 2.4, -2.5] },
      { id: 911,  word: "tensor", cat: "Código",   color: C.x,  vec: [ 0.22, -0.78,  0.18,  0.86,  0.68, -0.35], xy: [ 3.0, -2.0] },
    ];

    function cosSim(a, b) {
      let dot = 0, na = 0, nb = 0;
      for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
      return dot / (Math.sqrt(na) * Math.sqrt(nb));
    }

    let sel = 0;
    const p = new Plot(cv, { xmin: -4.2, xmax: 4.5, ymin: -3.8, ymax: 4.2, xlabel: "dim 1", ylabel: "dim 2", aspect: 0.72 });

    function cellColor(v) {
      if (v >= 0) return `rgba(37, 99, 235, ${0.12 + v * 0.28})`;
      return `rgba(225, 29, 72, ${0.12 + Math.abs(v) * 0.28})`;
    }

    function renderTable() {
      tableEl.innerHTML = TOKENS.map((t, i) => `
        <button class="emb-row-btn ${i === sel ? "active" : ""}" data-idx="${i}">
          <span style="min-width:96px;text-align:left"><span style="color:var(--muted)">[${t.id}]</span> <b>${t.word}</b></span>
          <span class="emb-cells">
            ${t.vec.map((v) => `<span class="emb-cell" style="background:${cellColor(v)}">${v >= 0 ? "+" : ""}${v.toFixed(1)}</span>`).join("")}
          </span>
        </button>
      `).join("");
      tableEl.querySelectorAll(".emb-row-btn").forEach((btn) => {
        btn.onclick = () => { sel = +btn.dataset.idx; renderAll(); };
      });
    }

    function drawPlot() {
      p.clear();
      p.axes(2, 2);
      const cur = TOKENS[sel];

      // Draw dashed similarity lines from selected token to others
      TOKENS.forEach((t, i) => {
        if (i === sel) return;
        const sim = cosSim(cur.vec, t.vec);
        if (sim > 0.5) {
          p.segment(cur.xy[0], cur.xy[1], t.xy[0], t.xy[1], "rgba(224,90,71,0.55)", 2.2, [4, 4]);
        }
      });

      // Draw vectors from origin + dots + labels
      TOKENS.forEach((t, i) => {
        const isSel = i === sel;
        p.arrow(0, 0, t.xy[0], t.xy[1], isSel ? C.accent : "rgba(24,24,27,0.18)", isSel ? 2.8 : 1.5);
        p.dot(t.xy[0], t.xy[1], isSel ? C.accent : t.color, isSel ? 8.5 : 6);
        p.label(t.word, p.X(t.xy[0]) + 10, p.Y(t.xy[1]) + 4, isSel ? C.accent : C.ink, "left", isSel ? 13.5 : 12);
      });

      // Nearest neighbor
      let bestIdx = -1, bestSim = -2;
      TOKENS.forEach((t, i) => {
        if (i === sel) return;
        const s = cosSim(cur.vec, t.vec);
        if (s > bestSim) { bestSim = s; bestIdx = i; }
      });
      const nb = TOKENS[bestIdx];
      simEl.innerHTML = `<span class="stat-chip">Fila activa: <b>E[${cur.id}]</b> ("${cur.word}")</span>
        <span class="stat-chip good">Vecino más cercano: <b>"${nb.word}"</b> (cos = ${bestSim.toFixed(2)})</span>`;
      infoEl.innerHTML = `Grupo <b>${cur.cat}</b>: los embeddings agrupan conceptos parecidos sin que nadie se los haya etiquetado.`;
    }

    function renderAll() { renderTable(); drawPlot(); }
    resizers.push(() => { p.resize(); drawPlot(); });
    renderAll();
  }

  document.addEventListener("aim:ready", () => {
    linkSymbols("#slide-6");
    linkSymbols("#slide-9");
    initSlide5();
    initSlide10();
  });
})();
