import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { ServiceForm } from "@/components/admin/ServiceForm";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditServicePage({ params }: Props) {
  const session = await requireSession();
  const { id } = await params;
  const [service, media] = await Promise.all([
    prisma.service.findUnique({ where: { id }, include: { image: true } }),
    prisma.media.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } }),
  ]);
  if (!service) notFound();

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{service.title}</h1>
          <p>/leistungen/{service.slug}</p>
        </div>
        <div className="admin-head__actions">
          <Link className="a-btn" href="/admin/leistungen">
            Zurück
          </Link>
          <Link className="a-btn" href={`/leistungen/${service.slug}`} target="_blank" rel="noopener">
            Ansehen ↗
          </Link>
        </div>
      </div>
      <ServiceForm service={service} media={media} csrf={session.csrfToken} />
    </>
  );
}
