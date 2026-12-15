window.addEventListener("aim:ready", () => {
  const cv = document.getElementById("cv-sgd-mom");
  const sl = document.getElementById("sl-mom-b");
  const lbl = document.getElementById("lbl-mom-b");
  if (!cv || !sl) return;

  const ctx = cv.getContext("2d");

  function sim(beta, lr, steps) {
    // Narrow valley f(x, y) = 0.08 * x^2 + 1.8 * y^2
    let x = -3.8, y = 1.0, vx = 0, vy = 0;
    const pts = [[x, y]];
    for (let i = 0; i < steps; i++) {
      const gx = 0.16 * x;
      const gy = 3.6 * y;
      vx = beta * vx + gx;
      vy = beta * vy + gy;
      x -= lr * vx;
      y -= lr * vy;
      pts.push([x, y]);
    }
    return pts;
  }

  function draw() {
    const beta = parseFloat(sl.value);
    lbl.textContent = beta.toFixed(2);
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);

    const cx = W * 0.78, cy = H * 0.52;
    const sx = 82, sy = 74;
    const toX = (x) => cx + x * sx;
    const toY = (y) => cy - y * sy;

    // Elliptical valley contours
    [0.4, 0.9, 1.6, 2.5].forEach((r) => {
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * sx * 1.4, r * sy * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Minimum star
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#d97706";
    ctx.fill();

    // SGD path (beta=0)
    const sgdPts = sim(0, 0.48, 22);
    ctx.strokeStyle = "#d9534f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    sgdPts.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(toX(x), toY(y));
      else ctx.lineTo(toX(x), toY(y));
    });
    ctx.stroke();

    // Momentum path
    const momPts = sim(beta, 0.14, 22);
    ctx.strokeStyle = "#0d9488";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    momPts.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(toX(x), toY(y));
      else ctx.lineTo(toX(x), toY(y));
    });
    ctx.stroke();

    ctx.font = "bold 11.5px system-ui, sans-serif";
    ctx.fillStyle = "#d9534f"; ctx.fillText("● SGD puro (zigzaguea)", 14, 20);
    ctx.fillStyle = "#0d9488"; ctx.fillText(`● Momentum (β=${beta.toFixed(2)})`, 185, 20);
  }

  sl.addEventListener("input", draw);
  draw();
});
