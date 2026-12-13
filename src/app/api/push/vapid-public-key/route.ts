import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getVapidPublicKey } from "@/lib/push";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Nicht angemeldet." }, { status: 401 });
  const publicKey = await getVapidPublicKey();
  return NextResponse.json({ publicKey });
}