#!/usr/bin/env bash
# Локальная подготовка: зависимости, .env, prisma, seed
# Запуск из корня проекта: bash scripts/setup-local.sh

set -euo pipefail

cd "$(dirname "$0")/.."

echo "==> npm install"
npm install

if [[ ! -f .env ]]; then
  echo "==> создаю .env из .env.example"
  cp .env.example .env
  # значения по умолчанию для локальной БД
  if grep -q 'postgresql://user:password' .env; then
    sed -i.bak 's|postgresql://user:password@localhost:5432/internet_shop|postgresql://shop:shop123@localhost:5432/internet_shop|' .env 2>/dev/null \
      || sed -i '' 's|postgresql://user:password@localhost:5432/internet_shop|postgresql://shop:shop123@localhost:5432/internet_shop|' .env
    rm -f .env.bak
  fi
  if grep -q 'your_super_secret' .env; then
    sed -i.bak 's|your_super_secret_jwt_key_change_in_production|dev_secret_change_me_in_production_32chars|' .env 2>/dev/null \
      || sed -i '' 's|your_super_secret_jwt_key_change_in_production|dev_secret_change_me_in_production_32chars|' .env
    rm -f .env.bak
  fi
  echo "    проверьте DATABASE_URL и JWT_SECRET в .env"
else
  echo "==> .env уже есть"
fi

echo "==> prisma generate"
npx prisma generate

echo "==> prisma migrate deploy"
npx prisma migrate deploy || npx prisma migrate dev --name init

echo "==> seed"
node prisma/seed.js

echo
echo "Готово. Запуск сервера:"
echo "  npm run dev"
echo
echo "Smoke-тесты (после запуска сервера):"
echo "  bash scripts/smoke-test.sh"
echo
echo "Учётки: admin@shop.local / admin123   |   user@shop.local / user123"
