import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/** هلث‌چک Render: هم وب‌سرور و هم دیتابیس را بررسی می‌کند. */
export async function GET() {
  const startedAt = Date.now();
  try {
    const products = await prisma.product.count();
    const users = await prisma.user.count();
    return NextResponse.json(
      {
        ok: true,
        database: "connected",
        products,
        users,
        latencyMs: Date.now() - startedAt,
        uptimeSeconds: Math.round(process.uptime())
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        database: "error",
        message: error instanceof Error ? error.message : "unknown error",
        hint: "DATABASE_URL و دیسک پایدار (mountPath) را در Render بررسی کن"
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
