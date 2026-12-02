import crypto from "crypto";

export function sha256(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

export function generateToken(prefix = "apex") {
  return `${prefix}_${crypto.randomBytes(32).toString("base64url")}`;
}

export function generateCode() {
  return String(crypto.randomInt(100000, 1000000));
}

export function generateAuthorityFallback() {
  return `APEX-${Date.now()}-${crypto.randomBytes(5).toString("hex")}`;
}
