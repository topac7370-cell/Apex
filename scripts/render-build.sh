#!/usr/bin/env bash
# بیلد مخصوص Render — هم برای Blueprint و هم برای تنظیم دستی Build Command
set -euo pipefail

echo "▶ Node $(node --version) / npm $(npm --version)"

# 1) نصب وابستگی‌ها (ماژول نیتیو better-sqlite3 روی خود Render کامپایل می‌شود)
npm ci

# 2) تولید کلاینت Prisma
npx prisma generate

# 3) مسیر دیتابیس: در Render باید روی دیسک پایدار باشد
if [ -z "${DATABASE_URL:-}" ]; then
  echo "✖ DATABASE_URL تنظیم نشده است."
  echo "  روی Render مقدار file:/var/data/apex.db بگذار و دیسک را روی /var/data mount کن."
  exit 1
fi
echo "▶ DATABASE_URL=${DATABASE_URL}"

DB_PATH="${DATABASE_URL#file:}"
DB_DIR="$(dirname "$DB_PATH")"
if [ "$DB_DIR" != "." ] && [ "$DB_DIR" != "/" ]; then
  mkdir -p "$DB_DIR"
  if [ ! -w "$DB_DIR" ]; then
    echo "✖ پوشه $DB_DIR قابل نوشتن نیست. disk را در Render با mountPath=$DB_DIR بساز."
    exit 1
  fi
  echo "▶ مسیر دیتابیس آماده است: $DB_DIR"
fi

# 4) اعمال migrationها (idempotent است؛ داده‌ها حفظ می‌شوند)
npx prisma migrate deploy

# 5) ساخت اکانت مالک و محصولات اولیه — فقط اگر دیتابیس خالی باشد
npm run db:seed -- --if-empty

# 6) بیلد Next.js
npm run build

echo "✅ بیلد با موفقیت تمام شد"
