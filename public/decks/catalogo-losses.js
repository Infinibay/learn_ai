window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-loss-huber");
  const sl = document.getElementById("sl-huber-d");
  const lbl = document.getElementById("lbl-huber-d");
  if (!cv || !sl) return;

  const ctx = cv.getContext("2d");

  function huber(e, d) {
    const a = Math.abs(e);
    return a <= d ? 0.5 * a * a : d * (a - 0.5 * d);
  }

  function draw() {
    const d = parseFloat(sl.value);
    lbl.textContent = d.toFixed(1);

    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const padL = 34, padR = 16, padT = 28, padB = 28;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const xMin = -3.5, xMax = 3.5, yMax = 5.5;
    const toX = (x) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
    const toY = (y) => padT + plotH * (1 - Math.min(yMax, y) / yMax);

    // Axes
    ctx.strokeStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(toX(0), padT); ctx.lineTo(toX(0), H - padB);
    ctx.moveTo(padL, H - padB); ctx.lineTo(W - padR, H - padB);
    ctx.stroke();

    // Delta markers
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(toX(-d), padT); ctx.lineTo(toX(-d), H - padB);
    ctx.moveTo(toX(d), padT); ctx.lineTo(toX(d), H - padB);
    ctx.stroke();
    ctx.setLineDash([]);

    function plot(fn, color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const x = xMin + (i / 140) * (xMax - xMin);
        const y = fn(x);
        if (i === 0) ctx.moveTo(toX(x), toY(y));
        else ctx.lineTo(toX(x), toY(y));
      }
      ctx.stroke();
    }

    plot((x) => 0.5 * x * x, "#d9534f", 2.0);
    plot((x) => Math.abs(x), "#2563eb", 2.0);
    plot((x) => huber(x, d), "#0d9488", 3.0);

    ctx.font = "bold 11.5px system-ui, sans-serif";
    ctx.fillStyle = "#d9534f"; ctx.fillText("● MSE (0.5 err²)", padL + 8, 16);
    ctx.fillStyle = "#2563eb"; ctx.fillText("● L1 (|err|)", padL + 135, 16);
    ctx.fillStyle = "#0d9488"; ctx.fillText(`● Huber (δ=${d.toFixed(1)})`, padL + 230, 16);
  }

  sl.addEventListener("input", draw);
  draw();
});
