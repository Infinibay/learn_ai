// Interactive visuals for Chapter 08D — Transpuesta e Identidad
(function () {
  const W = [
    [10, 2],
    [8, 3],
    [12, 1],
  ];
  const CLS = ["tr-r0", "tr-r1", "tr-r2"];

  function initSlide3() {
    const btn = document.getElementById("c8d-s3-flip");
    const box = document.getElementById("c8d-s3-table");
    const title = document.getElementById("c8d-s3-title");
    const stats = document.getElementById("c8d-s3-stats");
    if (!btn || !box) return;

    let flipped = false;
    function render() {
      let html = '<table class="tr-table">';
      if (!flipped) {
        title.textContent = "Matriz original W · shape (3, 2) — cada color es una fila";
        for (let r = 0; r < 3; r++) {
          html += "<tr>";
          for (let c = 0; c < 2; c++) {
            html += `<td class="${CLS[r]}">${W[r][c]}</td>`;
          }
          html += "</tr>";
        }
        stats.innerHTML =
          '<span class="stat-chip">W.shape = <b>(3, 2)</b></span>' +
          '<span class="stat-chip">W[1, 0] = <b>8</b></span>';
      } else {
        title.textContent = "Transpuesta W.T · shape (2, 3) — cada fila se volvió columna";
        for (let r = 0; r < 2; r++) {
          html += "<tr>";
          for (let c = 0; c < 3; c++) {
            html += `<td class="${CLS[c]}">${W[c][r]}</td>`;
          }
          html += "</tr>";
        }
        stats.innerHTML =
          '<span class="stat-chip">W.T.shape = <b>(2, 3)</b></span>' +
          '<span class="stat-chip">W.T[0, 1] = <b>8</b></span>';
      }
      html += "</table>";
      box.innerHTML = html;
    }

    btn.onclick = () => {
      flipped = !flipped;
      render();
    };
    render();
  }

  function initSlide6() {
    const btns = document.querySelectorAll("#c8d-s6-btns button");
    const grid = document.getElementById("c8d-s6-grid");
    const code = document.getElementById("c8d-s6-code");
    if (!grid || !btns.length) return;

    function render(n) {
      let html = '<table class="id-table">';
      for (let r = 0; r < n; r++) {
        html += "<tr>";
        for (let c = 0; c < n; c++) {
          const isD = r === c;
          html += `<td class="${isD ? "diag" : ""}">${isD ? 1 : 0}</td>`;
        }
        html += "</tr>";
      }
      html += "</table>";
      grid.innerHTML = html;
      const sample = Array.from({ length: n }, (_, i) => (i + 2) * 2 + ".0").join(", ");
      code.textContent =
        `I = torch.eye(${n})\n` +
        `x = torch.tensor([${sample}])\n` +
        `I @ x   # -> tensor([${sample}])  ¡Idéntico!`;
    }

    btns.forEach((b) => {
      b.onclick = () => {
        btns.forEach((x) => x.classList.remove("primary"));
        b.classList.add("primary");
        render(parseInt(b.dataset.n, 10));
      };
    });
    render(2);
  }

  document.addEventListener("aim:ready", () => {
    initSlide3();
    initSlide6();
  });
})();
