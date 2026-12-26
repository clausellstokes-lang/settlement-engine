#!/usr/bin/env bash
#
# SettlementForge — Full Deployment Setup
#
# This script provisions the complete backend:
#   1. Supabase project creation + migration
#   2. Edge function deployment
#   3. Stripe product/price creation
#   4. Environment variable configuration
#
# Prerequisites:
#   - Supabase CLI, run through npx at the pinned SUPABASE_CLI_VERSION below
#   - curl
#   - jq (optional, for pretty output)
#
# Usage:
#   bash scripts/deploy.sh
#
# The script will prompt for credentials interactively.

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

info()  { echo -e "${CYAN}[INFO]${NC}  $1"; }
ok()    { echo -e "${GREEN}[OK]${NC}    $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $1"; }
fail()  { echo -e "${RED}[FAIL]${NC}  $1"; exit 1; }

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="$PROJECT_DIR/.env"
CONFIG_TOML="$PROJECT_DIR/supabase/config.toml"
# THE SUPABASE CLI IS PINNED (2026-11-02). A bare `npx supabase` resolves npm's
# `latest` tag, which became CLI 3.0.0 on 2026-11-02: it rejects this repository's
# supabase/config.toml ([inbucket]) and no longer takes --project-ref, which every
# deploy step below passes. 2.122.0 is the version the edge-function deploy payloads
# were last measured with (docs/DEPLOY.md). Raise it deliberately, after checking the
# new CLI against config.toml and these flags, never by letting `latest` move.
SUPABASE_CLI_VERSION="2.122.0"
supabase_cli() { npx -y "supabase@${SUPABASE_CLI_VERSION}" "$@"; }
# Route and schema-cache propagation normally complete quickly. Both readiness
# probes allow roughly 40 seconds before refusing a partial cutover.
EDGE_READINESS_ATTEMPTS=20
EDGE_READINESS_DELAY_SECONDS=2
STRIPE_WEBHOOK_LEASE_STALE_SECONDS=300

# Echo "--no-verify-jwt" iff config.toml pins `verify_jwt = false` for $1, else
# nothing (platform default = JWT-gated). Reads ONLY the [functions.<name>] block.
verify_jwt_flag() {
  awk -v fn="$1" '
    $0 == "[functions." fn "]" { inblock = 1; next }
    /^\[/ { inblock = 0 }
    inblock {
      line = $0; gsub(/[[:space:]]/, "", line)
      if (line == "verify_jwt=false") { print "--no-verify-jwt"; exit }
    }
  ' "$CONFIG_TOML"
}

deploy_function() {
  local fn="$1"
  local flag
  local -a args

  flag="$(verify_jwt_flag "$fn")"
  args=(functions deploy "$fn" --project-ref "$PROJECT_REF")
  if [[ -n "$flag" ]]; then
    args+=("$flag")
  fi
  supabase_cli "${args[@]}"
  ok "Deployed: $fn${flag:+ (no-verify-jwt)}"
}

# Both durable workers reject GET with 405 before reading their database config.
# Waiting for that response proves the new route is live without claiming work.
wait_for_edge_function_route() {
  local fn="$1"
  local status=""
  local attempt

  info "Waiting for $fn route readiness..."
  for attempt in $(seq 1 "$EDGE_READINESS_ATTEMPTS"); do
    status="$(curl -sS -o /dev/null -w '%{http_code}' \
      "${SUPABASE_URL}/functions/v1/${fn}" || true)"
    if [[ "$status" == "405" ]]; then
      ok "Worker route is ready: $fn"
      return 0
    fi
    if [[ "$attempt" -lt "$EDGE_READINESS_ATTEMPTS" ]]; then
      sleep "$EDGE_READINESS_DELAY_SECONDS"
    fi
  done
  fail "$fn route did not become ready (last HTTP ${status:-unknown})"
}

# Read an already-active worker secret before a re-deploy so the canonical path
# does not rotate one side of the database/function trust boundary by accident.
# A brand-new project legitimately has no system_config table or row yet.
read_dispatcher_secret() {
  local key="$1"
  local response
  local status
  local body

  if ! response="$(curl -sS -w $'\n%{http_code}' \
    "${SUPABASE_URL}/rest/v1/system_config?select=value&key=eq.${key}" \
    -H "apikey: ${SERVICE_ROLE_KEY}" \
    -H "Authorization: Bearer ${SERVICE_ROLE_KEY}")"; then
    echo "Could not read existing ${key} dispatcher configuration" >&2
    return 1
  fi
  status="${response##*$'\n'}"
  body="${response%$'\n'*}"

  if [[ "$status" == "404" ]] &&
    [[ "$body" == *'"code":"PGRST205"'* || "$body" == *'"code":"42P01"'* ]]; then
    return 0
  fi
  if [[ "$status" != "200" ]]; then
    echo "Unexpected HTTP ${status} while reading ${key} dispatcher configuration" >&2
    return 1
  fi

  DEPLOY_DISPATCHER_ROWS="$body" \
    node "$PROJECT_DIR/scripts/deploy-config.mjs" read-dispatcher-secret
}

# Merge the deployed URL/secret into each migration-seeded row and prove the
# exact values were persisted. Existing tuning knobs are preserved.
configure_worker_dispatcher() {
  local key="$1"
  local worker_url="$2"
  local secret="$3"
  local response
  local status
  local body
  local payload

  response="$(curl -sS -w $'\n%{http_code}' \
    "${SUPABASE_URL}/rest/v1/system_config?select=key,value&key=eq.${key}" \
    -H "apikey: ${SERVICE_ROLE_KEY}" \
    -H "Authorization: Bearer ${SERVICE_ROLE_KEY}")"
  status="${response##*$'\n'}"
  body="${response%$'\n'*}"
  [[ "$status" == "200" ]] ||
    fail "Could not read migration-seeded ${key} configuration (HTTP ${status})"

  if ! payload="$(
    DEPLOY_DISPATCHER_ROWS="$body" \
      DEPLOY_WORKER_URL="$worker_url" \
      DEPLOY_WORKER_SECRET="$secret" \
      node "$PROJECT_DIR/scripts/deploy-config.mjs" merge-dispatcher
  )"; then
    fail "Migration did not seed exactly one valid ${key} configuration row"
  fi

  response="$(curl -sS -w $'\n%{http_code}' \
    -X PATCH \
    "${SUPABASE_URL}/rest/v1/system_config?select=key,value&key=eq.${key}" \
    -H "apikey: ${SERVICE_ROLE_KEY}" \
    -H "Authorization: Bearer ${SERVICE_ROLE_KEY}" \
    -H "Content-Type: application/json" \
    -H "Prefer: return=representation" \
    --data-binary "$payload")"
  status="${response##*$'\n'}"
  body="${response%$'\n'*}"
  [[ "$status" == "200" ]] ||
    fail "Could not activate ${key} dispatcher (HTTP ${status})"

  if ! DEPLOY_DISPATCHER_ROWS="$body" \
    DEPLOY_WORKER_URL="$worker_url" \
    DEPLOY_WORKER_SECRET="$secret" \
    node "$PROJECT_DIR/scripts/deploy-config.mjs" verify-dispatcher; then
    fail "${key} dispatcher verification failed"
  fi
  ok "Activated durable dispatcher: $key"
}

# Migration 181 validates the empty event id before any INSERT. The expected
# P0001 response therefore proves PostgREST can resolve the lease RPC without
# creating a probe row. Canonical deploy refuses to cut over stripe-webhook while
# schema cache still returns PGRST202; the runtime direct-insert fallback remains
# transitional rolling-deploy compatibility only.
wait_for_stripe_webhook_lease_rpc() {
  local response=""
  local status=""
  local body=""
  local attempt
  local probe_payload

  printf -v probe_payload \
    '{"p_event_id":"","p_event_type":"deployment_readiness_probe","p_stale_after_seconds":%d}' \
    "$STRIPE_WEBHOOK_LEASE_STALE_SECONDS"

  info "Waiting for Stripe webhook lease RPC readiness..."
  for attempt in $(seq 1 "$EDGE_READINESS_ATTEMPTS"); do
    if response="$(curl -sS -w $'\n%{http_code}' \
      -X POST \
      "${SUPABASE_URL}/rest/v1/rpc/claim_stripe_webhook_event" \
      -H "apikey: ${SERVICE_ROLE_KEY}" \
      -H "Authorization: Bearer ${SERVICE_ROLE_KEY}" \
      -H "Content-Type: application/json" \
      --data-binary "$probe_payload")"; then
      status="${response##*$'\n'}"
      body="${response%$'\n'*}"
      if [[ "$status" == "400" ]] &&
        DEPLOY_RPC_PROBE_BODY="$body" \
          node "$PROJECT_DIR/scripts/deploy-config.mjs" verify-lease-probe; then
        ok "Stripe webhook lease RPC is ready"
        return 0
      fi
    fi
    if [[ "$attempt" -lt "$EDGE_READINESS_ATTEMPTS" ]]; then
      sleep "$EDGE_READINESS_DELAY_SECONDS"
    fi
  done

  fail "Stripe webhook lease RPC did not become ready (last HTTP ${status:-unknown}); refusing webhook cutover"
}

echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "  SettlementForge — Deployment Setup"
echo "═══════════════════════════════════════════════════════════════"
echo ""

# ── Step 1: Supabase Login ──────────────────────────────────────────────────

info "Step 1: Supabase authentication"
echo ""
echo "  Generate an access token at:"
echo "  https://supabase.com/dashboard/account/tokens"
echo ""
# What is typed here and must stay secret is not shown on the screen, and nothing below prints it: this output may be passed on.
read -rsp "  Supabase access token: " SUPABASE_TOKEN
echo ""
[[ -z "$SUPABASE_TOKEN" ]] && fail "Token required"

export SUPABASE_ACCESS_TOKEN="$SUPABASE_TOKEN"
ok "Token set"

# ── Step 2: Create or link project ──────────────────────────────────────────

info "Step 2: Supabase project setup"
echo ""
echo "  Existing projects:"
supabase_cli projects list 2>/dev/null || warn "Could not list projects"
echo ""
echo "  Options:"
echo "    1) Create a new project"
echo "    2) Set up an existing project, or open its purchases: new prices and payment endpoint"
echo "    3) Update the project that runs the site: its prices, payment endpoint and secrets stay"
echo ""
read -rp "  Choice [1/2/3]: " PROJ_CHOICE
[[ "$PROJ_CHOICE" =~ ^[123]$ ]] || fail "Answer 1, 2 or 3"

if [[ "$PROJ_CHOICE" == "1" ]]; then
  read -rp "  Project name [settlementforge]: " PROJ_NAME
  PROJ_NAME="${PROJ_NAME:-settlementforge}"

  read -rp "  Organization ID (from list above): " ORG_ID
  [[ -z "$ORG_ID" ]] && fail "Organization ID required"

  read -rp "  Region [us-east-1]: " REGION
  REGION="${REGION:-us-east-1}"

  read -rsp "  Database password: " DB_PASS
  echo ""
  [[ -z "$DB_PASS" ]] && fail "Database password required"

  info "Creating project '$PROJ_NAME'..."
  supabase_cli projects create "$PROJ_NAME" \
    --org-id "$ORG_ID" \
    --region "$REGION" \
    --db-password "$DB_PASS"

  # Wait for project to be ready
  info "Waiting for project provisioning (30s)..."
  sleep 30

  # Get the project ref from the list
  PROJECT_REF=$(supabase_cli projects list 2>/dev/null | grep "$PROJ_NAME" | awk '{print $1}' | head -1)
  [[ -z "$PROJECT_REF" ]] && fail "Could not determine project ref. Check dashboard."

  ok "Project created: $PROJECT_REF"
else
  read -rp "  Project ref (e.g. abcdefghijklmnop): " PROJECT_REF
  [[ -z "$PROJECT_REF" ]] && fail "Project ref required"
fi

# Link the project
cd "$PROJECT_DIR"
info "Linking project $PROJECT_REF..."
supabase_cli link --project-ref "$PROJECT_REF"
ok "Project linked"

# ── Step 3: Get project API keys ────────────────────────────────────────────

info "Step 3: Retrieving API keys..."
API_KEYS=$(supabase_cli projects api-keys --project-ref "$PROJECT_REF" 2>/dev/null || echo "")
SUPABASE_URL="https://${PROJECT_REF}.supabase.co"

# Parse anon key
ANON_KEY=$(echo "$API_KEYS" | grep "anon" | awk '{print $NF}')
SERVICE_ROLE_KEY=$(echo "$API_KEYS" | grep "service_role" | awk '{print $NF}')

if [[ -z "$ANON_KEY" || -z "$SERVICE_ROLE_KEY" ]]; then
  warn "Could not auto-detect keys. Find them at:"
  warn "https://supabase.com/dashboard/project/$PROJECT_REF/settings/api"
  if [[ -z "$ANON_KEY" ]]; then
    read -rp "  Anon key: " ANON_KEY
  fi
  if [[ -z "$SERVICE_ROLE_KEY" ]]; then
    read -rsp "  Service role key: " SERVICE_ROLE_KEY
    echo ""
  fi
fi

ok "API keys retrieved"

# ── Step 4: Bootstrap durable workers before their migrations ───────────────
#
# Migration 175 unschedules the legacy SQL deletion cron, while migrations 175
# and 180 deliberately seed inert dispatch rows. Install the function-side
# secrets and both worker binaries first, then migrate and activate the matching
# database rows in the same run. Existing secrets are reused on a re-deploy.

info "Step 4: Bootstrapping durable external-work workers..."
STRIPE_SK=""
if [[ "$PROJ_CHOICE" != "3" ]]; then
  # A secret left blank at step 10 stays as it is set, so a list that cannot be read stops the run
  # here, before anything is changed.
  SET_SECRETS="$(supabase_cli secrets list --project-ref "$PROJECT_REF" 2>/dev/null)" \
    || fail "Could not read which secrets are set. Run the script again"
  echo ""
  echo "  Get your Stripe secret key from:"
  echo "  https://dashboard.stripe.com/apikeys"
  echo ""
  read -rsp "  Stripe secret key (sk_...): " STRIPE_SK
  echo ""
  [[ -z "$STRIPE_SK" ]] && fail "Stripe key required"
  # The monthly credits follow the price in use: a plan bought on an older price would renew without them.
  RUNNING_PLANS="$(curl -s "https://api.stripe.com/v1/subscriptions?limit=1" -u "$STRIPE_SK:")"
  [[ "$RUNNING_PLANS" == *'"data"'* ]] || fail "Stripe did not accept that key. Run the script again"
  [[ "$RUNNING_PLANS" == *'"id"'* ]] && fail "A plan is running on that Stripe account. New prices would end its monthly credits: run the script again and answer 3"
fi

if ! EXISTING_ACCOUNT_DELETION_SECRET="$(
  read_dispatcher_secret "account_deletion_cron"
)"; then
  fail "Could not safely inspect the existing account-deletion worker secret"
fi
if ! EXISTING_PAYMENT_REFUND_SECRET="$(
  read_dispatcher_secret "payment_refund_recovery_cron"
)"; then
  fail "Could not safely inspect the existing payment-refund worker secret"
fi
ACCOUNT_DELETION_CRON_SECRET="${ACCOUNT_DELETION_CRON_SECRET:-$EXISTING_ACCOUNT_DELETION_SECRET}"
PAYMENT_REFUND_CRON_SECRET="${PAYMENT_REFUND_CRON_SECRET:-$EXISTING_PAYMENT_REFUND_SECRET}"
ACCOUNT_DELETION_CRON_SECRET="${ACCOUNT_DELETION_CRON_SECRET:-$(openssl rand -hex 32)}"
PAYMENT_REFUND_CRON_SECRET="${PAYMENT_REFUND_CRON_SECRET:-$(openssl rand -hex 32)}"

WORKER_SECRETS=(
  ACCOUNT_DELETION_CRON_SECRET="$ACCOUNT_DELETION_CRON_SECRET"
  PAYMENT_REFUND_CRON_SECRET="$PAYMENT_REFUND_CRON_SECRET"
)
if [[ -n "$STRIPE_SK" ]]; then
  WORKER_SECRETS+=(STRIPE_SECRET_KEY="$STRIPE_SK")
fi
supabase_cli secrets set --project-ref "$PROJECT_REF" "${WORKER_SECRETS[@]}"
ok "Durable-worker secrets configured"

deploy_function "account-deletion-worker"
deploy_function "payment-refund-worker"
wait_for_edge_function_route "account-deletion-worker"
wait_for_edge_function_route "payment-refund-worker"

# ── Step 5: Run migrations ──────────────────────────────────────────────────

info "Step 5: Running database migrations..."
supabase_cli db push
ok "Migrations applied"

# ── Step 6: Activate workers and prove webhook-lease schema readiness ────────

info "Step 6: Activating durable worker dispatch..."
configure_worker_dispatcher \
  "account_deletion_cron" \
  "${SUPABASE_URL}/functions/v1/account-deletion-worker" \
  "$ACCOUNT_DELETION_CRON_SECRET"
configure_worker_dispatcher \
  "payment_refund_recovery_cron" \
  "${SUPABASE_URL}/functions/v1/payment-refund-worker" \
  "$PAYMENT_REFUND_CRON_SECRET"

# PostgREST may briefly serve a pre-migration schema cache after db push. Do not
# create the Stripe endpoint or deploy the new webhook until the migration-181
# lease RPC is resolvable.
wait_for_stripe_webhook_lease_rpc

# ── Step 7: Deploy the remaining edge functions ─────────────────────────────
#
# The verify_jwt posture lives in ONE place: supabase/config.toml. We DERIVE the
# `--no-verify-jwt` flag from it per function instead of hardcoding a second list
# here — that duplicated list was the config/deploy split-brain (create-checkout
# shipped --no-verify-jwt with no config entry; verify-checkout-session was never
# deployed at all). Auto-discovering the functions from the filesystem also means
# a new function can never be silently left undeployed. The two workers were
# deployed before migrations; stripe-webhook is intentionally deployed last,
# after its signing secret exists and the lease RPC readiness probe has passed.

info "Step 7: Deploying remaining edge functions..."

for fn_dir in "$PROJECT_DIR"/supabase/functions/*/; do
  fn="$(basename "$fn_dir")"
  # Skip shared helpers and any non-function directory (no index.ts entrypoint).
  [[ "$fn" == _* ]] && continue
  [[ -f "$fn_dir/index.ts" ]] || continue
  case "$fn" in
    account-deletion-worker | payment-refund-worker | stripe-webhook) continue ;;
  esac
  deploy_function "$fn"
done

# A PROJECT THAT ALREADY RUNS THE SITE ENDS HERE (choice 3). Steps 8 to 11 would lay new prices, a
# second payment endpoint and new secrets over the ones in use; its own stay as they are. Only the
# payment function is left, last as below.
if [[ "$PROJ_CHOICE" == "3" ]]; then
  deploy_function "stripe-webhook"
  echo ""
  ok "Deployment complete. Prices, payment endpoint and secrets were left as they were."
  exit 0
fi

# ── Step 8: Stripe setup ───────────────────────────────────────────────────

info "Step 8: Stripe product and price setup"

# Create products and prices via Stripe API. The amounts are the ones the site shows
# (src/config/pricing.js); tests/docs/deployRunbookFreshness.test.js holds the two equal. What is not on sale gets no price:
# its secret stays as it is where one is set.
info "Creating Stripe products..."
create_price() {
  local product="$1" name="$2" cents="$3"
  shift 3
  curl -s https://api.stripe.com/v1/prices \
    -u "$STRIPE_SK:" \
    -d "unit_amount=$cents" \
    -d "currency=usd" \
    -d "product_data[name]=$name" \
    -d "product_data[metadata][product]=$product" "$@" \
    | grep -o '"id": *"price_[^"]*"' | head -1 | cut -d'"' -f4
}

CREDITS_25=$(create_price credits_25 "25 credits" 499)
ok "25-credit pack: $CREDITS_25"
CREDITS_60=$(create_price credits_60 "60 credits" 999)
ok "60-credit pack: $CREDITS_60"
CREDITS_132=$(create_price credits_132 "132 credits" 1999)
ok "132-credit pack: $CREDITS_132"
PREMIUM=$(create_price premium "SettlementForge Cartographer" 599 -d "recurring[interval]=month")
ok "Cartographer subscription: $PREMIUM"

# ── Step 9: Create Stripe webhook ──────────────────────────────────────────

info "Step 9: Setting up Stripe webhook..."
WEBHOOK_URL="${SUPABASE_URL}/functions/v1/stripe-webhook"

STRIPE_WEBHOOK_EVENTS=(
  "checkout.session.completed"
  "checkout.session.async_payment_succeeded"
  "checkout.session.async_payment_failed"
  "checkout.session.expired"
  "payment_intent.succeeded"
  "payment_intent.payment_failed"
  "refund.created"
  "refund.updated"
  "refund.failed"
  "invoice.paid"
  "invoice.payment_succeeded"
  "invoice.payment_failed"
  "charge.refunded"
  "charge.dispute.created"
  "charge.dispute.funds_withdrawn"
  "customer.subscription.updated"
  "customer.subscription.deleted"
)
STRIPE_WEBHOOK_CURL_ARGS=(
  -fsS
  https://api.stripe.com/v1/webhook_endpoints
  -u "$STRIPE_SK:"
  -d "url=$WEBHOOK_URL"
  -d "api_version=2023-10-16"
)
for event_type in "${STRIPE_WEBHOOK_EVENTS[@]}"; do
  STRIPE_WEBHOOK_CURL_ARGS+=(-d "enabled_events[]=$event_type")
done
WEBHOOK_RESULT="$(curl "${STRIPE_WEBHOOK_CURL_ARGS[@]}")"

WEBHOOK_SECRET=$(echo "$WEBHOOK_RESULT" | grep -o '"secret": *"whsec_[^"]*"' | head -1 | cut -d'"' -f4)

if [[ -n "$WEBHOOK_SECRET" ]]; then
  ok "Webhook created: $WEBHOOK_URL"
else
  warn "Could not extract webhook secret. Check Stripe dashboard."
  warn "Webhook URL should be: $WEBHOOK_URL"
  read -rsp "  Webhook secret (whsec_...): " WEBHOOK_SECRET
  echo ""
fi

# ── Step 10: Set remaining secrets and cut over stripe-webhook ──────────────

info "Step 10: Setting remaining edge function secrets..."

# A secret left blank stays as it is set: this step also runs on the project that runs the site,
# on the day its purchases open. SET_SECRETS was read at step 4.
is_set() { [[ "$SET_SECRETS" == *"$1"* ]]; }

read -rsp "  Anthropic API key (sk-ant-...) [blank keeps the one that is set]: " ANTHROPIC_KEY
echo ""

# Determine client URL
read -rp "  Client URL [https://settlementforge.com]: " CLIENT_URL
CLIENT_URL="${CLIENT_URL:-https://settlementforge.com}"

# Resend (send-email function). Optional — leave blank to skip the email lifecycle.
read -rsp "  Resend API key (RESEND_API_KEY) [skip]: " RESEND_KEY
echo ""
read -rp "  Resend from-address (RESEND_FROM_EMAIL) [skip]: " RESEND_FROM

# NOTE: SUPABASE_SERVICE_ROLE_KEY / SUPABASE_URL / SUPABASE_ANON_KEY are RESERVED —
# Supabase injects them into every edge function automatically and rejects setting
# them via `secrets set`. Do not add them here.
supabase_cli secrets set \
  --project-ref "$PROJECT_REF" \
  STRIPE_WEBHOOK_SECRET="$WEBHOOK_SECRET" \
  STRIPE_PRICE_CREDITS_25="$CREDITS_25" \
  STRIPE_PRICE_CREDITS_60="$CREDITS_60" \
  STRIPE_PRICE_CREDITS_132="$CREDITS_132" \
  STRIPE_PRICE_PREMIUM="$PREMIUM" \
  CLIENT_URL="$CLIENT_URL"

if [ -n "$ANTHROPIC_KEY" ]; then
  supabase_cli secrets set --project-ref "$PROJECT_REF" ANTHROPIC_API_KEY="$ANTHROPIC_KEY"
elif ! is_set ANTHROPIC_API_KEY; then
  warn "No Anthropic API key is set: narrations stay off until ANTHROPIC_API_KEY is"
fi

if [ -n "$RESEND_KEY" ]; then
  supabase_cli secrets set --project-ref "$PROJECT_REF" \
    RESEND_API_KEY="$RESEND_KEY" RESEND_FROM_EMAIL="$RESEND_FROM"
  ok "Resend secrets configured"
fi

# Analytics intelligence layer secrets. ANALYTICS_HASH_PEPPER peppers the device-
# token hash so a DB dump alone can't correlate tokens to actors; EXPORT_SHARED_
# SECRET gates the analytics-export function. A strong random value is made where none is given and
# none is set.
read -rsp "  Analytics device-hash pepper (ANALYTICS_HASH_PEPPER) [blank keeps or makes one]: " ANALYTICS_PEPPER
echo ""
read -rsp "  Research export secret (EXPORT_SHARED_SECRET) [blank keeps or makes one]: " EXPORT_SECRET
echo ""
if [[ -n "$ANALYTICS_PEPPER" ]] || ! is_set ANALYTICS_HASH_PEPPER; then
  supabase_cli secrets set --project-ref "$PROJECT_REF" \
    ANALYTICS_HASH_PEPPER="${ANALYTICS_PEPPER:-$(openssl rand -hex 32)}"
fi
if [[ -n "$EXPORT_SECRET" ]] || ! is_set EXPORT_SHARED_SECRET; then
  supabase_cli secrets set --project-ref "$PROJECT_REF" \
    EXPORT_SHARED_SECRET="${EXPORT_SECRET:-$(openssl rand -hex 32)}"
fi
ok "Analytics secrets configured (pepper + export secret)"

# OPTIONAL: also add the owner-override email (fail-closed when unset):
#   supabase_cli secrets set --project-ref "$PROJECT_REF" OWNER_EMAIL="you@example.com"

ok "All secrets configured"

# The migration-181 RPC was proven through PostgREST before the endpoint was
# created. Deploying the webhook only now also ensures its Stripe signing secret
# exists before the first accepted delivery.
deploy_function "stripe-webhook"

# ── Step 11: Write .env file ───────────────────────────────────────────────

info "Step 11: Writing .env file..."

cat > "$ENV_FILE" <<ENVEOF
# ── Supabase ─────────────────────────────────────────────────────────────────
VITE_SUPABASE_URL=${SUPABASE_URL}
VITE_SUPABASE_ANON_KEY=${ANON_KEY}

# ── Azgaar FMG (set after deploying your FMG fork) ──────────────────────────
# VITE_FMG_URL=https://map.yourdomain.com
ENVEOF

ok ".env written"

# ── Done ───────────────────────────────────────────────────────────────────

echo ""
echo "═══════════════════════════════════════════════════════════════"
echo -e "  ${GREEN}Deployment complete!${NC}"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo "  Supabase URL:    $SUPABASE_URL"
echo "  Project ref:     $PROJECT_REF"
echo "  Edge functions:  all in supabase/functions/ (JWT posture from config.toml)"
echo "  Stripe products: 4 created"
echo "  Webhook:         $WEBHOOK_URL"
echo ""
echo "  Next steps:"
echo "    1. Run 'npm run dev' to test locally"
echo "    2. Enable Email auth in Supabase dashboard → Authentication → Providers"
echo "    3. Deploy your Azgaar FMG fork (see docs/fmg-bridge.js)"
echo "    4. Set VITE_FMG_URL in .env once FMG fork is hosted"
echo "    5. Deploy frontend (Vercel/Netlify: 'npm run build' → dist/)"
echo ""
echo "  Nothing is on sale yet: this script made the prices and opened no purchase."
echo "  Credits open first for the accounts whose ids stand in the secret CREDITS_TESTERS, then for everybody with the secret"
echo "  CREDITS_OPEN set to true, together with VITE_CREDITS_OPEN=true and a new build of the site (docs/DEPLOY.md, Opening credits)."
echo ""
