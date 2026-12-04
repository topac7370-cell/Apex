# دیپلوی روی Render

این پروژه با SQLite کار می‌کند، پس روی Render **حتماً باید دیسک پایدار (Persistent Disk)** داشته باشد؛
وگرنه با هر دیپلوی همه سفارش‌ها، کاربران و محصولات پاک می‌شوند.

---

## گزینه ۱ — Blueprint (سریع‌ترین راه، خودکار)

فایل [`render.yaml`](render.yaml) در ریشه پروژه آماده است.

1. کد را روی GitHub پوش کن (شاخه `main`).
2. در داشبورد Render: **New → Blueprint** → ریپو را انتخاب کن.
3. Render سرویس + دیسک ۱ گیگی روی `/var/data` را می‌سازد.
4. در تب **Environment** این‌ها را پر کن:

| کلید | مقدار |
| --- | --- |
| `NEXTAUTH_URL` | `https://<service-name>.onrender.com` |
| `OWNER_EMAIL` | ایمیل واقعی خودت |
| `OWNER_PASSWORD` | رمز قوی (حداقل ۱۰ کاراکتر) |
| `ZARINPAL_MERCHANT_ID` | کد ۳۶ رقمی مرچنت (برای پرداخت واقعی) |

5. Deploy کن. آدرس `/api/health` باید `{"ok":true,"database":"connected"}` بدهد.

> ⚠️ بعد از اولین دیپلوی موفق، `OWNER_EMAIL` و `OWNER_PASSWORD` را از Environment **حذف کن**
> (یا خالی بگذار). seed فقط وقتی اجرا می‌شود که دیتابیس خالی باشد، ولی پاک کردنشان امن‌تر است.

---

## گزینه ۲ — دستی (Web Service)

اگر Blueprint را دوست نداری:

1. **New → Web Service** → ریپو را وصل کن.
2. تنظیمات:

| فیلد | مقدار |
| --- | --- |
| Runtime | Node |
| Build Command | `bash scripts/render-build.sh` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |
| Instance Type | Starter (به بالا) |

3. **Environment** → `Add Environment Variable`:

```
NODE_VERSION=22.12.0
NODE_ENV=production
SEED_MODE=production
DATABASE_URL=file:/var/data/apex.db
NEXTAUTH_URL=https://<service-name>.onrender.com
NEXTAUTH_SECRET=<خروجی openssl rand -base64 32>
OWNER_EMAIL=you@example.com
OWNER_PASSWORD=<رمز قوی>
PAYMENT_MODE=mock
```

4. **Disks → Add Disk**: Name=`apex-data`، Mount Path=`/var/data`، Size=`1 GB`.
   > مسیر mount **باید** با مسیر داخل `DATABASE_URL` یکی باشد.
5. Deploy.

---

## بعد از بالا آمدن

1. `https://<service>.onrender.com/api/health` → باید `ok:true` بدهد.
2. `/login` → با `OWNER_EMAIL` و `OWNER_PASSWORD` وارد شو.
3. `/admin/servers` → «تعویض توکن» بزن و توکن پلاگین را بردار (روی پروداکشن توکن پیش‌فرض ساخته نمی‌شود).
4. `plugins/ApexBridge/config.yml` روی سرور ماینکرفت:
   ```yaml
   website-url: "https://<service-name>.onrender.com"
   token: "apex_..."
   poll-interval-seconds: 4
   ```
5. `/admin/appearance` → اسم سایت، آی‌پی سرور و رنگ‌ها را تنظیم کن.

---

## پرداخت واقعی (زرین‌پال)

```
PAYMENT_MODE=zarinpal
ZARINPAL_MERCHANT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
ZARINPAL_SANDBOX=false
```

Callback که باید در پنل زرین‌پال ثبت شود:

```
https://<service-name>.onrender.com/api/payments/zarinpal/callback
```

آدرس callback به‌صورت خودکار از دامنه‌ی درخواست ساخته می‌شود؛ اگر دامنه اختصاصی وصل کردی
فقط `NEXTAUTH_URL` را به همان دامنه تغییر بده.

---

## ورود با گوگل / گیت‌هاب

در کنسول Google/GitHub این‌ها را ثبت کن و بعد مقادیر را در Render بگذار:

```
https://<service>.onrender.com/api/auth/callback/google
https://<service>.onrender.com/api/auth/callback/github
```

اگر دامنه‌ی فعلی با `NEXTAUTH_URL` نخواند، نسخه فعلی یک هشدار زرد در صفحه ورود نشان می‌دهد
(به‌جای خطای مبهم `Configuration`).

---

## نکات مهم این سرویس

- **پلن Starter**: سرویس بعد از بی‌کاری به خواب می‌رود؛ اولین بازدید چند ثانیه دیر جواب می‌دهد.
  برای فروشگاه فعال، پلن همیشه‌روشن یا یک cron پینگ روی `/api/health` بگذار.
- **SQLite تک‌نمونه‌ای است**: روی Render فقط یک instance داشته باش (اتواسکیل را خاموش بگذار)،
  وگرنه دو پروسه روی یک فایل قفل می‌کنند.
- **بکاپ**: از `/var/data/apex.db` نسخه پشتیبان بگیر. ساده‌ترین راه، یک Cron Job روی Render:
  ```
  sqlite3 /var/data/apex.db ".backup /var/data/backup-$(date +%F).db"
  ```
- **مهاجرت به Postgres**: اگر بعداً رشد کردی، `provider` را در `prisma/schema.prisma` عوض کن و
  `DATABASE_URL` را به Postgres بده؛ منطق اپ تغییری لازم ندارد (به‌جز جایگزینی `PrismaBetterSQLite3` با adapter پستگرس).

---

## چک‌لیست سریع

- [ ] دیسک روی `/var/data` وصل است
- [ ] `DATABASE_URL=file:/var/data/apex.db`
- [ ] `NEXTAUTH_URL` دامنه واقعی (بدون اسلش آخر)
- [ ] `NEXTAUTH_SECRET` تولید شده
- [ ] `/api/health` سبز است
- [ ] ورود با اکانت مالک انجام شد
- [ ] توکن پلاگین ساخته و در `config.yml` سرور گذاشته شد
- [ ] `/admin/appearance` تنظیم شد
