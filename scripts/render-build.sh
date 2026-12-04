#!/usr/bin/env bash
# بیلد مخصوص Render (PostgreSQL مدیریت‌شده)
set -euo pipefail

echo "▶ Node $(node --version) / npm $(npm --version)"

# 1) وابستگی‌ها
npm ci

# 2) کلاینت Prisma
npx prisma generate

# 3) دیتابیس: باید Postgres باشد (Render PostgreSQL یا Neon)
if [ -z "${DATABASE_URL:-}" ]; then
  echo "✖ DATABASE_URL تنظیم نشده است."
  echo "  روی Render یک PostgreSQL بساز و Internal Database URL را در Environment بگذار."
  exit 1
fi
case "$DATABASE_URL" in
  postgres://*|postgresql://*) echo "▶ DATABASE_URL: PostgreSQL ✅" ;;
  *) echo "✖ DATABASE_URL باید رشته اتصال PostgreSQL باشد (postgresql://...)"; exit 1 ;;
esac

# 4) مهاجرت‌ها (idempotent) — با درایور pg، چون migrate deploy با adapter
#    روی ستون‌های نوع name پستگرس شکست می‌خورد
node scripts/migrate.mjs

# 5) seed فقط روی دیتابیس خالی و فقط اگر OWNER_* ست شده باشد
npm run db:seed -- --if-empty

# 6) بیلد
npm run build

echo "✅ بیلد با موفقیت تمام شد"
