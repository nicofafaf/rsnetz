import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center bg-void py-24">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <p className="eyebrow">Fehler 404</p>
        <h1 className="mt-4 font-display text-5xl font-semibold uppercase leading-[0.95] text-bone sm:text-6xl">
          Diese Seite gibt es <span className="text-accent">nicht.</span>
        </h1>
        <p className="mt-6 max-w-xl text-base font-light leading-relaxed text-ash">
          Die Adresse ist falsch oder die Seite wurde verschoben.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="btn-arrow inline-flex items-center gap-2 bg-accent px-7 py-3.5 pr-9 font-display text-sm font-semibold uppercase tracking-wide text-void hover:bg-accent-l"
          >
            Zur Startseite
          </Link>
          <Link
            href="/#kontakt"
            className="inline-flex items-center gap-2 border border-mist px-7 py-3.5 font-display text-sm font-semibold uppercase tracking-wide text-bone hover:border-accent hover:text-accent"
          >
            Kontakt
          </Link>
        </div>
      </div>
    </main>
  );
}
