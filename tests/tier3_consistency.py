#!/usr/bin/env python3
"""Tier 3: Cross-Chapter Prerequisite DAG, Ledger Cross-Check, Frontier Coverage & red/ Fidelity."""

from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from tier1_chapters import MILESTONE_CHAPTERS, resolve_chapters


@dataclass(frozen=True)
class ConceptRule:
    concept_id: str
    earliest_allowed_ch: int
    milestone: str
    pattern: str
    flags: int = 0
    exclude_if_line_regex: str | None = None


DAG_MANIFEST: list[ConceptRule] = [
    ConceptRule("Jacobian/Hessian", 4, "M1", r"\b[Jj]acobian[oa]?\b|\b[Hh]essian[oa]?\b"),
    ConceptRule("Superposition", 6, "M2", r"\b[Ss]uperposici[oó]n\b|\b[Ss]uperposition\b"),
    ConceptRule("Welch", 7, "M2", r"\bWelch\b"),
    ConceptRule("a^T b", 8, "M2", r"\\mathbf\{a\}\^\\top\s*\\mathbf\{b\}|\ba\^\\top\s*b\b"),
    ConceptRule("BMM", 8, "M2", r"\bbmm\b|torch\.bmm"),
    ConceptRule("Condition_Number_Kappa", 10, "M2", r"n[uú]mero de condici[oó]n|\\kappa\s*=\s*\\sigma"),
    ConceptRule("Newton_Schulz", 10, "M2", r"Newton[- ]Schulz"),
    ConceptRule("ReLU", 11, "M3", r"\bReLU\b(?!\s*\^?\s*2|\s*²)"),
    ConceptRule("ReLU^2", 11, "M3", r"ReLU(?:\^2|\^\{2\}|²)"),
    ConceptRule("Perceptron", 11, "M3", r"\b[Pp]erceptr[oó]n\b"),
    ConceptRule("Hadamard_odot", 11, "M3", r"\\odot|\bHadamard\b"),
    ConceptRule("SwiGLU", 11, "M3", r"\bSwiGLU\b"),
    ConceptRule("Xavier_He_Init", 13, "M3", r"\bXavier\b|\b(?:init|inicializaci[oó]n)\s+He\b"),
    ConceptRule("AdamW", 13, "M3", r"\bAdamW\b"),
    ConceptRule("Muon", 13, "M3", r"\bMuon\b"),
    ConceptRule("Weight_Decay", 13, "M3", r"\b[Ww]eight\s+[Dd]ecay\b"),
    ConceptRule("Double_Descent", 14, "M3", r"\b[Dd]ouble\s+[Dd]escent\b"),
    ConceptRule("Bayes", 16, "M4", r"\b[Bb]ayes(?:ian[oa]?s?)?\b"),
    ConceptRule("Varianza", 16, "M4", r"\bvarianza\b", flags=re.IGNORECASE),
    ConceptRule("PonderNet", 16, "M4", r"\bPonderNet\b"),
    ConceptRule("Softmax", 17, "M4", r"\b[Ss]oftmax\b"),
    ConceptRule("Gumbel_Softmax", 17, "M4", r"\bGumbel[- ]Softmax\b"),
    ConceptRule("Null_Sink", 17, "M4", r"\bNull[- ]Sink\b"),
    ConceptRule("Cross_Entropy", 18, "M4", r"\b[Cc]ross[- ][Ee]ntropy\b"),
    ConceptRule("KL_Divergence", 18, "M4", r"\bKL\b|D_\{?\\text\{KL\}|\bKullback"),
    ConceptRule("InfoNCE", 18, "M4", r"\bInfo[- ]?NCE\b"),
    ConceptRule("BPE", 19, "M5", r"\bBPE\b"),
    ConceptRule("n_gram", 20, "M5", r"\bn-gramas?\b|\b[Nn]-grams?\b"),
    ConceptRule("MTP", 20, "M5", r"\bMTP\b|Multi[- ]Token\s+Prediction"),
    ConceptRule("sqrt_d_k", 21, "M5", r"\\sqrt\{d_k\}"),
    ConceptRule("FlashAttention", 21, "M5", r"\bFlashAttention\b"),
    ConceptRule("PKM", 21, "M5", r"\b(?:PKM|FactorizedPKMBank)\b|Product[- ]Key"),
    ConceptRule("Dirichlet", 21, "M5", r"\bDirichlet\b"),
    ConceptRule("Multi_Head", 22, "M5", r"\b[Mm]ulti[- ][Hh]ead\b"),
    ConceptRule("LayerNorm", 22, "M5", r"\bLayerNorm\b"),
    ConceptRule("RMSNorm", 22, "M5", r"\bRMSNorm\b"),
    ConceptRule("RoPE", 22, "M5", r"\bRoPE\b"),
    ConceptRule("GQA", 22, "M5", r"\bGQA\b"),
    ConceptRule("MLA", 22, "M5", r"\bMLA\b|Multi[- ]Head\s+Latent"),
    ConceptRule("FP32_BF16", 23, "M6", r"\bFP32\b|\b[Bb][Ff]16\b"),
    ConceptRule("VAE", 23, "M6", r"\bVAEs?\b"),
    ConceptRule("RLHF", 23, "M6", r"\bRLHF\b"),
    ConceptRule("DPO", 23, "M6", r"\bDPO\b"),
    ConceptRule("GRPO", 23, "M6", r"\bGRPO\b"),
    ConceptRule("RLVR", 23, "M6", r"\bRLVR\b"),
    ConceptRule("Mamba", 24, "M6", r"\bMamba\b"),
    ConceptRule("Diffusion_LLM", 24, "M6", r"\b[Dd]iffusion\b|\b[Dd]ifusi[oó]n\b"),
    ConceptRule("Beam_Search", 25, "M6", r"\b[Bb]eam\s+[Ss]earch\b"),
    ConceptRule("Min_P", 25, "M6", r"\bMin[- ]P\b"),
    ConceptRule("Conformal", 25, "M6", r"\b[Cc]onformal\b"),
    ConceptRule("SAE", 25, "M6", r"\bSAEs?\b|Sparse\s+Autoencoder"),
]

FRONTIER_TOPICS: list[tuple[str, str]] = [
    ("MLA", r"\bMLA\b|Multi[- ]Head\s+Latent"),
    ("MTP", r"\bMTP\b|Multi[- ]Token\s+Prediction"),
    ("Muon", r"\bMuon\b"),
    ("RLHF", r"\bRLHF\b"),
    ("DPO", r"\bDPO\b"),
    ("GRPO", r"\bGRPO\b"),
    ("RLVR", r"\bRLVR\b"),
    ("Diffusion", r"\b[Dd]iffusion\b|\b[Dd]ifusi[oó]n\b"),
    ("Conformal", r"\b[Cc]onformal\b"),
    ("SAE", r"\bSAEs?\b|Sparse\s+Autoencoder"),
    ("Superposition", r"\b[Ss]uperposici[oó]n\b|\b[Ss]uperposition\b"),
    ("Jacobian/Hessian", r"\b[Jj]acobian[oa]?\b|\b[Hh]essian[oa]?\b"),
]


def _blank_preserving_newlines(text: str) -> str:
    return re.sub(r"[^\n]", " ", text)


def preprocess_html_preserve_lines(raw_html: str) -> str:
    """Remove <script>, <style>, HTML comments, and next/prev chapter links while keeping exact line numbers."""
    txt = re.sub(r"<!--.*?-->", lambda m: _blank_preserving_newlines(m.group(0)), raw_html, flags=re.DOTALL)
    txt = re.sub(r"<script\b[^>]*>.*?</script>", lambda m: _blank_preserving_newlines(m.group(0)), txt, flags=re.DOTALL | re.I)
    txt = re.sub(r"<style\b[^>]*>.*?</style>", lambda m: _blank_preserving_newlines(m.group(0)), txt, flags=re.DOTALL | re.I)
    # Exclude explicit next-chapter/prev-chapter link text (e.g. "Siguiente: Cap. 17 — Softmax")
    txt = re.sub(
        r"""<a\b[^>]*href=["'](?:\d{2}-[^"']+\.html|\.\./index\.html)["'][^>]*>.*?</a>""",
        lambda m: _blank_preserving_newlines(m.group(0)),
        txt,
        flags=re.DOTALL | re.I,
    )
    # Strip remaining HTML tags preserving newlines, while keeping data-title="..." attribute text
    def _strip_tag_keep_data_title(m: re.Match[str]) -> str:
        tag = m.group(0)
        m_dt = re.search(r"""\bdata-title\s*=\s*(?:"([^"]*)"|'([^']*)')""", tag, flags=re.I)
        if not m_dt:
            return _blank_preserving_newlines(tag)
        extracted = (m_dt.group(1) if m_dt.group(1) is not None else m_dt.group(2)).strip()
        if not extracted:
            return _blank_preserving_newlines(tag)
        before_newlines = tag[: m_dt.start()].count("\n")
        after_newlines = tag[m_dt.end() :].count("\n")
        inner_newlines = m_dt.group(0).count("\n")
        extracted_single = re.sub(r"\s+", " ", extracted)
        return ("\n" * before_newlines) + f" {extracted_single} " + ("\n" * (inner_newlines + after_newlines))

    txt = re.sub(r"<[^>]+>", _strip_tag_keep_data_title, txt, flags=re.DOTALL)
    return txt


def strip_js_comments_preserve_lines(src: str) -> str:
    """Strip // and /* */ comments while preserving exact line numbers and strings."""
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


def scan_forward_reference_dag(
    root_dir: Path,
    target_chapters: list[str],
) -> list[dict[str, Any]]:
    violations: list[dict[str, Any]] = []
    compiled = [
        (
            rule,
            re.compile(rule.pattern, rule.flags),
            re.compile(rule.exclude_if_line_regex) if rule.exclude_if_line_regex else None,
        )
        for rule in DAG_MANIFEST
    ]

    for ch_id in target_chapters:
        ch_num = int(ch_id)
        html_matches = sorted((root_dir / "chapters").glob(f"{ch_id}-*.html"))
        js_path = root_dir / "js" / f"ch{ch_id}-deck.js"

        files_to_scan: list[tuple[str, list[str]]] = []
        if html_matches:
            hp = html_matches[0]
            rel_hp = str(hp.relative_to(root_dir))
            cleaned_html = preprocess_html_preserve_lines(hp.read_text(encoding="utf-8"))
            files_to_scan.append((rel_hp, cleaned_html.splitlines()))
        if js_path.is_file():
            rel_jp = str(js_path.relative_to(root_dir))
            cleaned_js = strip_js_comments_preserve_lines(js_path.read_text(encoding="utf-8"))
            files_to_scan.append((rel_jp, cleaned_js.splitlines()))

        for rel_file, lines in files_to_scan:
            for line_no, line_txt in enumerate(lines, start=1):
                if not line_txt.strip():
                    continue
                for rule, pat, excl in compiled:
                    if ch_num >= rule.earliest_allowed_ch:
                        continue
                    if excl and excl.search(line_txt):
                        continue
                    m = pat.search(line_txt)
                    if m:
                        snippet = re.sub(r"\s+", " ", line_txt).strip()
                        if len(snippet) > 100:
                            snippet = snippet[:97] + "..."
                        violations.append(
                            {
                                "chapter": ch_id,
                                "file": rel_file,
                                "line": line_no,
                                "concept_id": rule.concept_id,
                                "earliest_allowed_ch": rule.earliest_allowed_ch,
                                "milestone": rule.milestone,
                                "match": m.group(0),
                                "snippet": snippet,
                            }
                        )

    violations.sort(key=lambda v: (v["chapter"], v["file"], v["line"], v["concept_id"]))
    return violations


STANDARD_LATEX_CMDS = {
    "frac", "dfrac", "tfrac", "left", "right", "text", "textbf", "textit", "textrm",
    "mathrm", "mathbf", "mathcal", "mathbb", "operatorname", "hat", "bar", "dot", "tilde",
    "vec", "sqrt", "sum", "prod", "lim", "max", "min", "arg", "argmin", "argmax",
    "log", "ln", "exp", "sin", "cos", "tan", "tanh", "to", "rightarrow", "leftarrow",
    "Rightarrow", "approx", "equiv", "sim", "cdot", "times", "pm", "le", "leq", "ge",
    "geq", "neq", "in", "notin", "subset", "dots", "cdots", "ldots", "infty", "mid",
    "perp", "parallel", "gg", "ll", "leftrightarrow", "Leftrightarrow", "mapsto",
    "big", "Big", "quad", "qquad", "color", "begin", "end", "alpha", "beta", "gamma",
    "delta", "epsilon", "varepsilon", "eta", "theta", "iota", "kappa", "lambda", "mu",
    "nu", "xi", "pi", "rho", "sigma", "tau", "phi", "varphi", "chi", "psi", "omega",
    "Gamma", "Delta", "Theta", "Lambda", "Sigma", "Phi", "Psi", "Omega", "ell",
    "cw", "cb", "cx", "cy", "cyh", "cerr", "partial", "nabla", "cdot",
}

STOP_ACRONYMS = {
    "IA", "AI", "ML", "DL", "LLM", "LLMS", "NN", "ID", "OK", "VS", "UI", "JS",
    "HTML", "CSS", "DOM", "URL", "API", "CPU", "GPU", "GPUS", "RAM", "VRAM", "RGB",
    "PDF", "KB", "MB", "GB", "TB", "CAP", "SLIDE", "MSE", "L1", "L2",
}

SPANISH_COMMON_WORDS = {
    "para", "como", "con", "sin", "por", "sobre", "entre", "desde", "hasta", "hacia",
    "cada", "todo", "toda", "todos", "todas", "otro", "otra", "otros", "otras",
    "este", "esta", "estos", "estas", "ese", "esa", "esos", "esas", "unos", "unas",
    "del", "las", "los", "una", "uno", "que", "cuando", "donde", "cual", "pero",
    "datos", "dato", "error", "errores", "valor", "valores", "peso", "pesos",
    "sesgo", "capa", "capas", "lista", "tabla", "paso", "pasos", "bucle", "bucles",
    "curva", "curvas", "punto", "puntos", "recta", "mapa", "ruido", "modelo",
    "modelos", "funcion", "función", "funciones", "regla", "reglas", "signo",
    "perilla", "perillas", "busqueda", "búsqueda", "nivel", "zona", "fondo",
    "ejemplo", "ejemplos", "texto", "codigo", "código", "forma", "orden",
    "cambio", "cambios", "media", "promedio", "pendiente", "inclinacion", "inclinación",
    "escala", "escalas", "fijo", "fija", "nuevo", "nueva", "primer", "primera",
    "segundo", "segunda", "mejor", "peor", "mayor", "menor", "local", "global",
    "real", "reales", "simple", "simples", "puro", "pura", "puros", "puras",
    "forward", "backward", "value", "data", "grad", "step", "loss", "train",
    "test", "input", "output", "out", "layer", "weight", "bias", "range", "float", "print",
    "python", "pytorch", "numpy",
}


def _split_bullet_head(bullet: str) -> str:
    """Extract the term/symbol introduction head before explanation separators."""
    s = bullet.strip()
    # Split on em-dash / en-dash / arrow / colon outside math & backticks
    in_math = False
    in_code = False
    i = 0
    n = len(s)
    while i < n:
        ch = s[i]
        if ch == "\\" and i + 1 < n:
            i += 2
            continue
        if ch == "`" and not in_math:
            in_code = not in_code
            i += 1
            continue
        if ch == "$" and not in_code:
            in_math = not in_math
            i += 1
            continue
        if not in_math and not in_code:
            if s.startswith(" — ", i) or s.startswith(" – ", i) or s.startswith(" -> ", i) or s.startswith(": ", i):
                return s[:i].strip()
        i += 1
    return s


def _extract_tokens_from_bullet(bullet: str, section: str) -> list[tuple[str, str, re.Pattern[str]]]:
    """Return list of (label, kind, compiled_regex) for genuine technical tokens/LaTeX commands."""
    head = _split_bullet_head(bullet)
    # Remove parenthetical forward/deferred/slide notes so deferred terms aren't attributed to this chapter
    head_no_notes = re.sub(
        r"\([^)]*(?:deferred|diferid|Cap\.|Slide|veremos|adelante|preview)[^)]*\)",
        " ",
        head,
        flags=re.IGNORECASE,
    )
    head_clean = re.sub(r"\([^)]*\)", " ", head_no_notes)
    out: list[tuple[str, str, re.Pattern[str]]] = []
    seen_keys: set[str] = set()

    def _add(label: str, kind: str, pat: re.Pattern[str]) -> None:
        key = f"{kind}:{label.lower()}"
        if key not in seen_keys:
            seen_keys.add(key)
            out.append((label, kind, pat))

    # 1. LaTeX commands inside $...$ in head_no_notes
    for m_math in re.finditer(r"\$\$(.*?)\$\$|\$([^$\n]+)\$", head_no_notes):
        mbody = m_math.group(1) if m_math.group(1) is not None else m_math.group(2)
        for cmd in re.findall(r"\\[A-Za-z]{2,}", mbody):
            cname = cmd[1:]
            if cname not in STANDARD_LATEX_CMDS:
                _add(cmd, "latex", re.compile(re.escape(cmd) + r"(?![A-Za-z])"))
        mbody_ops = re.sub(r"_\{?\\text\{[a-z0-9_-]+\}\}?", "", mbody)
        for op in re.findall(r"\\(?:operatorname|text)\{([A-Za-z][A-Za-z0-9_-]{2,})\}", mbody_ops):
            if op.lower() not in SPANISH_COMMON_WORDS:
                _add(op, "term", re.compile(r"\b" + re.escape(op) + r"\b"))

    # 2. Backticked technical identifiers / dotted APIs inside head_no_notes
    for code_span in re.findall(r"`([^`]+)`", head_no_notes):
        for tok in re.findall(r"[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)*", code_span):
            if tok.lower() in SPANISH_COMMON_WORDS:
                continue
            is_dotted = "." in tok and len(tok) >= 6 and not tok.startswith("f.")
            is_snake = "_" in tok and len(tok) >= 6
            is_camel = bool(re.search(r"[a-z][A-Z]", tok))
            is_acro = bool(re.fullmatch(r"[A-Z]{3,}[0-9]*", tok)) and tok not in STOP_ACRONYMS
            if is_dotted or is_snake or is_camel or is_acro:
                _add(tok, "code", re.compile(r"(?<![A-Za-z0-9_])" + re.escape(tok) + r"(?![A-Za-z0-9_])"))

    # 3. Distinctive plain/bolded technical tokens & phrases in head_no_notes
    plain_candidates: list[str] = [re.sub(r"\$\$?[^$]+\$\$?|`[^`]+`|\*\*", " ", head_clean)]
    bold_spans = [re.sub(r"\([^)]*\)", " ", b) for b in re.findall(r"\*\*([^*]+)\*\*", head_no_notes)]
    plain_candidates.extend(bold_spans)
    for idx_c, cand in enumerate(plain_candidates):
        cand_clean = re.sub(r"\$\$?[^$]+\$\$?|`[^`]+`", " ", cand)
        # CamelCase identifiers (e.g. CustomConceptXYZ, PonderNet, RMSNorm)
        for tok in re.findall(r"\b[A-Za-z]*[a-z][A-Z][A-Za-z0-9]*\b", cand_clean):
            if tok.lower() not in SPANISH_COMMON_WORDS:
                _add(tok, "term", re.compile(r"\b" + re.escape(tok) + r"\b"))
        # Hyphenated technical terms (e.g. Null-Sink, Straight-Through, Info-NCE)
        for tok in re.findall(r"\b[A-Za-z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)+\b", cand_clean):
            parts = tok.split("-")
            if any(len(p) >= 3 for p in parts) and any(p[0].isupper() for p in parts) and not all(
                p.lower() in SPANISH_COMMON_WORDS for p in parts
            ):
                _add(tok, "term", re.compile(r"\b" + re.escape(tok) + r"\b", re.IGNORECASE))
        # Uppercase acronyms (3+ chars)
        for tok in re.findall(r"\b[A-Z]{3,}[0-9]*\b", cand_clean):
            if tok not in STOP_ACRONYMS:
                _add(tok, "term", re.compile(r"\b" + re.escape(tok) + r"\b"))
        # Multi-word bold technical phrases (from **...** spans only to avoid false-flagging ordinary prose)
        if idx_c > 0 and section == "concepts":
            for seg in re.split(r"\s*/\s*|\s*,\s*", cand_clean):
                words = [w for w in re.findall(r"[A-Za-zÁÉÍÓÚáéíóúÑñ0-9-]+", seg) if w]
                if 2 <= len(words) <= 4:
                    non_stop = [w for w in words if w.lower() not in SPANISH_COMMON_WORDS and len(w) >= 4]
                    has_cap_or_tech = any(
                        w[0].isupper() or "-" in w or re.search(r"[A-Z]{2,}|[a-z][A-Z]", w) for w in non_stop
                    )
                    if len(non_stop) >= 2 and has_cap_or_tech and len(" ".join(words)) >= 12:
                        phrase = " ".join(words)
                        _add(phrase, "phrase", re.compile(r"\b" + r"\s+".join(re.escape(w) for w in words) + r"\b", re.IGNORECASE))

    return out


def parse_ledger_terms(found_files: list[Path]) -> list[dict[str, Any]]:
    """Parse Symbols Introduced & Concepts & Terms Introduced entries across ledger files."""
    chap_hdr_re = re.compile(r"^#{1,4}\s+.*?(?:Cap\.?|Chapter|Capítulo)\s*(\d{1,2})\b", re.I)
    sub_hdr_re = re.compile(r"^#{2,6}\s+(.*)$")
    bullet_re = re.compile(r"^\s*[-*]\s+(.*)$")

    by_key: dict[str, dict[str, Any]] = {}
    for fpath in found_files:
        cur_ch: int | None = None
        cur_sec: str | None = None
        for line in fpath.read_text(encoding="utf-8").splitlines():
            cm = chap_hdr_re.match(line)
            if cm:
                cur_ch = int(cm.group(1))
                cur_sec = None
                continue
            sm = sub_hdr_re.match(line)
            if sm:
                stitle = sm.group(1).strip().lower()
                if "symbols introduced" in stitle:
                    cur_sec = "symbols"
                elif "concepts" in stitle and "introduced" in stitle:
                    cur_sec = "concepts"
                else:
                    cur_sec = None
                continue
            if cur_ch is not None and cur_sec is not None:
                bm = bullet_re.match(line)
                if bm:
                    for label, kind, pat in _extract_tokens_from_bullet(bm.group(1), cur_sec):
                        key = f"{kind}:{label.lower()}"
                        prev = by_key.get(key)
                        if prev is None or cur_ch < prev["earliest_allowed_ch"]:
                            by_key[key] = {
                                "term": label,
                                "kind": kind,
                                "earliest_allowed_ch": cur_ch,
                                "pattern": pat,
                                "source_file": fpath.name,
                            }
    return list(by_key.values())


def scan_ledger_forward_refs(
    root_dir: Path,
    target_chapters: list[str],
    ledger_terms: list[dict[str, Any]],
    existing_violations: list[dict[str, Any]] | None = None,
) -> list[dict[str, Any]]:
    """Scan chapters for earlier uses of symbols/terms introduced in later chapters by ledgers."""
    if not ledger_terms:
        return []
    seen_hits: set[tuple[str, str, int, str]] = set()
    for ev in existing_violations or []:
        seen_hits.add((ev["chapter"], ev["file"], ev["line"], ev["match"].lower()))

    violations: list[dict[str, Any]] = []
    for ch_id in target_chapters:
        ch_num = int(ch_id)
        html_matches = sorted((root_dir / "chapters").glob(f"{ch_id}-*.html"))
        js_path = root_dir / "js" / f"ch{ch_id}-deck.js"
        files_to_scan: list[tuple[str, list[str]]] = []
        if html_matches:
            hp = html_matches[0]
            rel_hp = str(hp.relative_to(root_dir))
            files_to_scan.append((rel_hp, preprocess_html_preserve_lines(hp.read_text(encoding="utf-8")).splitlines()))
        if js_path.is_file():
            rel_jp = str(js_path.relative_to(root_dir))
            files_to_scan.append((rel_jp, strip_js_comments_preserve_lines(js_path.read_text(encoding="utf-8")).splitlines()))

        for rel_file, lines in files_to_scan:
            for line_no, line_txt in enumerate(lines, start=1):
                if not line_txt.strip():
                    continue
                for entry in ledger_terms:
                    if ch_num >= entry["earliest_allowed_ch"]:
                        continue
                    m = entry["pattern"].search(line_txt)
                    if m:
                        hit_key = (ch_id, rel_file, line_no, m.group(0).lower())
                        if hit_key in seen_hits:
                            continue
                        seen_hits.add(hit_key)
                        snippet = re.sub(r"\s+", " ", line_txt).strip()
                        if len(snippet) > 100:
                            snippet = snippet[:97] + "..."
                        violations.append(
                            {
                                "chapter": ch_id,
                                "file": rel_file,
                                "line": line_no,
                                "concept_id": f"LEDGER:{entry['term']}",
                                "earliest_allowed_ch": entry["earliest_allowed_ch"],
                                "milestone": f"LEDGER({entry['source_file']})",
                                "match": m.group(0),
                                "snippet": snippet,
                            }
                        )
    return violations


def check_prerequisite_ledgers(
    ledger_root: Path | None,
    target_chapters: list[str],
) -> dict[str, Any]:
    """Cross-check PREREQUISITE_LEDGER.md / sub_orch_m*/M*_PREREQ_LEDGER.md if present."""
    if ledger_root is None or not ledger_root.exists():
        return {
            "status": "LEDGER_MISSING",
            "warnings": ["LEDGER_MISSING: teamwork ledger root directory not found; enforcing static DAG manifest."],
            "files_found": [],
            "covered_chapters": [],
            "missing_chapters": list(target_chapters),
            "parsed_terms_count": 0,
            "_parsed_terms": [],
        }

    found_files: list[Path] = []
    main_ledger = ledger_root / "PREREQUISITE_LEDGER.md"
    if main_ledger.is_file():
        found_files.append(main_ledger)
    for m_ledger in sorted(ledger_root.glob("sub_orch_m*/M*_PREREQ_LEDGER.md")):
        if m_ledger.is_file():
            found_files.append(m_ledger)

    if not found_files:
        return {
            "status": "LEDGER_MISSING",
            "warnings": [
                "LEDGER_MISSING: PREREQUISITE_LEDGER.md and sub_orch_m*/M*_PREREQ_LEDGER.md not found yet; enforcing static DAG manifest."
            ],
            "files_found": [],
            "covered_chapters": [],
            "missing_chapters": list(target_chapters),
            "parsed_terms_count": 0,
            "_parsed_terms": [],
        }

    covered: set[str] = set()
    warnings: list[str] = []
    chap_hdr_re = re.compile(r"^#{1,4}\s+.*?(?:Cap\.?|Chapter|Capítulo)\s*(\d{1,2})\b", re.I | re.M)
    for fpath in found_files:
        text = fpath.read_text(encoding="utf-8")
        for m in chap_hdr_re.finditer(text):
            covered.add(f"{int(m.group(1)):02d}")
        if "Symbols Introduced" not in text and "Concepts & Terms Introduced" not in text:
            warnings.append(f"Ledger {fpath.name} missing standard 'Symbols Introduced' / 'Concepts & Terms Introduced' sections")

    missing = [ch for ch in target_chapters if ch not in covered]
    if missing:
        warnings.append(f"Ledger files found ({len(found_files)}) do not cover chapters in scope: {missing}")

    parsed_terms = parse_ledger_terms(found_files)

    return {
        "status": "OK" if not missing and not warnings else "PARTIAL",
        "warnings": warnings,
        "files_found": [str(p) for p in found_files],
        "covered_chapters": sorted(covered),
        "missing_chapters": missing,
        "parsed_terms_count": len(parsed_terms),
        "_parsed_terms": parsed_terms,
    }


def check_frontier_coverage(root_dir: Path) -> dict[str, Any]:
    corpus_parts: list[str] = []
    for p in sorted((root_dir / "chapters").glob("[0-9][0-9]-*.html")):
        corpus_parts.append(p.read_text(encoding="utf-8"))
    for p in sorted((root_dir / "js").glob("ch[0-9][0-9]-deck.js")):
        corpus_parts.append(strip_js_comments_preserve_lines(p.read_text(encoding="utf-8")))
    corpus = "\n".join(corpus_parts)

    present: list[str] = []
    missing: list[str] = []
    for name, pat in FRONTIER_TOPICS:
        if re.search(pat, corpus):
            present.append(name)
        else:
            missing.append(name)
    return {
        "passed": len(missing) == 0,
        "present": present,
        "missing": missing,
    }


def verify_red_oracle(red_dir: Path) -> dict[str, Any]:
    """Read /home/andres/Proyects/red read-only to extract/confirm exact ground-truth constants."""
    if not red_dir.is_dir():
        return {"available": False, "verified_constants": [], "oracle_errors": [f"red_dir not found: {red_dir}"]}

    checks = [
        ("src/decoupled/byte_codec.py", r"BYTE_VOCAB_SIZE\s*=\s*257", "BYTE_VOCAB_SIZE=257"),
        ("src/decoupled/byte_codec.py", r"PAD_BYTE_ID\s*=\s*256", "PAD_BYTE_ID=256"),
        ("src/decoupled/byte_codec.py", r"float64|_rope_cos_sin_f64", "float64 modular RoPE"),
        ("src/decoupled/byte_codec.py", r"max_word_len.*32|47 DFA", "DFA prefix-doubling"),
        ("src/decoupled/model.py", r"DecoupledByteModel", "DecoupledByteModel"),
        ("src/decoupled/model.py", r"byte_window:\s*int\s*=\s*256", "W=256"),
        ("src/decoupled/model.py", r"max_loops:\s*int\s*=\s*10", "max_loops=10"),
        ("src/decoupled/model.py", r"loop_bptt_k:\s*int\s*=\s*4", "loop_bptt_k=4"),
        ("src/decoupled/model.py", r"ponder_prior_p:\s*float\s*=\s*0\.25", "ponder_prior_p=0.25"),
        ("src/decoupled/model.py", r"pkm_n_keys=512", "n_keys=512"),
        ("src/decoupled/model.py", r"pkm_top_k=8", "top_k=8"),
        ("src/decoupled/model.py", r"l2_subpage_words:\s*int\s*=\s*8", "subpage_words=8"),
        ("src/decoupled/reasoning_core.py", r"self\.depth_scale\s*=\s*1\.0\s*/\s*math\.sqrt\(float\(self\.max_loops\)\)", "depth_scale=1/sqrt(max_loops)"),
        ("src/decoupled/knowledge_pkm.py", r"\(i\s*\+\s*1\)\s*\*\s*\(j\s*\+\s*1\)\s*<=\s*self\.top_k", "Dirichlet hyperbola"),
        ("src/decoupled/knowledge_pkm.py", r"Welch", "Welch orthogonality"),
        ("src/decoupled/episodic_l2.py", r"def _pack_msb1", "_pack_msb1"),
        ("src/decoupled/episodic_l2.py", r"blake2b", "blake2b"),
        ("src/decoupled/episodic_l2.py", r"sim_threshold.*0\.50|0\.50", "sim_threshold=0.50"),
        ("src/decoupled/episodic_l2.py", r"tau:\s*float\s*=\s*0\.08", "tau=0.08"),
        ("experiments/decoupled/p3_hypercartridge.py", r"class HyperCartridgeModel", "HyperCartridgeModel"),
        ("experiments/decoupled/p3_hypercartridge.py", r"\.pow\(2\)", "ReLU^2"),
        ("src/optim/muon.py", r"class HybridMuonAdamW", "HybridMuonAdamW"),
        ("train_decoupled_large.py", r'0:2,5000:4,15000:6,30000:8,50000:10', "LOOP_SCHEDULE"),
    ]
    verified: list[str] = []
    errors: list[str] = []
    cache: dict[str, str] = {}
    for rel, pat, label in checks:
        fp = red_dir / rel
        if not fp.is_file():
            errors.append(f"Missing reference file in red/: {rel}")
            continue
        if rel not in cache:
            cache[rel] = fp.read_text(encoding="utf-8")
        if re.search(pat, cache[rel]):
            verified.append(label)
        else:
            errors.append(f"Expected constant/symbol {label!r} not found in red/{rel}")
    return {"available": True, "verified_constants": verified, "oracle_errors": errors}


def check_cap28_red_fidelity(root_dir: Path, red_dir: Path | None) -> dict[str, Any]:
    issues: list[str] = []
    oracle = verify_red_oracle(red_dir) if red_dir else {"available": False, "verified_constants": [], "oracle_errors": []}
    if oracle.get("oracle_errors"):
        issues.extend([f"Reference oracle error: {e}" for e in oracle["oracle_errors"]])

    html_path = root_dir / "chapters" / "28-nuestra-red.html"
    js_path = root_dir / "js" / "ch28-deck.js"
    if not html_path.is_file() or not js_path.is_file():
        issues.append("Missing Cap. 28 HTML or JS file")
        return {"passed": False, "issues": issues, "oracle": oracle}

    html_txt = html_path.read_text(encoding="utf-8")
    js_raw = js_path.read_text(encoding="utf-8")
    js_txt = strip_js_comments_preserve_lines(js_raw)
    combined = html_txt + "\n" + js_txt

    # 1. Explicit catch: 1/sqrt(K) or 1/Math.sqrt(<non-max_loops>) slider bug vs 1/sqrt(max_loops) fixed depth scale
    for m_sqrt in re.finditer(r"1\s*/\s*Math\.sqrt\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)", js_txt):
        ident = m_sqrt.group(1)
        if ident not in ("max_loops", "MAX_LOOPS", "maxLoops"):
            issues.append(
                f"ch28-deck.js bug: computes depth scale as 1/Math.sqrt({ident}) from active loop variable instead of fixed 1/sqrt(max_loops) (1/sqrt(10))"
            )
    if re.search(r"\\frac\{1\}\{\\sqrt\{K\}\}|1/\\sqrt\{K\}|1/\$\\sqrt\{K\}\$", combined):
        issues.append(
            "Cap. 28 displays 1/sqrt(K) instead of fixed depth_scale = 1/sqrt(max_loops) = 1/sqrt(10)"
        )
    if not re.search(r"(?:max_loops|1\s*/\s*(?:\\?sqrt\{10\}|Math\.sqrt\(10\))|depth_scale)", combined):
        issues.append("Cap. 28 missing fixed depth_scale = 1/sqrt(max_loops) (1/sqrt(10)) explanation")

    # 2. Explicit catch: DecoupledByteModel vs HyperCartridgeModel distinction
    has_decoupled = "DecoupledByteModel" in combined
    has_hyper = "HyperCartridgeModel" in combined or "HyperCartridgeBank" in combined
    if not has_decoupled:
        issues.append("Cap. 28 missing DecoupledByteModel")
    if not has_hyper:
        issues.append(
            "Cap. 28 conflates DecoupledByteModel with P3-HyperCartridge Large without distinguishing HyperCartridgeModel (HyperCartridgeBank)"
        )

    # 3. Ground-truth constants and mechanisms
    required_checks: list[tuple[str, str]] = [
        ("StreamingByteCodec", r"StreamingByte(?:Codec|Encoder)"),
        ("MultiLoopReasoningCore", r"MultiLoopReasoningCore"),
        ("FactorizedPKMBank", r"FactorizedPKMBank"),
        ("EpisodicL2Bank/Reader", r"EpisodicL2(?:Bank|Reader)"),
        ("BYTE_VOCAB_SIZE=257", r"257"),
        ("W=256", r"\b256\b"),
        ("S=47 prefix-doubling DFA", r"(?:47.*DFA|DFA.*47|prefix[- ]doubling)"),
        ("float64 modular RoPE", r"float64.*RoPE|RoPE.*float64"),
        ("max_loops=10", r"(?:max_loops|10\s*vueltas|1\.\.10)"),
        ("loop_bptt_k=4", r"loop_bptt_k\s*=\s*4"),
        ("ponder_prior_p=0.25", r"ponder_prior_p\s*=\s*0\.25|p\s*=\s*0\.25"),
        ("n_keys=512 / 262,144", r"512.*262[,.]?144|262[,.]?144"),
        ("top_k=8", r"Top-8|top_k\s*=\s*8"),
        ("Dirichlet hyperbola", r"[Hh]ip[eé]rbola\s+de\s+Dirichlet|Dirichlet"),
        ("Welch orthogonality", r"Welch"),
        ("subpage_words=8", r"(?:subpage_words\s*=\s*8|sub-p[aá]g(?:inas?)?\s+(?:de\s+)?8)"),
        ("tau=0.08", r"(?:tau|\\tau)\s*=\s*0\.08"),
        ("sim_threshold=0.50", r"sim_threshold\s*=\s*0\.50|umbral\s*0\.50"),
        ("Null-Sink", r"Null-Sink"),
        ("int8 _pack_msb1/CRC32/blake2b", r"(?:_pack_msb1|MSB\s*=\s*1).*CRC32.*blake2b|blake2b"),
        ("Bochner/RFF", r"Bochner|RFF"),
        ("ReLU^2", r"ReLU(?:\^2|\^\{2\}|²)"),
        ("HybridMuonAdamW / Muon", r"HybridMuonAdamW|\bMuon\b"),
        ("LOOP_SCHEDULE", r"0:2,5000:4,15000:6,30000:8,50000:10"),
        ("param_count_large (584.36M / 584,356,379 / 584,358,670)", r"(?:584[,.]36|584[,.]?356[,.]?379|584[,.]?358[,.]?670)"),
        ("param_count_base_tiny (73.64M / 696,209)", r"(?:73[,.]64|73[,.]?640[,.]?851).*?(?:696[,.]?209)|(?:696[,.]?209).*?(?:73[,.]64|73[,.]?640[,.]?851)"),
    ]
    for label, pat in required_checks:
        if not re.search(pat, combined, re.DOTALL):
            issues.append(f"Cap. 28 missing verified red/ mechanism/constant: {label}")

    return {"passed": len(issues) == 0, "issues": issues, "oracle": oracle}


def run_tier3(
    root_dir: Path,
    chapters: list[str] | None = None,
    milestone: str | None = None,
    red_dir: Path | None = Path("/home/andres/Proyects/red"),
    ledger_root: Path | None = Path(
        "/home/andres/.gemini/antigravity/scratch/teamwork/89da9677-1938-4c96-9b2c-8b8bb97a8b6b/.agents/teamwork"
    ),
) -> dict[str, Any]:
    target_chapters = resolve_chapters(chapters, milestone)
    violations = scan_forward_reference_dag(root_dir, target_chapters)

    if milestone:
        max_m_ch = max(int(c) for c in target_chapters)
        ledger_scope = [f"{i:02d}" for i in range(1, max_m_ch + 1)]
    else:
        ledger_scope = target_chapters

    ledger_status = check_prerequisite_ledgers(ledger_root, ledger_scope)
    parsed_terms = ledger_status.pop("_parsed_terms", [])
    ledger_violations = scan_ledger_forward_refs(root_dir, target_chapters, parsed_terms, existing_violations=violations)
    if ledger_violations:
        violations.extend(ledger_violations)
        violations.sort(key=lambda v: (v["chapter"], v["file"], v["line"], v["concept_id"]))

    include_frontier = (chapters is None and milestone is None) or (milestone and milestone.upper() == "M6")
    include_red = ("28" in target_chapters)

    frontier = check_frontier_coverage(root_dir) if include_frontier else {"passed": True, "skipped": True, "present": [], "missing": []}
    cap28_red = check_cap28_red_fidelity(root_dir, red_dir) if include_red else {"passed": True, "skipped": True, "issues": []}

    ledger_ok = ledger_status["status"] != "PARTIAL"
    passed = (len(violations) == 0) and ledger_ok and frontier["passed"] and cap28_red["passed"]
    return {
        "tier": 3,
        "passed": passed,
        "violations": violations,
        "ledger": ledger_status,
        "frontier_coverage": frontier,
        "cap28_red_fidelity": cap28_red,
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Tier 3 AIMaths forward-reference DAG & red/ fidelity checks")
    ap.add_argument("--root", type=Path, default=Path(__file__).resolve().parent.parent)
    ap.add_argument("--red-dir", type=Path, default=Path("/home/andres/Proyects/red"))
    ap.add_argument(
        "--ledger-dir",
        type=Path,
        default=Path("/home/andres/.gemini/antigravity/scratch/teamwork/89da9677-1938-4c96-9b2c-8b8bb97a8b6b/.agents/teamwork"),
    )
    ap.add_argument("--chapter", action="append")
    ap.add_argument("--milestone")
    ap.add_argument("--json-out", type=Path)
    args = ap.parse_args(argv)

    res = run_tier3(
        args.root,
        chapters=args.chapter,
        milestone=args.milestone,
        red_dir=args.red_dir,
        ledger_root=args.ledger_dir,
    )
    if args.json_out:
        args.json_out.parent.mkdir(parents=True, exist_ok=True)
        args.json_out.write_text(json.dumps(res, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"Tier 3: {'PASS' if res['passed'] else 'FAIL'}")
    for w in res["ledger"].get("warnings", []):
        print(f"  [WARN] {w}")
    print(f"  Forward-reference DAG violations: {len(res['violations'])}")
    for v in res["violations"]:
        print(
            f"    - (ch={v['chapter']}, file={v['file']}:{v['line']}, concept={v['concept_id']}, earliest_ch={v['earliest_allowed_ch']:02d}) {v['snippet']}"
        )
    fc = res["frontier_coverage"]
    if not fc.get("skipped"):
        print(f"  Frontier coverage: {'PASS' if fc['passed'] else 'FAIL'} (missing={fc['missing']})")
    c28 = res["cap28_red_fidelity"]
    if not c28.get("skipped"):
        print(f"  Cap. 28 red/ fidelity: {'PASS' if c28['passed'] else 'FAIL'} ({len(c28['issues'])} issues)")
        for iss in c28["issues"]:
            print(f"    - {iss}")
    return 0 if res["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
