#!/bin/sh
set -e

# Write runtime config from the BACKEND_URL env var (empty -> mock mode).
# This runs every container start, so the backend URL is swappable at deploy
# time via Cloud Run env vars, with no rebuild required.
cat > /usr/share/nginx/html/config.js <<EOF
window.__ENV__ = { BACKEND_URL: "${BACKEND_URL:-}" };
EOF

echo "FraudShield UI starting. BACKEND_URL=${BACKEND_URL:-<mock>}"

exec nginx -g 'daemon off;'
