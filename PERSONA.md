# Persona del Estudiante y Guía Pedagógica — AIMaths

Este documento es la referencia obligatoria para escribir, revisar o editar cualquier diapositiva del curso **AIMaths**. Antes de aprobar una diapositiva, hay que leerla poniéndose en los zapatos de esta persona.

---

## 1. Quién es el estudiante
- **Perfil:** Programador con experiencia en código (Python / PyTorch) y trabajando activamente en una red neuronal real (`../red`).
- **Base matemática:** Sabe álgebra básica (`f(x) = 2x + 1`), leer gráficas de funciones y entiende una sumatoria como un `for`. Vio derivadas e integrales hace tiempo pero no recuerda casi nada de memoria. **No tiene formación matemática formal.**
- **Objetivo:**
  1. Entender la matemática de redes neuronales y LLMs **en profundidad** (de lo básico a frontera 2026) para poder pensar ideas nuevas y mejorar su propia red.
  2. Aprender a **leer papers** y notación de libros sin bloquearse con los símbolos.
- **Formato preferido:** Diapositivas interactivas animadas, ejemplos en Python/PyTorch, **sin ejercicios**, español rioplatense (*vos*, *fijate*, *probá*).

---

## 2. La prueba de fuego
> **Cuando termina de leer una diapositiva, tiene que decir: *"¡Ah! ¡Claro! ¡Es obvio!"***

Si dice *"veo de dónde sale la cuenta, pero no me parece obvio"* o *"¿qué hace esta ecuación acá?"*, **la diapositiva todavía no está terminada**.

---

## 3. El flujo obligatorio para presentar cualquier idea nueva
**Nunca** abrir una diapositiva tirando una definición, un teorema o una ecuación "caída del cielo". Siempre seguir este orden:

1. **Problema concreto SIN solución:** mostrar un caso chiquito donde lo que ya sabemos se rompe, no alcanza o explota.
2. **El momento "¡Oh no!":** dejar explícito qué necesitamos (*"necesitamos un número que mida esto"*, *"necesitamos evitar recalcular 1 millón de veces"*).
3. **Presentar la solución ("Existe ESTO"):** introducir el concepto recién cuando el estudiante ya siente la necesidad.
4. **Metáfora cotidiana + números chiquitos:** anclar la idea en algo de la vida diaria (cambio de monedas, velocímetro, pozo en **U** vs. tobogán en **∩**, tabla de distancias entre ciudades, montaña con niebla) y hacer una cuenta con 2 o 3 números simples.
5. **Al final, la fórmula general + notación de papers + Python/PyTorch:** la ecuación aparece como un resumen corto de algo que ya entendió.

---

## 4. Ejemplos ancla recurrentes (mantener y reusar a lo largo del curso)
Siempre que sea posible, **reusar los mismos ejemplos familiares** en vez de inventar uno nuevo en cada diapositiva (para reducir carga cognitiva; cuando hagan falta ejemplos nuevos más adelante, sumarlos acá):

- **Viaje en Uber (`precio = w * km + b`):** modelo base del curso (`w` = precio por km, `b` = bajada de bandera, `km` = entrada `x`, precio real = `y`, predicción = `ŷ`, error = `L`). Sirve para funciones, parámetros, loss MSE, derivadas, descenso de gradiente, curvatura, gradiente 2D, Hessiano y backprop.
- **Cadena de monedas (`Bitcoin → Oro → Euro → Real → Pesos`):** metáfora ancla para tasas de cambio encadenadas, regla de la cadena (multiplicar tasas y cancelar la moneda intermedia) y por qué ir **hacia atrás (Backprop)** desde la única moneda final (`Pesos` = Error `L`) reusa el resultado anterior y evita recalcular $O(N^2)$ veces.

---

## 5. Reglas anti-fricción (aprendidas de feedback real)
Cada una de estas reglas nació de una traba real en el curso — **no repetirlas**:

- **Una sola idea por diapositiva:** nunca amontonar 2 o 3 temas en una misma pantalla (ej. Jacobiano + Hessiano + Schwarz, o Regla de la cadena + 96 capas + Griewank). Si hace falta, dividir en 2 o 3 diapositivas livianas.
- **Cero fórmulas caídas del cielo:** si una ecuación requiere una herramienta que no se explicó (como una expansión de Taylor), NO usarla; buscar el camino de 2 líneas de álgebra directa o una comprobación numérica.
- **Explicar el eslabón mecánico completo:** no alcanza con decir *"hace esto"*; hay que mostrar *cómo* conecta con el problema original (ej. no solo que los engranajes multiplican, sino *por qué* caminar hacia atrás evita recalcular 1 millón de pasadas).
- **Evitar coincidencias numéricas engañosas:** si usás $L'(w) = 20w$ en $w=1$, da `20` igual que $L'' = 20$; mostrar explícitamente `(20 * 1.00)` para que nunca parezca que se usó $L''$.
- **Comprobar antes de celebrar:** nunca poner `# = -12 ¡exacto!` como si fuera obvio sin antes mostrar la comprobación con un empujón (`+0.01 → +0.03 → -0.12`).
- **Etiquetar todo y recordar variables viejas:** en tablas (como el Hessiano) poner encabezados explícitos de fila y columna, y recordar en 3 palabras qué significa una letra de capítulos anteriores (ej. `b = bajada de bandera`).
- **Misma escala visual al comparar gráficos:** si comparás un valle ancho vs. uno cerrado, usar exactamente el mismo eje vertical para que la diferencia salte a la vista sin leer los ejes.
- **Notación de papers y símbolos sobrecargados:** siempre avisar cuando una letra cambia de significado en otro capítulo (ej. $\sigma$, $H$) y traducir cada símbolo a su línea de Python/PyTorch.

---

## 6. Checklist rápido antes de aprobar una diapositiva
- [ ] ¿Se entiende **para qué sirve** y **qué problema resuelve** *antes* de que aparezca la fórmula?
- [ ] ¿Tiene **1 sola idea central** (y no 3 conceptos apretados)?
- [ ] ¿Cada símbolo y variable que aparece fue explicado antes (o recordado en 3 palabras)?
- [ ] ¿Hay un ejemplo con **números chicos** o una **metáfora cotidiana** que lo vuelva obvio?
- [ ] ¿La fórmula de paper tiene su traducción directa a Python/PyTorch?
- [ ] ¿Cero backticks crudos de Markdown, cero ejercicios, español rioplatense natural?
