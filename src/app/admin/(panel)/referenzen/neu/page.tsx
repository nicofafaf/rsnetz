import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { ReferenceForm } from "@/components/admin/ReferenceForm";

export const dynamic = "force-dynamic";

export default async function NewReferencePage() {
  const session = await requireSession();
  const [media, existing] = await Promise.all([
    prisma.media.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } }),
    prisma.reference.findMany({ where: { deletedAt: null }, select: { category: true } }),
  ]);
  const categories = Array.from(new Set(existing.map((item) => item.category)));

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Neue Referenz</h1>
        </div>
        <div className="admin-head__actions">
          <Link className="a-btn" href="/admin/referenzen">
            Zurück
          </Link>
        </div>
      </div>
      <ReferenceForm reference={null} media={media} csrf={session.csrfToken} categories={categories} />
    </>
  );
}
