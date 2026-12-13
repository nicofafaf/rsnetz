import Link from "next/link";
import { PAGES } from "@/lib/content";
import { loadAllTexts, makeT } from "@/lib/texts";
import { requireSession } from "@/lib/auth";
import { saveTextsAction } from "../../actions";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ page?: string; ok?: string }> };

export default async function TextsPage({ searchParams }: Props) {
  const session = await requireSession();
  const { page, ok } = await searchParams;
  const active = PAGES.find((item) => item.id === page) ?? PAGES[0];
  const t = makeT(await loadAllTexts());

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Texte</h1>
          <p>Alle sichtbaren Texte der Website</p>
        </div>
      </div>

      {ok ? <div className="notice">Gespeichert.</div> : null}

      <div className="a-tabs">
        {PAGES.map((item) => (
          <Link
            key={item.id}
            className="a-tab"
            href={`/admin/texte?page=${item.id}`}
            aria-current={item.id === active.id ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <form action={saveTextsAction}>
        <input type="hidden" name="csrf" value={session.csrfToken} />
        <input type="hidden" name="page" value={active.id} />

        {active.sections.map((section) => (
          <div className="a-card" key={section.label}>
            <div className="a-card__head">
              <h2>{section.label}</h2>
            </div>
            <div className="a-grid-2">
              {section.fields.map((field) => {
                const value = t(active.id, field.key);
                const id = `f-${field.key.replace(/[^a-z0-9]/gi, "-")}`;
                const wide = field.type === "textarea" || field.type === "long";
                return (
                  <div className={`a-field${wide ? " a-field--full" : ""}`} key={field.key} style={wide ? { gridColumn: "1 / -1" } : undefined}>
                    <label htmlFor={id}>{field.label}</label>
                    {field.type === "text" || !field.type ? (
                      <input id={id} name={`f_${field.key}`} type="text" defaultValue={value} />
                    ) : (
                      <textarea
                        id={id}
                        name={`f_${field.key}`}
                        defaultValue={value}
                        className={field.type === "long" ? "tall" : undefined}
                        rows={field.type === "long" ? 14 : 4}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <div className="a-actions a-actions--sticky">
          <button className="a-btn a-btn--primary" type="submit">
            Speichern
          </button>
        </div>
      </form>
    </>
  );
}
