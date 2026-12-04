/**
 * جایگزینی متغیرهای دستور تحویل.
 *
 * دستورها روی Console سرور اجرا می‌شوند، پس نه رنگ و نه فرمت خاصی لازم نیست؛
 * فقط باید برای LuckPerms و دستورهای معمولی Bukkit درست باشند.
 *
 * متغیرها:
 *  {player} / {username} → نام بازیکن (دقیق، همان‌طور که در سرور است)
 *  {uuid}                → UUID بازیکن (اگر متصل باشد)
 *  {order}               → شناسه سفارش
 *  {product}             → اسلاگ محصول
 *  {quantity}            → تعداد
 *  {duration}            → مدت رنک: `30d` / `7d` / `perm` (برای LuckPerms)
 *  {expiry}              → تاریخ انقضا به ثانیه‌های unix (برای دستورهای سفارشی)
 *  {group}               → گروه محصول (رنک) در LuckPerms
 */
export type CommandValues = {
  player: string;
  uuid?: string | null;
  order: string;
  product: string;
  quantity: number;
  duration?: string | null;
  expiry?: number | null;
  group?: string | null;
};

export function fillCommand(command: string, values: CommandValues) {
  return command
    .replaceAll("{player}", values.player)
    .replaceAll("{username}", values.player)
    .replaceAll("{uuid}", values.uuid ?? "")
    .replaceAll("{order}", values.order)
    .replaceAll("{product}", values.product)
    .replaceAll("{quantity}", String(values.quantity))
    .replaceAll("{duration}", values.duration ?? "perm")
    .replaceAll("{expiry}", values.expiry ? String(values.expiry) : "")
    .replaceAll("{group}", values.group ?? values.product);
}

/**
 * ساخت دستور LuckPerms برای دادن رنک.
 *
 * LuckPerms از نسخه 5 به بعد «زمان انقضا» ندارد و برای رنک موقت باید
 * از `lp user <player> parent addtemp <group> <duration>` استفاده کرد.
 * برای رنک دائمی `lp user <player> parent set <group>`.
 *
 * @param mode `addtemp` (موقت) یا `set` (دائمی) — پیش‌فرض موقت اگر مدت داده شود
 */
export function luckPermsRankCommand(input: {
  player: string;
  group: string;
  duration?: string | null;
}): string {
  const player = input.player.replace(/[^A-Za-z0-9_]/g, "");
  const group = input.group.replace(/[^A-Za-z0-9_-]/g, "");
  if (!input.duration) return `lp user ${player} parent set ${group}`;
  return `lp user ${player} parent addtemp ${group} ${input.duration} accumulate`;
}
