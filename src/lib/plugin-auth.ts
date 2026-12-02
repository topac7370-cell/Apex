import { prisma } from "./prisma";
import { sha256 } from "./security";

export async function authenticatePlugin(request: Request) {
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token || token.length < 16) return null;
  return prisma.server.findUnique({ where: { tokenHash: sha256(token) } });
}

export function pluginJson(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}
