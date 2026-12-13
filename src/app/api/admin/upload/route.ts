import { NextResponse } from "next/server";
import { csrfMatches, getSession } from "@/lib/auth";
import { MAX_UPLOAD_BYTES, storeImageBuffer } from "@/lib/media";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function header(request: Request, name: string, fallback = ""): string {
  const raw = request.headers.get(name);
  if (!raw) return fallback;
  try {
    return decodeURIComponent(raw);
  } catch {
    return fallback;
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Die Sitzung ist abgelaufen." }, { status: 401 });

  if (!csrfMatches(session.csrfToken, request.headers.get("x-csrf"))) {
    return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 403 });
  }

  const buffer = Buffer.from(await request.arrayBuffer());
  if (!buffer.length) return NextResponse.json({ error: "Die Datei ist leer." }, { status: 400 });
  if (buffer.length > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "Das Bild ist größer als 15 MB." }, { status: 413 });
  }

  const originalName = header(request, "x-file-name", "upload").slice(0, 200);
  const alt = header(request, "x-alt").slice(0, 300);

  try {
    const media = await storeImageBuffer(buffer, alt, originalName);
    return NextResponse.json({ ok: true, id: media.id, width: media.width, height: media.height });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload fehlgeschlagen.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
