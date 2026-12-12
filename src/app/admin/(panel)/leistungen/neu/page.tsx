import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { ServiceForm } from "@/components/admin/ServiceForm";

export const dynamic = "force-dynamic";

export default async function NewServicePage() {
  const session = await requireSession();
  const media = await prisma.media.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } });

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Neue Leistung</h1>
        </div>
        <div className="admin-head__actions">
          <Link className="a-btn" href="/admin/leistungen">
            Zurück
          </Link>
        </div>
      </div>
      <ServiceForm service={null} media={media} csrf={session.csrfToken} />
    </>
  );
}
