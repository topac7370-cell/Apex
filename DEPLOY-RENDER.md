# دیپلوی روی Render (PostgreSQL)

این پروژه روی **PostgreSQL** اجرا می‌شود — بدون دیسک، بدون ریسک پاک شدن داده، با بکاپ روزانه سرویس دیتابیس.

---

## گزینه ۱ — Blueprint (خودکار، پیشنهادی)

فایل [`render.yaml`](render.yaml) هم سرویس وب و هم دیتابیس را می‌سازد.

1. کد را روی شاخه `main` پوش کن.
2. در Render: **New → Blueprint** → ریپو را انتخاب کن.
3. بعد از ساخت، در تب **Environment** این‌ها را پر کن:

| کلید | مقدار |
| --- | --- |
| `NEXTAUTH_URL` | `https://<service-name>.onrender.com` |
| `OWNER_EMAIL` | ایمیل واقعی خودت |
| `OWNER_PASSWORD` | رمز قوی (حداقل ۱۰ کاراکتر، نه شبیه به `ChangeMe`) |
| `ZARINPAL_MERCHANT_ID` | کد ۳۶ رقمی مرچنت (وقتی مجوز گرفتی) |

4. Deploy کن. سپس `https://<service>/api/health` را باز کن؛ باید ببینی:

```json
{ "ok": true, "database": "connected", "products": 6, "users": 1 }
```

---

## گزینه ۲ — دستی

**۱) دیتابیس:** New → PostgreSQL (پلن Basic 256MB کافی است) → بعد از ساخته شدن، **Internal Database URL** را کپی کن.

**۲) سرویس وب:** New → Web Service:

| فیلد | مقدار |
| --- | --- |
| Build Command | `bash scripts/render-build.sh` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |

**۳) Environment:**

```
NODE_VERSION=22.12.0
NODE_ENV=production
SEED_MODE=production
DATABASE_URL=postgresql://...        ← Internal Database URL
NEXTAUTH_URL=https://<service>.onrender.com
NEXTAUTH_SECRET=<openssl rand -base64 32>
OWNER_EMAIL=you@example.com
OWNER_PASSWORD=<رمز قوی>
PAYMENT_MODE=mock
```

---

## چه اتفاقی در بیلد می‌افتد؟

`scripts/render-build.sh`:

1. `npm ci` — نصب وابستگی‌ها
2. `prisma generate` — ساخت کلاینت
3. بررسی اینکه `DATABASE_URL` پستگرس باشد
4. `node scripts/migrate.mjs` — اجرای مهاجرت‌ها (idempotent)
5. `npm run db:seed -- --if-empty` — فقط اگر دیتابیس خالی باشد: ساخت مالک + محصولات + FAQ
6. `npm run build`

> **چرا migrate با اسکریپت خودمان؟** موتور `prisma migrate deploy` وقتی Driver Adapter استفاده می‌شود، ستون‌های
> نوع `name` پستگرس را نمی‌تواند بخواند (`Column type 'name' could not be deserialized`). اسکریپت
> `scripts/migrate.mjs` همان فایل‌های SQL را با درایور `pg` اجرا می‌کند و در `_prisma_migrations` ثبت می‌کند؛
> خروجی دقیقاً همان چیزی است که Prisma انتظار دارد و `prisma migrate status` تأییدش می‌کند.

---

## بعد از بالا آمدن

1. `/login` → با `OWNER_EMAIL` و `OWNER_PASSWORD` وارد شو.
2. **`/admin/setup`** → «راه‌اندازی سرور»: دستورهای آماده LuckPerms را کپی کن و **یک‌بار** در کنسول سرور اجرا کن:
   ```
   lp creategroup vip
   lp group vip setweight 40
   lp group vip meta setprefix 100 "&a[VIP] &a"
   ...
   ```
   (صفحه، همه را با وزن و رنگ برای رنک‌های خودت می‌سازد.)
3. `/admin/servers` → «تعویض توکن» → توکن را در `plugins/ApexBridge/config.yml` بگذار.
4. `/admin/appearance` → نام سایت، آی‌پی سرور و پالت رنگی.
5. یک خرید تستی بکن (با `PAYMENT_MODE=mock`) و ببین دستور در «صف تحویل» و سپس لاگ سرور اجرا می‌شود.

---

## پرداخت واقعی (بعد از گرفتن مجوز زرین‌پال)

```
PAYMENT_MODE=zarinpal
ZARINPAL_MERCHANT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
ZARINPAL_SANDBOX=false
```

Callback که در پنل زرین‌پال ثبت می‌کنی:

```
https://<service>.onrender.com/api/payments/zarinpal/callback
```

> آدرس callback از دامنه‌ی واقعی درخواست ساخته می‌شود؛ بعد از وصل کردن دامنه اختصاصی فقط `NEXTAUTH_URL` را عوض کن.

صفحات لازم برای تأیید درگاه آماده‌اند: `/legal/terms`، `/legal/privacy`، `/legal/refund` (در فوتر لینک شده‌اند،
با شرایط تحویل، بازگشت وجه ۲ تا ۷ روز کاری و عدم ذخیره اطلاعات بانکی).

---

## دامنه اختصاصی

1. Render → Settings → Custom Domain → دامنه را اضافه کن.
2. رکورد CNAME را در DNS بگذار.
3. `NEXTAUTH_URL` و `NEXT_PUBLIC_APP_URL` را به `https://your-domain.ir` تغییر بده و Redeploy کن.
4. برای گوگل/گیت‌هاب، redirect URI را روی همان دامنه تنظیم کن:
   ```
   https://your-domain.ir/api/auth/callback/google
   https://your-domain.ir/api/auth/callback/github
   ```

---

## نکات عملیاتی

- **پلن Starter**: سرویس بعد از بی‌کاری می‌خوابد. برای فروشگاه فعال پلن همیشه‌روشن بگیر یا با cron روی `/api/health` بیدار نگهش دار.
- **بکاپ**: Render برای PostgreSQL بکاپ روزانه دارد؛ روی پلن Basic می‌توانی PITR نداشته باشی — خروجی دستی با `pg_dump` بگیر.
- **مهاجرت به Neon/Supabase**: فقط `DATABASE_URL` را عوض کن؛ کد تغییری لازم ندارد (همان `pg` + Prisma).
- **اتصال پلاگین**: پلاگین فقط HTTPS خروجی به سایت دارد؛ نیازی به باز کردن پورت روی سرور ماینکرفت نیست.

---

## چک‌لیست

- [ ] سرویس PostgreSQL ساخته شد
- [ ] `DATABASE_URL` = Internal Database URL (نه External)
- [ ] `NEXTAUTH_URL` = دامنه واقعی بدون اسلش انتهایی
- [ ] `NEXTAUTH_SECRET` تولید شده
- [ ] `OWNER_EMAIL` / `OWNER_PASSWORD` واقعی
- [ ] `/api/health` سبز است
- [ ] دستورهای `/admin/setup` در کنسول اجرا شد
- [ ] توکن پلاگین در `config.yml` قرار گرفت و سرور «آنلاین» شد
- [ ] یک خرید تستی تا تحویل موفق
