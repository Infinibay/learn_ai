// Shared HiDPI light-mode editorial plotting & UI helper for AIMaths decks
(function () {
  const C = {
    w: "#d97706",
    b: "#7c3aed",
    x: "#2563eb",
    y: "#059669",
    yh: "#0d9488",
    e: "#e11d48",
    accent: "#e05a47",
    grid: "rgba(24,24,27,0.07)",
    axis: "rgba(24,24,27,0.28)",
    text: "#71717a",
    ink: "#18181b",
  };

  function setDial(id, val, min, max) {
    const el = document.getElementById(id);
    if (!el) return;
    const t = Math.max(0, Math.min(1, (val - min) / (max - min)));
    el.style.transform = `rotate(${-135 + t * 270}deg)`;
  }

  function linkSymbols(rootSelector = "body") {
    const root = document.querySelector(rootSelector);
    if (!root) return;
    root.querySelectorAll(".sym-card[data-lines]").forEach((card) => {
      const ids = card.dataset.lines.split(",");
      const toggle = (on) => {
        card.classList.toggle("hl", on);
        ids.forEach((id) => {
          const el = document.getElementById(id.trim());
          if (el) el.classList.toggle("hl", on);
        });
      };
      card.addEventListener("mouseenter", () => toggle(true));
      card.addEventListener("mouseleave", () => toggle(false));
    });
  }

  class Plot {
    constructor(canvas, opt) {
      this.cv = typeof canvas === "string" ? document.getElementById(canvas) : canvas;
      if (!this.cv) return;
      this.ctx = this.cv.getContext("2d");
      Object.assign(this, {
        xmin: -5, xmax: 5, ymin: -5, ymax: 5,
        pad: { l: 42, r: 16, t: 16, b: 32 },
        xlabel: "", ylabel: "", aspect: 0.58,
      }, opt);
      this.resize();
    }
    resize() {
      if (!this.cv) return;
      const dpr = window.devicePixelRatio || 1;
      const w = this.cv.clientWidth || 500;
      const h = Math.round(w * this.aspect);
      this.cv.style.height = h + "px";
      this.cv.width = Math.round(w * dpr);
      this.cv.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.W = w; this.H = h;
    }
    X(x) { const p = this.pad; return p.l + (x - this.xmin) / (this.xmax - this.xmin) * (this.W - p.l - p.r); }
    Y(y) { const p = this.pad; return this.H - p.b - (y - this.ymin) / (this.ymax - this.ymin) * (this.H - p.t - p.b); }
    invX(px) { const p = this.pad; return this.xmin + (px - p.l) / (this.W - p.l - p.r) * (this.xmax - this.xmin); }
    invY(py) { const p = this.pad; return this.ymin + (this.H - p.b - py) / (this.H - p.t - p.b) * (this.ymax - this.ymin); }
    clear() { this.ctx.clearRect(0, 0, this.W, this.H); }
    axes(xstep, ystep) {
      const c = this.ctx; c.save();
      c.lineWidth = 1; c.font = "11px 'JetBrains Mono', monospace"; c.fillStyle = C.text;
      if (xstep > 0) {
        for (let x = Math.ceil(this.xmin / xstep) * xstep; x <= this.xmax + xstep * 1e-6; x += xstep) {
          c.strokeStyle = C.grid; c.beginPath(); c.moveTo(this.X(x), this.Y(this.ymin)); c.lineTo(this.X(x), this.Y(this.ymax)); c.stroke();
          c.textAlign = "center";
          const lbl = Math.abs(x) < 1e-9 ? "0" : (+x.toPrecision(3)).toString();
          c.fillText(lbl, this.X(x), this.H - this.pad.b + 15);
        }
      }
      if (ystep > 0) {
        for (let y = Math.ceil(this.ymin / ystep) * ystep; y <= this.ymax + ystep * 1e-6; y += ystep) {
          c.strokeStyle = C.grid; c.beginPath(); c.moveTo(this.X(this.xmin), this.Y(y)); c.lineTo(this.X(this.xmax), this.Y(y)); c.stroke();
          c.textAlign = "right";
          const lbl = Math.abs(y) < 1e-9 ? "0" : (+y.toPrecision(3)).toString();
          c.fillText(lbl, this.pad.l - 6, this.Y(y) + 4);
        }
      }
      c.strokeStyle = C.axis; c.lineWidth = 1.4;
      if (this.ymin <= 0 && this.ymax >= 0) { c.beginPath(); c.moveTo(this.X(this.xmin), this.Y(0)); c.lineTo(this.X(this.xmax), this.Y(0)); c.stroke(); }
      if (this.xmin <= 0 && this.xmax >= 0) { c.beginPath(); c.moveTo(this.X(0), this.Y(this.ymin)); c.lineTo(this.X(0), this.Y(this.ymax)); c.stroke(); }
      c.fillStyle = "#52525b"; c.font = "600 12px 'Plus Jakarta Sans', sans-serif";
      if (this.xlabel) { c.textAlign = "right"; c.fillText(this.xlabel, this.W - this.pad.r, this.H - 4); }
      if (this.ylabel) { c.save(); c.translate(13, this.pad.t + 2); c.rotate(-Math.PI / 2); c.textAlign = "right"; c.fillText(this.ylabel, 0, 0); c.restore(); }
      c.restore();
    }
    clip(fn) {
      const c = this.ctx, p = this.pad;
      c.save(); c.beginPath(); c.rect(p.l, p.t, this.W - p.l - p.r, this.H - p.t - p.b); c.clip();
      fn(c); c.restore();
    }
    curve(f, color = C.x, width = 2.8, dash = []) {
      this.clip((c) => {
        c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash); c.beginPath();
        let on = false;
        for (let i = 0; i <= 260; i++) {
          const x = this.xmin + i / 260 * (this.xmax - this.xmin);
          const y = f(x);
          if (!Number.isFinite(y)) { on = false; continue; }
          if (!on) { c.moveTo(this.X(x), this.Y(y)); on = true; }
          else c.lineTo(this.X(x), this.Y(y));
        }
        c.stroke(); c.setLineDash([]);
      });
    }
    segment(x1, y1, x2, y2, color = C.ink, width = 2.4, dash = []) {
      this.clip((c) => {
        c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash); c.lineCap = "round";
        c.beginPath(); c.moveTo(this.X(x1), this.Y(y1)); c.lineTo(this.X(x2), this.Y(y2)); c.stroke();
        c.setLineDash([]);
      });
    }
    arrow(x1, y1, x2, y2, color = C.x, width = 2.8) {
      this.clip((c) => {
        const px1 = this.X(x1), py1 = this.Y(y1), px2 = this.X(x2), py2 = this.Y(y2);
        const ang = Math.atan2(py2 - py1, px2 - px1);
        const len = Math.hypot(px2 - px1, py2 - py1);
        if (len < 2) return;
        const head = Math.min(11, len * 0.45);
        c.strokeStyle = color; c.fillStyle = color; c.lineWidth = width; c.lineCap = "round";
        c.beginPath(); c.moveTo(px1, py1); c.lineTo(px2 - Math.cos(ang) * head * 0.6, py2 - Math.sin(ang) * head * 0.6); c.stroke();
        c.beginPath();
        c.moveTo(px2, py2);
        c.lineTo(px2 - head * Math.cos(ang - 0.42), py2 - head * Math.sin(ang - 0.42));
        c.lineTo(px2 - head * Math.cos(ang + 0.42), py2 - head * Math.sin(ang + 0.42));
        c.closePath(); c.fill();
      });
    }
    dot(x, y, color = C.w, r = 6.5) {
      const c = this.ctx;
      c.fillStyle = color; c.beginPath(); c.arc(this.X(x), this.Y(y), r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#ffffff"; c.lineWidth = 2; c.stroke();
    }
    label(s, x, y, color = C.ink, align = "left", size = 12) {
      const c = this.ctx;
      c.fillStyle = color; c.font = `600 ${size}px 'Plus Jakarta Sans', sans-serif`;
      c.textAlign = align; c.fillText(s, x, y);
    }
    bars(labels, values, colors, ymax = null) {
      const c = this.ctx, p = this.pad;
      const mx = ymax || Math.max(0.01, ...values) * 1.15;
      const bw = (this.W - p.l - p.r) / labels.length;
      this.clear();
      c.strokeStyle = C.axis; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(p.l, this.H - p.b); c.lineTo(this.W - p.r, this.H - p.b); c.stroke();
      labels.forEach((lbl, i) => {
        const v = Math.max(0, values[i]);
        const h = (v / mx) * (this.H - p.t - p.b - 18);
        const x = p.l + i * bw + bw * 0.18;
        const w = bw * 0.64;
        const y = this.H - p.b - h;
        c.fillStyle = Array.isArray(colors) ? colors[i % colors.length] : (colors || C.x);
        c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, [6, 6, 0, 0]) : c.rect(x, y, w, h); c.fill();
        c.fillStyle = C.ink; c.font = "600 11.5px 'JetBrains Mono', monospace"; c.textAlign = "center";
        c.fillText(v >= 1 ? v.toFixed(1) : (v * 100).toFixed(1) + "%", x + w / 2, y - 6);
        c.fillStyle = "#52525b"; c.font = "600 12px 'Plus Jakarta Sans', sans-serif";
        c.fillText(lbl, x + w / 2, this.H - p.b + 16);
      });
    }
  }

  window.AIMPlot = { Plot, C, setDial, linkSymbols };
})();
