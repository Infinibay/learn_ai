window.addEventListener("aim:ready", () => {
  const btns = document.querySelectorAll(".mem-tier-btn");
  const tag = document.getElementById("mem-detail-tag");
  const text = document.getElementById("mem-detail-text");
  if (!btns.length || !tag || !text) return;

  const info = [
    {
      tag: "Piso 1 · Pesos FFN (Memoria Paramétrica)",
      text: "Hechos congelados durante el pre-entrenamiento (ej. 'París es la capital de Francia'). Lectura rapidísima en cada token, pero imposible de editar sin re-entrenar o hacer LoRA.",
    },
    {
      tag: "Piso 2 · KV Cache / Ring Attention (Corto Plazo)",
      text: "Guarda las llaves y valores exactos de cada token de la conversación actual. Precisión 100% literal, pero crece linealmente O(T) en VRAM y se borra al cerrar la sesión.",
    },
    {
      tag: "Piso 3 · PKM / PEER (Memoria Dispersa Masiva)",
      text: "Millones de mini-slots internos direccionados con 2 sub-claves en O(√N). Permite escalar la capacidad enciclopédica del modelo sin aumentar los FLOPs por token.",
    },
    {
      tag: "Piso 4 · RAG + HNSW (Memoria Externa Vectorial)",
      text: "Base de datos vectorial fuera de la GPU (millones o miles de millones de documentos). Se actualiza en tiempo real sin tocar pesos y se inyecta al contexto vía búsqueda aproximada.",
    },
    {
      tag: "Piso 5 · Fast Weights / Titans / HyperCartridges",
      text: "Una matriz de memoria comprimida de tamaño fijo O(1) que se actualiza con regla delta mientras lee. Aprende hechos nuevos de la sesión al vuelo sin inflar el KV Cache.",
    },
  ];

  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-tier") || "0", 10);
      btns.forEach((b) => {
        b.style.borderColor = "";
        b.style.background = "";
      });
      btn.style.borderColor = "#0d9488";
      btn.style.background = "#f0fdfa";
      tag.textContent = info[idx].tag;
      text.textContent = info[idx].text;
    });
  });
});
