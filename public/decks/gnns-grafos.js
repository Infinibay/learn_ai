window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-gnn-msg");
  const btnStep = document.getElementById("btn-gnn-step");
  const btnReset = document.getElementById("btn-gnn-reset");
  const lbl = document.getElementById("lbl-gnn-step");
  if (!cv || !btnStep) return;

  const ctx = cv.getContext("2d");
  const nodes = [
    { id: "A", x: 110, y: 70, init: 10.0 },
    { id: "B", x: 240, y: 125, init: 2.0 },
    { id: "C", x: 105, y: 185, init: 4.0 },
    { id: "D", x: 365, y: 70, init: 0.0 },
    { id: "E", x: 370, y: 185, init: 6.0 },
  ];
  const edges = [
    [0, 1], [0, 2], [1, 2], [1, 3], [1, 4], [3, 4],
  ];

  let vals = nodes.map((n) => n.init);
  let step = 0;

  function draw() {
    ctx.clearRect(0, 0, cv.width, cv.height);

    // Draw edges
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2.5;
    for (const [u, v] of edges) {
      ctx.beginPath();
      ctx.moveTo(nodes[u].x, nodes[u].y);
      ctx.lineTo(nodes[v].x, nodes[v].y);
      ctx.stroke();
    }

    // Draw nodes
    nodes.forEach((n, i) => {
      const val = vals[i];
      const t = Math.min(1, Math.max(0, val / 10));
      const r = Math.round(13 + t * (217 - 13));
      const g = Math.round(148 + t * (83 - 148));
      const b = Math.round(136 + t * (79 - 136));

      ctx.beginPath();
      ctx.arc(n.x, n.y, 26, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fill();
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(n.id, n.x, n.y - 3);
      ctx.font = "12px ui-monospace, monospace";
      ctx.fillText(val.toFixed(1), n.x, n.y + 13);
    });
    ctx.textAlign = "start";
    lbl.textContent = `Ronda ${step} (promedio vecinal)`;
  }

  btnStep.addEventListener("click", () => {
    const next = vals.map((v, i) => {
      const nbrs = [i];
      for (const [u, w] of edges) {
        if (u === i) nbrs.push(w);
        if (w === i) nbrs.push(u);
      }
      const sum = nbrs.reduce((acc, idx) => acc + vals[idx], 0);
      return sum / nbrs.length;
    });
    vals = next;
    step += 1;
    draw();
  });

  btnReset.addEventListener("click", () => {
    vals = nodes.map((n) => n.init);
    step = 0;
    draw();
  });

  draw();
});
