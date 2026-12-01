#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
export NEXT_TELEMETRY_DISABLED=1
unset DATABASE_URL DATABASE_DIRECT_URL SUPABASE_DATABASE_URL DB_CA_CERT DB_CA_CERT_FILE
proof=$(mktemp -d "${TMPDIR:-/tmp}/official-meta-chromium.XXXXXX")
proof=$(cd "$proof" && pwd -P)
printf 'Capturas e informes: %s\n' "$proof"
openssl req -x509 -newkey rsa:2048 -nodes -keyout "$proof/test.key" -out "$proof/test.crt" -days 1 -subj '/CN=localhost' 2>"$proof/openssl.log"
export OFFICIAL_META_E2E_TLS_KEY="$proof/test.key" OFFICIAL_META_E2E_TLS_CERT="$proof/test.crt"
export DB_DRIVER=supabase DB_SSL=disable DB_POOL_MAX=4 TEST_DB_SSL=disable TEST_ALLOW_DATABASE_RESET=allnutrition_test E2E_ALLOW_SELF_SIGNED=1
export ADMIN_EMAIL=e2e@example.test ADMIN_PASSWORD=clave-e2e-solo-pruebas ADVERTISING_UX_PROOFS="$proof"
container= server=
cleanup() {
  if [[ -n "$server" ]]; then kill "$server" 2>/dev/null || true; wait "$server" 2>/dev/null || true; server=; fi
  if [[ -n "$container" ]]; then docker stop "$container" >/dev/null; container=; fi
}
trap cleanup EXIT
npm run build
profiles=("$@")
if [[ ${#profiles[@]} == 0 ]]; then profiles=(desktop mobile); fi
status=0
for profile in "${profiles[@]}"; do
  [[ "$profile" == desktop || "$profile" == mobile ]]
  container=$(docker run -d --rm -e POSTGRES_PASSWORD=official-meta-fixture -e POSTGRES_DB=allnutrition_test -p 127.0.0.1::5432 postgres:16-bookworm)
  for _ in {1..60}; do docker exec "$container" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1 && break; sleep 0.5; done
  postgres_port=$(docker port "$container" 5432/tcp | awk -F: '{print $NF}')
  app_port=$(node --input-type=module -e 'import {createServer} from "node:net";const s=createServer().listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close();});')
  export DATABASE_URL="postgresql://postgres:official-meta-fixture@127.0.0.1:$postgres_port/allnutrition_test"
  export DATABASE_DIRECT_URL="$DATABASE_URL" SUPABASE_DATABASE_URL="$DATABASE_URL" TEST_DATABASE_URL="$DATABASE_URL"
  export APP_URL="https://localhost:$app_port" E2E_BASE_URL="https://localhost:$app_port"
  export DATA_DIR="$proof/$profile" SOCIAL_MEDIA_DIR="$proof/$profile/media" INTEGRATION_SECRETS_DIR="$proof/$profile/secrets" SOCIAL_BROWSER_CONTROL_DIR="$proof/$profile/control"
  mkdir -m 700 "$DATA_DIR"
  export OFFICIAL_META_E2E_KEY=$(openssl rand -hex 32)
  export PLAYWRIGHT_OUTPUT_DIR="$proof/$profile-run" PLAYWRIGHT_HTML_OUTPUT_DIR="$proof/$profile-report"
  node scripts/migrate.mjs
  node scripts/setup.mjs
  NODE_ENV=production node tests/e2e/official-meta-server.mjs >"$proof/$profile-server.log" 2>&1 & server=$!
  ready=0
  for _ in {1..60}; do
    if curl -kfsS "$APP_URL/admin/login" >/dev/null 2>&1; then ready=1; break; fi
    kill -0 "$server" 2>/dev/null || break
    sleep 0.5
  done
  if [[ "$ready" != 1 ]]; then cat "$proof/$profile-server.log"; exit 1; fi
  npm run test:e2e -- advertising.spec.mjs --project="$profile" --grep 'preparar y activar tres anuncios por API oficial sintética' || status=1
  cleanup
done
exit "$status"
