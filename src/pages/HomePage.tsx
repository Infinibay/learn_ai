import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  getCourses,
  getAllChapters,
  courseUrl,
  chapterUrl,
} from "../data/curriculum";
import { loadProgress } from "../lib/progress";

export default function HomePage() {
  const courses = getCourses();
  const chapters = getAllChapters();
  const saved = loadProgress();

  useEffect(() => {
    document.body.classList.remove("deck-mode", "on-dark-slide");
    document.title = "AIMaths — Domina la IA desde adentro";
  }, []);

  const totalDone = chapters.filter((c) => saved[c.slug]?.done).length;
  const totalPct = chapters.length ? Math.round((totalDone / chapters.length) * 100) : 0;

  const resumeCh =
    chapters.find((c) => {
      const p = saved[c.slug];
      return p && !p.done && p.slide > 0;
    }) || chapters.find((c) => !saved[c.slug]?.done) || chapters[0];
  const resumeProg = saved[resumeCh.slug];

  return (
    <>
      <header className="cat-nav">
        <div className="cat-nav-left">
          <Link className="brand-pill" to="/" style={{ fontSize: 21 }}>
            <span className="dot" />
            AIMaths
          </Link>
        </div>

        <div className="cat-prog-pill">
          <span className="pdot" />
          <span>
            Progreso global: {totalDone}/{chapters.length} ({totalPct}%)
          </span>
        </div>
      </header>

      <main className="cat-wrap">
        <section className="cat-hero">
          <div className="eyebrow">Catálogo de cursos · {chapters.length} capítulos interactivos</div>
          <h1>
            Domina la IA <em>desde adentro</em>.
          </h1>
          <p className="lead">
            Rutas paso a paso para programadores: sin fórmulas caídas del cielo, un solo tema por
            capítulo y cada ecuación traducida directo a PyTorch.
          </p>
          <div className="btn-row">
            <Link
              className="btn primary"
              to={chapterUrl(resumeCh.slug, resumeProg?.slide ? resumeProg.slide + 1 : undefined)}
              style={{ padding: "12px 24px", fontSize: 15.5 }}
            >
              {resumeProg && resumeProg.slide > 0 && !resumeProg.done
                ? `▶ Continuar Cap. ${resumeCh.id} · ${resumeCh.title}`
                : `▶ Empezar Cap. ${resumeCh.id} · ${resumeCh.title}`}
            </Link>
            <Link
              className="btn"
              to={courseUrl(courses[0].slug)}
              style={{ padding: "12px 20px", fontSize: 15 }}
            >
              Explorar Curso 1 →
            </Link>
          </div>
        </section>

        <section className="courses-grid">
          {courses.map((course) => {
            const chs = course.sections.flatMap((s) => s.chapters);
            const doneCount = chs.filter((c) => saved[c.slug]?.done).length;
            const pct = chs.length ? Math.round((doneCount / chs.length) * 100) : 0;

            return (
              <Link className="course-card" to={courseUrl(course.slug)} key={course.slug}>
                <div className="course-card-media">
                  <img src={course.cover} alt={course.title} loading="lazy" />
                </div>
                <div className="course-card-body">
                  <span
                    className="level-pill"
                    style={{
                      background: `${course.accent}16`,
                      color: course.accent,
                    }}
                  >
                    CURSO {course.number} · {course.level}
                  </span>
                  <h2>{course.title}</h2>
                  <p>{course.blurb}</p>
                  <div className="course-meta">
                    {course.sections.length}{" "}
                    {course.sections.length === 1 ? "sección" : "secciones"} ·{" "}
                    {course.totalChapters} capítulos
                  </div>
                  <div className="prog-row">
                    <div className="prog-track">
                      <div
                        className="prog-fill"
                        style={{ width: `${pct}%`, background: course.accent }}
                      />
                    </div>
                    <span className="prog-label">{pct}% completado</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </section>
      </main>
    </>
  );
}
