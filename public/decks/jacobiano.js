// Interactive visuals for Jacobiano chapter
(function () {
  function init() {
    const tbl = document.getElementById("jac-s3-table");
    const msg = document.getElementById("jac-s3-msg");
    if (!tbl || !msg) return;

    const ROWS = ["Chofer 0 (y₀)", "Chofer 1 (y₁)", "Chofer 2 (y₂)"];
    const COLS = ["km", "min"];
    const VALS = [[10, 2], [8, 3], [12, 1]];

    function show(r, c) {
      tbl.querySelectorAll("td").forEach((td) => {
        td.classList.toggle("active", Number(td.dataset.r) === r && Number(td.dataset.c) === c);
      });
      const v = VALS[r][c];
      msg.innerHTML =
        `<div class="tag">🔍 Celda J[${r}, ${c}] = ${v}</div>` +
        `Mide cuánto cambia el precio del <b>${ROWS[r]}</b> si sumás <b>+1 ${COLS[c]}</b> (dejando el otro quieto): sube <b>+${v} pesos</b>.`;
    }

    tbl.querySelectorAll("td").forEach((td) => {
      td.onclick = () => show(Number(td.dataset.r), Number(td.dataset.c));
    });
    show(0, 0);
  }

  document.addEventListener("aim:ready", init);
})();
