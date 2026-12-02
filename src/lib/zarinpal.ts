const ZARINPAL_BASE = process.env.ZARINPAL_SANDBOX === "true"
  ? "https://sandbox.zarinpal.com/pg/v4/payment"
  : "https://payment.zarinpal.com/pg/v4/payment";

const START_PAY = process.env.ZARINPAL_SANDBOX === "true"
  ? "https://sandbox.zarinpal.com/pg/StartPay"
  : "https://payment.zarinpal.com/pg/StartPay";

type ZarinpalResponse = {
  data?: { code?: number; message?: string; authority?: string; ref_id?: number };
  errors?: unknown;
};

export function zarinpalEnabled() {
  return process.env.PAYMENT_MODE === "zarinpal" && Boolean(process.env.ZARINPAL_MERCHANT_ID);
}

export async function requestZarinpalPayment(input: {
  amountToman: number;
  description: string;
  callbackUrl: string;
  email?: string | null;
  mobile?: string | null;
}) {
  const response = await fetch(`${ZARINPAL_BASE}/request.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      merchant_id: process.env.ZARINPAL_MERCHANT_ID,
      amount: input.amountToman * 10,
      callback_url: input.callbackUrl,
      description: input.description,
      metadata: { email: input.email || undefined, mobile: input.mobile || undefined }
    }),
    cache: "no-store"
  });
  const result = await response.json() as ZarinpalResponse;
  if (!response.ok || result.data?.code !== 100 || !result.data.authority) {
    throw new Error(result.data?.message || "درگاه پرداخت پاسخ معتبری نداد");
  }
  return {
    authority: result.data.authority,
    paymentUrl: `${START_PAY}/${result.data.authority}`
  };
}

export async function verifyZarinpalPayment(input: { amountToman: number; authority: string }) {
  const response = await fetch(`${ZARINPAL_BASE}/verify.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      merchant_id: process.env.ZARINPAL_MERCHANT_ID,
      amount: input.amountToman * 10,
      authority: input.authority
    }),
    cache: "no-store"
  });
  const result = await response.json() as ZarinpalResponse;
  const code = result.data?.code;
  if (!response.ok || (code !== 100 && code !== 101) || !result.data?.ref_id) {
    return { ok: false as const, message: result.data?.message || "پرداخت تأیید نشد" };
  }
  return { ok: true as const, refId: String(result.data.ref_id), alreadyVerified: code === 101 };
}
