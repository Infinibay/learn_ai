// Interactive visuals for Hessiano y Puntos de Silla chapter
(function () {
  function init() {
    const btns = document.querySelectorAll("#hes-s3-btns button");
    const box = document.getElementById("hes-s3-box");
    const title = document.getElementById("hes-s3-title");
    if (!btns.length || !box) return;

    function render(dim) {
      const names = dim === 2 ? ["w", "b"] : ["w", "b", "c"];
      title.textContent =
        dim === 2
          ? "Hessiano 2×2 para 2 perillas (w = precio/km, b = bajada de bandera)"
          : "Hessiano 3×3 para 3 perillas (w, b, c)";
      let html = '<table class="hes-table"><thead><tr><th></th>';
      names.forEach((n) => (html += `<th>∂/∂${n}</th>`));
      html += "</tr></thead><tbody>";
      names.forEach((r, ri) => {
        html += `<tr><th>∂/∂${r}</th>`;
        names.forEach((c, ci) => {
          const isD = ri === ci;
          const lbl = isD ? `curv(${r})` : `cruz(${r},${c})`;
          html += `<td class="${isD ? "diag" : ""}">${lbl}</td>`;
        });
        html += "</tr>";
      });
      html += "</tbody></table>";
      box.innerHTML = html;
    }

    btns.forEach((b) => {
      b.onclick = () => {
        btns.forEach((x) => x.classList.remove("primary"));
        b.classList.add("primary");
        render(Number(b.dataset.dim));
      };
    });
    render(2);
  }

  document.addEventListener("aim:ready", init);
})();
