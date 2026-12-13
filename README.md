# AIMaths

Curso interactivo: la matemática de las redes neuronales y los LLMs, para programadores.

## Cómo abrirlo

Abrí `index.html` en el navegador (doble clic). No necesita servidor ni internet:
KaTeX está incluido en `vendor/`.

Si preferís un servidor local:

    python3 -m http.server 8000   # y entrá a http://localhost:8000

## Estructura

- `index.html` — portada y mapa del curso (con progreso guardado en el navegador).
- `chapters/NN-*.html` — un archivo por capítulo.
- `js/curriculum.js` — el temario completo (agregar `file:` a un capítulo lo habilita).
- `js/course.js` — barra lateral, progreso, render de fórmulas.
- `js/chNN.js` — widgets interactivos de cada capítulo.
- `_sources/` — texto extraído de los libros (uso personal, no publicar).
