// Interactive visuals for Chapter 10B — Rango y redundancia
(function () {
  function initSlide3() {
    const btns = document.querySelectorAll("#c10b-s3-btns button");
    const title = document.getElementById("c10b-s3-title");
    const box = document.getElementById("c10b-s3-table");
    const stats = document.getElementById("c10b-s3-stats");
    const explain = document.getElementById("c10b-s3-explain");
    if (!btns.length || !box) return;

    const CASES = {
      3: {
        title: "Rango 3 — 3 columnas independientes (Cubo 3D completo)",
        mat: [[1, 0, 0], [0, 2, 0], [0, 0, 3]],
        redun: [false, false, false],
        det: "6 (≠ 0)",
        geom: "Volumen 3D completo",
        explain: '<div class="tag">✅ Ninguna columna sobra</div>Cada columna apunta en una dirección nueva. No aplasta ninguna dimensión y tiene inversa.',
      },
      2: {
        title: "Rango 2 — Columna 2 = Columna 0 + Columna 1 (Plano 2D)",
        mat: [[1, 0, 1], [0, 1, 1], [0, 0, 0]],
        redun: [false, false, true],
        det: "0 (aplastada)",
        geom: "Plano 2D chato",
        explain: '<div class="tag">⚠️ 1 columna redundante</div>La col 2 ([1,1,0]) es simplemente la suma de col 0 + col 1. Todo el espacio 3D queda aplastado en un plano 2D.',
      },
      1: {
        title: "Rango 1 — Col 1 y Col 2 son múltiplos de Col 0 (Línea 1D)",
        mat: [[2, 4, 6], [1, 2, 3], [3, 6, 9]],
        redun: [false, true, true],
        det: "0 (aplastada)",
        geom: "Una sola recta 1D",
        explain: '<div class="tag">📉 2 columnas redundantes</div>Las 3 columnas viven sobre la misma recta [2, 1, 3]. Toda la tabla se guarda con solo 2 vectores (u y v).',
      },
    };

    function render(rk) {
      const c = CASES[rk];
      title.textContent = c.title;
      let html = '<table class="rk-table">';
      for (let r = 0; r < 3; r++) {
        html += "<tr>";
        for (let col = 0; col < 3; col++) {
          const cls = c.redun[col] ? "redun" : "indep";
          html += `<td class="${cls}">${c.mat[r][col]}</td>`;
        }
        html += "</tr>";
      }
      html += "</table>";
      box.innerHTML = html;
      stats.innerHTML =
        `<span class="stat-chip">Rango: <b>${rk}</b></span>` +
        `<span class="stat-chip">det: <b>${c.det}</b></span>` +
        `<span class="stat-chip">Salida: <b>${c.geom}</b></span>`;
      explain.innerHTML = c.explain;
    }

    btns.forEach((b) => {
      b.onclick = () => {
        btns.forEach((x) => x.classList.remove("primary"));
        b.classList.add("primary");
        render(parseInt(b.dataset.rk, 10));
      };
    });
    render(3);
  }

  document.addEventListener("aim:ready", initSlide3);
})();
