// Shared site logic: sidebar, progress (localStorage), math rendering, code highlighting.
(function () {
  const ROOT = document.body.dataset.root || "";
  const CHAPTER = document.body.dataset.chapter || null;
  const KEY = "aimaths-progress-v1";

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = (p) => localStorage.setItem(KEY, JSON.stringify(p));
  const progress = load();

  window.AIM = { progress, save: () => save(progress), ROOT };

  function chapterStats(ch) {
    const n = (ch.sections || []).length;
    let d = 0;
    for (let i = 0; i < n; i++) if (progress[`${ch.id}:${i + 1}`]) d++;
    return { n, d };
  }
  window.AIM.chapterStats = chapterStats;

  // ---------- Sidebar ----------
  function buildSidebar() {
    const el = document.querySelector(".sidebar");
    if (!el) return;
    let total = 0, done = 0;
    let html = `<a class="brand" href="${ROOT}index.html">AI<span>Maths</span></a>
      <div class="tag">Matemática de redes neuronales y LLMs, para programadores.</div>`;
    let body = "";
    for (const part of window.CURRICULUM) {
      body += `<h4>${part.part}</h4><ul>`;
      for (const ch of part.chapters) {
        const st = chapterStats(ch);
        total += st.n || 1; done += st.d;
        if (ch.file) {
          const active = ch.id === CHAPTER ? "active" : "";
          const check = st.n && st.d === st.n ? `<span class="check">✓</span>` : "";
          body += `<li><a class="${active}" href="${ROOT}${ch.file}"><span class="num">${ch.id}</span>${ch.title}${check}</a>`;
          if (ch.id === CHAPTER && ch.sections) {
            body += `<div class="toc">` + ch.sections.map((s, i) =>
              `<a href="#s${i + 1}" class="${progress[`${ch.id}:${i + 1}`] ? "done" : ""}">${ch.id === CHAPTER ? (i + 1) + ". " : ""}${s}</a>`).join("") + `</div>`;
          }
          body += `</li>`;
        } else {
          body += `<li><span class="soon"><span class="num">${ch.id}</span>${ch.title}</span></li>`;
        }
      }
      body += `</ul>`;
    }
    const pct = total ? Math.round(100 * done / total) : 0;
    html += `<div class="progress-mini"><div class="bar"><div style="width:${pct}%"></div></div>
      <div style="font-size:12px;color:var(--muted);margin-top:4px">Progreso total: ${pct}%</div></div>` + body;
    el.innerHTML = html;
  }

  // ---------- "Ya lo entendí" buttons per section ----------
  function buildDoneButtons() {
    if (!CHAPTER) return;
    document.querySelectorAll("section.sec").forEach((sec, i) => {
      const k = `${CHAPTER}:${i + 1}`;
      const row = document.createElement("div");
      row.className = "done-row";
      const b = document.createElement("button");
      b.className = "done-btn";
      const paint = () => {
        b.classList.toggle("on", !!progress[k]);
        b.textContent = progress[k] ? "✓ Entendido" : "Marcar sección como entendida";
      };
      b.onclick = () => { progress[k] = !progress[k]; save(progress); paint(); buildSidebar(); };
      paint();
      row.appendChild(b);
      sec.appendChild(row);
    });
  }

  // ---------- Minimal Python highlighter ----------
  function highlight() {
    const KW = /\b(def|return|for|in|if|else|elif|import|from|as|while|range|lambda|None|True|False|print|len|min|max|sum|abs)\b/g;
    document.querySelectorAll("pre code.py").forEach((c) => {
      const src = c.textContent;
      const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const out = src.split("\n").map((line) => {
        const hash = line.indexOf("#");
        let code = hash >= 0 ? line.slice(0, hash) : line;
        let com = hash >= 0 ? line.slice(hash) : "";
        code = esc(code)
          .replace(/(".*?"|'.*?')/g, '<span class="tok-s">$1</span>')
          .replace(KW, '<span class="tok-k">$1</span>')
          .replace(/\b(\d+\.?\d*)\b/g, '<span class="tok-n">$1</span>');
        return code + (com ? `<span class="tok-c">${esc(com)}</span>` : "");
      }).join("\n");
      c.innerHTML = out;
    });
  }

  function renderMath() {
    if (window.renderMathInElement) {
      renderMathInElement(document.body, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\(", right: "\\)", display: false },
          { left: "$", right: "$", display: false },
        ],
        trust: true,
        macros: {
          "\\cw": "{\\color{#f59e0b}w}",
          "\\cb": "{\\color{#a78bfa}b}",
          "\\cx": "{\\color{#38bdf8}x}",
          "\\cy": "{\\color{#4ade80}y}",
          "\\cyh": "{\\color{#2dd4bf}\\hat{y}}",
          "\\cerr": "{\\color{#fb7185}e}",
        },
        strict: false,
        throwOnError: false,
      });
    }
  }

  function mobileMenu() {
    const btn = document.querySelector(".menu-btn");
    const sb = document.querySelector(".sidebar");
    if (btn && sb) btn.onclick = () => sb.classList.toggle("open");
  }

  document.addEventListener("DOMContentLoaded", () => {
    buildSidebar();
    buildDoneButtons();
    highlight();
    renderMath();
    mobileMenu();
    document.dispatchEvent(new Event("aim:ready"));
  });
})();
