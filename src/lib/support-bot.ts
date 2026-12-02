import { prisma } from "./prisma";
import { normalizePersian, parseJsonArray } from "./utils";
import { getTheme } from "./settings";
import { ORDER_STATUS } from "./constants";

type BotReply = {
  answer: string;
  confidence: number;
  escalate?: boolean;
  faqId?: string;
};

export async function answerQuestion(rawMessage: string, userId?: string): Promise<BotReply> {
  const message = normalizePersian(rawMessage);
  if (!message) return { answer: "لطفاً سؤالت را بنویس تا راهنماییت کنم.", confidence: 0 };

  if (/^(سلام|درود|hello|hi|hey|سلام апап|سلام apex)/.test(message) && message.length < 30) {
    return {
      answer: "سلام! 👋 من ربات پشتیبانی Apex هستم. درباره خرید، تحویل رنک، اتصال اکانت، پرداخت یا آی‌پی سرور بپرس. اگر نتونم کمکت کنم، پیامت رو به ادمین منتقل می‌کنم.",
      confidence: 1
    };
  }

  if (/(ادمین|اپراتور|پشتیبان|انسان|真人|admin|support)/.test(message) && /(وصل|صحبت|جواب|انسانی|واقعی|ادمین|اپراتور)/.test(message)) {
    return {
      answer: "حتماً. پیامت رو به‌عنوان تیکت برای تیم پشتیبانی ثبت کردم؛ ادمین در اولین فرصت از طریق همین بخش پاسخ می‌دهد.",
      confidence: 1,
      escalate: true
    };
  }

  if (/(ایپی|ای پی|اipi|ip|آدرس سرور|addre?s)/.test(message)) {
    const theme = await getTheme();
    return {
      answer: `آی‌پی سرور: ${theme.serverIp}\nنسخه‌های پیشنهادی: 1.20 تا 1.21\nاگر هنگام ورود مشکل داشتی، نسخه بازی و متن خطا رو برای پشتیبانی بفرست.`,
      confidence: 0.95
    };
  }

  if (userId && /(وضعیت|پیگیری|کجاست|رسید).*(سفارش|خرید|پرداخت)|(سفارش|خرید).*(وضعیت|پیگیری|کجاست)/.test(message)) {
    const order = await prisma.order.findFirst({
      where: { userId },
      include: { product: true },
      orderBy: { createdAt: "desc" }
    });
    if (!order) {
      return { answer: "هنوز سفارشی در حسابت ثبت نشده. از فروشگاه محصولت رو انتخاب کن؛ بعد از خرید، وضعیت تحویل اینجا قابل پیگیریه.", confidence: 0.9 };
    }
    return {
      answer: `آخرین سفارش تو: ${order.product.name} برای ${order.playerName}\nوضعیت: ${ORDER_STATUS[order.status]?.label || order.status}\nمبلغ: ${order.amount.toLocaleString("fa-IR")} تومان\nبرای جزئیات بیشتر به داشبورد ← سفارش‌ها برو.`,
      confidence: 0.95
    };
  }

  const faqs = await prisma.faq.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
  const tokens = message.split(" ").filter((token) => token.length > 1);
  let best: { faq: typeof faqs[number]; score: number } | null = null;

  for (const faq of faqs) {
    const question = normalizePersian(faq.question);
    const keywords = parseJsonArray(faq.keywords).map(normalizePersian);
    let score = 0;
    if (message.includes(question) || question.includes(message)) score += 10;
    for (const keyword of keywords) {
      if (!keyword) continue;
      if (message.includes(keyword)) score += keyword.includes(" ") ? 4 : 2.5;
      for (const token of tokens) {
        if (keyword.includes(token) || token.includes(keyword)) score += 0.4;
      }
    }
    for (const token of tokens) {
      if (question.includes(token)) score += 0.8;
    }
    if (!best || score > best.score) best = { faq, score };
  }

  if (best && best.score >= 3.2) {
    return { answer: best.faq.answer, confidence: Math.min(0.98, best.score / 10), faqId: best.faq.id };
  }

  return {
    answer: userId
      ? "این سؤال رو نتونستم با اطمینان جواب بدم؛ پیامت رو برای ادمین ثبت کردم. لطفاً جزئیات بیشتری مثل یوزرنیم، شناسه سفارش یا متن خطا رو هم در تیکت بنویس."
      : "این سؤال رو نتونستم با اطمینان جواب بدم. برای انتقال به ادمین، اول وارد حسابت شو و از بخش تیکت‌ها پیام بده.",
    confidence: 0,
    escalate: true
  };
}
