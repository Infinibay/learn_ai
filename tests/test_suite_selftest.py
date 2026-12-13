#!/usr/bin/env python3
"""Offline fixture-based self-tests verifying every Tier 1 and Tier 3 detector."""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

TESTS_DIR = Path(__file__).resolve().parent
REPO_ROOT = TESTS_DIR.parent
if str(TESTS_DIR) not in sys.path:
    sys.path.insert(0, str(TESTS_DIR))

from tier1_chapters import run_tier1
from tier2_boundaries import ensure_server, run_browser_tiers
from tier3_consistency import (
    check_cap28_red_fidelity,
    check_prerequisite_ledgers,
    run_tier3,
)

CHAPTER_SLUGS = [
    "01-aprender", "02-derivada", "03-gradiente-1d", "04-gradiente",
    "05-cadena-autograd", "06-vectores", "07-producto-punto", "08-matrices",
    "09-tensores", "10-svd-lora", "11-neurona", "12-mlp",
    "13-entrenar-bien", "14-generalizar", "15-exp-log", "16-probabilidad",
    "17-softmax", "18-entropia", "19-tokens-embeddings", "20-autorregresivo",
    "21-atencion", "22-transformer", "23-entrenar-llm", "24-mas-alla",
    "25-generar", "26-leer-papers", "27-diagnosticar", "28-nuestra-red",
]

FRONTIER_TEXT = (
    "MLA Multi-Head Latent Attention, MTP Multi-Token Prediction, Muon, RLHF, DPO, GRPO, RLVR, "
    "Diffusion LLM, Conformal prediction, SAE Sparse Autoencoder, Superposition, Jacobian and Hessian."
)


def _make_valid_html(ch_id: str, title: str, extra_prose: str = "", extra_code: str = "import torch\nx = torch.zeros(2)") -> str:
    scripts = (
        '<script src="../vendor/katex/katex.min.js"></script>\n'
        '<script src="../vendor/katex/contrib/auto-render.min.js"></script>\n'
        '<script src="../js/deck.js"></script>\n'
        '<script src="../js/plot-lib.js"></script>\n'
        f'<script src="../js/ch{ch_id}-deck.js"></script>'
    )
    apparatus = ""
    if ch_id in ("01", "26"):
        apparatus = (
            "<p>Escalera de pasos: ¿Qué hace? Intuición. Leer la fórmula paso a paso.</p>"
            "<p>Convenciones tipográficas: negrita para vectores, cuidado con los símbolos sobrecargados.</p>"
        )
    return f"""<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><title>{ch_id} · {title} — AIMaths</title></head>
<body class="deck-mode" data-root="../" data-chapter="{ch_id}">
<header class="deck-topbar">
  <span class="chap-crumb">Cap. {ch_id} · {title}</span>
  <div id="seg-progress"></div><span id="slide-counter">01 / 02</span><button id="btn-index">☰</button>
</header>
<div id="drawer-backdrop"></div><aside id="drawer"><ul id="drawer-list"></ul></aside>
<main class="deck-stage">
  <section class="slide" id="slide-1" data-title="Intro">
    <h1>{title}</h1>
    <p>Fijate en tu modelo, probá mover esta perilla y mirá cómo cambia $x + 1$.</p>
    <p>Imaginá una guía de 20 ejercicios o las pruebas de benchmark, esto es tu turno como investigador, usalo bien.</p>
    {apparatus}
    {extra_prose}
    <img src="../img/sample.jpg" alt="ok">
    <pre><code class="py">{extra_code}</code></pre>
    <div data-step="1" id="c{ch_id}-box">Paso 1</div>
    <div data-step="2">Paso 2</div>
  </section>
  <section class="slide" id="slide-2" data-title="Cierre">
    <p>Calculá el resultado y fijate en la gráfica.</p>
    <a href="28-nuestra-red.html">Siguiente: Cap. 28</a>
  </section>
</main>
<nav class="deck-dock"><button id="dock-prev"></button><div id="step-dots"></div><button id="dock-next"></button></nav>
{scripts}
</body>
</html>
"""


def _make_valid_cap28_html() -> str:
    extra = (
        "<p>DecoupledByteModel (tiny 696,209 | base 73.64M = 73,640,851 | large 584.36M = 584,356,379; "
        "EpisodicL2Bank, EpisodicL2Reader) y HyperCartridgeModel (584,358,670; HyperCartridgeBank, Bochner RFF, ReLU^2).</p>"
        "<p>StreamingByteCodec: BYTE_VOCAB_SIZE=257, W=256, DFA S=47 prefix-doubling, float64 modular RoPE.</p>"
        "<p>MultiLoopReasoningCore: max_loops=10, loop_bptt_k=4, ponder_prior_p=0.25, "
        "depth_scale = 1/sqrt(max_loops) = 1/sqrt(10) fijo.</p>"
        "<p>FactorizedPKMBank: n_keys=512 (262,144 slots), Top-8, hipérbola de Dirichlet, ortogonalidad de Welch.</p>"
        "<p>EpisodicL2Bank: subpage_words=8, tau=0.08, sim_threshold=0.50, Null-Sink, int8 _pack_msb1, CRC32, blake2b.</p>"
        "<p>Entrenamiento: HybridMuonAdamW / Muon y LOOP_SCHEDULE 0:2,5000:4,15000:6,30000:8,50000:10.</p>"
        f"<p>{FRONTIER_TEXT}</p>"
    )
    return _make_valid_html("28", "Título 28", extra_prose=extra)


def _create_synthetic_repo(root: Path) -> None:
    (root / "chapters").mkdir(parents=True, exist_ok=True)
    (root / "js").mkdir(parents=True, exist_ok=True)
    (root / "img").mkdir(parents=True, exist_ok=True)
    (root / "img" / "sample.jpg").write_bytes(b"\xff\xd8\xff\xe0fakejpg")

    curr_entries = []
    for slug in CHAPTER_SLUGS:
        ch_id = slug[:2]
        title = f"Título {ch_id}"
        curr_entries.append(
            f'      {{ id: "{ch_id}", title: "{title}", subtitle: "Sub {ch_id}", file: "chapters/{slug}.html", sources: "[K]" }}'
        )
        html = _make_valid_cap28_html() if ch_id == "28" else _make_valid_html(ch_id, title)
        (root / "chapters" / f"{slug}.html").write_text(html, encoding="utf-8")
        js = (
            f'// // comment with Softmax and tú should be ignored\n'
            f'document.addEventListener("aim:ready", () => {{\n'
            f'  const el = document.getElementById("c{ch_id}-box");\n'
            f'  if (el) el.dataset.ok = "1";\n'
            f'}});\n'
        )
        (root / "js" / f"ch{ch_id}-deck.js").write_text(js, encoding="utf-8")

    curr_js = (
        "window.CURRICULUM = [\n"
        "  {\n"
        '    part: "Parte 0",\n'
        '    blurb: "Test",\n'
        "    chapters: [\n"
        + ",\n".join(curr_entries)
        + "\n    ]\n  }\n];\n"
    )
    (root / "js" / "curriculum.js").write_text(curr_js, encoding="utf-8")
    (root / "index.html").write_text(
        '<html><body><div id="course-map"></div><img src="img/sample.jpg"><script src="js/curriculum.js"></script>'
        '<script>localStorage.getItem("aimaths-deck-v2");</script></body></html>',
        encoding="utf-8",
    )


class TestSuiteSelftest(unittest.TestCase):
    def test_clean_synthetic_repo_passes_tier1_and_tier3(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _create_synthetic_repo(root)
            t1 = run_tier1(root)
            self.assertTrue(t1["passed"], f"Expected Tier 1 PASS on clean fixture, got: {t1}")
            t3 = run_tier3(root, red_dir=None, ledger_root=None)
            self.assertTrue(t3["passed"], f"Expected Tier 3 PASS on clean fixture, got: {t3}")
            self.assertEqual(t3["ledger"]["status"], "LEDGER_MISSING")

    def test_tier1_catches_tuteo_and_allows_rioplatense_and_js_comments(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _create_synthetic_repo(root)
            ch02 = root / "chapters" / "02-derivada.html"
            ch02.write_text(
                ch02.read_text(encoding="utf-8").replace("Fijate en tu modelo", "Fíjate en tú mismo"),
                encoding="utf-8",
            )
            ch03_js = root / "js" / "ch03-deck.js"
            ch03_js.write_text(
                '// tú tienes in comment is ok\nconst msg = "Probá tú esto";\n',
                encoding="utf-8",
            )
            t1 = run_tier1(root, chapters=["02", "03"])
            self.assertFalse(t1["chapters"]["02"]["passed"])
            self.assertTrue(any("Tuteo" in i for i in t1["chapters"]["02"]["issues"]))
            self.assertFalse(t1["chapters"]["03"]["passed"])
            self.assertTrue(any("Tuteo" in i for i in t1["chapters"]["03"]["issues"]))

    def test_tier1_catches_injected_quiz_and_unescaped_html_tag_in_py(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _create_synthetic_repo(root)
            ch04 = root / "chapters" / "04-gradiente.html"
            txt = ch04.read_text(encoding="utf-8")
            txt = txt.replace(
                "Paso 2</div>",
                'Paso 2</div><input type="radio" name="q"><span>Ver solución</span>',
            )
            txt = txt.replace("x = torch.zeros(2)", "if x<y:\n    pass")
            ch04.write_text(txt, encoding="utf-8")

            t1 = run_tier1(root, chapters=["04"])
            issues = "\n".join(t1["chapters"]["04"]["issues"])
            self.assertFalse(t1["chapters"]["04"]["passed"])
            self.assertIn("radio", issues)
            self.assertIn("Ver solución", issues)
            self.assertIn("unescaped HTML-like sequence", issues)

    def test_tier1_catches_missing_render_math_and_missing_macros_in_js(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _create_synthetic_repo(root)
            # Case A: $d_k=${dk}$ without renderMathInElement
            (root / "js" / "ch21-deck.js").write_text(
                'const out = `Con $d_k=${dk}$, sin escalar`;\n',
                encoding="utf-8",
            )
            # Case B: $$ and \cw with renderMathInElement missing $$ and macros
            (root / "js" / "ch22-deck.js").write_text(
                'const out = `$$\\cw + 1$$`;\n'
                'window.renderMathInElement(el, { delimiters: [{left: "$", right: "$", display: false}] });\n',
                encoding="utf-8",
            )
            t1 = run_tier1(root, chapters=["21", "22"])
            self.assertFalse(t1["chapters"]["21"]["passed"])
            self.assertTrue(any("renderMathInElement" in i for i in t1["chapters"]["21"]["issues"]))
            self.assertFalse(t1["chapters"]["22"]["passed"])
            self.assertTrue(any("omits '$$' delimiter" in i for i in t1["chapters"]["22"]["issues"]))
            self.assertTrue(any("macros" in i for i in t1["chapters"]["22"]["issues"]))

    def test_tier1_catches_dom_sync_pytorch_and_apparatus_gaps(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _create_synthetic_repo(root)
            # Missing torch in Cap 06
            ch06 = root / "chapters" / "06-vectores.html"
            ch06.write_text(
                ch06.read_text(encoding="utf-8").replace("import torch\nx = torch.zeros(2)", "x = [1, 2]"),
                encoding="utf-8",
            )
            # Broken DOM ID in ch07-deck.js + crumb mismatch in Cap 05
            (root / "js" / "ch07-deck.js").write_text(
                'const x = document.getElementById("nonexistent-id");\n',
                encoding="utf-8",
            )
            ch05 = root / "chapters" / "05-cadena-autograd.html"
            ch05.write_text(
                ch05.read_text(encoding="utf-8").replace("Cap. 05 · Título 05", "Cap. 05 · Corto"),
                encoding="utf-8",
            )
            # Missing Step Ladder in Cap 26
            ch26 = root / "chapters" / "26-leer-papers.html"
            ch26.write_text(
                ch26.read_text(encoding="utf-8").replace("Escalera de pasos: ¿Qué hace? Intuición. Leer la fórmula paso a paso.", ""),
                encoding="utf-8",
            )

            t1 = run_tier1(root, chapters=["05", "06", "07", "26"])
            self.assertFalse(t1["chapters"]["05"]["passed"])
            self.assertFalse(t1["chapters"]["06"]["passed"])
            self.assertFalse(t1["chapters"]["07"]["passed"])
            self.assertFalse(t1["chapters"]["26"]["passed"])

    def test_tier3_catches_forward_ref_leak_and_ignores_next_link_and_js_comment(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _create_synthetic_repo(root)
            ch02 = root / "chapters" / "02-derivada.html"
            ch02.write_text(
                ch02.read_text(encoding="utf-8").replace(
                    "Paso 1</div>",
                    'Paso 1</div><p>Usamos ReLU y AdamW aquí.</p><a href="17-softmax.html">Siguiente: Cap. 17 Softmax</a>',
                ),
                encoding="utf-8",
            )
            # Cap 11 uses ReLU^2 which should NOT trigger ReLU leak (both earliest 11 anyway), and Cap 11 allows ReLU
            t3 = run_tier3(root, chapters=["02"], red_dir=None, ledger_root=None)
            self.assertFalse(t3["passed"])
            concepts = {v["concept_id"] for v in t3["violations"]}
            self.assertEqual(concepts, {"ReLU", "AdamW"})

    def test_tier3_catches_cap28_depth_scale_slider_bug_and_model_conflation(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _create_synthetic_repo(root)
            # Inject 1/sqrt(K) bug and remove HyperCartridgeModel
            ch28_html = root / "chapters" / "28-nuestra-red.html"
            ch28_html.write_text(
                ch28_html.read_text(encoding="utf-8")
                .replace("depth_scale = 1/sqrt(max_loops) = 1/sqrt(10)", "\\frac{1}{\\sqrt{K}}")
                .replace("max_loops=10", "loops=10")
                .replace("HyperCartridgeModel (584,358,670; HyperCartridgeBank, ", "P3-HyperCartridge ("),
                encoding="utf-8",
            )
            ch28_js = root / "js" / "ch28-deck.js"
            ch28_js.write_text("const scale = 1 / Math.sqrt(K);\n", encoding="utf-8")

            res = check_cap28_red_fidelity(root, red_dir=None)
            self.assertFalse(res["passed"])
            joined = "\n".join(res["issues"])
            self.assertIn("1/Math.sqrt(K)", joined)
            self.assertIn("1/sqrt(K)", joined)
            self.assertIn("HyperCartridgeModel", joined)

    def test_tier3_ledger_crosscheck_status(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            ldir = Path(td)
            missing_res = check_prerequisite_ledgers(ldir, ["01", "02"])
            self.assertEqual(missing_res["status"], "LEDGER_MISSING")

            (ldir / "PREREQUISITE_LEDGER.md").write_text(
                "## Cap. 01\n### Symbols Introduced\n- x\n## Cap. 02\n### Concepts & Terms Introduced\n- Derivada\n",
                encoding="utf-8",
            )
            ok_res = check_prerequisite_ledgers(ldir, ["01", "02"])
            self.assertEqual(ok_res["status"], "OK")

    def test_tier1_iter2_qs_combinators_rendermath_guard_h1_tags_and_singular_ejercicio(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _create_synthetic_repo(root)
            # 1. <h1> with nested <code> tags normalized with spaces + "guía de 20 ejercicios:" allowed
            ch01 = root / "chapters" / "01-aprender.html"
            ch01.write_text(
                ch01.read_text(encoding="utf-8")
                .replace("<h1>Título 01</h1>", "<h1>Título <code>01</code></h1>")
                .replace("guía de 20 ejercicios", "guía de 20 ejercicios:"),
                encoding="utf-8",
            )
            # Fix curriculum title to match "Título 01"
            # 2. querySelector("#missing-parent>span") caught
            (root / "js" / "ch02-deck.js").write_text(
                'const el = document.querySelector("#missing-parent>span");\n',
                encoding="utf-8",
            )
            # 3. renderMathInElement guard >800 chars before actual call should PASS when all fns render
            pad = "const pad = 'x';\n" * 60
            (root / "js" / "ch03-deck.js").write_text(
                'function checkGuard() { if (!window.renderMathInElement) return; }\n'
                + pad
                + 'function renderBox(el) {\n'
                + '  el.innerHTML = `\\\\(x^2\\\\)`;\n'
                + '  window.renderMathInElement(el, { delimiters: [{left: "\\\\(", right: "\\\\)", display: false}] });\n'
                + '}\n',
                encoding="utf-8",
            )
            # 4. fnA calls renderMathInElement, fnB injects LaTeX via innerHTML without calling it -> FAIL
            (root / "js" / "ch04-deck.js").write_text(
                'function fnA(el) { window.renderMathInElement(el, { delimiters: [{left: "\\\\(", right: "\\\\)", display: false}] }); }\n'
                'function fnB(el) { el.innerHTML = "\\\\(y + z\\\\)"; }\n',
                encoding="utf-8",
            )
            # 5. Singular "Ejercicio:" heading caught
            ch05 = root / "chapters" / "05-cadena-autograd.html"
            ch05.write_text(
                ch05.read_text(encoding="utf-8").replace("Paso 2</div>", "Paso 2</div><h3>Ejercicio: resolvé</h3>"),
                encoding="utf-8",
            )

            t1 = run_tier1(root, chapters=["01", "02", "03", "04", "05"])
            self.assertTrue(t1["chapters"]["01"]["passed"], f"Cap 01 failed unexpectedly: {t1['chapters']['01']}")
            self.assertFalse(t1["chapters"]["02"]["passed"])
            self.assertTrue(any("#missing-parent" in i for i in t1["chapters"]["02"]["issues"]))
            self.assertTrue(t1["chapters"]["03"]["passed"], f"Cap 03 failed unexpectedly: {t1['chapters']['03']}")
            self.assertFalse(t1["chapters"]["04"]["passed"])
            self.assertTrue(any("fnB" in i for i in t1["chapters"]["04"]["issues"]))
            self.assertFalse(t1["chapters"]["05"]["passed"])
            self.assertTrue(any("Ejercicio" in i for i in t1["chapters"]["05"]["issues"]))

    def test_tier3_iter2_infonce_hyphen_cap28_sqrt_ident_and_ledger_enforcement(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _create_synthetic_repo(root)
            # Info-NCE in Cap 17
            ch17 = root / "chapters" / "17-softmax.html"
            ch17.write_text(
                ch17.read_text(encoding="utf-8").replace("Paso 1</div>", "Paso 1</div><p>Usamos Info-NCE acá.</p>"),
                encoding="utf-8",
            )
            # 1 / Math.sqrt(activeLoops) in Cap 28
            (root / "js" / "ch28-deck.js").write_text("const scale = 1 / Math.sqrt(activeLoops);\n", encoding="utf-8")

            t3 = run_tier3(root, chapters=["17", "28"], red_dir=None, ledger_root=None)
            self.assertFalse(t3["passed"])
            self.assertTrue(any(v["concept_id"] == "InfoNCE" for v in t3["violations"]))
            self.assertTrue(any("1/Math.sqrt(activeLoops)" in i for i in t3["cap28_red_fidelity"]["issues"]))

            # Ledger leak + PARTIAL failure + --milestone scope
            ldir = Path(td) / "ledgers"
            ldir.mkdir()
            (ldir / "PREREQUISITE_LEDGER.md").write_text(
                "## Cap. 01\n### Concepts & Terms Introduced\n- Reglas\n"
                "## Cap. 02\n### Concepts & Terms Introduced\n- Derivada\n"
                "## Cap. 04\n### Concepts & Terms Introduced\n- Gradiente\n"
                "## Cap. 05\n### Concepts & Terms Introduced\n- Autograd\n"
                "## Cap. 12\n### Symbols Introduced\n- $\\CustomSymXYZ$\n"
                "### Concepts & Terms Introduced\n- CustomConceptXYZ — explicación\n",
                encoding="utf-8",
            )
            ch05 = root / "chapters" / "05-cadena-autograd.html"
            ch05.write_text(
                ch05.read_text(encoding="utf-8").replace(
                    "Paso 1</div>",
                    "Paso 1</div><p>Usamos CustomConceptXYZ y $\\CustomSymXYZ$.</p>",
                ),
                encoding="utf-8",
            )
            # Missing Cap 03 -> M1 (01..05) should fail as PARTIAL, and Cap 05 should report both ledger leaks
            t3_m1 = run_tier3(root, milestone="M1", red_dir=None, ledger_root=ldir)
            self.assertFalse(t3_m1["passed"])
            self.assertEqual(t3_m1["ledger"]["status"], "PARTIAL")
            self.assertIn("03", t3_m1["ledger"]["missing_chapters"])
            leak_ids = {v["concept_id"] for v in t3_m1["violations"]}
            self.assertIn("LEDGER:CustomConceptXYZ", leak_ids)
            self.assertIn("LEDGER:\\CustomSymXYZ", leak_ids)

            # Fix Cap 03 in ledger and remove leaks -> M1 should PASS even though Caps 06..28 aren't in ledger
            (ldir / "PREREQUISITE_LEDGER.md").write_text(
                (ldir / "PREREQUISITE_LEDGER.md").read_text(encoding="utf-8")
                + "## Cap. 03\n### Concepts & Terms Introduced\n- Gradiente 1D\n",
                encoding="utf-8",
            )
            ch05.write_text(
                ch05.read_text(encoding="utf-8").replace("<p>Usamos CustomConceptXYZ y $\\CustomSymXYZ$.</p>", ""),
                encoding="utf-8",
            )
            t3_m1_ok = run_tier3(root, milestone="M1", red_dir=None, ledger_root=ldir)
            self.assertTrue(t3_m1_ok["passed"], f"Expected M1 ledger PASS, got: {t3_m1_ok}")
            self.assertEqual(t3_m1_ok["ledger"]["status"], "OK")
            # Full run still PARTIAL because 06..28 missing
            t3_full = run_tier3(root, red_dir=None, ledger_root=ldir)
            self.assertFalse(t3_full["passed"])
            self.assertEqual(t3_full["ledger"]["status"], "PARTIAL")

    def test_tier4_browser_katex_cc0000_cerr_404_and_text_input(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td) / "site"
            root.mkdir()
            shutil.copytree(REPO_ROOT / "vendor", root / "vendor")
            (root / "css").mkdir()
            (root / "js").mkdir()
            (root / "chapters").mkdir()
            shutil.copy2(REPO_ROOT / "js" / "deck.js", root / "js" / "deck.js")
            shutil.copy2(REPO_ROOT / "css" / "deck.css", root / "css" / "deck.css")
            (root / "js" / "curriculum.js").write_text(
                'window.CURRICULUM = [{ part: "P0", blurb: "B", chapters: [{ id: "01", title: "T01", subtitle: "S", file: "chapters/01-test.html", sources: "[K]" }] }];\n',
                encoding="utf-8",
            )
            tiles = "".join(f'<a class="ch-tile" href="chapters/{s}.html"><span class="badge">Pendiente</span></a>' for s in CHAPTER_SLUGS)
            (root / "index.html").write_text(
                '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>AIMaths</title></head><body>'
                f'<div id="course-map">{tiles}</div><a id="hero-cta">Empezar</a>'
                '<script src="js/curriculum.js"></script>'
                '<script>'
                'try { const s = JSON.parse(localStorage.getItem("aimaths-deck-v2")||"{}");'
                ' if (s["01"] && s["01"].done) document.querySelector(".ch-tile .badge").textContent = "✓ Completado"; }'
                'catch {}'
                '</script></body></html>',
                encoding="utf-8",
            )

            base_ch01 = """<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><title>01 · T01 — AIMaths</title>
<link rel="stylesheet" href="../vendor/katex/katex.min.css"></head>
<body class="deck-mode" data-root="../" data-chapter="01">
<header><div id="seg-progress"></div><span id="slide-counter">01 / 02</span><button id="btn-index">☰</button></header>
<div id="drawer-backdrop"></div><aside id="drawer"><ul id="drawer-list"></ul></aside>
<main class="deck-stage">
  <section class="slide" id="slide-1" data-title="S1">
    <h1>T01</h1>
    <p>Error válido con macro: $\\cerr = \\cyh - \\cy$.</p>
    __EXTRA_MATH__
    <input type="text" id="t-inp" value="ok">
    <input type="number" id="n-inp" min="0" max="5" value="2">
  </section>
  <section class="slide" id="slide-2" data-title="S2">
    <p>Segunda diapositiva válida.</p>
  </section>
</main>
<nav><button id="dock-prev"></button><div id="step-dots"></div><button id="dock-next"></button></nav>
<script src="../vendor/katex/katex.min.js"></script>
<script src="../vendor/katex/contrib/auto-render.min.js"></script>
<script src="../js/deck.js"></script>
<script src="../js/ch01-deck.js"></script>
</body></html>"""

            ch01_path = root / "chapters" / "01-test.html"
            ch01_js = root / "js" / "ch01-deck.js"
            ch01_js.write_text("// clean\n", encoding="utf-8")

            # 1. Clean baseline with \cerr and inputs -> PASS
            ch01_path.write_text(base_ch01.replace("__EXTRA_MATH__", ""), encoding="utf-8")
            res_ok = run_browser_tiers(root, mode="both", chapters=["01"], base_url="http://127.0.0.1:59997")
            self.assertTrue(res_ok["tier2"]["passed"], f"Expected T2 PASS with \\cerr, got: {res_ok['tier2']}")
            self.assertTrue(res_ok["tier4"]["passed"], f"Expected T4 PASS with \\cerr, got: {res_ok['tier4']}")

            # 2. Unknown command $$\badcommand$$ -> FAIL under throwOnError: false
            ch01_path.write_text(base_ch01.replace("__EXTRA_MATH__", "<p>$$\\badcommand$$</p>"), encoding="utf-8")
            res_bad = run_browser_tiers(root, mode="both", chapters=["01"], base_url="http://127.0.0.1:59997")
            self.assertFalse(res_bad["tier2"]["chapters"]["01"]["passed"])
            self.assertFalse(res_bad["tier4"]["chapters"]["01"]["passed"])

            # 3. Generic text input throws on input event -> FAIL in Tier 2
            ch01_path.write_text(base_ch01.replace("__EXTRA_MATH__", ""), encoding="utf-8")
            ch01_js.write_text(
                'document.getElementById("t-inp").addEventListener("input", () => { throw new Error("text input boom"); });\n',
                encoding="utf-8",
            )
            res_inp = run_browser_tiers(root, mode="tier2", chapters=["01"], base_url="http://127.0.0.1:59997")
            self.assertFalse(res_inp["tier2"]["chapters"]["01"]["passed"])
            self.assertTrue(any("text input boom" in i for i in res_inp["tier2"]["chapters"]["01"]["issues"]))

            # 4. Chapter 404 via --root passthrough -> graceful per-chapter FAIL (no Node rc=2 crash)
            ch01_js.write_text("// clean\n", encoding="utf-8")
            served_dir = Path(td) / "served_missing_ch01"
            shutil.copytree(root, served_dir)
            (served_dir / "chapters" / "01-test.html").unlink()
            with ensure_server(served_dir, "http://127.0.0.1:59996") as (srv_url, _):
                proc = subprocess.run(
                    [
                        "node",
                        str(TESTS_DIR / "tier4_browser.mjs"),
                        "--root",
                        str(root),
                        "--mode",
                        "both",
                        "--base-url",
                        srv_url,
                        "--chapter",
                        "01",
                        "--tmp-dir",
                        td,
                    ],
                    capture_output=True,
                    text=True,
                    check=False,
                )
            self.assertEqual(proc.returncode, 1, f"Expected rc=1 (clean failure), got {proc.returncode}: {proc.stderr}")
            out_404 = json.loads(proc.stdout)
            self.assertFalse(out_404["tier2"]["chapters"]["01"]["passed"])
            self.assertFalse(out_404["tier4"]["chapters"]["01"]["passed"])
            self.assertTrue(any("404" in i for i in out_404["tier2"]["chapters"]["01"]["issues"]))

    def test_tier1_iter3_insert_adjacent_html_unrendered_latex(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _create_synthetic_repo(root)
            (root / "js" / "ch04-deck.js").write_text(
                'function fnA(el) { window.renderMathInElement(el, { delimiters: [{left: "\\\\(", right: "\\\\)", display: false}] }); }\n'
                'function fnB(el) { el.insertAdjacentHTML("beforeend", "\\\\(y+z\\\\)"); }\n'
                'function fnC(el) {\n'
                '  el.insertAdjacentHTML("beforeend", "\\\\(a+b\\\\)");\n'
                '  window.renderMathInElement(el, { delimiters: [{left: "\\\\(", right: "\\\\)", display: false}] });\n'
                '}\n',
                encoding="utf-8",
            )
            t1 = run_tier1(root, chapters=["04"])
            self.assertFalse(t1["chapters"]["04"]["passed"])
            issues = "\n".join(t1["chapters"]["04"]["issues"])
            self.assertIn("fnB", issues)
            self.assertNotIn("fnC", issues)

    def test_tier3_iter3_multi_head_case_sensitivity(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _create_synthetic_repo(root)
            ch21 = root / "chapters" / "21-atencion.html"
            ch21.write_text(
                ch21.read_text(encoding="utf-8").replace("Paso 1</div>", "Paso 1</div><p>Usamos Multi-Head Attention.</p>"),
                encoding="utf-8",
            )
            ch22 = root / "chapters" / "22-transformer.html"
            ch22.write_text(
                ch22.read_text(encoding="utf-8").replace("Paso 1</div>", "Paso 1</div><p>Usamos Multi-Head Attention.</p>"),
                encoding="utf-8",
            )
            t3 = run_tier3(root, chapters=["21", "22"], red_dir=None, ledger_root=None)
            self.assertFalse(t3["passed"])
            v21 = [v for v in t3["violations"] if v["chapter"] == "21"]
            v22 = [v for v in t3["violations"] if v["chapter"] == "22"]
            self.assertTrue(any(v["concept_id"] == "Multi_Head" for v in v21))
            self.assertEqual(v22, [])

    def test_tier4_iter3_deck_js_404_and_boundary_math_not_masked(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td) / "site"
            root.mkdir()
            shutil.copytree(REPO_ROOT / "vendor", root / "vendor")
            (root / "css").mkdir()
            (root / "js").mkdir()
            (root / "chapters").mkdir()
            shutil.copy2(REPO_ROOT / "js" / "deck.js", root / "js" / "deck.js")
            shutil.copy2(REPO_ROOT / "css" / "deck.css", root / "css" / "deck.css")
            (root / "js" / "curriculum.js").write_text(
                'window.CURRICULUM = [{ part: "P0", blurb: "B", chapters: [{ id: "01", title: "T01", subtitle: "S", file: "chapters/01-test.html", sources: "[K]" }] }];\n',
                encoding="utf-8",
            )
            tiles = "".join(f'<a class="ch-tile" href="chapters/{s}.html"><span class="badge">Pendiente</span></a>' for s in CHAPTER_SLUGS)
            (root / "index.html").write_text(
                '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>AIMaths</title></head><body>'
                f'<div id="course-map">{tiles}</div><a id="hero-cta">Empezar</a>'
                '<script src="js/curriculum.js"></script></body></html>',
                encoding="utf-8",
            )
            (root / "chapters" / "01-test.html").write_text(
                """<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><title>01 · T01 — AIMaths</title>
<link rel="stylesheet" href="../vendor/katex/katex.min.css"></head>
<body class="deck-mode" data-root="../" data-chapter="01">
<header><div id="seg-progress"></div><span id="slide-counter">01 / 02</span><button id="btn-index">☰</button></header>
<div id="drawer-backdrop"></div><aside id="drawer"><ul id="drawer-list"></ul></aside>
<main class="deck-stage">
  <section class="slide" id="slide-1" data-title="S1">
    <h1>T01</h1>
    <input type="range" id="r-inp" min="0" max="10" value="5">
    <input type="text" id="t-inp" value="ok">
    <div id="out">clean</div>
  </section>
  <section class="slide" id="slide-2" data-title="S2">
    <p>Segunda diapositiva válida.</p>
  </section>
</main>
<nav><button id="dock-prev"></button><div id="step-dots"></div><button id="dock-next"></button></nav>
<script src="../vendor/katex/katex.min.js"></script>
<script src="../vendor/katex/contrib/auto-render.min.js"></script>
<script src="../js/deck.js"></script>
<script src="../js/ch01-deck.js"></script>
</body></html>""",
                encoding="utf-8",
            )
            ch01_js = root / "js" / "ch01-deck.js"

            # 1. Slider min boundary produces unrendered $x^2$, overwritten back to "clean" at mid/orig
            ch01_js.write_text(
                'document.getElementById("r-inp").addEventListener("input", (e) => {\n'
                '  document.getElementById("out").textContent = (e.target.value === "0") ? "$x^2$" : "clean";\n'
                '});\n',
                encoding="utf-8",
            )
            res_slider = run_browser_tiers(root, mode="tier2", chapters=["01"], base_url="http://127.0.0.1:59995")
            self.assertFalse(res_slider["tier2"]["chapters"]["01"]["passed"])
            self.assertTrue(
                any("unrendered math: $x^2$" in i for i in res_slider["tier2"]["chapters"]["01"]["issues"]),
                f"Expected slider min unrendered math, got: {res_slider['tier2']['chapters']['01']['issues']}",
            )

            # 2. Text input "Hola mundo 🧠" produces unrendered $x^2$, overwritten back to "clean" on reset
            ch01_js.write_text(
                'document.getElementById("t-inp").addEventListener("input", (e) => {\n'
                '  document.getElementById("out").textContent = e.target.value.includes("Hola") ? "$x^2$" : "clean";\n'
                '});\n',
                encoding="utf-8",
            )
            res_text = run_browser_tiers(root, mode="tier2", chapters=["01"], base_url="http://127.0.0.1:59995")
            self.assertFalse(res_text["tier2"]["chapters"]["01"]["passed"])
            self.assertTrue(
                any("unrendered math: $x^2$" in i for i in res_text["tier2"]["chapters"]["01"]["issues"]),
                f"Expected text input unrendered math, got: {res_text['tier2']['chapters']['01']['issues']}",
            )

            # 3. deck.js 404 -> graceful per-chapter FAIL with rc=1 (NOT rc=2) in both tier4_browser.mjs and run_e2e.py
            ch01_js.write_text("// clean\n", encoding="utf-8")
            served_dir = Path(td) / "served_missing_deckjs"
            shutil.copytree(root, served_dir)
            (served_dir / "js" / "deck.js").unlink()
            with ensure_server(served_dir, "http://127.0.0.1:59994") as (srv_url, _):
                proc_mjs = subprocess.run(
                    [
                        "node",
                        str(TESTS_DIR / "tier4_browser.mjs"),
                        "--root",
                        str(root),
                        "--mode",
                        "both",
                        "--base-url",
                        srv_url,
                        "--chapter",
                        "01",
                        "--tmp-dir",
                        td,
                    ],
                    capture_output=True,
                    text=True,
                    check=False,
                )
                self.assertEqual(
                    proc_mjs.returncode,
                    1,
                    f"Expected tier4_browser.mjs rc=1 on deck.js 404, got {proc_mjs.returncode}: {proc_mjs.stderr}",
                )
                out_mjs = json.loads(proc_mjs.stdout)
                self.assertFalse(out_mjs["tier2"]["chapters"]["01"]["passed"])
                self.assertFalse(out_mjs["tier4"]["chapters"]["01"]["passed"])
                self.assertTrue(any("AIMDeck.goTo" in i for i in out_mjs["tier2"]["chapters"]["01"]["issues"]))
                self.assertTrue(any("AIMDeck.goTo" in i for i in out_mjs["tier4"]["chapters"]["01"]["issues"]))

                proc_e2e = subprocess.run(
                    [
                        sys.executable,
                        str(TESTS_DIR / "run_e2e.py"),
                        "--root",
                        str(root),
                        "--tier",
                        "2",
                        "--chapter",
                        "01",
                        "--base-url",
                        srv_url,
                    ],
                    capture_output=True,
                    text=True,
                    check=False,
                )
                self.assertEqual(
                    proc_e2e.returncode,
                    1,
                    f"Expected run_e2e.py rc=1 on deck.js 404, got {proc_e2e.returncode}: {proc_e2e.stderr}",
                )

    def test_tier3_data_title_and_factorized_pkm_bank_detection(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _create_synthetic_repo(root)
            ch08 = root / "chapters" / "08-matrices.html"
            ch08.write_text(
                ch08.read_text(encoding="utf-8").replace(
                    "Paso 1</div>",
                    "Paso 1</div><p>Usamos FactorizedPKMBank acá.</p>",
                ),
                encoding="utf-8",
            )
            ch10 = root / "chapters" / "10-svd-lora.html"
            ch10.write_text(
                ch10.read_text(encoding="utf-8").replace(
                    'data-title="Intro"',
                    'data-title="Estabilidad y Newton-Schulz (Muon)"',
                ),
                encoding="utf-8",
            )
            t3 = run_tier3(root, chapters=["08", "10", "21"], red_dir=None, ledger_root=None)
            self.assertFalse(t3["passed"])
            v08 = [v for v in t3["violations"] if v["chapter"] == "08"]
            v10 = [v for v in t3["violations"] if v["chapter"] == "10"]
            v21 = [v for v in t3["violations"] if v["chapter"] == "21"]
            self.assertTrue(any(v["concept_id"] == "PKM" for v in v08), f"Expected PKM leak for FactorizedPKMBank in Ch08, got: {v08}")
            self.assertTrue(any(v["concept_id"] == "Muon" for v in v10), f"Expected Muon leak in data-title in Ch10, got: {v10}")
            self.assertEqual(v21, [])


if __name__ == "__main__":
    unittest.main(verbosity=2)
