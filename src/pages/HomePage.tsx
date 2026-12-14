import { useEffect } from "react";
import { Link } from "react-router-dom";
import { getNumberedParts, getAllChapters, chapterUrl } from "../data/curriculum";
import { loadProgress } from "../lib/progress";

export default function HomePage() {
  const parts = getNumberedParts();
  const chapters = getAllChapters();
  const saved = loadProgress();

  useEffect(() => {
    document.body.classList.remove("deck-mode", "on-dark-slide");
    document.title = "AIMaths — Entender la IA desde adentro";
  }, []);

  // Pick first unfinished chapter (or chapter 1) for the Hero CTA
  const firstCh = chapters[0];
  const firstProgress = saved[firstCh.slug];
  const resumeCh =
    chapters.find((c) => {
      const p = saved[c.slug];
      return p && !p.done && p.slide > 0;
    }) || firstCh;
  const resumeProg = saved[resumeCh.slug];

  return (
    <>
      <header className="home-nav">
        <Link className="brand-pill" to="/" style={{ fontSize: 22 }}>
          <span className="dot" />
          AIMaths
        </Link>
        <span style={{ fontSize: 14, color: "var(--muted)" }}>
          Curso visual e interactivo para programadores · {chapters.length} capítulos
        </span>
      </header>

      <main className="home-wrap">
        <section className="hero-banner">
          <div>
            <div className="eyebrow">Sin dar nada por sabido</div>
            <h1>
              La matemática de la IA, explicada hasta que sea <em>obvia</em>.
            </h1>
            <p className="lead">
              Diapositivas interactivas con ilustraciones animadas, perillas que podés mover y cada
              fórmula traducida directo a Python. Pensado para programadores que quieren entender{" "}
              {chapters.length} capítulos paso a paso desde cero hasta LLMs de frontera y nuestra
              arquitectura real en <code>red/</code>.
            </p>
            <div className="btn-row">
              {resumeProg && resumeProg.slide > 0 && !resumeProg.done ? (
                <Link
                  className="btn primary"
                  to={chapterUrl(resumeCh.slug, resumeProg.slide + 1)}
                  style={{ padding: "12px 24px", fontSize: 16 }}
                >
                  ▶ Continuar Cap. {resumeCh.id} (Diapositiva {resumeProg.slide + 1})
                </Link>
              ) : (
                <Link
                  className="btn primary"
                  to={chapterUrl(firstCh.slug)}
                  style={{ padding: "12px 24px", fontSize: 16 }}
                >
                  ▶ Empezar Capítulo {firstCh.id}
                </Link>
              )}
              {firstProgress?.done && (
                <Link className="btn" to={chapterUrl(firstCh.slug)}>
                  ↺ Repasar Cap. {firstCh.id}
                </Link>
              )}
            </div>
          </div>
          <div className="art-frame">
            <img
              src="/img/ch01-machine.jpg"
              alt="Máquina de aprendizaje con perillas"
              className="anim-kenburns"
            />
          </div>
        </section>

        <section className="pill-grid">
          <div className="pill-card">
            <div className="ico">🎬</div>
            <h4>Diapositivas paso a paso</h4>
            <p>
              Nada de paredes interminables de texto. Cada concepto avanza en pasos cortos, con
              escenas visuales que se animan a tu ritmo.
            </p>
          </div>
          <div className="pill-card">
            <div className="ico">🎛️</div>
            <h4>Tocar antes de leer</h4>
            <p>
              Movés perillas, arrastrás sobre el mapa del error y mirás al modelo entrenar en vivo.
              La fórmula aparece al final como resumen.
            </p>
          </div>
          <div className="pill-card">
            <div className="ico">🐍</div>
            <h4>Fórmula = Código</h4>
            <p>
              Cada símbolo matemático tiene su traducción directa a Python. Si entendés un{" "}
              <code>for</code>, entendés una sumatoria.
            </p>
          </div>
        </section>

        <section id="course-map">
          {parts.map((part) => (
            <div className="part-block" key={part.slug}>
              <div
                className="part-head"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "baseline",
                  gap: "10px 16px",
                }}
              >
                <h2>{part.title}</h2>
                <span>{part.blurb}</span>
                {part.pdf && (
                  <a
                    className="btn"
                    href={part.pdf}
                    target="_blank"
                    rel="noreferrer"
                    download
                    style={{
                      padding: "6px 12px",
                      fontSize: 13,
                      whiteSpace: "nowrap",
                      marginLeft: "auto",
                    }}
                  >
                    📄 PDF Resumen
                  </a>
                )}
              </div>

              <div className="ch-grid">
                {part.chapters.map((ch) => {
                  const st = saved[ch.slug];
                  return (
                    <Link className="ch-tile" to={chapterUrl(ch.slug)} key={ch.slug}>
                      <div>
                        <div className="top">
                          <span className="num">CAP. {ch.id}</span>
                          <span className="badge ready">
                            {st?.done ? "✓ Completado" : "Disponible"}
                          </span>
                        </div>
                        <div className="title">{ch.title}</div>
                        <div className="sub">{ch.subtitle}</div>
                      </div>
                      <div className="src">{ch.sources}</div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      </main>
    </>
  );
}
