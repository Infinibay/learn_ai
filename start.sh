#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
PORT="${1:-8000}"

echo "Sirviendo AIMaths en http://localhost:${PORT}/ (Ctrl+C para detener)"
exec python3 -m http.server "${PORT}"
