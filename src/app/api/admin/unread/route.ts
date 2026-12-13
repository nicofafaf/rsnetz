import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ unread: 0 }, { status: 401 });

  const [unread, total] = await Promise.all([
    prisma.contactMessage.count({ where: { read: false, deletedAt: null, status: "neu" } }),
    prisma.contactMessage.count({ where: { deletedAt: null } }),
  ]);

  return NextResponse.json(
    { unread, total },
    { headers: { "Cache-Control": "no-store" } },
  );
}
