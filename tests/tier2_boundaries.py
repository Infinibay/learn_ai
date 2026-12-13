#!/usr/bin/env python3
"""Tier 2: Boundary & Corner Probes (Navigation, Steps, Sliders, Resize, localStorage, Dynamic KaTeX)."""

from __future__ import annotations

import argparse
import contextlib
import json
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Iterator

from tier1_chapters import resolve_chapters


def probe_aimaths_server(base_url: str, timeout: float = 2.0) -> bool:
    base = base_url.rstrip("/")
    checks = [
        (f"{base}/index.html", "AIMaths"),
        (f"{base}/js/curriculum.js", "window.CURRICULUM"),
    ]
    for url, marker in checks:
        try:
            with urllib.request.urlopen(url, timeout=timeout) as resp:
                if resp.status != 200:
                    return False
                body = resp.read(8192).decode("utf-8", errors="replace")
                if marker not in body:
                    return False
        except (urllib.error.URLError, TimeoutError, OSError, ValueError):
            return False
    return True


@contextlib.contextmanager
def ensure_server(root_dir: Path, base_url: str = "http://localhost:8000") -> Iterator[tuple[str, bool]]:
    """Yield (active_base_url, spawned_ephemeral) and cleanly terminate any spawned server."""
    clean_base = base_url.rstrip("/")
    if probe_aimaths_server(clean_base):
        yield clean_base, False
        return

    proc = subprocess.Popen(
        [sys.executable, "-u", "-m", "http.server", "0", "--bind", "127.0.0.1"],
        cwd=str(root_dir),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
    )
    try:
        port: int | None = None
        deadline = time.monotonic() + 8.0
        while time.monotonic() < deadline:
            if proc.poll() is not None:
                out = proc.stdout.read() if proc.stdout else ""
                raise RuntimeError(f"Ephemeral http.server exited early ({proc.returncode}): {out}")
            line = proc.stdout.readline() if proc.stdout else ""
            m = re.search(r"port\s+(\d+)", line)
            if m:
                port = int(m.group(1))
                break
        if port is None:
            raise RuntimeError("Timed out reading port from ephemeral http.server")

        fallback_url = f"http://127.0.0.1:{port}"
        wait_deadline = time.monotonic() + 5.0
        while time.monotonic() < wait_deadline:
            if probe_aimaths_server(fallback_url, timeout=1.0):
                break
            time.sleep(0.05)
        else:
            raise RuntimeError(f"Ephemeral server at {fallback_url} failed readiness probe")

        yield fallback_url, True
    finally:
        if proc.poll() is None:
            proc.terminate()
            try:
                proc.wait(timeout=3.0)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait(timeout=2.0)
        if proc.stdout is not None:
            proc.stdout.close()


def run_browser_tiers(
    root_dir: Path,
    mode: str = "both",
    chapters: list[str] | None = None,
    milestone: str | None = None,
    base_url: str = "http://localhost:8000",
) -> dict[str, Any]:
    """Invoke tests/tier4_browser.mjs for tier2, tier4, or both."""
    target_chapters = resolve_chapters(chapters, milestone)
    mjs_path = Path(__file__).resolve().parent / "tier4_browser.mjs"

    with ensure_server(root_dir, base_url) as (active_url, spawned):
        with tempfile.TemporaryDirectory(prefix="aimaths_cdp_out_") as td:
            out_json = Path(td) / "browser_out.json"
            cmd = [
                "node",
                str(mjs_path),
                "--root",
                str(root_dir),
                "--mode",
                mode,
                "--base-url",
                active_url,
                "--json-out",
                str(out_json),
                "--tmp-dir",
                td,
            ]
            for ch in target_chapters:
                cmd.extend(["--chapter", ch])

            proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
            if not out_json.is_file():
                raise RuntimeError(
                    f"tier4_browser.mjs failed (rc={proc.returncode}):\nSTDOUT: {proc.stdout}\nSTDERR: {proc.stderr}"
                )
            data = json.loads(out_json.read_text(encoding="utf-8"))
            data["spawned_ephemeral_server"] = spawned
            return data


def run_tier2(
    root_dir: Path,
    chapters: list[str] | None = None,
    milestone: str | None = None,
    base_url: str = "http://localhost:8000",
) -> dict[str, Any]:
    res = run_browser_tiers(root_dir, mode="tier2", chapters=chapters, milestone=milestone, base_url=base_url)
    t2 = res.get("tier2") or {"passed": False, "index_storage": {"passed": False, "issues": ["Missing tier2 output"]}, "chapters": {}}
    return {
        "tier": 2,
        "base_url": res.get("base_url"),
        "spawned_ephemeral_server": res.get("spawned_ephemeral_server", False),
        "passed": bool(t2.get("passed")),
        "index_storage": t2.get("index_storage", {}),
        "chapters": t2.get("chapters", {}),
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Tier 2 AIMaths boundary & interaction probes")
    ap.add_argument("--root", type=Path, default=Path(__file__).resolve().parent.parent)
    ap.add_argument("--base-url", default="http://localhost:8000")
    ap.add_argument("--chapter", action="append")
    ap.add_argument("--milestone")
    ap.add_argument("--json-out", type=Path)
    args = ap.parse_args(argv)

    res = run_tier2(args.root, chapters=args.chapter, milestone=args.milestone, base_url=args.base_url)
    if args.json_out:
        args.json_out.parent.mkdir(parents=True, exist_ok=True)
        args.json_out.write_text(json.dumps(res, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"Tier 2 ({res['base_url']}): {'PASS' if res['passed'] else 'FAIL'}")
    idx = res.get("index_storage", {})
    print(f"  index.html localStorage edges: {'PASS' if idx.get('passed') else 'FAIL'}")
    for iss in idx.get("issues", []):
        print(f"    - {iss}")
    for ch_id, r in sorted(res.get("chapters", {}).items()):
        print(f"  Cap. {ch_id}: {'PASS' if r['passed'] else 'FAIL'} ({len(r['issues'])} issues)")
        for iss in r["issues"]:
            print(f"    - {iss}")
    return 0 if res["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
