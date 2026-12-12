export type FieldType = "text" | "textarea" | "long";

export type Field = {
  key: string;
  label: string;
  type?: FieldType;
  value: string;
};

export type Section = { label: string; fields: Field[] };
export type PageDef = { id: string; label: string; sections: Section[] };

export const PAGES: PageDef[] = [
  {
    id: "global",
    label: "Allgemein",
    sections: [
      {
        label: "Vorteile",
        fields: [
          { key: "claim1.title", label: "Vorteil 1 – Titel", value: "Fachkompetenz" },
          {
            key: "claim1.text",
            label: "Vorteil 1 – Text",
            type: "textarea",
            value: "Unser erfahrenes Team sorgt für eine professionelle und normgerechte Montage.",
          },
          { key: "claim2.title", label: "Vorteil 2 – Titel", value: "Individuelle Lösungen" },
          {
            key: "claim2.text",
            label: "Vorteil 2 – Text",
            type: "textarea",
            value: "Wir passen unsere Leistungen genau an Ihre Anforderungen an.",
          },
          { key: "claim3.title", label: "Vorteil 3 – Titel", value: "Zuverlässigkeit" },
          {
            key: "claim3.text",
            label: "Vorteil 3 – Text",
            type: "textarea",
            value: "Wir garantieren termingerechte Ausführung und höchste Qualität.",
          },
          { key: "claim4.title", label: "Vorteil 4 – Titel", value: "Kundenorientierung" },
          {
            key: "claim4.text",
            label: "Vorteil 4 – Text",
            type: "textarea",
            value: "Ihre Sicherheit und Zufriedenheit stehen für uns an erster Stelle.",
          },
        ],
      },
    ],
  },
  {
    id: "start",
    label: "Start",
    sections: [
      {
        label: "Hero",
        fields: [
          { key: "hero.kicker", label: "Kicker", value: "Sicherheitsnetze & Netzmontage" },
          { key: "hero.title1", label: "Überschrift 1", value: "Professionelle Netzmontage" },
          { key: "hero.title2", label: "Überschrift 2", value: "für maximale Sicherheit" },
          {
            key: "hero.lead",
            label: "Untertitel",
            type: "textarea",
            value:
              "Auffangnetze. Fassadenschutz. Industriekletterer. Wir montieren — schnell, zuverlässig, deutschlandweit.",
          },
          { key: "hero.cta1", label: "Button", value: "Jetzt Angebot anfordern" },
          { key: "hero.trust1", label: "Trust 1", value: "Geprüft nach EN 1263" },
          { key: "hero.trust2", label: "Trust 2", value: "Deutschlandweit" },
          { key: "hero.trust3", label: "Trust 3", value: "24/7 erreichbar" },
        ],
      },
      {
        label: "Zahlenleiste",
        fields: [
          { key: "stats.value1", label: "Wert 1", value: "1.200+" },
          { key: "stats.label1", label: "Bezeichnung 1", value: "Durchgeführte Projekte" },
          { key: "stats.value2", label: "Wert 2", value: "100%" },
          { key: "stats.label2", label: "Bezeichnung 2", value: "Deutschlandweit" },
          { key: "stats.value3", label: "Wert 3", value: "24/7" },
          { key: "stats.label3", label: "Bezeichnung 3", value: "Erreichbar" },
          { key: "stats.value4", label: "Wert 4", value: "10+" },
          { key: "stats.label4", label: "Bezeichnung 4", value: "Jahre Erfahrung" },
        ],
      },
      {
        label: "Leistungen",
        fields: [
          { key: "services.kicker", label: "Kicker", value: "Unsere Leistungen" },
          { key: "services.title", label: "Überschrift", value: "Was wir" },
          { key: "services.titleAccent", label: "Überschrift – Akzent", value: "montieren." },
          {
            key: "services.text",
            label: "Text",
            type: "textarea",
            value:
              "Von der Baustelle bis zur Fassade — acht Kompetenzfelder, ein Anspruch: maximale Sicherheit, sauber ausgeführt.",
          },
        ],
      },
      {
        label: "Netz-Finder",
        fields: [
          { key: "finder.kicker", label: "Kicker", value: "Beratung & Planung" },
          { key: "finder.title", label: "Überschrift", value: "Das richtige Netz —" },
          { key: "finder.titleAccent", label: "Überschrift – Akzent", value: "in 30 Sekunden." },
          {
            key: "finder.text1",
            label: "Text 1",
            type: "textarea",
            value:
              "Sagen Sie uns einfach, was Sie sichern möchten — wir zeigen Ihnen sofort die passende Lösung und ein echtes Projektbeispiel aus unserer Praxis.",
          },
          {
            key: "finder.text2",
            label: "Text 2",
            type: "textarea",
            value:
              "Kein langes Suchen, kein Fachchinesisch. Ein Klick genügt — und Sie sehen, welches Netz zu Ihrem Vorhaben passt. Direkt mit Foto und Angebots-Anfrage.",
          },
          { key: "finder.badge", label: "Badge", value: "In 30 Sek." },
          { key: "finder.question", label: "Frage", value: "Was möchten Sie sichern?" },
          { key: "finder.cta", label: "Button", value: "Passendes Angebot anfragen" },
        ],
      },
      {
        label: "Über uns",
        fields: [
          { key: "about.kicker", label: "Kicker", value: "Über uns" },
          { key: "about.title", label: "Überschrift", value: "Ihr Experte für" },
          { key: "about.titleAccent", label: "Überschrift – Akzent", value: "Sicherheitsnetze." },
          {
            key: "about.text",
            label: "Text",
            type: "textarea",
            value:
              "RS Netzmontagen ist Ihr zuverlässiger Partner für die Installation von Auffangnetzen, Sicherheitsnetzen, Fassadenschutznetzen und Staubschutznetzen. Mit langjähriger Erfahrung, modernster Technik und Unterstützung durch Industriekletterer sorgen wir für höchste Sicherheits- und Qualitätsstandards auf Baustellen, Dächern und Fassaden.",
          },
        ],
      },
      {
        label: "Referenzen",
        fields: [
          { key: "references.kicker", label: "Kicker", value: "Referenzen" },
          { key: "references.title", label: "Überschrift", value: "Projekte in" },
          { key: "references.titleAccent", label: "Überschrift – Akzent", value: "der Höhe." },
          {
            key: "references.text",
            label: "Text",
            type: "textarea",
            value:
              "Ein Auszug aus über 1.200 abgeschlossenen Montagen — von der Einzelhalle bis zum Großprojekt, deutschlandweit.",
          },
        ],
      },
      {
        label: "Kontakt",
        fields: [
          { key: "contact.kicker", label: "Kicker", value: "Kontakt" },
          { key: "contact.title", label: "Überschrift", value: "Projekt" },
          { key: "contact.titleAccent", label: "Überschrift – Akzent", value: "anfragen." },
          {
            key: "contact.text",
            label: "Text",
            type: "textarea",
            value:
              "Beschreiben Sie Ihr Vorhaben — wir melden uns mit einer ehrlichen Einschätzung und einem konkreten Angebot.",
          },
        ],
      },
      {
        label: "SEO",
        fields: [
          {
            key: "meta.title",
            label: "SEO-Titel",
            value: "RS Netzmontagen – Sicherheitsnetze & Auffangnetze Heilbronn",
          },
          {
            key: "meta.description",
            label: "SEO-Beschreibung",
            type: "textarea",
            value:
              "RS Netzmontagen aus Heilbronn: Professionelle Netzmontage deutschlandweit. Auffangnetze, Sicherheitsnetze, Dachrandsicherung, Fassaden- & Staubschutznetze. Industriekletterer. Jetzt Angebot anfordern: +49 176 32240165",
          },
        ],
      },
    ],
  },
  {
    id: "ueber-uns",
    label: "Über uns",
    sections: [
      {
        label: "Hero",
        fields: [
          { key: "hero.kicker", label: "Kicker", value: "Über uns" },
          { key: "hero.title", label: "Überschrift", value: "Ihr Experte für" },
          {
            key: "hero.titleAccent",
            label: "Überschrift – Akzent",
            value: "Auffang- & Sicherheitsnetze",
          },
          {
            key: "hero.lead",
            label: "Untertitel",
            type: "textarea",
            value:
              "RS Netzmontagen ist Ihr zuverlässiger Partner für die Installation von Auffangnetzen, Sicherheitsnetzen, Fassadenschutznetzen und Staubschutznetzen. Mit langjähriger Erfahrung, modernster Technik und Unterstützung durch Industriekletterer sorgen wir für höchste Sicherheits- und Qualitätsstandards auf Baustellen, Dächern und Fassaden.",
          },
        ],
      },
      {
        label: "Text",
        fields: [
          { key: "body.title", label: "Überschrift", value: "Mehr als 10 Jahre" },
          { key: "body.titleAccent", label: "Überschrift – Akzent", value: "Erfahrung" },
          {
            key: "body.text",
            label: "Text",
            type: "long",
            value:
              "Nutzen Sie unsere mehr als 10-jährige Erfahrung sowie unsere professionelle und zuverlässige Arbeitsweise.\n\nPersonenauffangnetze als Absturzsicherung haben sich europaweit seit vielen Jahren bewährt und gelten heute als anerkannter Stand der Technik. Die europäische Norm EN 1263-1 und EN 1263-2 wurde vollständig in die nationalen BG-Regeln (DGUV 101-011) integriert.\n\nSeit über 10 Jahren sind wir aktiv in den nationalen Arbeitsgruppen und Fachausschüssen tätig. Unsere seilunterstützte Arbeitsplatzpositionierung stellt eine flexible, effiziente Alternative zu schweren Zugangstechniken wie Gerüsten oder Hebebühnen dar.",
          },
        ],
      },
      {
        label: "Abschluss",
        fields: [
          { key: "why.kicker", label: "Kicker", value: "Warum RS Netz" },
          {
            key: "why.title",
            label: "Überschrift",
            value: "Darauf können Sie sich verlassen",
          },
          { key: "cta.title", label: "CTA – Überschrift", value: "Bereit für Ihr Projekt?" },
          {
            key: "cta.text",
            label: "CTA – Text",
            value: "24/7 Erreichbar · +49 176 32240165",
          },
          { key: "cta.button", label: "CTA – Button", value: "Jetzt Angebot anfordern" },
        ],
      },
      {
        label: "SEO",
        fields: [
          {
            key: "meta.title",
            label: "SEO-Titel",
            value: "Über Uns – Netzmontage aus Heilbronn | RS Netzmontagen",
          },
          {
            key: "meta.description",
            label: "SEO-Beschreibung",
            type: "textarea",
            value:
              "Seit über 10 Jahren Auffangnetze, Sicherheitsnetze und Fassadenschutz aus Heilbronn. EN 1263, DGUV 101-011, Industriekletterer, deutschlandweit im Einsatz.",
          },
        ],
      },
    ],
  },
  {
    id: "leistungen",
    label: "Leistungen",
    sections: [
      {
        label: "Seite",
        fields: [
          { key: "hero.kicker", label: "Kicker", value: "Leistungen" },
          { key: "hero.title", label: "Überschrift", value: "Was wir" },
          { key: "hero.titleAccent", label: "Überschrift – Akzent", value: "montieren." },
          {
            key: "hero.lead",
            label: "Untertitel",
            type: "textarea",
            value:
              "Von der Baustelle bis zur Fassade — acht Kompetenzfelder, ein Anspruch: maximale Sicherheit, sauber ausgeführt.",
          },
          { key: "detail.cta", label: "Button", value: "Details ansehen" },
          { key: "detail.back", label: "Zurück-Link", value: "Alle Leistungen" },
          { key: "detail.other", label: "Weitere Leistungen", value: "Weitere Leistungen" },
          { key: "detail.request", label: "Anfrage-Button", value: "Jetzt Angebot anfordern" },
        ],
      },
      {
        label: "SEO",
        fields: [
          {
            key: "meta.title",
            label: "SEO-Titel",
            value: "Leistungen – Auffangnetze, Fassadenschutz, Industriekletterer | RS Netzmontagen",
          },
          {
            key: "meta.description",
            label: "SEO-Beschreibung",
            type: "textarea",
            value:
              "Auffangnetze, Sicherheitsnetze, Fassadenschutz, Vogelschutznetze, Lichtbandmontage und Arbeitsplattformnetze aus Heilbronn. Normgerecht montiert.",
          },
        ],
      },
    ],
  },
  {
    id: "referenzen",
    label: "Referenzen",
    sections: [
      {
        label: "Seite",
        fields: [
          { key: "hero.kicker", label: "Kicker", value: "Referenzen" },
          { key: "hero.title", label: "Überschrift", value: "Unsere" },
          { key: "hero.titleAccent", label: "Überschrift – Akzent", value: "Projekte" },
          {
            key: "hero.lead",
            label: "Untertitel",
            type: "textarea",
            value:
              "Über 1.200 abgeschlossene Montagen — von der einzelnen Halle bis zum Großprojekt. Ein Auszug aus unserer Arbeit in der Höhe.",
          },
          { key: "section.kicker", label: "Kicker", value: "Referenzen" },
          { key: "section.title", label: "Überschrift", value: "Projekte in" },
          { key: "section.titleAccent", label: "Überschrift – Akzent", value: "der Höhe." },
          {
            key: "section.text",
            label: "Text",
            type: "textarea",
            value:
              "Ein Auszug aus über 1.200 abgeschlossenen Montagen — von der Einzelhalle bis zum Großprojekt, deutschlandweit.",
          },
          { key: "filter.all", label: "Filter – Alle", value: "Alle" },
          { key: "empty", label: "Leerer Zustand", value: "Keine Projekte in dieser Kategorie." },
        ],
      },
      {
        label: "SEO",
        fields: [
          {
            key: "meta.title",
            label: "SEO-Titel",
            value: "Referenzen – Netzmontage-Projekte | RS Netzmontagen",
          },
          {
            key: "meta.description",
            label: "SEO-Beschreibung",
            type: "textarea",
            value:
              "Auszug aus über 1.200 Montagen: Auffangnetze, Fassadenschutz, Dach- und Hallensicherung, Neubau und Lichtbandsicherung in ganz Deutschland.",
          },
        ],
      },
    ],
  },
  {
    id: "kontakt",
    label: "Kontakt",
    sections: [
      {
        label: "Seite",
        fields: [
          { key: "hero.kicker", label: "Kicker", value: "Kontakt" },
          { key: "hero.title", label: "Überschrift", value: "Projekt" },
          { key: "hero.titleAccent", label: "Überschrift – Akzent", value: "anfragen." },
          {
            key: "hero.lead",
            label: "Untertitel",
            type: "textarea",
            value:
              "Beschreiben Sie Ihr Vorhaben — wir melden uns mit einer ehrlichen Einschätzung und einem konkreten Angebot.",
          },
          {
            key: "form.success",
            label: "Bestätigung",
            type: "textarea",
            value: "Danke. Ihre Anfrage ist angekommen. Wir melden uns bei Ihnen.",
          },
          {
            key: "form.error",
            label: "Fehlermeldung",
            value: "Bitte prüfen Sie die markierten Felder.",
          },
          {
            key: "form.privacy",
            label: "Datenschutz-Hinweis",
            type: "textarea",
            value:
              "Ich bin damit einverstanden, dass diese Website meine eingereichten Informationen speichert, damit sie auf meine Anfrage antworten können.",
          },
        ],
      },
      {
        label: "SEO",
        fields: [
          {
            key: "meta.title",
            label: "SEO-Titel",
            value: "Kontakt – Netzmontage Heilbronn anfragen | RS Netzmontagen",
          },
          {
            key: "meta.description",
            label: "SEO-Beschreibung",
            type: "textarea",
            value:
              "Sicherheitsnetze und Auffangnetze anfragen: RS Netzmontagen, Gartenstraße 78/1, 74076 Heilbronn. Telefon +49 176 32240165, 24/7 erreichbar.",
          },
        ],
      },
    ],
  },
  {
    id: "impressum",
    label: "Impressum",
    sections: [
      {
        label: "Seite",
        fields: [
          { key: "hero.kicker", label: "Kicker", value: "Rechtliches" },
          { key: "hero.title", label: "Überschrift", value: "Impressum" },
          {
            key: "body.text",
            label: "Text",
            type: "long",
            value:
              "## Angaben gemäß § 5 TMG\nRS Netzmontagen\nInhaber: Ramiz Selmani\nGartenstraße 78/1\n74076 Heilbronn\n\n## Kontakt\nTelefon: +49 176 32240165\nE-Mail: ramiz.selmani@gmx.de\n\n## Verantwortlich für den Inhalt\nRamiz Selmani, RS Netzmontagen, Gartenstraße 78/1, 74076 Heilbronn\n\n## Haftungsausschluss\nDie Inhalte dieser Seiten wurden mit größter Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte können wir jedoch keine Gewähr übernehmen. Als Diensteanbieter sind wir gemäß § 7 Abs. 1 TMG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich.",
          },
        ],
      },
      {
        label: "SEO",
        fields: [
          { key: "meta.title", label: "SEO-Titel", value: "Impressum | RS Netzmontagen" },
          {
            key: "meta.description",
            label: "SEO-Beschreibung",
            type: "textarea",
            value: "Impressum der RS Netzmontagen, Ramiz Selmani, Gartenstraße 78/1, 74076 Heilbronn.",
          },
        ],
      },
    ],
  },
  {
    id: "datenschutz",
    label: "Datenschutz",
    sections: [
      {
        label: "Seite",
        fields: [
          { key: "hero.kicker", label: "Kicker", value: "Rechtliches" },
          { key: "hero.title", label: "Überschrift", value: "Datenschutz" },
          { key: "stand", label: "Stand", value: "Stand: Dezember 2026 · DSGVO · TTDSG · TMG" },
          {
            key: "body.text",
            label: "Text",
            type: "long",
            value:
              "## 1. Verantwortlicher\nRS Netzmontagen\nInhaber: Ramiz Selmani\nGartenstraße 78/1\n74076 Heilbronn\n\nTelefon: +49 176 32240165\nE-Mail: ramiz.selmani@gmx.de\n\n## 2. Übersicht der Verarbeitungen\nAuf dieser Website verarbeiten wir personenbezogene Daten nur, soweit das für den Betrieb der Seite, die Beantwortung Ihrer Anfragen oder – nach Einwilligung – für optionale Analysezwecke erforderlich ist.\n\n## 3. Hosting\nDiese Website läuft auf einem eigenen Server. Beim Aufruf werden technisch notwendige Verbindungsdaten (z. B. IP-Adresse, Zeitstempel, angeforderte Datei, Browser-Informationen) in Server-Logfiles verarbeitet. Die Verarbeitung erfolgt zur Bereitstellung und Absicherung der Website (Art. 6 Abs. 1 lit. f DSGVO). Die Logfiles werden nach 14 Tagen gelöscht.\n\n## 4. Cookies & Einwilligung\nBeim ersten Besuch erscheint ein Cookie-Hinweis. Technisch notwendige Speichervorgänge (z. B. Ihre Consent-Entscheidung in localStorage) sind ohne Einwilligung zulässig (§ 25 Abs. 2 TTDSG / Art. 6 Abs. 1 lit. f DSGVO). Optionale Analyse-Cookies bzw. Analyse-Skripte werden nur geladen, wenn Sie ausdrücklich zustimmen (Art. 6 Abs. 1 lit. a DSGVO / § 25 Abs. 1 TTDSG).\n\nSie können Ihre Entscheidung jederzeit über den Link „Cookie-Einstellungen“ im Seitenfuß ändern. Alternativ löschen Sie in Ihrem Browser den lokalen Speicher für rsnetz.info – der Banner erscheint dann erneut.\n\n## 5. Kontaktformular & E-Mail\nWenn Sie uns über das Kontaktformular oder per E-Mail kontaktieren, speichern wir Ihre Angaben (Name, E-Mail, optional Telefon/Ort, Nachricht) zur Bearbeitung der Anfrage und für Anschlussfragen. Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen) bzw. Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der Beantwortung). Der Versand kann über den E-Mail-Dienst Resend erfolgen. Die Daten werden gelöscht, wenn sie für den Zweck nicht mehr erforderlich sind und keine gesetzlichen Aufbewahrungspflichten entgegenstehen.\n\n## 6. WhatsApp-Button\nÜber den WhatsApp-Button können Sie uns direkt schreiben. Beim Klick werden Sie zu WhatsApp (Meta Platforms) weitergeleitet. Dabei gelten die Datenschutzbestimmungen von WhatsApp/Meta. Wir selbst speichern durch den Button-Klick keine zusätzlichen Analyse-Daten.\n\n## 7. Tracking / Analyse\nWir setzen derzeit kein Marketing- oder Analyse-Tracking ohne Ihre ausdrückliche Einwilligung ein. Falls Analyse-Tools später aktiviert werden, geschieht das nur nach Ihrer Zustimmung im Cookie-Banner.\n\n## 8. Ihre Rechte\nSie haben nach der DSGVO insbesondere folgende Rechte: Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) sowie Widerspruch gegen Verarbeitungen auf Basis berechtigter Interessen (Art. 21). Bei Einwilligungen können Sie diese jederzeit mit Wirkung für die Zukunft widerrufen.\n\nZur Ausübung Ihrer Rechte genügt eine formlose Mitteilung an ramiz.selmani@gmx.de. Außerdem haben Sie das Recht, Beschwerde bei einer Aufsichtsbehörde einzulegen (in Baden-Württemberg: Der Landesbeauftragte für den Datenschutz und die Informationsfreiheit).\n\n## 9. SSL-/TLS-Verschlüsselung\nDiese Seite nutzt HTTPS. Dadurch werden Daten zwischen Ihrem Browser und unserem Server verschlüsselt übertragen.",
          },
        ],
      },
      {
        label: "SEO",
        fields: [
          { key: "meta.title", label: "SEO-Titel", value: "Datenschutz | RS Netzmontagen" },
          {
            key: "meta.description",
            label: "SEO-Beschreibung",
            type: "textarea",
            value: "Datenschutzerklärung der RS Netzmontagen: Hosting, Kontaktformular, Cookies, Rechte.",
          },
        ],
      },
    ],
  },
];

export const PAGE_IDS = PAGES.map((p) => p.id);

export const DEFAULTS: Record<string, Record<string, string>> = Object.fromEntries(
  PAGES.map((page) => [
    page.id,
    Object.fromEntries(page.sections.flatMap((s) => s.fields.map((f) => [f.key, f.value]))),
  ])
);

export function defaultText(page: string, key: string): string {
  return DEFAULTS[page]?.[key] ?? "";
}

export function fieldList(page: string): Field[] {
  return PAGES.find((p) => p.id === page)?.sections.flatMap((s) => s.fields) ?? [];
}
