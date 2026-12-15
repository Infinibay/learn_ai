import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getCourses,
  getCourseBySlug,
  courseUrl,
  chapterUrl,
} from "../data/curriculum";
import { loadProgress } from "../lib/progress";

export default function CoursePage() {
  const { courseSlug = "" } = useParams<{ courseSlug: string }>();
  const courses = getCourses();
  const course = getCourseBySlug(courseSlug);
  const saved = loadProgress();

  useEffect(() => {
    document.body.classList.remove("deck-mode", "on-dark-slide");
    if (course) {
      document.title = `${course.shortTitle} · ${course.title} — AIMaths`;
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [course]);

  if (!course) {
    return (
      <div className="cat-wrap" style={{ textAlign: "center", paddingTop: 80 }}>
        <h2>Curso no encontrado</h2>
        <Link className="btn primary" to="/">
          ← Volver a todos los cursos
        </Link>
      </div>
    );
  }

  const allCourseChs = course.sections.flatMap((s) => s.chapters);
  const doneCount = allCourseChs.filter((c) => saved[c.slug]?.done).length;
  const pct = allCourseChs.length ? Math.round((doneCount / allCourseChs.length) * 100) : 0;

  const nextToStudy =
    allCourseChs.find((c) => !saved[c.slug]?.done) || allCourseChs[0];

  return (
    <>
      <header className="cat-nav">
        <div className="cat-nav-left">
          <Link className="brand-pill" to="/" style={{ fontSize: 19 }}>
            <span className="dot" />
            AIMaths
          </Link>
          <Link className="cat-back" to="/">
            ← Todos los cursos
          </Link>
        </div>

        <nav className="cat-switcher" aria-label="Cambiar de curso">
          {courses.map((c) => (
            <Link
              key={c.slug}
              to={courseUrl(c.slug)}
              className={`cat-switch-pill${c.slug === course.slug ? " active" : ""}`}
            >
              {c.shortTitle}
            </Link>
          ))}
        </nav>
      </header>

      <main className="cat-wrap">
        <section className="course-banner">
          <div>
            <span
              className="level-pill"
              style={{
                background: `${course.accent}16`,
                color: course.accent,
              }}
            >
              CURSO {course.number} · {course.level}
            </span>
            <h1>{course.title}</h1>
            <p className="lead">{course.blurb}</p>

            <div className="prog-row" style={{ marginBottom: 18 }}>
              <div className="prog-track">
                <div
                  className="prog-fill"
                  style={{ width: `${pct}%`, background: course.accent }}
                />
              </div>
              <span className="prog-label">
                {doneCount} / {allCourseChs.length} capítulos ({pct}%)
              </span>
            </div>

            <div className="btn-row">
              {nextToStudy && (
                <Link className="btn primary" to={chapterUrl(nextToStudy.slug)}>
                  ▶ {doneCount > 0 ? `Continuar Cap. ${nextToStudy.id}` : `Empezar Cap. ${nextToStudy.id}`}
                </Link>
              )}
            </div>
          </div>

          <div className="course-banner-art">
            <img src={course.cover} alt={course.title} />
          </div>
        </section>

        {course.sections.map((sec) => {
          const secDone = sec.chapters.filter((c) => saved[c.slug]?.done).length;
          return (
            <section className="sec-block" key={sec.slug}>
              <div className="sec-head">
                <h2>{sec.title}</h2>
                <span className="sec-blurb">{sec.blurb}</span>
                <div className="sec-actions">
                  <span className="sec-count">
                    {secDone} / {sec.chapters.length} capítulos
                  </span>
                  {sec.pdf && (
                    <a
                      className="btn"
                      href={sec.pdf}
                      target="_blank"
                      rel="noreferrer"
                      download
                      style={{ padding: "5px 11px", fontSize: 12.5 }}
                    >
                      📄 PDF Resumen
                    </a>
                  )}
                </div>
              </div>

              <div className="ch-visual-grid">
                {sec.chapters.map((ch) => {
                  const st = saved[ch.slug];
                  const statusCls = st?.done
                    ? "done"
                    : st && st.slide > 0
                    ? "inprog"
                    : "ready";
                  const statusTxt = st?.done
                    ? "✓ Completado"
                    : st && st.slide > 0
                    ? `En curso · s.${st.slide + 1}`
                    : "Disponible";

                  return (
                    <Link className="ch-card" to={chapterUrl(ch.slug)} key={ch.slug}>
                      <div className="ch-card-thumb">
                        <img src={ch.cover} alt={ch.title} loading="lazy" />
                      </div>
                      <div className="ch-card-body">
                        <div className="ch-card-top">
                          <span className="ch-num-pill">CAP. {ch.id}</span>
                          <span className={`ch-status-pill ${statusCls}`}>
                            {statusTxt}
                          </span>
                        </div>
                        <h3 className="ch-card-title">{ch.title}</h3>
                        <p className="ch-card-sub">{ch.subtitle}</p>
                        <div className="ch-card-foot">
                          <span>{ch.sources}</span>
                          <span>→</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </main>
    </>
  );
}
