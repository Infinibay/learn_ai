#!/usr/bin/env python3
"""Unified 4-Tier E2E Test Runner for the AIMaths 28-Chapter Interactive Course."""

from __future__ import annotations

import argparse
import json
import sys
import time
from pathlib import Path
from typing import Any

TESTS_DIR = Path(__file__).resolve().parent
if str(TESTS_DIR) not in sys.path:
    sys.path.insert(0, str(TESTS_DIR))

from tier1_chapters import resolve_chapters, run_tier1
from tier2_boundaries import run_browser_tiers
from tier3_consistency import run_tier3


def _mark(val: bool | None) -> str:
    if val is None:
        return "  -  "
    return "PASS " if val else "FAIL "


def print_summary(report: dict[str, Any], target_chapters: list[str]) -> None:
    tiers = report["tiers"]
    print("=" * 78)
    print(f"AIMaths E2E Test Summary  |  Base URL: {report.get('base_url', 'N/A')}  |  Elapsed: {report['elapsed_sec']:.2f}s")
    print("=" * 78)

    for key, label in (
        ("tier1", "Tier 1 (Static/DOM/Style/KaTeX)"),
        ("tier2", "Tier 2 (Browser Boundaries/Resize/Storage)"),
        ("tier3", "Tier 3 (Prereq DAG/Frontier/red/)"),
        ("tier4", "Tier 4 (Live Browser Walkthrough)"),
    ):
        if key in tiers:
            res = tiers[key]
            print(f"  {label:<44} -> {'PASS' if res['passed'] else 'FAIL'}")

    t1 = tiers.get("tier1")
    t2 = tiers.get("tier2")
    t3 = tiers.get("tier3")
    t4 = tiers.get("tier4")

    # Map Tier 3 violations by chapter
    t3_by_ch: dict[str, list[dict[str, Any]]] = {c: [] for c in target_chapters}
    if t3:
        for v in t3.get("violations", []):
            t3_by_ch.setdefault(v["chapter"], []).append(v)

    print("-" * 78)
    print(f"{'Cap':<4} | {'T1':<5} | {'T2':<5} | {'T3':<5} | {'T4':<5} | {'Issues'}")
    print("-" * 78)

    for ch in target_chapters:
        s1 = t1["chapters"][ch]["passed"] if t1 and ch in t1.get("chapters", {}) else None
        s2 = t2["chapters"][ch]["passed"] if t2 and ch in t2.get("chapters", {}) else None
        if t3:
            c3_ok = len(t3_by_ch.get(ch, [])) == 0
            if ch == "28" and not t3.get("cap28_red_fidelity", {}).get("skipped"):
                c3_ok = c3_ok and bool(t3["cap28_red_fidelity"]["passed"])
            s3: bool | None = c3_ok
        else:
            s3 = None
        s4 = t4["chapters"][ch]["passed"] if t4 and ch in t4.get("chapters", {}) else None

        n_iss = 0
        if t1 and ch in t1.get("chapters", {}):
            n_iss += len(t1["chapters"][ch]["issues"])
        if t2 and ch in t2.get("chapters", {}):
            n_iss += len(t2["chapters"][ch]["issues"])
        if t3:
            n_iss += len(t3_by_ch.get(ch, []))
            if ch == "28" and not t3.get("cap28_red_fidelity", {}).get("skipped"):
                n_iss += len(t3["cap28_red_fidelity"].get("issues", []))
        if t4 and ch in t4.get("chapters", {}):
            n_iss += len(t4["chapters"][ch]["issues"])

        print(f"{ch:<4} | {_mark(s1)} | {_mark(s2)} | {_mark(s3)} | {_mark(s4)} | {n_iss}")

    print("-" * 78)

    # Detailed failure breakdown
    if t1 and t1.get("global_issues"):
        print("\n[Tier 1 Global Issues]")
        for iss in t1["global_issues"]:
            print(f"  - {iss}")
    if t2 and t2.get("index_storage") and not t2["index_storage"].get("passed", True):
        print("\n[Tier 2 index.html localStorage Issues]")
        for iss in t2["index_storage"].get("issues", []):
            print(f"  - {iss}")
    if t4 and t4.get("index") and not t4["index"].get("passed", True):
        print("\n[Tier 4 index.html Issues]")
        for iss in t4["index"].get("issues", []):
            print(f"  - {iss}")
    if t3:
        for w in t3.get("ledger", {}).get("warnings", []):
            print(f"\n[Tier 3 Ledger Status] {w}")
        fc = t3.get("frontier_coverage", {})
        if not fc.get("skipped") and not fc.get("passed"):
            print(f"\n[Tier 3 Frontier LLM Coverage] MISSING: {fc.get('missing')}")
        c28 = t3.get("cap28_red_fidelity", {})
        if not c28.get("skipped") and not c28.get("passed"):
            print("\n[Tier 3 Cap. 28 red/ Fidelity Issues]")
            for iss in c28.get("issues", []):
                print(f"  - {iss}")

    for ch in target_chapters:
        ch_lines: list[str] = []
        if t1 and ch in t1.get("chapters", {}):
            for iss in t1["chapters"][ch]["issues"]:
                ch_lines.append(f"  [T1] {iss}")
        if t2 and ch in t2.get("chapters", {}):
            for iss in t2["chapters"][ch]["issues"]:
                ch_lines.append(f"  [T2] {iss}")
        for v in t3_by_ch.get(ch, []):
            ch_lines.append(
                f"  [T3] {v['file']}:{v['line']} concept={v['concept_id']} (earliest=Cap.{v['earliest_allowed_ch']:02d}) :: {v['snippet']}"
            )
        if t4 and ch in t4.get("chapters", {}):
            for iss in t4["chapters"][ch]["issues"]:
                ch_lines.append(f"  [T4] {iss}")
        if ch_lines:
            print(f"\nCap. {ch} Diagnostics:")
            for line in ch_lines:
                print(line)

    print("\n" + "=" * 78)
    print(f"OVERALL RESULT: {'PASS' if report['passed'] else 'FAIL'}")
    print("=" * 78)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Unified AIMaths 4-tier E2E test suite")
    ap.add_argument("--tier", choices=["1", "2", "3", "4", "all"], default="all")
    ap.add_argument("--chapter", action="append", help="Optional chapter filter 01..28")
    ap.add_argument("--milestone", help="Optional milestone filter M1..M6")
    ap.add_argument("--base-url", default="http://localhost:8000", help="Target HTTP server base URL")
    ap.add_argument("--json-out", type=Path, help="Optional path to write full structured JSON report")
    ap.add_argument("--root", type=Path, default=TESTS_DIR.parent, help="AIMaths repository root")
    ap.add_argument("--red-dir", type=Path, default=Path("/home/andres/Proyects/red"), help="Reference red/ repository path")
    args = ap.parse_args(argv)

    t0 = time.monotonic()
    target_chapters = resolve_chapters(args.chapter, args.milestone)
    selected_tiers = {"1", "2", "3", "4"} if args.tier == "all" else {args.tier}

    tiers_out: dict[str, Any] = {}
    active_base_url = args.base_url

    if "1" in selected_tiers:
        tiers_out["tier1"] = run_tier1(args.root, chapters=args.chapter, milestone=args.milestone)

    if "3" in selected_tiers:
        tiers_out["tier3"] = run_tier3(
            args.root,
            chapters=args.chapter,
            milestone=args.milestone,
            red_dir=args.red_dir,
        )

    need_t2 = "2" in selected_tiers
    need_t4 = "4" in selected_tiers
    if need_t2 or need_t4:
        mode = "both" if (need_t2 and need_t4) else ("tier2" if need_t2 else "tier4")
        browser_res = run_browser_tiers(
            args.root,
            mode=mode,
            chapters=args.chapter,
            milestone=args.milestone,
            base_url=args.base_url,
        )
        active_base_url = browser_res.get("base_url", args.base_url)
        if need_t2:
            t2 = browser_res.get("tier2") or {"passed": False, "index_storage": {}, "chapters": {}}
            tiers_out["tier2"] = {
                "tier": 2,
                "base_url": active_base_url,
                "spawned_ephemeral_server": browser_res.get("spawned_ephemeral_server", False),
                "passed": bool(t2.get("passed")),
                "index_storage": t2.get("index_storage", {}),
                "chapters": t2.get("chapters", {}),
            }
        if need_t4:
            t4 = browser_res.get("tier4") or {"passed": False, "index": {}, "chapters": {}}
            tiers_out["tier4"] = {
                "tier": 4,
                "base_url": active_base_url,
                "spawned_ephemeral_server": browser_res.get("spawned_ephemeral_server", False),
                "passed": bool(t4.get("passed")),
                "index": t4.get("index", {}),
                "chapters": t4.get("chapters", {}),
            }

    overall_passed = all(bool(t.get("passed")) for t in tiers_out.values())
    report = {
        "passed": overall_passed,
        "tier_arg": args.tier,
        "chapters_filter": target_chapters,
        "milestone_filter": args.milestone,
        "base_url": active_base_url,
        "elapsed_sec": time.monotonic() - t0,
        "tiers": tiers_out,
    }

    if args.json_out:
        args.json_out.parent.mkdir(parents=True, exist_ok=True)
        args.json_out.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")

    print_summary(report, target_chapters)
    return 0 if overall_passed else 1


if __name__ == "__main__":
    sys.exit(main())
