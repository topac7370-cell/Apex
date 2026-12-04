import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { DEFAULT_THEME } from "../src/lib/constants";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL (PostgreSQL) تنظیم نشده است");
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });
const hashToken = (value: string) => crypto.createHash("sha256").update(value).digest("hex");

const ifEmpty = process.argv.includes("--if-empty");
const catalogOnly = process.env.SEED_MODE === "catalog-sync";
const isProduction = process.env.NODE_ENV === "production" || process.env.SEED_MODE === "production";

async function main() {
  // روی سرور واقعی: اگر دیتابیس از قبل داده دارد یا مالک از env نیامده، هیچ چیزی دست نمی‌زنیم
  // (اجرای مجدد seed نباید رمز مالک یا محصولات را بازنویسی کند)
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0 && !catalogOnly) {
    console.log(`⏭  seed رد شد — دیتابیس از قبل ${existingUsers} کاربر دارد.`);
    return;
  }
  if (isProduction && !catalogOnly) {
    // مقادیر نمونه/توسعه نباید روی سرور واقعی ساخته شوند
    const password = process.env.OWNER_PASSWORD || "";
    const email = (process.env.OWNER_EMAIL || "").toLowerCase();
    if (password.length < 10) throw new Error("OWNER_PASSWORD روی سرور واقعی باید حداقل ۱۰ کاراکتر باشد.");
    if (/change|password|12345/i.test(password)) throw new Error("OWNER_PASSWORD نمونه است؛ یک رمز واقعی بگذار.");
    if (email.endsWith(".local") || email.includes("example.")) throw new Error("OWNER_EMAIL باید ایمیل واقعی باشد (مقدار .local مجاز نیست).");
  }

  const ownerEmail = (process.env.OWNER_EMAIL || "owner@apex.local").toLowerCase();
  const ownerPassword = process.env.OWNER_PASSWORD || "ChangeMe123!";
  const owner = catalogOnly
    ? await prisma.user.findFirstOrThrow({ select: { id: true } })
    : await prisma.user.create({
        data: {
          email: ownerEmail,
          name: process.env.OWNER_NAME || "Apex Owner",
          passwordHash: await bcrypt.hash(ownerPassword, 12),
          role: "OWNER",
          emailVerified: new Date()
        }
      });

  // اکانت‌های دمو فقط در محیط توسعه ساخته می‌شوند، نه روی سایت واقعی
  const demoAccounts = isProduction || catalogOnly ? [] : [
    { email: "player@apex.local", name: "بازیکن آزمایشی", role: "USER", password: "Player123!" },
    { email: "admin@apex.local", name: "ادمین سایت", role: "ADMIN", password: "Admin123!" },
    { email: "dev@apex.local", name: "دولوپر سایت", role: "DEVELOPER", password: "Dev12345!" },
    { email: "founder@apex.local", name: "فاندر سرور", role: "FOUNDER", password: "Founder123!" }
  ];
  for (const account of demoAccounts) {
    await prisma.user.upsert({
      where: { email: account.email },
      create: {
        email: account.email,
        name: account.name,
        passwordHash: await bcrypt.hash(account.password, 12),
        role: account.role,
        emailVerified: new Date()
      },
      update: { role: account.role }
    });
  }

  const ranks = await prisma.category.upsert({
    where: { slug: "ranks" },
    create: { name: "رنک‌ها", slug: "ranks", icon: "Crown", sortOrder: 1 },
    update: {}
  });
  const items = await prisma.category.upsert({
    where: { slug: "items" },
    create: { name: "آیتم و سکه", slug: "items", icon: "Gem", sortOrder: 2 },
    update: {}
  });

  // در پروداکشن توکن ثابت و شناخته‌شده ساخته نمی‌شود؛ توکن از پنل مدیریت گرفته می‌شود.
  const devToken = isProduction || catalogOnly ? null : "apex_dev_local_plugin_token_change_me";
  const existingServer = await prisma.server.findFirst();
  const server = existingServer ?? await prisma.server.create({
    data: {
      id: "default-server",
      name: "Apex Survival",
      host: "127.0.0.1",
      port: 25565,
      tokenHash: hashToken(devToken ?? crypto.randomBytes(32).toString("hex")),
      tokenPrefix: isProduction ? "rotate-me" : "apex_dev"
    }
  });

  const products = [
    {
      slug: "vip", name: "رنک VIP", price: 149000, compareAtPrice: 199000,
      shortDescription: "شروع ماجراجویی با امکانات ویژه",
      description: "رنک VIP برای بازیکنانی که می‌خواهند تجربه متفاوت‌تری داشته باشند؛ شامل کیت هفتگی، خانه اضافه و دسترسی به قابلیت‌های رفاهی.",
      icon: "Shield", color: "#22c55e", badge: "اقتصادی", featured: false,
      features: ["۲ خانه اضافه", "کیت VIP هر ۷۲ ساعت", "رنگ اختصاصی چت", "دسترسی به /craft و /enderchest"],
      durationDays: 30,
      commands: ["lp user {player} parent addtemp vip {duration} accumulate", "give {player} minecraft:experience_bottle 16"]
    },
    {
      slug: "vip-plus", name: "رنک VIP+", price: 279000, compareAtPrice: 349000,
      shortDescription: "امکانات بیشتر، پیشرفت سریع‌تر",
      description: "VIP+ همه امکانات VIP را دارد و خانه‌ها، کیت‌ها و مزیت‌های بیشتری برای شما فعال می‌کند.",
      icon: "ShieldCheck", color: "#06b6d4", badge: "محبوب", featured: true,
      features: ["۴ خانه اضافه", "کیت VIP+ هر ۴۸ ساعت", "۲ شغل هم‌زمان", "دسترسی به /fly در لابی", "اولویت ورود به سرور"],
      durationDays: 30,
      commands: ["lp user {player} parent addtemp vipplus {duration} accumulate", "give {player} minecraft:experience_bottle 32"]
    },
    {
      slug: "mvp", name: "رنک MVP", price: 449000, compareAtPrice: 549000,
      shortDescription: "برای بازیکن‌های حرفه‌ای و رقابتی",
      description: "با رنک MVP schneller progress کن؛ کیت قوی‌تر، خانه بیشتر و امکانات اقتصادی ویژه در انتظارت است.",
      icon: "Sword", color: "#8b5cf6", badge: "پیشنهاد Apex", featured: true,
      features: ["۶ خانه اضافه", "کیت MVP هر ۲۴ ساعت", "۳ شغل هم‌زمان", "کارمزد کمتر فروشگاه", "Particle های اختصاصی", "اولویت ورود به سرور"],
      durationDays: 30,
      commands: ["lp user {player} parent addtemp mvp {duration} accumulate", "give {player} minecraft:experience_bottle 64"]
    },
    {
      slug: "legend", name: "رنک LEGEND", price: 799000, compareAtPrice: 999000,
      shortDescription: "بالاترین جایگاه، افسانه‌ای بازی کن",
      description: "افسانه سرور شو! LEGEND کامل‌ترین پک Apex با بیشترین خانه، بهترین کیت و نشان اختصاصی است.",
      icon: "Crown", color: "#f59e0b", badge: "ویژه", featured: true,
      features: ["۱۰ خانه اضافه", "کیت LEGEND هر ۱۲ ساعت", "۵ شغل هم‌زمان", "نشان متحرک اختصاصی", "دسترسی به /nick", "اولویت پشتیبانی"],
      durationDays: 30,
      commands: ["lp user {player} parent addtemp legend {duration} accumulate", "give {player} minecraft:diamond 8"]
    },
    {
      slug: "coins-1000", name: "۱۰۰۰ سکه", price: 99000, compareAtPrice: null,
      shortDescription: "موجودی سکه برای خریدهای داخل بازی",
      description: "۱۰۰۰ سکه به баланس شما اضافه می‌شود. مناسب خرید آیتم از بازیکنان و markets داخل سرور.",
      icon: "Coins", color: "#eab308", badge: "تحویل آنی", featured: false,
      features: ["۱۰۰۰ سکه", "افزودن مستقیم به حساب", "قابل استفاده در تمام world ها"],
      commands: ["eco give {player} 1000"]
    },
    {
      slug: "legendary-key", name: "کلید صندوق Legendary", price: 59000, compareAtPrice: 79000,
      shortDescription: "شانست را برای جوایز نادر امتحان کن",
      description: "یک کلید برای صندوق Legendary؛ شانس دریافت آیتم‌های کمیاب، رنک‌های موقت و جوایز ویژه.",
      icon: "KeyRound", color: "#ec4899", badge: "شانسی", featured: false,
      features: ["۱ کلید Legendary", "شانس جوایز نادر", "قابل معامله داخل سرور"],
      commands: ["crate key give {player} legendary 1"]
    }
  ];

  for (const [index, product] of products.entries()) {
    const category = index < 4 ? ranks : items;
    await prisma.product.upsert({
      where: { slug: product.slug },
      create: {
        ...product,
        compareAtPrice: product.compareAtPrice ?? undefined,
        features: JSON.stringify(product.features),
        commands: JSON.stringify(product.commands),
        categoryId: category.id,
        serverId: server.id,
        type: index < 4 ? "RANK" : index === 4 ? "COIN" : "KEY",
        sortOrder: index + 1,
        durationDays: product.durationDays ?? null
      },
      update: {
        name: product.name,
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        shortDescription: product.shortDescription,
        description: product.description,
        features: JSON.stringify(product.features),
        commands: JSON.stringify(product.commands),
        color: product.color,
        badge: product.badge,
        featured: product.featured,
        icon: product.icon,
        durationDays: product.durationDays ?? null
      }
    });
  }

  const faqs = [
    {
      question: "سفارش من چه زمانی داخل سرور اعمال می‌شود؟",
      answer: "بعد از تأیید درگاه، دستور تحویل به‌صورت خودکار برای سرور ارسال می‌شود. اگر آنلاین باشید ظرف چند ثانیه و اگر آفلاین باشید، معمولاً هنگام ورود بعدی اعمال می‌شود. وضعیت سفارش را می‌توانید در داشبورد ببینید.",
      keywords: ["تحویل", "اعمال", "خرید", "سفارش", "رنک", "چه زمانی", "آنلاین"]
    },
    {
      question: "چطور اکانت ماینکرفتم را متصل کنم؟",
      answer: "از داشبورد وارد بخش «اتصال اکانت ماینکرفت» شوید و یوزرنیم دقیق خود را وارد کنید. اگر قبلاً وارد سرور شده باشید، یک کد ۶ رقمی دریافت می‌کنید. سپس در بازی دستور /apex verify code را بزنید.",
      keywords: ["اکانت", "اتصال", "ماینکرفت", "یوزرنیم", "کد", "لینک", "verify"]
    },
    {
      question: "پرداخت کردم اما رنک نیامد؛ چه کار کنم؟",
      answer: "اول وضعیت سفارش را در داشبورد بررسی کنید. اگر پرداخت موفق بوده ولی تحویل خطا دارد، رسید و شناسه سفارش را در تیکت پشتیبانی ارسال کنید تا ادمین صف تحویل را بررسی و مجدداً ارسال کند.",
      keywords: ["پرداخت", "رنک", "نیامد", "مشکل", "خطا", "تحویل", "بررسی"]
    },
    {
      question: "روش‌های پرداخت چیست؟",
      answer: "پرداخت از طریق درگاه امن زرین‌پال با کارت‌های عضو شتاب انجام می‌شود. مبلغ قبل از پرداخت به‌صورت شفاف نمایش داده می‌شود و رسید دیجیتال در داشبورد ذخیره می‌ماند.",
      keywords: ["درگاه", "پرداخت", "کارت", "شتاب", "زرین پال", "zarinpal", "هزینه"]
    },
    {
      question: "آیا می‌توانم رنک را برای دوستم بخرم؟",
      answer: "بله. هنگام خرید یوزرنیم دقیق گیرنده را وارد کنید. اتصال اکانت برای پیگیری سفارش خودتان لازم است، اما امکان خرید هدیه نیز وجود دارد.",
      keywords: ["هدیه", "دوستان", "دوست", "گیفت", "گیرنده", "خرید برای"]
    },
    {
      question: "آی‌پی سرور چیست؟",
      answer: "آی‌پی ورود: play.apex-mc.ir — نسخه پیشنهادی 1.20 تا 1.21. برای بهترین تجربه با همین نسخه وارد شوید.",
      keywords: ["ایپی", "آیپی", "ip", "ورود", "نسخه", "سرور", "چطور بیام"]
    },
    {
      question: "قوانین خرید و بازگشت وجه چیست؟",
      answer: "به دلیل ماهیت دیجیتال کالا، پس از تحویل موفق امکان بازگشت وجه وجود ندارد. در صورت کسر وجه بدون ثبت سفارش یا خطای تحویل، موضوع از طریق تیکت بررسی و در صورت تأیید، مبلغ مسترد می‌شود.",
      keywords: ["قوانین", "بازگشت", "مسترد", "وجه", "refund", "لغو", "پس"]
    }
  ];

  for (const [index, faq] of faqs.entries()) {
    const id = `faq-${index + 1}`;
    await prisma.faq.upsert({
      where: { id },
      create: { id, ...faq, keywords: JSON.stringify(faq.keywords), sortOrder: index + 1 },
      update: { ...faq, keywords: JSON.stringify(faq.keywords), sortOrder: index + 1 }
    });
  }

  await prisma.siteSetting.upsert({
    where: { key: "theme" },
    create: { key: "theme", value: JSON.stringify(DEFAULT_THEME) },
    update: {}
  });

  await prisma.discount.upsert({
    where: { code: "APEX20" },
    create: {
      code: "APEX20",
      type: "PERCENT",
      value: 20,
      maxDiscount: 200000,
      usageLimit: 500,
      perUserLimit: 1,
      active: true
    },
    update: {}
  });

  await prisma.auditLog.create({
    data: {
      actorId: owner.id,
      action: "system.seed",
      entity: "System",
      metadata: JSON.stringify({ products: products.length, faqs: faqs.length })
    }
  });

  console.log("\n✅ Apex database seeded");
  console.log(`Owner: ${ownerEmail} / ${ownerPassword}`);
  for (const account of demoAccounts) {
    console.log(`${account.role}: ${account.email} / ${account.password}`);
  }
  if (catalogOnly) {
    console.log(`\n✅ کاتالوگ همگام شد — محصولات: ${products.length}، FAQ: ${faqs.length}`);
  } else if (!isProduction) {
    console.log(`Development plugin token: ${devToken}`);
  }
  if (isProduction && !catalogOnly) {
    console.log("حالت پروداکشن: بدون اکانت دمو و بدون توکن پیش‌فرض.");
    console.log("← توکن پلاگین را از پنل مدیریت ← سرورها و پلاگین ← «تعویض توکن» بگیر.\n");
  } else {
    console.log("");
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
