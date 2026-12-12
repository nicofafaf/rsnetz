import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { ReferenceForm } from "@/components/admin/ReferenceForm";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditReferencePage({ params }: Props) {
  const session = await requireSession();
  const { id } = await params;
  const [reference, media, all] = await Promise.all([
    prisma.reference.findUnique({ where: { id }, include: { image: true } }),
    prisma.media.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } }),
    prisma.reference.findMany({ where: { deletedAt: null }, select: { category: true } }),
  ]);
  if (!reference) notFound();
  const categories = Array.from(new Set(all.map((item) => item.category)));

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{reference.project}</h1>
        </div>
        <div className="admin-head__actions">
          <Link className="a-btn" href="/admin/referenzen">
            Zurück
          </Link>
        </div>
      </div>
      <ReferenceForm reference={reference} media={media} csrf={session.csrfToken} categories={categories} />
    </>
  );
}
