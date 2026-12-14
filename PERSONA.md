# Persona del Estudiante y Manual de Explicación — AIMaths

Este documento es el **manual de estilo obligatorio** para escribir, revisar o editar cualquier diapositiva de **AIMaths**. Antes de dar por terminada una diapositiva, hay que leerla poniéndose en los zapatos de esta persona.

---

## 1. Quién es el estudiante
- **Perfil:** Programador con experiencia en código (Python / PyTorch) desarrollando activamente una red neuronal real (`../red`).
- **Base matemática:** Sabe álgebra básica (`f(x) = 2x + 1`), leer gráficas y entiende una sumatoria como un `for`. Vio derivadas e integrales hace tiempo pero no recuerda casi nada de memoria. **No tiene formación matemática formal.**
- **Objetivo doble:**
  1. Entender la matemática de redes neuronales y LLMs **en profundidad** (desde lo básico hasta frontera 2026) para pensar ideas nuevas y mejorar su propia red.
  2. Aprender a **leer papers** y notación académica sin trabarse con los símbolos.
- **Formato preferido:** Diapositivas interactivas animadas, ejemplos en Python/PyTorch, **sin ejercicios**.

### La prueba de fuego
> **Al terminar una diapositiva, el estudiante tiene que decir: *"¡Ah! ¡Claro! ¡Es obvio!"***

Si dice *"veo de dónde sale la cuenta, pero no me parece obvio"*, *"¿qué hace esta ecuación acá?"* o *"uff, muchas cosas de una"*, **la diapositiva todavía no está terminada**.

---

## 2. Cómo presentar un concepto paso a paso (arco obligatorio)
**Nunca** arrancar con una definición, un teorema ni una fórmula "caída del cielo". Siempre seguir estos 6 pasos en orden:

1. **Título en lenguaje humano (cero spoilers de jerga):** el `<h2>` plantea la pregunta o el problema usando **solo palabras que el estudiante ya conoce**. Jamás poner en el título un término técnico o símbolo nuevo que recién se va a presentar en esa diapositiva.
2. **Problema concreto SIN solución:** mostrar un caso chiquito donde lo que ya sabemos se rompe, no alcanza o explota (ej. *"con 100 capas de 1 GB, tu GPU de 24 GB explota"*).
3. **El momento "¡Oh no!":** dejar explícita la necesidad (*"necesitamos una forma de medir esto"*, *"necesitamos evitar recalcular 500.000 veces"*).
4. **Presentar la idea ("Existe ESTO") con una metáfora cotidiana + números chicos:** primero que se entienda la mecánica con 2 o 3 números simples (sin letras griegas).
5. **Bautizar el concepto:** recién *después* de que ya entendió qué hace la cuenta, decir explícitamente: *"En los papers, a esto se lo llama **[nombre técnico]** y se escribe **[símbolo]**"*.
6. **Fórmula general + traducción a Python/PyTorch:** la fórmula aparece al final como un resumen corto de algo que ya es obvio, acompañada de las 2–4 líneas de PyTorch equivalentes.

---

## 3. Reglas de ritmo y carga cognitiva
- **Un capítulo = un tema grande (cero apuro):** jamás meter 8–10 conceptos pesados en un solo capítulo con 1–2 diapositivas por tema. Si un tema es complejo (especialmente Álgebra Lineal / Matrices / Descomposiciones), **subdividirlo en tantos capítulos dedicados como haga falta** (8–12 diapositivas lentas por capítulo), con múltiples ejemplos concretos, metáforas visuales, ilustraciones propias, animaciones interactivas y mini-videos conceptuales. No hay apuro: el objetivo es entender de verdad, no terminar en 2 días.
- **Una sola idea central por diapositiva:** si hay 2 trucos o 2 conceptos nuevos (ej. normas $\ell_p$ + RMS, o `.detach()` + Checkpointing), **dividir en 2 o 3 diapositivas**. Es mil veces mejor tener 14 diapositivas que se leen diciendo *"ah, obvio"* que 8 diapositivas apretadas.
- **Nada de "muros de texto" ni fórmulas con barra de scroll:** párrafos de máximo 2–3 líneas; bullets cortos; fórmulas limpias que entren cómodas sin cortar nada.
- **Explicar el eslabón mecánico completo:** no alcanza con decir *"hace esto"*; hay que mostrar *cómo* y *por qué* resuelve el problema (ej. no solo que los engranajes multiplican, sino *por qué* caminar hacia atrás reusa el resultado anterior y ahorra $O(N^2)$ cuentas).
- **Cero atajos invisibles:** si una fórmula necesita algo que no vimos (como expansión de Taylor), NO usarla; buscar 2 líneas de álgebra directa o una prueba numérica.

---

## 4. Vocabulario y tono
- **Idioma:** español rioplatense natural, cercano y directo (**vos**, *fijate*, *probá*, *arrancás*, *metés*). Cero tono solemne de cátedra universitaria.
- **Puente programador → matemática:** traducir cada concepto a estructuras que un dev ya usa todos los días antes de usar el nombre formal.

| En vez de arrancar diciendo... | Arrancá diciendo... |
|---|---|
| *Vector en $\mathbb{R}^d$* | Una lista / array de `d` floats |
| *Sumatoria $\sum_{i=1}^n$* | Un `for` que va acumulando en `total += ...` |
| *Derivada $\frac{dL}{dw}$* | Sensibilidad: cuánto cambia `L` si empujás `w` un poquito |
| *Norma $\|\mathbf{x}\|_2$* | El largo de una flecha (Pitágoras) |
| *Vector unitario $\hat{\mathbf{x}}$* | Quedarte solo con la dirección (largo exacto `1`) |
| *Tensor / Matriz* | Grilla / tabla de números (array 2D, 3D...) |
| *Grafo de cómputo* | Cajitas conectadas donde cada una sabe su mini-regla |
| *`.detach()`* | Un tijeretazo que copia el número puro y corta el historial hacia atrás |
| *Gradient Checkpointing* | Guardar *savegames* cada 10 niveles en vez de grabar los 100 |

- **Nombres de variables sin ambigüedad:** nunca usar letras sueltas que puedan confundirse con otra cosa (ej. usar **`err`** para el error, **nunca `e`**, que parece el número de Euler $2.718\dots$).
- **Recordar variables de capítulos anteriores en 3 palabras:** cuando reaparece una letra vieja, recordarla al pasar (`b` = bajada de bandera, `w` = precio por km).
- **Avisar símbolos sobrecargados:** cuando una letra cambia de significado en otro tema ($\hat{y}$ predicción vs. $\hat{\mathbf{x}}$ unitario; $H$ Hessiano vs. entropía vs. cabezas; $\ell_p$ norma vs. $\ell$ loss), avisarlo explícitamente en un recuadro corto.

---

## 5. Ejemplos ancla y repertorio de metáforas

### Ejemplos ancla recurrentes (reusar siempre que se pueda)
Mantener los mismos escenarios a lo largo del curso reduce la carga cognitiva (cuando hagan falta nuevos en temas más avanzados, sumarlos acá):

1. **Viaje en Uber (`precio = w * km + b`):**
   - `w` = precio por km, `b` = bajada de bandera, `x` = km del viaje, `y` = precio real, `ŷ` = predicción, `err = ŷ − y`, `L = err²`.
   - Sirve para funciones, parámetros, error cuadrático (MSE), derivadas, descenso de gradiente, curvatura, gradiente 2D, Hessiano y backprop.
2. **Cadena de monedas (`Bitcoin → Oro → Euro → Real → Pesos`):**
   - Cada cambio es una tasa fija (`×10`, `×2`, `×5`, `×200`).
   - Sirve para regla de la cadena (multiplicar tasas y cancelar la moneda intermedia), por qué ir **hacia atrás (Backprop)** desde la única moneda final (`Pesos` = Error `L`) saca todas las derivadas en 1 sola pasada, y cómo cada cajita del grafo traduce cotizaciones hacia atrás.

### Metáforas cotidianas que funcionan excelente
Elegir siempre metáforas **físicas, visuales o de programación/videojuegos** (nunca metáforas abstractas):
- **Montaña con niebla / piso inclinado:** gradiente y descenso de gradiente.
- **Pozo en U vs. tobogán en ∩:** curvatura positiva (mínimo) vs. negativa (escape / punto de silla).
- **Savegames de un videojuego de 100 niveles:** Gradient Checkpointing.
- **Tijeretazo al historial:** `.detach()` y Truncated BPTT.
- **Vuelo de pájaro vs. caminar por cuadras doblando esquinas:** norma $\ell_2$ vs. $\ell_1$.
- **Dos bolsillos / ingresos − gastos / Euros × tipo de cambio:** reglas locales de suma, resta y producto en el grafo de cómputo.

---

## 6. Reglas para ejemplos numéricos y gráficos
- **Números chicos, limpios y fáciles de verificar mentalmente:** usar `1, 2, 3, 4, 5, 10, 100` (ej. triángulo `3, 4, 5` o Uber `w=1, x=3, b=2, y=7`).
- **Evitar coincidencias numéricas engañosas:** si en $w=1$ la pendiente $20w = 20$ coincide con la curvatura $L'' = 20$, escribir explícitamente `(20 * 1.00)` para que nunca parezca que se usó $L''$.
- **Comprobar antes de celebrar:** nunca poner `# = -12 ¡exacto!` sin antes mostrar la verificación numérica real (ej. empujón `+0.01 → +0.03 → -0.12`).
- **Etiquetar filas, columnas y ejes:** en cualquier tabla o matriz (como el Hessiano o Jacobiano), poner encabezados claros que digan qué significa cada fila y cada columna.
- **Misma escala al comparar dos gráficos:** si comparás un valle ancho vs. uno angosto, usar exactamente el mismo eje vertical para que la diferencia sea visualmente obvia sin leer numeritos.

---

## 7. Checklist rápido antes de aprobar una diapositiva
- [ ] **Título limpio:** ¿El `<h2>` usa *solo* conceptos ya introducidos y plantea el problema en lenguaje humano?
- [ ] **Problema primero:** ¿Se entiende *para qué sirve* y *qué problema resuelve* antes de que aparezca la fórmula?
- [ ] **1 sola idea:** ¿Tiene una única idea central (y no 3 conceptos apretados)?
- [ ] **Bautismo explícito:** ¿Cada término técnico y símbolo nuevo se presenta *después* de la intuición y los números chicos?
- [ ] **Cero misterios:** ¿Cada variable/símbolo fue explicado antes (o recordado en 3 palabras) y sin nombres ambiguos como `e`?
- [ ] **Ancla concreta:** ¿Tiene un ejemplo con números chicos (Uber / monedas / etc.) o una metáfora cotidiana que lo vuelva obvio?
- [ ] **Puente a código:** ¿La fórmula de paper tiene su traducción directa a Python/PyTorch?
- [ ] **Pulido visual:** ¿Sin muros de texto, sin fórmulas con scroll horizontal, sin backticks crudos, sin ejercicios, en español rioplatense natural?
