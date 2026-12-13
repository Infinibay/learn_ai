// Interactive Slide Deck Engine (steps, keyboard nav, progress, transitions, math, code)
(function () {
  const KEY = "aimaths-deck-v2";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = (d) => localStorage.setItem(KEY, JSON.stringify(d));
  const state = load();

  window.AIMDeck = { state, save: () => save(state) };

  // Minimal Python syntax highlighter preserving .code-line spans
  function highlightCode() {
    const KW = /\b(def|return|for|in|if|else|elif|import|from|as|while|range|lambda|None|True|False|print|len|min|max|sum|abs)\b/g;
    document.querySelectorAll("pre code.py").forEach((block) => {
      const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const paintLine = (line) => {
        const hash = line.indexOf("#");
        let code = hash >= 0 ? line.slice(0, hash) : line;
        let com = hash >= 0 ? line.slice(hash) : "";
        code = esc(code)
          .replace(/(".*?"|'.*?')/g, '<span class="tok-s">$1</span>')
          .replace(KW, '<span class="tok-k">$1</span>')
          .replace(/\b(\d+\.?\d*)\b/g, '<span class="tok-n">$1</span>');
        return code + (com ? `<span class="tok-c">${esc(com)}</span>` : "");
      };
      const lines = block.querySelectorAll(".code-line");
      if (lines.length) {
        lines.forEach((el) => { el.innerHTML = paintLine(el.textContent); });
      } else {
        block.innerHTML = block.textContent.split("\n").map(paintLine).join("\n");
      }
    });
  }

  function renderMath() {
    if (!window.renderMathInElement) return;
    renderMathInElement(document.body, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\(", right: "\\)", display: false },
        { left: "$", right: "$", display: false },
      ],
      trust: true,
      strict: false,
      throwOnError: false,
      macros: {
        "\\cw": "{\\color{#d97706}w}",
        "\\cb": "{\\color{#7c3aed}b}",
        "\\cx": "{\\color{#2563eb}x}",
        "\\cy": "{\\color{#059669}y}",
        "\\cyh": "{\\color{#0d9488}\\hat{y}}",
        "\\cerr": "{\\color{#e11d48}e}",
      },
    });
  }

  function initDeck() {
    const slides = Array.from(document.querySelectorAll(".slide"));
    if (!slides.length) {
      highlightCode();
      renderMath();
      document.dispatchEvent(new Event("aim:ready"));
      return;
    }

    const chapterId = document.body.dataset.chapter || "01";
    const segBar = document.getElementById("seg-progress");
    const counter = document.getElementById("slide-counter");
    const btnPrev = document.getElementById("dock-prev");
    const btnNext = document.getElementById("dock-next");
    const stepDots = document.getElementById("step-dots");
    const drawerList = document.getElementById("drawer-list");
    const drawer = document.getElementById("drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    const btnIndex = document.getElementById("btn-index");

    if (!state[chapterId]) state[chapterId] = { slide: 0, visited: [0], done: false };
    const chState = state[chapterId];

    // Parse hash #s=3 if present
    let cur = Math.min(slides.length - 1, Math.max(0, chState.slide || 0));
    const m = location.hash.match(/s=(\d+)/);
    if (m) cur = Math.min(slides.length - 1, Math.max(0, parseInt(m[1], 10) - 1));

    let curStep = 0;

    function maxStepOf(slide) {
      let mx = 0;
      slide.querySelectorAll("[data-step]").forEach((el) => {
        const s = parseInt(el.dataset.step, 10) || 0;
        if (s > mx) mx = s;
      });
      return mx;
    }

    // Build top progress segments & drawer list
    segBar.innerHTML = "";
    drawerList.innerHTML = "";
    slides.forEach((s, i) => {
      const b = document.createElement("button");
      b.title = `${i + 1}. ${s.dataset.title || ""}`;
      b.onclick = () => goTo(i, 0);
      segBar.appendChild(b);

      const li = document.createElement("li");
      const db = document.createElement("button");
      db.innerHTML = `<span class="n">${String(i + 1).padStart(2, "0")}</span><span>${s.dataset.title || "Diapositiva " + (i + 1)}</span>`;
      db.onclick = () => { goTo(i, 0); toggleDrawer(false); };
      li.appendChild(db);
      drawerList.appendChild(li);
    });

    function toggleDrawer(open) {
      const want = open !== undefined ? open : !drawer.classList.contains("open");
      drawer.classList.toggle("open", want);
      backdrop.classList.toggle("open", want);
    }
    if (btnIndex) btnIndex.onclick = () => toggleDrawer();
    if (backdrop) backdrop.onclick = () => toggleDrawer(false);

    function applySteps(slide, step) {
      slide.querySelectorAll("[data-step]").forEach((el) => {
        const s = parseInt(el.dataset.step, 10) || 0;
        el.classList.toggle("revealed", s <= step);
      });
      // Notify custom slide handlers (e.g. morph image, fog parting, chart mode)
      slide.dispatchEvent(new CustomEvent("slide:step", { detail: { step } }));
    }

    function updateChrome() {
      const slide = slides[cur];
      const maxS = maxStepOf(slide);
      document.body.classList.toggle("on-dark-slide", slide.classList.contains("dark"));
      counter.textContent = `${String(cur + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;

      Array.from(segBar.children).forEach((b, i) => {
        b.classList.toggle("active", i === cur);
        b.classList.toggle("visited", chState.visited.includes(i) && i !== cur);
      });
      Array.from(drawerList.querySelectorAll("button")).forEach((b, i) => {
        b.classList.toggle("active", i === cur);
      });

      btnPrev.disabled = cur === 0 && curStep === 0;
      const isLastSlide = cur === slides.length - 1;
      const hasMoreSteps = curStep < maxS;
      if (hasMoreSteps) {
        btnNext.textContent = "Siguiente paso →";
        btnNext.disabled = false;
      } else if (!isLastSlide) {
        btnNext.textContent = "Siguiente →";
        btnNext.disabled = false;
      } else {
        btnNext.textContent = "✓ Capítulo completo";
        btnNext.disabled = false;
      }

      // Step dots
      stepDots.innerHTML = "";
      if (maxS > 0) {
        for (let k = 0; k <= maxS; k++) {
          const sp = document.createElement("span");
          if (k <= curStep) sp.classList.add("on");
          stepDots.appendChild(sp);
        }
      }
    }

    function goTo(idx, step = 0, instant = false) {
      const prevIdx = cur;
      cur = Math.min(slides.length - 1, Math.max(0, idx));
      const maxS = maxStepOf(slides[cur]);
      curStep = step === "end" ? maxS : Math.min(maxS, Math.max(0, step));

      if (instant) {
        slides.forEach((s) => (s.style.transition = "none"));
      }
      slides.forEach((s, i) => {
        s.classList.remove("active", "exit-left", "exit-right");
        if (i === cur) s.classList.add("active");
        else if (!instant && i === prevIdx) s.classList.add(cur > prevIdx ? "exit-left" : "exit-right");
      });
      if (instant) {
        void slides[cur].offsetHeight;
        slides.forEach((s) => (s.style.transition = ""));
      }

      if (!chState.visited.includes(cur)) chState.visited.push(cur);
      chState.slide = cur;
      if (cur === slides.length - 1) chState.done = true;
      save(state);
      history.replaceState(null, "", `#s=${cur + 1}`);

      applySteps(slides[cur], curStep);
      updateChrome();
      window.dispatchEvent(new Event("resize"));
      slides[cur].dispatchEvent(new CustomEvent("slide:enter", { detail: { index: cur } }));
    }

    function next() {
      const maxS = maxStepOf(slides[cur]);
      if (curStep < maxS) {
        curStep++;
        applySteps(slides[cur], curStep);
        updateChrome();
      } else if (cur < slides.length - 1) {
        goTo(cur + 1, 0);
      } else {
        chState.done = true;
        save(state);
        location.href = (document.body.dataset.root || "") + "index.html";
      }
    }

    function prev() {
      if (curStep > 0) {
        curStep--;
        applySteps(slides[cur], curStep);
        updateChrome();
      } else if (cur > 0) {
        goTo(cur - 1, "end");
      }
    }

    btnNext.onclick = next;
    btnPrev.onclick = prev;

    window.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); prev(); }
      else if (e.key === "Escape") toggleDrawer(false);
    });

    // Subtle mouse parallax on .parallax elements
    window.addEventListener("mousemove", (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 14;
      const ny = (e.clientY / window.innerHeight - 0.5) * 10;
      const active = slides[cur];
      if (!active) return;
      active.querySelectorAll(".parallax").forEach((el) => {
        el.style.transform = `translate3d(${-nx}px, ${-ny}px, 0) scale(1.04)`;
      });
    });

    window.AIMDeck.goTo = goTo;
    window.AIMDeck.next = next;

    highlightCode();
    renderMath();
    goTo(cur, 0, true);
    document.dispatchEvent(new Event("aim:ready"));
  }

  document.addEventListener("DOMContentLoaded", initDeck);
})();
