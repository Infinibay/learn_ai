// Interactive visuals + 3D Saddle Point cinema for Hessiano chapter
(function () {
  function initSaddleCinema() {
    const canvas = document.getElementById("hes-s2-cinema");
    const playBtn = document.getElementById("hes-s2-play");
    const dropBtn = document.getElementById("hes-s2-drop");
    const sub = document.getElementById("hes-s2-sub");
    if (!canvas) return;

    let playing = true;
    let angle = 0.55;
    let ballT = 0; // 0..1 rolling down the coral valley
    let lastTs = performance.now();

    function project(x, y, z, rot, cx, cy, sc) {
      const rx = x * Math.cos(rot) - y * Math.sin(rot);
      const ry = x * Math.sin(rot) + y * Math.cos(rot);
      // Isometric tilt
      const px = cx + rx * sc;
      const py = cy + (ry * 0.48 - z * 0.72) * sc;
      return [px, py];
    }

    function frame(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) {
        angle += dt * 0.55;
        ballT = (ballT + dt * 0.35) % 1.4;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth - 24 || 450;
      const cssH = 240;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(0, 0, cssW, cssH);

      const cx = cssW / 2, cy = cssH / 2 + 8, sc = 78;
      // Saddle surface z = 0.45 * (x^2 - y^2)
      const N = 11;
      for (let i = -5; i <= 5; i++) {
        const v = i / 5;
        // Curves along X (upward U — teal)
        ctx.strokeStyle = i === 0 ? "#0d9488" : "rgba(13,148,136,0.28)";
        ctx.lineWidth = i === 0 ? 2.8 : 1;
        ctx.beginPath();
        for (let j = -10; j <= 10; j++) {
          const u = j / 10;
          const z = 0.48 * (u * u - v * v);
          const [px, py] = project(u, v, z, angle, cx, cy, sc);
          if (j === -10) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Curves along Y (downward arch — coral)
        ctx.strokeStyle = i === 0 ? "#e05a47" : "rgba(224,90,71,0.28)";
        ctx.lineWidth = i === 0 ? 2.8 : 1;
        ctx.beginPath();
        for (let j = -10; j <= 10; j++) {
          const u = j / 10;
          const z = 0.48 * (v * v - u * u);
          const [px, py] = project(v, u, z, angle, cx, cy, sc);
          if (j === -10) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Rolling amber marble escaping down the coral valley (x = 0, y = ease(ballT))
      const t = Math.min(1, ballT);
      const yPos = t * t * 0.95;
      const zPos = -0.48 * yPos * yPos;
      const [bx, by] = project(0, yPos, zPos + 0.08, angle, cx, cy, sc);
      ctx.fillStyle = "#d97706";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (sub) {
        sub.textContent =
          t < 0.25
            ? "Equilibrio en el centro (∇L = 0)"
            : "¡Empujón lateral → escapa barranca abajo!";
      }

      requestAnimationFrame(frame);
    }

    playBtn.onclick = () => {
      playing = !playing;
      playBtn.textContent = playing ? "⏸ Pausar" : "▶ Reanudar";
    };
    dropBtn.onclick = () => {
      ballT = 0;
      playing = true;
      playBtn.textContent = "⏸ Pausar";
    };
    requestAnimationFrame(frame);
  }

  function initHessianTable() {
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

  document.addEventListener("aim:ready", () => {
    initSaddleCinema();
    initHessianTable();
  });
})();
