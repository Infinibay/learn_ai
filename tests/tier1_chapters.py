#!/usr/bin/env python3
"""Tier 1: Per-chapter DOM, Curriculum/Index Sync, Pedagogy, Python & KaTeX Checks."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

from bs4 import BeautifulSoup

MILESTONE_CHAPTERS: dict[str, list[str]] = {
    "M1": ["01", "02", "03", "04", "05"],
    "M2": [f"{i:02d}" for i in range(6, 22)],
    "M3": ["22", "23", "24", "25"],
    "M4": ["26", "27", "28", "29"],
    "M5": ["30", "31", "32", "33"],
    "M6": ["34", "35", "36", "37", "38", "39"],
}

REQUIRED_CHROME_IDS = [
    "seg-progress",
    "slide-counter",
    "btn-index",
    "drawer-backdrop",
    "drawer",
    "drawer-list",
    "dock-prev",
    "dock-next",
    "step-dots",
]

RIOPLATENSE_RE = re.compile(
    r"\b("
    r"vos|fijate|prob[aá]|mir[aá]|calcul[aá]|pod[eé]s|ten[eé]s|sab[eé]s|hac[eé]s|"
    r"quer[eé]s|eleg[ií]|mov[eé]|toc[aá]|ajust[aá]|us[aá]|dej[aá]|pon[eé]|"
    r"entend[eé]s|necesit[aá]s|agarr[aá]|olvidate|acordate|quedate|pens[aá]|"
    r"imagin[aá]|sac[aá]|met[eé]|sum[aá]|multiplic[aá]|cambi[aá]|baj[aá]|sub[ií]|"
    r"reemplaz[aá]|observ[aá]|not[aá]|decime|miralo|probalo|usalo|dejalo"
    r")\b",
    re.IGNORECASE,
)

TUTEO_HARD_FAIL_RE = re.compile(
    r"(?:"
    r"\b(tú|ti|contigo|tuyo|tuya|tuyos|tuyas|vosotros|vuestro|vuestra|vuestros|vuestras|"
    r"tenéis|podéis|mirad|probad|tienes|puedes|sabes|quieres|haces|dices|pides|sigues|"
    r"eliges|mueves|pones|dejas|usas|tomas|calculas|miras|entiendes|necesitas|"
    r"fíjate|dime|míralo|pruébalo|calcúlalo|úsalo|déjalo|tómalo)\b"
    r"|\bhaz\b(?!\s+de\b)"
    r"|\bpon\b(?![-_])"
    r")",
    re.IGNORECASE,
)

TUTEO_PRUEBAS_RE = re.compile(r"\bpruebas\b", re.IGNORECASE)
PRUEBAS_NOUN_CTX_RE = re.compile(
    r"\b(?:las|los|y|o|de|del|con|sin|sus|tus|mis|estas|esas|unas|más|pocas|muchas|varias|otras|dos|tres|buenas|malas)\s+pruebas\b",
    re.IGNORECASE,
)


def find_tuteo_match(text: str) -> str | None:
    m = TUTEO_HARD_FAIL_RE.search(text)
    if m:
        return m.group(0)
    for pm in TUTEO_PRUEBAS_RE.finditer(text):
        prefix = text[max(0, pm.start() - 25) : pm.end()]
        if not PRUEBAS_NOUN_CTX_RE.search(prefix):
            return pm.group(0)
    return None

EXERCISE_PROMPT_RE = re.compile(
    r"(?:"
    r"\b("
    r"ejercicios?\s+\d+|ejercicios?\s+propuestos|cuestionario|autoevaluaci[oó]n|"
    r"pon[eé]\s+a\s+prueba\s+lo\s+aprendido|eleg[ií]\s+la\s+opci[oó]n\s+correcta|"
    r"ver\s+soluci[oó]n|mostrar\s+soluci[oó]n|comprobar\s+respuesta|verificar\s+respuesta"
    r")\b"
    r"|\bejercicio(?:\s+\d+)?\s*:"
    r")",
    re.IGNORECASE,
)
EXERCISE_HEADING_RE = re.compile(r"^\s*ejercicios?(?:\s+\d+)?\s*(?::|$)", re.IGNORECASE)
EXERCISE_STRONG_RE = re.compile(r"^\s*ejercicio(?:\s+\d+)?\s*:", re.IGNORECASE)

PYTORCH_REQUIRED_CHAPTERS = {"05", "06"} | {f"{i:02d}" for i in range(8, 40)}
PYTORCH_TOKEN_RE = re.compile(r"\b(torch|nn\.|F\.|optim\.)")
CUSTOM_MACROS = ("\\cw", "\\cb", "\\cx", "\\cy", "\\cyh", "\\cerr")


def strip_js_comments(src: str) -> str:
    """Remove // and /* */ comments while preserving string/template literals."""
    out: list[str] = []
    i = 0
    n = len(src)
    while i < n:
        ch = src[i]
        if ch in ("'", '"', "`"):
            quote = ch
            out.append(ch)
            i += 1
            while i < n:
                c = src[i]
                out.append(c)
                if c == "\\" and i + 1 < n:
                    out.append(src[i + 1])
                    i += 2
                    continue
                if c == quote:
                    i += 1
                    break
                i += 1
            continue
        if ch == "/" and i + 1 < n and src[i + 1] == "/":
            i += 2
            while i < n and src[i] != "\n":
                i += 1
            continue
        if ch == "/" and i + 1 < n and src[i + 1] == "*":
            i += 2
            while i + 1 < n and not (src[i] == "*" and src[i + 1] == "/"):
                if src[i] == "\n":
                    out.append("\n")
                i += 1
            i += 2
            continue
        out.append(ch)
        i += 1
    return "".join(out)


def extract_js_strings(src_no_comments: str) -> list[str]:
    """Extract string and template literal contents from comment-stripped JS."""
    strings: list[str] = []
    i = 0
    n = len(src_no_comments)
    while i < n:
        ch = src_no_comments[i]
        if ch in ("'", '"', "`"):
            quote = ch
            i += 1
            buf: list[str] = []
            while i < n:
                c = src_no_comments[i]
                if c == "\\" and i + 1 < n:
                    buf.append(c)
                    buf.append(src_no_comments[i + 1])
                    i += 2
                    continue
                if c == quote:
                    i += 1
                    break
                buf.append(c)
                i += 1
            strings.append("".join(buf))
            continue
        i += 1
    return strings


def strip_template_interpolations(text: str) -> str:
    """Replace JS ${...} interpolations (supporting nested braces) with placeholder."""
    out: list[str] = []
    i = 0
    n = len(text)
    while i < n:
        if text[i] == "$" and i + 1 < n and text[i + 1] == "{":
            depth = 1
            i += 2
            while i < n and depth > 0:
                if text[i] == "{":
                    depth += 1
                elif text[i] == "}":
                    depth -= 1
                i += 1
            out.append("INTERP")
            continue
        out.append(text[i])
        i += 1
    return "".join(out)


def _find_matching_pair(src: str, start_idx: int, open_ch: str, close_ch: str) -> int:
    """Find matching close_ch for open_ch at start_idx in comment-stripped JS, skipping strings."""
    n = len(src)
    if start_idx < 0 or start_idx >= n or src[start_idx] != open_ch:
        return -1
    depth = 0
    i = start_idx
    while i < n:
        ch = src[i]
        if ch in ("'", '"'):
            q = ch
            i += 1
            while i < n:
                if src[i] == "\\":
                    i += 2
                    continue
                if src[i] == q:
                    i += 1
                    break
                i += 1
            continue
        if ch == "`":
            i += 1
            while i < n:
                if src[i] == "\\":
                    i += 2
                    continue
                if src[i] == "$" and i + 1 < n and src[i + 1] == "{":
                    end_interp = _find_matching_pair(src, i + 1, "{", "}")
                    if end_interp == -1:
                        return -1
                    i = end_interp + 1
                    continue
                if src[i] == "`":
                    i += 1
                    break
                i += 1
            continue
        if ch == open_ch:
            depth += 1
        elif ch == close_ch:
            depth -= 1
            if depth == 0:
                return i
        i += 1
    return -1


def _extract_render_math_calls(js_clean: str) -> list[str]:
    """Return option-block strings from actual renderMathInElement(...) calls (ignoring guards)."""
    calls: list[str] = []
    for m in re.finditer(r"\brenderMathInElement\s*\(", js_clean):
        open_paren = m.end() - 1
        close_paren = _find_matching_pair(js_clean, open_paren, "(", ")")
        if close_paren == -1:
            calls.append(js_clean[m.end() : m.end() + 800])
            continue
        args = js_clean[m.end() : close_paren]
        brace_idx = args.find("{")
        if brace_idx != -1:
            close_brace = _find_matching_pair(args, brace_idx, "{", "}")
            if close_brace != -1:
                calls.append(args[brace_idx : close_brace + 1])
                continue
        calls.append("")
    return calls


def _find_unrendered_latex_functions(js_clean: str, math_in_js_re: re.Pattern[str]) -> list[str]:
    """Detect JS functions that inject LaTeX via .innerHTML or .insertAdjacentHTML without calling renderMathInElement or a helper."""
    fn_pat = re.compile(
        r"(?:"
        r"\bfunction\s+([A-Za-z_$][\w$]*)?\s*\([^)]*\)\s*\{"
        r"|(?:(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*)?(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>\s*\{"
        r")"
    )
    blocks: list[tuple[str | None, int, int]] = []
    for m in fn_pat.finditer(js_clean):
        open_brace = m.end() - 1
        close_brace = _find_matching_pair(js_clean, open_brace, "{", "}")
        if close_brace != -1:
            name = m.group(1) or m.group(2)
            blocks.append((name, open_brace, close_brace))

    # Build transitive set of function names that call renderMathInElement
    render_helpers: set[str] = {"renderMathInElement"}
    changed = True
    while changed:
        changed = False
        helper_re = re.compile(r"\b(?:" + "|".join(re.escape(h) for h in render_helpers) + r")\s*\(")
        for name, b_start, b_end in blocks:
            if name and name not in render_helpers:
                if helper_re.search(js_clean[b_start : b_end + 1]):
                    render_helpers.add(name)
                    changed = True

    helper_call_re = re.compile(r"\b(?:" + "|".join(re.escape(h) for h in render_helpers) + r")\s*\(")
    bad_fns: list[str] = []
    for idx, (name, b_start, b_end) in enumerate(blocks):
        # Blank out nested child function bodies so outer wrappers don't inherit inner callbacks' innerHTML
        buf = list(js_clean[b_start : b_end + 1])
        for c_idx, (_, c_start, c_end) in enumerate(blocks):
            if c_idx != idx and c_start > b_start and c_end < b_end:
                for pos in range(c_start - b_start, c_end - b_start + 1):
                    if buf[pos] != "\n":
                        buf[pos] = " "
        direct_body = "".join(buf)
        if not re.search(r"(?:\.innerHTML\s*[+]?=|\.insertAdjacentHTML\s*\()", direct_body):
            continue
        direct_strings = [strip_template_interpolations(s) for s in extract_js_strings(direct_body)]
        has_math = any(math_in_js_re.search(s) for s in direct_strings)
        if has_math and not helper_call_re.search(direct_body):
            bad_fns.append(name or "<anonymous>")
    return bad_fns


def parse_curriculum(root_dir: Path) -> list[dict[str, Any]]:
    """Parse window.CURRICULUM from js/curriculum.js into a flat list of chapters."""
    curr_path = root_dir / "js" / "curriculum.js"
    if not curr_path.exists():
        raise FileNotFoundError(f"Missing {curr_path}")
    raw = strip_js_comments(curr_path.read_text(encoding="utf-8"))
    m = re.search(r"window\.CURRICULUM\s*=\s*(\[.*\])\s*;?", raw, re.DOTALL)
    if not m:
        raise ValueError("Could not locate window.CURRICULUM array in js/curriculum.js")
    arr_src = m.group(1)
    # Quote unquoted JS object keys outside strings and remove trailing commas
    tokens: list[str] = []
    i = 0
    n = len(arr_src)
    while i < n:
        ch = arr_src[i]
        if ch in ('"', "'"):
            quote = ch
            i += 1
            buf: list[str] = ['"']
            while i < n:
                c = arr_src[i]
                if c == "\\" and i + 1 < n:
                    nxt = arr_src[i + 1]
                    if quote == "'" and nxt == "'":
                        buf.append("'")
                    elif nxt == '"':
                        buf.append('\\"')
                    else:
                        buf.append("\\" + nxt)
                    i += 2
                    continue
                if c == quote:
                    i += 1
                    break
                if c == '"' and quote == "'":
                    buf.append('\\"')
                else:
                    buf.append(c)
                i += 1
            buf.append('"')
            tokens.append("".join(buf))
            continue
        if re.match(r"[A-Za-z_]", ch):
            j = i
            while j < n and re.match(r"[A-Za-z0-9_]", arr_src[j]):
                j += 1
            ident = arr_src[i:j]
            k = j
            while k < n and arr_src[k].isspace():
                k += 1
            if k < n and arr_src[k] == ":":
                tokens.append(f'"{ident}"')
            else:
                tokens.append(ident)
            i = j
            continue
        tokens.append(ch)
        i += 1
    json_like = "".join(tokens)
    json_like = re.sub(r",\s*([}\]])", r"\1", json_like)
    parts = json.loads(json_like)
    flat: list[dict[str, Any]] = []
    for part in parts:
        part_name = part.get("part", "")
        for ch in part.get("chapters", []):
            item = dict(ch)
            item["part"] = part_name
            flat.append(item)
    return flat


def _strip_math_segments(text: str) -> str:
    """Remove $$...$$, \\(...\\), and $...$ math segments from plain text."""
    t = re.sub(r"\$\$.*?\$\$", " ", text, flags=re.DOTALL)
    t = re.sub(r"\\\(.*?\\\)", " ", t, flags=re.DOTALL)
    t = re.sub(r"(?<!\\)\$[^$\n]+?(?<!\\)\$", " ", t)
    return t


def _extract_math_segments(text: str) -> list[tuple[str, str]]:
    """Return list of (delimiter_kind, math_body) and validate delimiter pairing."""
    segments: list[tuple[str, str]] = []
    i = 0
    n = len(text)
    while i < n:
        if text[i] == "\\":
            if i + 1 < n and text[i + 1] == "(":
                end = text.find("\\)", i + 2)
                if end == -1:
                    raise ValueError("Unclosed '\\(' inline math delimiter")
                segments.append(("\\(", text[i + 2 : end]))
                i = end + 2
                continue
            if i + 1 < n and text[i + 1] == ")":
                raise ValueError("Unexpected closing '\\)' without matching '\\('")
            i += 2
            continue
        if text[i] == "$":
            if i + 1 < n and text[i + 1] == "$":
                end = text.find("$$", i + 2)
                if end == -1:
                    raise ValueError("Unclosed '$$' display math delimiter")
                segments.append(("$$", text[i + 2 : end]))
                i = end + 2
                continue
            # Single $
            end = i + 1
            found = -1
            while end < n:
                if text[end] == "\\":
                    end += 2
                    continue
                if text[end] == "\n":
                    break
                if text[end] == "$":
                    if end + 1 < n and text[end + 1] == "$":
                        break
                    found = end
                    break
                end += 1
            if found == -1:
                snippet = text[max(0, i - 15) : min(n, i + 25)].replace("\n", " ")
                raise ValueError(f"Unclosed '$' inline math near: {snippet!r}")
            segments.append(("$", text[i + 1 : found]))
            i = found + 1
            continue
        i += 1
    return segments


def _check_brace_balance(math_body: str) -> bool:
    depth = 0
    i = 0
    n = len(math_body)
    while i < n:
        if math_body[i] == "\\":
            i += 2
            continue
        if math_body[i] == "{":
            depth += 1
        elif math_body[i] == "}":
            depth -= 1
            if depth < 0:
                return False
        i += 1
    return depth == 0


def check_index_and_curriculum(root_dir: Path, enforce_28_count: bool = True) -> tuple[list[str], dict[str, dict[str, Any]]]:
    issues: list[str] = []
    by_id: dict[str, dict[str, Any]] = {}

    try:
        curr = parse_curriculum(root_dir)
    except Exception as exc:
        issues.append(f"curriculum.js parse error: {exc}")
        return issues, by_id

    if len(curr) != 39:
        issues.append(f"curriculum.js expected 39 chapters, found {len(curr)}")

    expected_ids = [f"{i:02d}" for i in range(1, 40)]
    seen_ids: list[str] = []
    for entry in curr:
        cid = str(entry.get("id", ""))
        seen_ids.append(cid)
        by_id[cid] = entry
        for req_key in ("title", "subtitle", "file", "sources"):
            if not str(entry.get(req_key, "")).strip():
                issues.append(f"curriculum.js chapter {cid!r} missing/empty {req_key!r}")
        fpath = root_dir / str(entry.get("file", ""))
        if not fpath.is_file():
            issues.append(f"curriculum.js chapter {cid} file not found: {entry.get('file')}")

    if seen_ids != expected_ids:
        issues.append(f"curriculum.js chapter IDs mismatch: got {seen_ids}")

    if enforce_28_count:
        ch_files = sorted((root_dir / "chapters").glob("[0-9][0-9]-*.html"))
        js_files = sorted((root_dir / "js").glob("ch[0-9][0-9]-deck.js"))
        if len(ch_files) != 39:
            issues.append(f"chapters/ expected 39 HTML files, found {len(ch_files)}")
        if len(js_files) != 39:
            issues.append(f"js/ expected 39 chNN-deck.js files, found {len(js_files)}")

    index_path = root_dir / "index.html"
    if not index_path.is_file():
        issues.append("Missing index.html")
    else:
        idx_html = index_path.read_text(encoding="utf-8")
        soup = BeautifulSoup(idx_html, "lxml")
        if not soup.select_one("#course-map"):
            issues.append("index.html missing #course-map")
        if "js/curriculum.js" not in idx_html:
            issues.append("index.html does not reference js/curriculum.js")
        if "aimaths-deck-v2" not in idx_html:
            issues.append("index.html does not reference localStorage key aimaths-deck-v2")
        for img in soup.find_all("img"):
            src = (img.get("src") or "").strip()
            if not src:
                issues.append("index.html has <img> with empty src")
                continue
            target = (root_dir / src).resolve()
            if not target.is_file() or target.stat().st_size == 0:
                issues.append(f"index.html missing/empty image asset: {src}")

    return issues, by_id


def check_single_chapter(
    root_dir: Path,
    ch_id: str,
    curr_entry: dict[str, Any] | None,
) -> dict[str, Any]:
    issues: list[str] = []
    metrics: dict[str, Any] = {}

    ch_slug = ch_id.lower()
    matches = sorted((root_dir / "chapters").glob(f"{ch_slug}-*.html"))
    if len(matches) != 1:
        issues.append(f"Expected exactly 1 HTML file for chapter {ch_id}, found {len(matches)}")
        return {"passed": False, "file": None, "issues": issues, "metrics": metrics}

    html_path = matches[0]
    rel_html = str(html_path.relative_to(root_dir))
    js_path = root_dir / "js" / f"ch{ch_slug}-deck.js"
    if not js_path.is_file():
        issues.append(f"Missing JS deck file: js/ch{ch_slug}-deck.js")

    raw_html = html_path.read_text(encoding="utf-8")
    soup = BeautifulSoup(raw_html, "lxml")

    # 1. Body attributes
    body = soup.body
    if not body:
        issues.append("Missing <body> tag")
    else:
        classes = body.get("class") or []
        if "deck-mode" not in classes:
            issues.append(f"<body> missing class 'deck-mode' (got {classes})")
        if body.get("data-root") != "../":
            issues.append(f"<body> data-root expected '../', got {body.get('data-root')!r}")
        if body.get("data-chapter") != ch_id:
            issues.append(f"<body> data-chapter expected {ch_id!r}, got {body.get('data-chapter')!r}")

    # 2. Title / H1 / Crumb sync with curriculum.js
    title_txt = soup.title.get_text(strip=True) if soup.title else ""
    crumb_el = soup.select_one(".chap-crumb")
    crumb_txt = crumb_el.get_text(strip=True) if crumb_el else ""
    h1_el = soup.select_one("h1")
    h1_txt = " ".join(h1_el.get_text(" ", strip=True).split()) if h1_el else ""

    if curr_entry:
        expected_title = curr_entry.get("title", "").strip()
        expected_file = curr_entry.get("file", "").strip()
        if expected_file != rel_html:
            issues.append(f"curriculum.js file mismatch: {expected_file!r} != {rel_html!r}")
        expected_html_title = f"{ch_id} · {expected_title} — AIMaths"
        if title_txt != expected_html_title:
            issues.append(f"<title> sync mismatch: {title_txt!r} != {expected_html_title!r}")
        if h1_txt != expected_title:
            issues.append(f"<h1> sync mismatch: {h1_txt!r} != {expected_title!r}")
        expected_crumb = f"Cap. {ch_id} · {expected_title}"
        if crumb_txt != expected_crumb:
            issues.append(f".chap-crumb sync mismatch: {crumb_txt!r} != {expected_crumb!r}")

    # 3. Chrome IDs
    for cid in REQUIRED_CHROME_IDS:
        if not soup.find(id=cid):
            issues.append(f"Missing required chrome element #{cid}")

    # 4. Slides & sequential [data-step]
    slides = soup.select("section.slide")
    metrics["slides"] = len(slides)
    if not slides:
        issues.append("No section.slide elements found")
    else:
        for idx, slide in enumerate(slides, start=1):
            sid = slide.get("id", "")
            if sid != f"slide-{idx}":
                issues.append(f"Slide #{idx} id expected 'slide-{idx}', got {sid!r}")
            if not (slide.get("data-title") or "").strip():
                issues.append(f"Slide #{sid or idx} missing non-empty data-title")
            steps = []
            for el in slide.select("[data-step]"):
                raw_step = (el.get("data-step") or "").strip()
                if not raw_step.isdigit():
                    issues.append(f"Slide {sid}: non-integer data-step={raw_step!r}")
                else:
                    steps.append(int(raw_step))
            if steps:
                uniq_sorted = sorted(set(steps))
                if uniq_sorted != list(range(1, max(uniq_sorted) + 1)):
                    issues.append(f"Slide {sid}: non-sequential [data-step] values {steps}")

    # 5. Exact <script> order
    script_srcs = [sc.get("src", "").strip() for sc in soup.find_all("script") if sc.get("src")]
    expected_with_plot = [
        "../vendor/katex/katex.min.js",
        "../vendor/katex/contrib/auto-render.min.js",
        "../js/deck.js",
        "../js/plot-lib.js",
        f"../js/ch{ch_slug}-deck.js",
    ]
    expected_no_plot = [
        "../vendor/katex/katex.min.js",
        "../vendor/katex/contrib/auto-render.min.js",
        "../js/deck.js",
        f"../js/ch{ch_slug}-deck.js",
    ]
    if int(ch_id[:2]) <= 3:
        if script_srcs not in (expected_no_plot, expected_with_plot):
            issues.append(f"Script order mismatch for Cap {ch_id}: {script_srcs}")
    else:
        if script_srcs != expected_with_plot:
            issues.append(f"Script order mismatch for Cap {ch_id}: {script_srcs} != {expected_with_plot}")

    # 6. Images exist
    for img in soup.find_all("img"):
        src = (img.get("src") or "").strip()
        if not src:
            issues.append("Empty <img src>")
            continue
        target = (html_path.parent / src).resolve()
        if not target.is_file() or target.stat().st_size == 0:
            issues.append(f"Missing or empty image asset: {src}")

    # 7. Quiz DOM checks
    for inp in soup.find_all("input"):
        itype = (inp.get("type") or "text").lower()
        if itype in ("radio", "checkbox"):
            issues.append(f"Forbidden quiz input type={itype!r} id={inp.get('id')!r}")
    if soup.find("select"):
        issues.append("Forbidden <select> quiz element found")
    if soup.find("form"):
        issues.append("Forbidden <form> element found")
    for sel in (".quiz", ".exercise", "[data-quiz]", "[data-answer]"):
        if soup.select(sel):
            issues.append(f"Forbidden quiz selector {sel} found")

    # 8. <pre><code class="py"> parity, HTML-tag swallowing & PyTorch check
    pres = soup.find_all("pre")
    py_texts: list[str] = []
    for pidx, pre in enumerate(pres, start=1):
        code = pre.find("code")
        if not code or "py" not in (code.get("class") or []):
            issues.append(f"<pre> #{pidx} missing <code class='py'>")
            continue
        py_texts.append(code.get_text())
        inner_raw = code.decode_contents()
        stripped_spans = re.sub(r"</?span\b[^>]*>", "", inner_raw)
        tag_m = re.search(r"<[a-zA-Z/!][^>\n]*>", stripped_spans) or re.search(r"<[a-zA-Z/!]", stripped_spans)
        if tag_m:
            issues.append(
                f"<code class='py'> #{pidx} contains unescaped HTML-like sequence {tag_m.group(0)!r} (must use &lt;)"
            )

    # 9. DOM IDs & data-lines sync
    all_html_ids = {el.get("id") for el in soup.find_all(id=True) if el.get("id")}
    for card in soup.select(".sym-card[data-lines]"):
        for lid in (card.get("data-lines") or "").split(","):
            lid_clean = lid.strip()
            if lid_clean and lid_clean not in all_html_ids:
                issues.append(f".sym-card[data-lines] references missing HTML id #{lid_clean}")

    # 10. KaTeX delimiter balance & prose checks (Rioplatense, Tuteo, Exercises)
    prose_soup = BeautifulSoup(raw_html, "lxml")
    for tag in prose_soup.find_all(["script", "style", "pre", "code"]):
        tag.decompose()
    raw_prose = prose_soup.get_text("\n")

    try:
        math_segs = _extract_math_segments(raw_prose)
        metrics["math_segments"] = len(math_segs)
        for kind, mbody in math_segs:
            if not _check_brace_balance(mbody):
                issues.append(f"Unbalanced braces {{}} inside {kind} math: {mbody[:60]!r}")
            if re.search(r"</?(?:div|span|p|b|i|code|pre|table|tr|td|li|ul)\b", mbody, re.I):
                issues.append(f"HTML tag inside {kind} math: {mbody[:60]!r}")
    except ValueError as exc:
        issues.append(f"KaTeX delimiter error in HTML: {exc}")

    clean_prose = _strip_math_segments(raw_prose)
    rio_hits = RIOPLATENSE_RE.findall(clean_prose)
    metrics["rioplatense_markers"] = len(rio_hits)
    if len(rio_hits) < 2:
        issues.append(f"Insufficient Rioplatense markers in HTML prose: found {len(rio_hits)} (< 2)")

    tuteo_hit = find_tuteo_match(clean_prose)
    if tuteo_hit:
        issues.append(f"Tuteo/Peninsular form detected in HTML prose: {tuteo_hit!r}")

    ex_m = EXERCISE_PROMPT_RE.search(clean_prose)
    if ex_m:
        issues.append(f"Exercise/quiz prompt detected in HTML prose: {ex_m.group(0)!r}")
    for h_el in soup.find_all(["h1", "h2", "h3", "h4", "h5", "h6"]):
        htxt = " ".join(h_el.get_text(" ", strip=True).split())
        if EXERCISE_HEADING_RE.match(htxt):
            issues.append(f"Exercise heading detected in HTML: {htxt[:60]!r}")
    for p_el in soup.select("strong, b, .tag"):
        ptxt = " ".join(p_el.get_text(" ", strip=True).split())
        if EXERCISE_STRONG_RE.match(ptxt):
            issues.append(f"Exercise prompt label detected in HTML: {ptxt[:60]!r}")

    # 11. Paper-reading apparatus check for Caps 01 and 26
    if ch_id in ("01", "37"):
        lower_prose = raw_prose.lower()
        has_step_ladder = (
            ("escalera" in lower_prose)
            or ("step ladder" in lower_prose)
            or ("step-ladder" in lower_prose)
            or ("qué hace" in lower_prose and "leer la fórmula" in lower_prose)
        )
        has_typog_or_overload = bool(
            re.search(
                r"(tipogr[aá]fic|sobrecargad|escalar.*vector.*matriz|notaci[oó]n.*negrita|s[ií]mbolo.*repetid)",
                lower_prose,
            )
        )
        if not has_step_ladder:
            issues.append(f"Cap. {ch_id} missing Step Ladder / '¿Qué hace?' + 'Leer la fórmula' apparatus")
        if not has_typog_or_overload:
            issues.append(f"Cap. {ch_id} missing typographic conventions or overloaded-symbol survival guidance")

    # 12. Inspect js/chNN-deck.js
    if js_path.is_file():
        js_raw = js_path.read_text(encoding="utf-8")
        js_clean = strip_js_comments(js_raw)

        # DOM ID lookups
        id_patterns = [
            re.compile(r"""document\.getElementById\(\s*(['"])([^'"$]+)\1\s*\)"""),
            re.compile(r"""querySelector(?:All)?\(\s*(['"])#([A-Za-z_][A-Za-z0-9_-]*)(?:\s|>|\+|~|:|\.|\[|['"])"""),
            re.compile(r"""\bsetDial\(\s*(['"])([^'"$]+)\1"""),
            re.compile(r"""\bnew\s+Plot\(\s*(['"])([^'"$]+)\1"""),
        ]
        for pat in id_patterns:
            for m in pat.finditer(js_clean):
                ref_id = m.group(2)
                if ref_id not in all_html_ids:
                    issues.append(f"js/ch{ch_id}-deck.js references missing HTML id #{ref_id}")

        # String literal checks: Tuteo, Exercises, Dynamic KaTeX, PyTorch
        js_strings = extract_js_strings(js_clean)
        js_plain_texts = []
        js_no_interp_strings = []
        for s in js_strings:
            no_interp = strip_template_interpolations(s)
            js_no_interp_strings.append(no_interp)
            # Remove HTML tags inside string literals for prose check
            no_tags = re.sub(r"<[^>]+>", " ", no_interp)
            js_plain_texts.append(no_tags)

        js_joined_plain = "\n".join(js_plain_texts)
        js_tuteo = find_tuteo_match(_strip_math_segments(js_joined_plain))
        if js_tuteo:
            issues.append(f"Tuteo form detected in js/ch{ch_id}-deck.js string: {js_tuteo!r}")

        js_ex = EXERCISE_PROMPT_RE.search(_strip_math_segments(js_joined_plain))
        if js_ex:
            issues.append(f"Exercise prompt detected in js/ch{ch_id}-deck.js string: {js_ex.group(0)!r}")

        # Dynamic KaTeX detection
        math_in_js_re = re.compile(r"(\$\$[^$]+\$\$|\\\(.*?\\\)|(?<!\\)\$[^$\n]{1,160}(?<!\\)\$)", re.DOTALL)
        used_delims: set[str] = set()
        used_macros: set[str] = set()
        for idx_s, s_no_interp in enumerate(js_no_interp_strings):
            for mm in math_in_js_re.finditer(s_no_interp):
                tok = mm.group(0)
                if tok.startswith("$$"):
                    used_delims.add("$$")
                elif tok.startswith("\\("):
                    used_delims.add("\\(")
                else:
                    used_delims.add("$")
                for mac in CUSTOM_MACROS:
                    if mac in tok:
                        used_macros.add(mac)

        if used_delims:
            rm_calls = _extract_render_math_calls(js_clean)
            if not rm_calls:
                issues.append(
                    f"js/ch{ch_id}-deck.js injects dynamic LaTeX ({sorted(used_delims)}) without calling renderMathInElement"
                )
            else:
                rm_opts = "\n".join(rm_calls)
                if "$$" in used_delims and '"$$"' not in rm_opts and "'$$'" not in rm_opts:
                    issues.append(f"js/ch{ch_id}-deck.js uses '$$' dynamically but renderMathInElement omits '$$' delimiter")
                if "\\(" in used_delims and '"\\\\("' not in rm_opts and "'\\\\('" not in rm_opts:
                    issues.append(f"js/ch{ch_id}-deck.js uses '\\\\(' dynamically but renderMathInElement omits '\\\\(' delimiter")
                if "$" in used_delims and '"$"' not in rm_opts and "'$'" not in rm_opts:
                    issues.append(f"js/ch{ch_id}-deck.js uses '$' dynamically but renderMathInElement omits '$' delimiter")
                if used_macros and "macros" not in rm_opts:
                    issues.append(
                        f"js/ch{ch_id}-deck.js uses custom macros {sorted(used_macros)} without passing macros to renderMathInElement"
                    )
                for fn_name in _find_unrendered_latex_functions(js_clean, math_in_js_re):
                    issues.append(
                        f"js/ch{ch_id}-deck.js function {fn_name} injects LaTeX via .innerHTML/.insertAdjacentHTML without calling renderMathInElement"
                    )

        # PyTorch check (HTML <code class="py"> + JS string literals)
        if ch_id in PYTORCH_REQUIRED_CHAPTERS:
            combined_code = "\n".join(py_texts + js_no_interp_strings)
            if not PYTORCH_TOKEN_RE.search(combined_code):
                issues.append(f"Cap. {ch_id} missing PyTorch code example (torch/nn./F./optim.)")
    elif ch_id in PYTORCH_REQUIRED_CHAPTERS:
        if not PYTORCH_TOKEN_RE.search("\n".join(py_texts)):
            issues.append(f"Cap. {ch_id} missing PyTorch code example (torch/nn./F./optim.)")

    return {
        "passed": len(issues) == 0,
        "file": rel_html,
        "issues": issues,
        "metrics": metrics,
    }


def resolve_chapters(chapters: list[str] | None = None, milestone: str | None = None) -> list[str]:
    if chapters:
        return [f"{int(c):02d}" for c in chapters]
    if milestone:
        key = milestone.upper()
        if key not in MILESTONE_CHAPTERS:
            raise ValueError(f"Unknown milestone {milestone!r}; expected one of {list(MILESTONE_CHAPTERS)}")
        return list(MILESTONE_CHAPTERS[key])
    return [f"{i:02d}" for i in range(1, 40)]


def run_tier1(
    root_dir: Path,
    chapters: list[str] | None = None,
    milestone: str | None = None,
) -> dict[str, Any]:
    target_chapters = resolve_chapters(chapters, milestone)
    enforce_28 = (chapters is None and milestone is None)
    global_issues, curr_by_id = check_index_and_curriculum(root_dir, enforce_28_count=enforce_28)

    ch_results: dict[str, dict[str, Any]] = {}
    for ch_id in target_chapters:
        ch_results[ch_id] = check_single_chapter(root_dir, ch_id, curr_by_id.get(ch_id))

    all_passed = (len(global_issues) == 0) and all(r["passed"] for r in ch_results.values())
    return {
        "tier": 1,
        "passed": all_passed,
        "global_issues": global_issues,
        "chapters": ch_results,
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Tier 1 AIMaths chapter & curriculum verification")
    ap.add_argument("--root", type=Path, default=Path(__file__).resolve().parent.parent)
    ap.add_argument("--chapter", action="append", help="Chapter NN (01..28)")
    ap.add_argument("--milestone", help="Milestone M1..M6")
    ap.add_argument("--json-out", type=Path)
    args = ap.parse_args(argv)

    res = run_tier1(args.root, chapters=args.chapter, milestone=args.milestone)
    if args.json_out:
        args.json_out.parent.mkdir(parents=True, exist_ok=True)
        args.json_out.write_text(json.dumps(res, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"Tier 1: {'PASS' if res['passed'] else 'FAIL'}")
    for gi in res["global_issues"]:
        print(f"  [GLOBAL] {gi}")
    for ch_id, r in sorted(res["chapters"].items()):
        status = "PASS" if r["passed"] else "FAIL"
        print(f"  Cap. {ch_id}: {status} ({len(r['issues'])} issues)")
        for iss in r["issues"]:
            print(f"    - {iss}")
    return 0 if res["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
