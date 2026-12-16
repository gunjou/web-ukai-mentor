#!/bin/sh
# SessionStart: tampilkan handoff "Sekarang" dari docs/PROGRESS.md + git status singkat,
# agar sesi baru langsung tahu posisi kerja tanpa membaca banyak file.
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
echo "== Posisi kerja (dari docs/PROGRESS.md; dokumen lain dibaca sesuai tabel di CLAUDE.md) =="
if [ -f docs/PROGRESS.md ]; then
  awk '/^## Sekarang/{p=1;next} /^## /{p=0} p' docs/PROGRESS.md
fi
echo "== git status (ringkas) =="
git status --short 2>/dev/null | head -30
exit 0
