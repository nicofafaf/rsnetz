import Link from "next/link";
import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { markMessageDoneAction } from "@/app/admin/actions";
import { STATUS_LABEL, statusClass } from "@/lib/message-status";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Nachrichten" };

type Props = { searchParams: Promise<{ ok?: string; q?: string; status?: string }> };

const FILTERS = [
  { id: "alle", label: "Alle" },
  { id: "neu", label: "Neu" },
  { id: "arbeit", label: "In Arbeit" },
  { id: "erledigt", label: "Erledigt" },
];

function preview(text: string, max = 90): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

function filterHref(status: string, query: string, withOk = false) {
  const params = new URLSearchParams();
  if (status !== "alle") params.set("status", status);
  if (query) params.set("q", query);
  if (withOk) params.set("ok", "1");
  const suffix = params.toString();
  return `/admin/nachrichten${suffix ? `?${suffix}` : ""}`;
}

export default async function MessagesPage({ searchParams }: Props) {
  const session = await requireSession();
  const { ok, q = "", status = "alle" } = await searchParams;
  const query = q.trim();

  const where: Prisma.ContactMessageWhereInput = { deletedAt: null };
  if (["neu", "arbeit", "erledigt"].includes(status)) where.status = status;
  if (query) {
    where.OR = [
      { name: { contains: query, mode: "insensitive" } },
      { email: { contains: query, mode: "insensitive" } },
      { location: { contains: query, mode: "insensitive" } },
      { message: { contains: query, mode: "insensitive" } },
    ];
  }

  const [messages, groups] = await Promise.all([
    prisma.contactMessage.findMany({ where, orderBy: { createdAt: "desc" } }),
    prisma.contactMessage.groupBy({ by: ["status"], where: { deletedAt: null }, _count: { _all: true } }),
  ]);

  const counts: Record<string, number> = { alle: 0, neu: 0, arbeit: 0, erledigt: 0 };
  for (const group of groups) {
    counts[group.status] = group._count._all;
    counts.alle += group._count._all;
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Nachrichten</h1>
          <p>
            {counts.alle} {counts.alle === 1 ? "Anfrage" : "Anfragen"} · {counts.neu} neu
          </p>
        </div>
      </div>

      {ok ? <div className="notice">Gespeichert.</div> : null}

      <form className="msg-search" method="get" role="search">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Name, Ort oder Text suchen"
          aria-label="Anfragen durchsuchen"
          enterKeyHint="search"
        />
        {status !== "alle" ? <input type="hidden" name="status" value={status} /> : null}
        <button className="a-btn" type="submit">
          Suchen
        </button>
        {query || status !== "alle" ? (
          <Link className="a-link" href="/admin/nachrichten">
            Zurücksetzen
          </Link>
        ) : null}
      </form>

      <div className="msg-filters">
        {FILTERS.map((filter) => (
          <Link
            key={filter.id}
            className="a-tab"
            href={filterHref(filter.id, query)}
            aria-current={status === filter.id || (filter.id === "alle" && !["neu", "arbeit", "erledigt"].includes(status)) ? "page" : undefined}
          >
            {filter.label}
            <span className="filter-count">{counts[filter.id] ?? 0}</span>
          </Link>
        ))}
      </div>

      {messages.length === 0 ? (
        <div className="a-card">
          <p className="small-note">{query ? `Keine Anfrage passt zu „${query}“.` : "Noch keine Anfragen."}</p>
        </div>
      ) : (
        <div className="msg-list">
          {messages.map((message) => (
            <div className="msg-card" key={message.id}>
              <div className="msg-card__top">
                <span className={`badge-status ${statusClass(message.status)}`}>{STATUS_LABEL[message.status] ?? message.status}</span>
                <Link className="msg-card__name" href={`/admin/nachrichten/${message.id}`}>
                  {message.name}
                </Link>
              </div>

              <span className="msg-card__meta">
                {message.email} · {formatDateTime(message.createdAt)}
              </span>

              <Link className="msg-card__preview" href={`/admin/nachrichten/${message.id}`}>
                {preview(message.message)}
              </Link>

              <div className="msg-card__actions">
                <Link className="a-btn a-btn--sm" href={`/admin/nachrichten/${message.id}`}>
                  Öffnen
                </Link>
                {message.status !== "erledigt" ? (
                  <form action={markMessageDoneAction}>
                    <input type="hidden" name="csrf" value={session.csrfToken} />
                    <input type="hidden" name="id" value={message.id} />
                    <input type="hidden" name="back" value={filterHref(status, query, true)} />
                    <button className="a-btn a-btn--sm" type="submit">
                      Erledigt
                    </button>
                  </form>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
