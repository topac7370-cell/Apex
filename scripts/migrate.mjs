#!/usr/bin/env node
/**
 * اجرای مهاجرت‌های Prisma بدون موتور باینری Prisma.
 *
 * چرا: `prisma migrate deploy` وقتی از Driver Adapter استفاده می‌کنیم به موتور
 * schema نیاز دارد و در نسخه فعلی، ستون‌های نوع `name` پستگرس را نمی‌تواند
 * بخواند (`Column type 'name' could not be deserialized`). این اسکریپت همان
 * فایل‌های migration را با درایور `pg` اجرا و در جدول `_prisma_migrations`
 * ثبت می‌کند؛ نتیجه دقیقاً همان چیزی است که Prisma انتظار دارد.
 *
 * استفاده:
 *   node scripts/migrate.mjs            # اعمال مهاجرت‌های جدید
 *   node scripts/migrate.mjs --status   # فقط نمایش وضعیت
 */
import { readdir, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import pg from "pg";

const { Client } = pg;
const migrationsDir = path.join(process.cwd(), "prisma", "migrations");
const statusOnly = process.argv.includes("--status");
const reset = process.argv.includes("--reset");

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("✖ DATABASE_URL تنظیم نشده است (رشته اتصال PostgreSQL).");
  process.exit(1);
}
if (!/^postgres(ql)?:\/\//.test(connectionString)) {
  console.error("✖ DATABASE_URL باید PostgreSQL باشد (postgresql://...).");
  process.exit(1);
}

/** تقسیم SQL به دستورها، با احترام به کوتیشن تک و رشته‌های داخل آن */
function splitStatements(sql) {
  const statements = [];
  let current = "";
  let inString = false;
  let inLineComment = false;
  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];
    const next = sql[i + 1];
    if (inLineComment) {
      if (char === "\n") inLineComment = false;
      continue;
    }
    if (!inString && char === "-" && next === "-") {
      inLineComment = true;
      i++;
      continue;
    }
    if (char === "'") {
      // '' داخل رشته یعنی کوتیشن literal
      if (inString && next === "'") {
        current += "''";
        i++;
        continue;
      }
      inString = !inString;
      current += char;
      continue;
    }
    if (char === ";" && !inString) {
      const trimmed = current.trim();
      if (trimmed) statements.push(trimmed);
      current = "";
      continue;
    }
    current += char;
  }
  const tail = current.trim();
  if (tail) statements.push(tail);
  return statements;
}

const client = new Client({
  connectionString,
  ssl: /sslmode=require|neon\.tech|render\.com/.test(connectionString) || process.env.PGSSL === "true"
    ? { rejectUnauthorized: false }
    : undefined
});

await client.connect();

if (reset) {
  if (process.env.NODE_ENV === "production" || process.env.SEED_MODE === "production") {
    console.error("✖ reset روی پروداکشن ممنوع است.");
    process.exit(1);
  }
  console.log("⚠️  پاک کردن کامل اسکیمای public...");
  await client.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
}

await client.query(`
  CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
    "id" VARCHAR(36) PRIMARY KEY NOT NULL,
    "checksum" VARCHAR(64) NOT NULL,
    "finished_at" TIMESTAMPTZ,
    "migration_name" VARCHAR(255) NOT NULL,
    "logs" TEXT,
    "rolled_back_at" TIMESTAMPTZ,
    "started_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
    "applied_steps_count" INTEGER NOT NULL DEFAULT 0
  )
`);

const folders = (await readdir(migrationsDir, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const applied = new Map();
const { rows } = await client.query(`SELECT migration_name, checksum, finished_at FROM "_prisma_migrations"`);
for (const row of rows) applied.set(row.migration_name, row);

let pending = 0;
for (const name of folders) {
  const file = path.join(migrationsDir, name, "migration.sql");
  const sql = await readFile(file, "utf8");
  const checksum = createHash("sha256").update(sql).digest("hex");
  const record = applied.get(name);

  if (record) {
    if (record.checksum !== checksum) {
      console.error(`✖ مهاجرت ${name} بعد از اجرا تغییر کرده است (checksum mismatch).`);
      process.exit(1);
    }
    console.log(`✓ ${name} (قبلاً اجرا شده)`);
    continue;
  }

  pending++;
  if (statusOnly) {
    console.log(`⋯ ${name} (در انتظار اجرا)`);
    continue;
  }

  const statements = splitStatements(sql);
  console.log(`▶ اجرای ${name} (${statements.length} دستور)`);
  await client.query("BEGIN");
  try {
    for (const statement of statements) await client.query(statement);
    await client.query(
      `INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, applied_steps_count)
       VALUES (gen_random_uuid()::text, $1, now(), $2, $3)`,
      [checksum, name, statements.length]
    );
    await client.query("COMMIT");
    console.log(`✅ ${name} اعمال شد`);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error(`✖ اجرای ${name} ناموفق بود: ${error.message}`);
    process.exit(1);
  }
}

if (!pending) console.log("همه مهاجرت‌ها اعمال شده‌اند — دیتابیس به‌روز است.");
await client.end();
