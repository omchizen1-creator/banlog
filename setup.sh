#!/usr/bin/env bash
# BANLOG Phase 1 bootstrap — run once from the repo root inside Codespaces.
set -euo pipefail
ROOT="$(pwd)"
TMP="$(mktemp -d)"

echo "▸ 1/5 Scaffolding Payload 3 + Next.js (blank, SQLite)…"
( cd "$TMP" && npx --yes create-payload-app@latest -n scaffold -t blank --db sqlite \
    --db-connection-string "file:./banlog.db" --no-agent --use-npm --no-deps )

echo "▸ 2/5 Merging scaffold (our Phase 1 files take precedence)…"
rsync -a --ignore-existing --exclude '.git' "$TMP/scaffold/" "$ROOT/"
rm -rf "$TMP"

echo "▸ 3/5 Installing dependencies…"
npm install
npm install three @react-three/fiber @react-three/drei @react-three/postprocessing postprocessing \
  gsap lenis zustand maath
npm install -D @types/three @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions \
  meshoptimizer draco3dgltf sharp adm-zip @gradio/client

echo "▸ 4/5 Scripts + env…"
npm pkg set scripts.assets="node tools/assets/pipeline.mjs"
if [ ! -f .env ]; then
  {
    echo "PAYLOAD_SECRET=$(openssl rand -hex 32)"
    echo "DATABASE_URI=file:./banlog.db"
  } >> .env
fi
grep -qxF '.asset-cache/' .gitignore 2>/dev/null || printf '\n.asset-cache/\n*.db\n.env\n' >> .gitignore

echo "▸ 5/5 Fetching + optimising 3D assets…"
if [ -n "${SKETCHFAB_API_TOKEN:-}" ] || [ -n "${HF_TOKEN:-}" ]; then
  npm run assets || echo "⚠ some assets failed — see log above, re-run: npm run assets"
else
  echo "⚠ No SKETCHFAB_API_TOKEN / HF_TOKEN in env. Poly Haven (sky, ground, lantern) only:"
  npm run assets -- --only sunset_sky,ground,lantern || true
fi

echo "✔ Done. Start with: npm run dev   → open port 3000, then /admin to create the first (admin) user."
