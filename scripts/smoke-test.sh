#!/usr/bin/env bash
# Smoke-тесты API после запуска или деплоя
# Использование:
#   ./scripts/smoke-test.sh
#   BASE_URL=https://your-app.onrender.com/api ./scripts/smoke-test.sh

set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:3000/api}"
PASS=0
FAIL=0

green() { printf '\033[0;32m%s\033[0m\n' "$*"; }
red()   { printf '\033[0;31m%s\033[0m\n' "$*"; }
info()  { printf '\033[0;36m%s\033[0m\n' "$*"; }

check() {
  local name="$1"
  local expected="$2"
  local got="$3"
  if [[ "$got" == "$expected" ]]; then
    green "✓ $name (HTTP $got)"
    PASS=$((PASS + 1))
  else
    red "✗ $name — ожидался $expected, получен $got"
    FAIL=$((FAIL + 1))
  fi
}

info "=== Smoke tests: $BASE_URL ==="
echo

# 1. Health
code=$(curl -s -o /tmp/smoke_health.json -w "%{http_code}" "$BASE_URL/health" || echo "000")
check "GET /health" "200" "$code"
if [[ "$code" == "200" ]]; then
  if grep -q '"status":"ok"' /tmp/smoke_health.json 2>/dev/null || grep -q '"status": "ok"' /tmp/smoke_health.json 2>/dev/null; then
    green "  body: status=ok"
  else
    red "  body: нет status=ok"
    FAIL=$((FAIL + 1))
  fi
fi

# 2. Products public
code=$(curl -s -o /tmp/smoke_products.json -w "%{http_code}" "$BASE_URL/products" || echo "000")
check "GET /products" "200" "$code"

# 3. Categories public
code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/categories" || echo "000")
check "GET /categories" "200" "$code"

# 4. Cart without token → 401
code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/cart" || echo "000")
check "GET /cart without auth → 401" "401" "$code"

# 5. Login
code=$(curl -s -o /tmp/smoke_login.json -w "%{http_code}" \
  -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"user@shop.local","password":"user123"}' || echo "000")
check "POST /auth/login (user)" "200" "$code"

TOKEN=""
if [[ "$code" == "200" ]]; then
  TOKEN=$(grep -o '"token":"[^"]*"' /tmp/smoke_login.json | head -1 | cut -d'"' -f4 || true)
  if [[ -z "$TOKEN" ]]; then
    TOKEN=$(grep -o '"token": "[^"]*"' /tmp/smoke_login.json | head -1 | cut -d'"' -f4 || true)
  fi
fi

if [[ -n "$TOKEN" ]]; then
  code=$(curl -s -o /dev/null -w "%{http_code}" \
    -H "Authorization: Bearer $TOKEN" "$BASE_URL/auth/me" || echo "000")
  check "GET /auth/me with token" "200" "$code"

  code=$(curl -s -o /dev/null -w "%{http_code}" \
    -H "Authorization: Bearer $TOKEN" "$BASE_URL/cart" || echo "000")
  check "GET /cart with token" "200" "$code"

  code=$(curl -s -o /dev/null -w "%{http_code}" \
    -H "Authorization: Bearer $TOKEN" "$BASE_URL/orders/my" || echo "000")
  check "GET /orders/my with token" "200" "$code"
else
  red "✗ токен не получен — пропуск проверок с auth"
  FAIL=$((FAIL + 3))
fi

# 6. Login admin
code=$(curl -s -o /tmp/smoke_admin.json -w "%{http_code}" \
  -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@shop.local","password":"admin123"}' || echo "000")
check "POST /auth/login (admin)" "200" "$code"

ADMIN_TOKEN=""
if [[ "$code" == "200" ]]; then
  ADMIN_TOKEN=$(grep -o '"token":"[^"]*"' /tmp/smoke_admin.json | head -1 | cut -d'"' -f4 || true)
  if [[ -z "$ADMIN_TOKEN" ]]; then
    ADMIN_TOKEN=$(grep -o '"token": "[^"]*"' /tmp/smoke_admin.json | head -1 | cut -d'"' -f4 || true)
  fi
fi

if [[ -n "$ADMIN_TOKEN" && -n "$TOKEN" ]]; then
  # USER не может создать товар → 403
  code=$(curl -s -o /dev/null -w "%{http_code}" \
    -X POST "$BASE_URL/products" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"name":"Hack","price":1}' || echo "000")
  check "POST /products as USER → 403" "403" "$code"
fi

# 7. 404
code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/this-route-does-not-exist" || echo "000")
check "unknown route → 404" "404" "$code"

echo
info "=== Итого: $PASS ok, $FAIL fail ==="
if [[ "$FAIL" -gt 0 ]]; then
  exit 1
fi
exit 0
