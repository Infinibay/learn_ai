import { useEffect, useRef, useState, useCallback } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { getChapterBySlug, chapterUrl, courseUrl } from "../data/curriculum";
import { getChapterProgress, updateChapterProgress } from "../lib/progress";

declare global {
  interface Window {
    renderMathInElement?: (el: HTMLElement, opts: Record<string, unknown>) => void;
    AIMDeck?: {
      next: () => void;
      prev: () => void;
      goTo: (idx: number, step?: number) => void;
    };
  }
}

interface SlideMeta {
  index: number;
  title: string;
}

function highlightPythonIn(container: HTMLElement) {
  const KW =
    /\b(def|return|for|in|if|else|elif|import|from|as|while|range|lambda|None|True|False|print|len|min|max|sum|abs)\b/g;
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const paintLine = (line: string) => {
    const hash = line.indexOf("#");
    let code = hash >= 0 ? line.slice(0, hash) : line;
    const com = hash >= 0 ? line.slice(hash) : "";
    code = esc(code)
      .replace(/(".*?"|'.*?')/g, '<span class="tok-s">$1</span>')
      .replace(KW, '<span class="tok-k">$1</span>')
      .replace(/\b(\d+\.?\d*)\b/g, '<span class="tok-n">$1</span>');
    return code + (com ? `<span class="tok-c">${esc(com)}</span>` : "");
  };

  container.querySelectorAll("pre code.py").forEach((block) => {
    const lines = block.querySelectorAll(".code-line");
    if (lines.length) {
      lines.forEach((el) => {
        el.innerHTML = paintLine(el.textContent || "");
      });
    } else {
      block.innerHTML = (block.textContent || "").split("\n").map(paintLine).join("\n");
    }
  });
}

function renderKatexIn(container: HTMLElement) {
  if (!window.renderMathInElement) return;
  window.renderMathInElement(container, {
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

/** Auto-resolve dynamic chapter numbers & slide-1 eyebrow/title from curriculum.ts */
function resolveAutoNumbers(container: HTMLElement, currentSlug: string) {
  container.querySelectorAll<HTMLElement>("[data-cap-slug]").forEach((el) => {
    const target = getChapterBySlug(el.dataset.capSlug || "");
    if (target) {
      el.textContent = target.id;
    }
  });

  const current = getChapterBySlug(currentSlug);
  if (current) {
    // Keep Slide 1 eyebrow chapter number in sync automatically
    const firstEyebrow = container.querySelector("#slide-1 .eyebrow");
    if (firstEyebrow && firstEyebrow.textContent) {
      firstEyebrow.textContent = firstEyebrow.textContent.replace(
        /Cap[ií]tulo\s+\d+[A-Z]?/i,
        `Capítulo ${current.id}`
      );
    }
  }
}

export default function ChapterPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const chapter = getChapterBySlug(slug);

  const stageRef = useRef<HTMLDivElement>(null);
  const [slidesMeta, setSlidesMeta] = useState<SlideMeta[]>([]);
  const [curSlide, setCurSlide] = useState(0);
  const [curStep, setCurStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const stateRef = useRef({ curSlide: 0, curStep: 0, total: 0 });

  const applySlideState = useCallback(
    (slideIdx: number, stepIdx: number) => {
      const stage = stageRef.current;
      if (!stage) return;
      const slides = Array.from(stage.querySelectorAll<HTMLElement>("section.slide"));
      if (!slides.length) return;

      const clamped = Math.max(0, Math.min(slides.length - 1, slideIdx));
      const activeSlide = slides[clamped];

      let mx = 0;
      activeSlide.querySelectorAll<HTMLElement>("[data-step]").forEach((el) => {
        const s = parseInt(el.dataset.step || "0", 10) || 0;
        if (s > mx) mx = s;
      });
      const clampedStep = Math.max(0, Math.min(mx, stepIdx));

      slides.forEach((s, i) => {
        s.classList.remove("active", "exit-left");
        if (i === clamped) s.classList.add("active");
        else if (i < clamped) s.classList.add("exit-left");
      });

      document.body.classList.toggle("on-dark-slide", activeSlide.classList.contains("dark"));

      activeSlide.querySelectorAll<HTMLElement>("[data-step]").forEach((el) => {
        const s = parseInt(el.dataset.step || "0", 10) || 0;
        el.classList.toggle("revealed", s <= clampedStep);
      });

      stateRef.current = { curSlide: clamped, curStep: clampedStep, total: slides.length };
      setCurSlide(clamped);
      setCurStep(clampedStep);
      setMaxStep(mx);

      // Update hash & progress
      const newHash = `#s=${clamped + 1}`;
      if (window.location.hash !== newHash) {
        window.history.replaceState(null, "", newHash);
      }

      const prevProg = getChapterProgress(slug);
      const visited = Array.from(new Set([...(prevProg.visited || []), clamped]));
      updateChapterProgress(slug, {
        slide: clamped,
        visited,
        done: prevProg.done || clamped === slides.length - 1,
      });

      // Notify interactive canvas scripts
      document.dispatchEvent(
        new CustomEvent("aim:slide", { detail: { slide: clamped, step: clampedStep }, bubbles: true })
      );
      window.dispatchEvent(new Event("resize"));
    },
    [slug]
  );

  const goNext = useCallback(() => {
    const { curSlide: cs, curStep: st, total } = stateRef.current;
    const stage = stageRef.current;
    if (!stage) return;
    const slides = stage.querySelectorAll<HTMLElement>("section.slide");
    const active = slides[cs];
    if (!active) return;

    let mx = 0;
    active.querySelectorAll<HTMLElement>("[data-step]").forEach((el) => {
      const v = parseInt(el.dataset.step || "0", 10) || 0;
      if (v > mx) mx = v;
    });

    if (st < mx) {
      applySlideState(cs, st + 1);
    } else if (cs < total - 1) {
      applySlideState(cs + 1, 0);
    } else if (chapter?.nextSlug) {
      navigate(chapterUrl(chapter.nextSlug));
    }
  }, [applySlideState, chapter, navigate]);

  const goPrev = useCallback(() => {
    const { curSlide: cs, curStep: st } = stateRef.current;
    if (st > 0) {
      applySlideState(cs, st - 1);
    } else if (cs > 0) {
      applySlideState(cs - 1, 0);
    }
  }, [applySlideState]);

  // Expose window.AIMDeck for inline slide buttons (e.g. "Empezar Capítulo ->")
  useEffect(() => {
    window.AIMDeck = {
      next: goNext,
      prev: goPrev,
      goTo: (idx: number, step = 0) => applySlideState(idx, step),
    };
  }, [goNext, goPrev, applySlideState]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev]);

  // Load chapter HTML + interactive deck script on slug change
  useEffect(() => {
    if (!chapter) return;
    let cancelled = false;
    let injectedScript: HTMLScriptElement | null = null;

    document.body.classList.add("deck-mode");
    document.title = `${chapter.id} · ${chapter.title} — AIMaths`;
    setDrawerOpen(false);
    setLoading(true);
    setError(null);

    fetch(`/content/${chapter.slug}.html`)
      .then((r) => {
        if (!r.ok) throw new Error(`No se encontró /content/${chapter.slug}.html (${r.status})`);
        return r.text();
      })
      .then((html) => {
        if (cancelled || !stageRef.current) return;
        const stage = stageRef.current;
        stage.innerHTML = html;

        // Auto-number chapter refs & highlight code & render KaTeX
        resolveAutoNumbers(stage, chapter.slug);
        highlightPythonIn(stage);
        renderKatexIn(stage);

        // Wire symbol-card hover code-line highlighting
        stage.querySelectorAll<HTMLElement>(".sym-card[data-lines]").forEach((card) => {
          const ids = (card.dataset.lines || "").split(",").map((s) => s.trim());
          card.addEventListener("mouseenter", () => {
            ids.forEach((id) => document.getElementById(id)?.classList.add("hi"));
          });
          card.addEventListener("mouseleave", () => {
            ids.forEach((id) => document.getElementById(id)?.classList.remove("hi"));
          });
        });

        // Wire [data-next] / [data-prev] buttons inside slides
        stage.querySelectorAll<HTMLElement>("[data-next]").forEach((btn) => {
          btn.addEventListener("click", (ev) => {
            ev.preventDefault();
            window.AIMDeck?.next();
          });
        });
        stage.querySelectorAll<HTMLElement>("[data-prev]").forEach((btn) => {
          btn.addEventListener("click", (ev) => {
            ev.preventDefault();
            window.AIMDeck?.prev();
          });
        });

        // Intercept internal chapter links for SPA navigation
        stage.querySelectorAll<HTMLAnchorElement>("a[data-chapter-link]").forEach((a) => {
          a.addEventListener("click", (ev) => {
            ev.preventDefault();
            const targetSlug = a.dataset.chapterLink;
            if (targetSlug) navigate(chapterUrl(targetSlug));
          });
        });

        // Extract slides metadata
        const slideEls = Array.from(stage.querySelectorAll<HTMLElement>("section.slide"));
        setSlidesMeta(
          slideEls.map((s, idx) => ({
            index: idx,
            title: s.dataset.title || `Diapositiva ${idx + 1}`,
          }))
        );

        // Initial slide from hash (#s=N) or saved progress
        const m = window.location.hash.match(/s=(\d+)/);
        const saved = getChapterProgress(chapter.slug);
        const initialIdx = m
          ? Math.max(0, Math.min(slideEls.length - 1, parseInt(m[1], 10) - 1))
          : Math.max(0, Math.min(slideEls.length - 1, saved.slide || 0));

        setLoading(false);
        // Activate the initial slide IMMEDIATELY so slides always render even before deck script loads
        applySlideState(initialIdx, 0);

        // Load interactive deck script for this chapter and trigger aim:ready
        injectedScript = document.createElement("script");
        injectedScript.src = `/decks/${chapter.slug}.js?v=${Date.now()}`;
        injectedScript.onload = () => {
          if (cancelled) return;
          try {
            document.dispatchEvent(new Event("aim:ready", { bubbles: true }));
            document.dispatchEvent(
              new CustomEvent("aim:slide", { detail: { slide: initialIdx, step: 0 }, bubbles: true })
            );
          } catch (e) {
            console.error("Deck init error:", e);
          }
        };
        injectedScript.onerror = () => {
          if (cancelled) return;
          applySlideState(initialIdx, 0);
        };
        document.body.appendChild(injectedScript);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(String(err));
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
      if (injectedScript && injectedScript.parentNode) {
        injectedScript.parentNode.removeChild(injectedScript);
      }
    };
  }, [chapter, applySlideState, navigate]);

  if (!chapter) {
    return (
      <div className="home-wrap" style={{ textAlign: "center", paddingTop: 80 }}>
        <h2>Capítulo no encontrado</h2>
        <p style={{ color: "var(--muted)" }}>El capítulo <code>{slug}</code> no existe en el índice.</p>
        <Link className="btn primary" to="/">
          ← Volver al inicio
        </Link>
      </div>
    );
  }

  const totalSlides = slidesMeta.length || 1;
  const counterText = `${String(curSlide + 1).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}`;

  return (
    <>
      <header className="deck-topbar">
        <div className="topbar-left">
          <Link className="brand-pill" to="/">
            <span className="dot" />
            AIMaths
          </Link>
          <Link
            className="chap-crumb"
            to={courseUrl(chapter.courseSlug)}
            style={{ color: "inherit", textDecoration: "none" }}
          >
            {chapter.courseShortTitle}
          </Link>
          <span className="chap-crumb">
            Cap. {chapter.id} · {chapter.title}
          </span>
        </div>

        <div className="seg-progress" id="seg-progress">
          {slidesMeta.map((s) => (
            <button
              key={s.index}
              title={`${s.index + 1}. ${s.title}`}
              className={
                s.index === curSlide ? "active" : s.index < curSlide ? "visited" : ""
              }
              onClick={() => applySlideState(s.index, 0)}
            />
          ))}
        </div>

        <div className="topbar-right">
          <span className="slide-counter" id="slide-counter">
            {counterText}
          </span>
          <button
            className="icon-btn"
            id="btn-index"
            onClick={() => setDrawerOpen((o) => !o)}
          >
            ☰ Índice
          </button>
        </div>
      </header>

      <div
        className={`drawer-backdrop${drawerOpen ? " open" : ""}`}
        id="drawer-backdrop"
        onClick={() => setDrawerOpen(false)}
      />
      <aside className={`drawer${drawerOpen ? " open" : ""}`} id="drawer">
        <h3>
          Capítulo {chapter.id} · {chapter.title}
        </h3>
        <ul className="drawer-list" id="drawer-list">
          {slidesMeta.map((s) => (
            <li key={s.index}>
              <button
                className={s.index === curSlide ? "active" : ""}
                onClick={() => {
                  applySlideState(s.index, 0);
                  setDrawerOpen(false);
                }}
              >
                <span className="n">{String(s.index + 1).padStart(2, "0")}</span>
                <span>{s.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {error && (
        <div style={{ padding: 40, color: "#be123c", textAlign: "center" }}>{error}</div>
      )}

      <main
        className="deck-stage"
        ref={stageRef}
        style={{ opacity: loading ? 0 : 1, transition: "opacity .15s ease" }}
      />

      <nav className="deck-dock">
        <button
          className="dock-btn"
          id="dock-prev"
          onClick={goPrev}
          disabled={curSlide === 0 && curStep === 0}
        >
          ← Anterior
        </button>

        <div className="step-dots" id="step-dots">
          {maxStep > 0 &&
            Array.from({ length: maxStep + 1 }, (_, i) => (
              <span key={i} className={`dot${i <= curStep ? " on" : ""}`} />
            ))}
        </div>

        <button className="dock-btn next" id="dock-next" onClick={goNext}>
          {curSlide === totalSlides - 1 && curStep === maxStep && chapter.nextSlug
            ? "Siguiente Cap. →"
            : "Siguiente →"}
        </button>
      </nav>
    </>
  );
}
