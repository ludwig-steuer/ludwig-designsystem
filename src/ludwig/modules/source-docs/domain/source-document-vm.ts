/**
 * # Der Beleg, wie er angezeigt wird
 *
 * Das Anzeigemodell der Beleg-Familie. Es lag bis 2026-09-07 nur im
 * Design-System (`SourceDocument.tsx`) — solange es dort wohnt, kann die App
 * es nicht als Vertrag lesen, und jede Abweichung fällt erst beim Einbau auf
 * (L-93). Jetzt steht es hier und wird gespiegelt; dieselbe Bewegung wie bei
 * `InboxEntry`.
 *
 * Was hier **nicht** hingehört: alles, was nur die Rechnung hat. Der Beleg ist
 * der Supertyp — Positionen, Steuerschlüssel und Buchungsvorschlag hängen am
 * Subtyp und haben ihre eigenen Modelle.
 *
 * Keine Laufzeit, keine UI: die Datei ist spiegelbar.
 */
import type { ContractBookingFact } from "@/ludwig/modules/contracts";
import type { Currency } from "@/ludwig/shared/money";
import type { SourceDocDoneVia, SourceDocReviewReason, SourceDocStatus } from "./source-doc-status";
import type { DocCategory, DocDirection, SourceDocType } from "./document-form-mapping";

/* ── Die Fakten der Ausprägung ────────────────────────────────────────────
   L-208: bis 2026-09-08 stand hier die Rechnungs-Hälfte mit vier Feldern,
   während das Design-System die vollständige Vereinigung selbst führte — zwei
   Wahrheiten über denselben Wert. Der Wortlaut unten ist der des Sets,
   unverändert übernommen; das Set löscht seine Kopie beim nächsten Spiegel.

   Die Regel dahinter, aus dem Entitätsprofil: die Reihenfolge der Datenpunkte
   ist für jede Belegart dieselbe; welches Feld einen Rang füllt, entscheidet
   die Ausprägung. Zwei Einträge und nur zwei — Rechnung und Vertrag sind die
   Belegarten mit eigenen Feldern. Kontoauszug, Kreditkartenabrechnung und
   Reisekostenabrechnung bekommen bewusst keine: sie sind Behälter, ihre
   Struktur lebt am Import-Stapel und an ihren Kindern. */

/**
 * The subtype row of a document, as far as the family reads it. The caller
 * sets it **when the row exists** — whether it is shown is decided here.
 */
export type SourceDocumentDetail =
  | {
      kind: "invoice";
      /** `invoice_number` — rank 5, read digit by digit. */
      number?: string | null;
      /** `invoice_total_value` — rank 3. */
      gross?: number | null;
      currency?: Currency | null;
      /* Only the block of the specialization shows these (0076). */
      /** `subtotal_value` and `tax_total_value`. */
      net?: number | null;
      vat?: number | null;
      dueDate?: string | null;
      /** `payment_term` — „30 Tage netto", as extracted. */
      paymentTerm?: string | null;
      /** `service_period` — a period as one string, not two dates. */
      servicePeriod?: string | null;
      /**
       * `paid_at`. The **date**, not `payment_status`: that column has neither
       * a registry axis nor an enum, and a raw state without a word would be a
       * local label map (finding, reported with 0076).
       */
      paidAt?: string | null;
      /** `vendor_ust_id` — the issuer's VAT id, read digit by digit. */
      issuerVatId?: string | null;
      /** FX: only ever set on a document that was not issued in euros. */
      originalCurrency?: string | null;
      originalGross?: number | null;
    }
  | {
      kind: "contract";
      /** `contract_subject` — rank 5, a sentence, not a number. */
      subject?: string | null;
      /** `primary_amount` — rank 3. */
      amount?: number | null;
      currency?: Currency | null;
      /** `contract_type`, label through `contractTypeLabel()`. */
      contractType?: string | null;
      /* Only the block of the specialization shows these (0076). */
      startDate?: string | null;
      endDate?: string | null;
      durationMonths?: number | null;
      /** No end date **and** open-ended are two different statements. */
      isOpenEnded?: boolean;
      /** `booking_facts_json` — what the contract means for booking, with provenance. */
      bookingFacts?: readonly ContractBookingFact[];
    };

export interface SourceDocumentVM {
  id: string;
  /**
   * `client_source_docs.short_ref`, „D-0412": per client, never reused, NOT
   * NULL in the database. Optional here until the app's mapper fills it
   * (0284, finding L-391); without it every form stays as it was.
   */
  shortRef?: string | null;
  /** F639 (L-378): Kurztitel eines Belegs ohne Rechnungsauslese — gesetzt ist er der Name (`belegAnzeigename`). */
  title?: string | null;
  /**
   * NOT NULL und bei **jeder** Belegart gefüllt — deshalb hier Pflicht: der
   * Dateiname ist der letzte Rückfall der Kennung und der einzige Anker, den
   * ein Nicht-Rechnungsbeleg immer hat.
   */
  fileName: string;
  /**
   * Der Diskriminator. Beim Lesen sieben Werte — die TypeScript-Union
   * beschreibt, was *geschrieben* wird, der DB-CHECK kennt mehr.
   */
  sourceDocType?: SourceDocType | "declaration" | null;
  /** Rückfall des Labels: bei `other`/NULL gewinnt die Belegform. */
  classDocumentForm?: string | null;
  /** Der Gegenpart. Je nach Belegart 50–95 % gefüllt — ohne ihn führt der Dateiname. */
  counterparty?: string | null;
  detail?: SourceDocumentDetail | null;
  /** ISO-Tag. NULL bleibt NULL — nie der Upload-Tag (GLOSSARY). */
  documentDate?: string | null;
  /**
   * NOT NULL. Eingang beim Mandanten — Perioden-Achse der Belegliste. Default
   * ist der Upload-Tag; Intake und Agent (`document_update`) setzen ihn.
   */
  receivedDate: string;
  /**
   * „Ludwig-Eingang": wann die Datei in Ludwig hochgeladen wurde. Setzt nur
   * Ludwig, nichts überschreibt ihn — getrennt vom `receivedDate`.
   */
  uploadedAt?: string | null;
  /** Gesetzt genau bei `status='done'` (F289). */
  doneAt?: string | null;
  /** Warum er erledigt ist — Achse `document_done_via` (F289). */
  doneVia?: SourceDocDoneVia | null;
  /** Freitext neben dem Abzeichen, in dessen Tooltip. */
  doneReason?: string | null;
  /** Achse `beleg_kategorie`. NULL zeigt **nichts**, nie „unklassifiziert". */
  docCategory?: DocCategory | null;
  /** Achse `beleg_richtung`. NULL heißt „nicht anwendbar" — kein Abzeichen. */
  docDirection?: DocDirection | null;
  /** Nur zeigen, wenn **≠ `original`**: 83 % sind es, und der Normalfall ist keine Nachricht. */
  classDocumentKind?: string | null;
  /** Achse `dokumentgruppe`, nur an einem Sammelbeleg gesetzt. */
  collectionKind?: string | null;
  /**
   * `client_source_docs.status`, Achse `document_status` — der eine Zustand,
   * den **jede** Belegart trägt (F289, belege.md R14).
   */
  status?: SourceDocStatus | null;
  /** In `agent_review`/`human_review`: woran es hängt (Achse `document_review_reason`). */
  reviewReason?: SourceDocReviewReason | null;
  /**
   * Wie sicher die Einordnung ist: `class_confidence`, ein Anteil zwischen 0
   * und 1 — **eine Zahl, kein Achsenwert**. Die Achse `konfidenz` sieht
   * passend aus und ist es nicht: sie gehört dem Buchungsvorschlag, und ihr
   * „Bitte Konto und Steuerschlüssel prüfen" ist keine Antwort auf eine
   * Klassifikation. Bis es eine eigene Achse gibt, zeigt die Spalte den
   * Anteil als Prozent.
   */
  classConfidence?: number | null;
  /**
   * Dateigröße in Bytes. Sie zählt an genau einer Stelle: über
   * `MAX_UPLOAD_MB` (25 MB, `files/domain/upload-limits.ts`) scheitert die Übergabe.
   */
  byteSize?: number | null;

  // — 2026-09-08 ergänzt (L-216, L-217) —

  /**
   * Seitenbereich im Original, z. B. `"5-7"` — nur an einem Beleg, der aus
   * einem Sammel-PDF getrennt wurde (20 %).
   *
   * Eine **eigene Angabe**, kein Dateiname: bis heute setzte die Belegseite
   * „Seiten 5–7" als `fileName`, weil das Modell keinen Platz dafür hatte.
   * `fileName` und `receivedDate` bleiben Pflicht — der Teilbeleg trägt Datei
   * und Eingang seines Originals, und das ist wahr und für die Spur nützlich.
   */
  splitPageRange?: string | null;
  /**
   * Das Zahlungskonto, auf das ein Kontoauszug importiert wurde — und nur dort
   * gefüllt (L-266). Container-Belegarten (Kontoauszug, Kreditkarten-
   * abrechnung, Reisekostenabrechnung) haben keine eigenen Felder; **das** ist
   * ihr Fakt, und ohne ihn blieb ihre Fakten-Spalte leer.
   *
   * `null` heißt „nicht importiert", nicht „kein Konto": die Verbindung ist
   * die Kante `client_bank_import_batches.source_doc_id` (F324), und wo kein
   * Import ist, ist auch kein Konto.
   */
  paymentAccount?: {
    id: string;
    /** Fertige Beschriftung, Name mit IBAN wo es eine gibt. */
    label: string;
    iban: string | null;
  } | null;

  /**
   * Das Sammel-PDF, aus dem er stammt. Teilbeleg ist eine **Beziehung**,
   * keine Belegart: ein `kind: "part"` müsste jede Stelle anfassen, die über
   * Belegarten entscheidet, und würde dabei nichts erklären, was diese eine
   * Kante nicht sagt.
   */
  parentSourceDocId?: string | null;
  /**
   * Wann die Einordnung von Hand korrigiert wurde (3 %). Gesetzt heißt: ein
   * Mensch hat widersprochen — was der Classifier sagt, gilt hier nicht mehr.
   */
  classOverriddenAt?: string | null;
  /**
   * Die DATEV-Ablage des Belegs (65 %): Ablagesystem, Ordner und Id. Drei
   * Felder, weil DATEV sie getrennt führt — `document_link` und
   * `document_system` sind beim Schreiben zwei Dinge.
   */
  datevRefSystem?: string | null;
  datevRefFolder?: string | null;
  datevRefId?: string | null;

  // — 2026-09-28 ergänzt (L-207, F324) —

  /**
   * Ob die Rechnungszeile existiert — entscheidet mit der Hänger-Liste die
   * Achse `document_stuck`.
   */
  hasInvoiceRow?: boolean;
  /** Anzeigeform `SV-…`, vom Aufrufer über `formatCaseNumber()` aufgelöst. */
  caseNumber?: string | null;
}

/* ── Vom Datensatz zum Anzeigemodell ──────────────────────────────────────
   Das Modell stand seit 2026-09-07 als Vertrag da, und niemand erzeugte es:
   die Belegliste baute ihre neun Zellen weiter aus Rohfeldern zusammen. Die
   Kaskaden — welcher Name der Gegenpart ist, welche Kennung führt — liefen
   dabei je Liste noch einmal von vorn (L-36).

   Die Eingaben sind bewusst strukturell getippt und nicht aus
   `modules/invoices` bzw. `infrastructure/` importiert: die Datei bleibt so
   ohne Modul-Abhängigkeit und damit spiegelbar.

   Die Mapper setzen `caseNumber` (fertig formatiert hereingereicht) und
   `hasInvoiceRow` (aus `invoiceId`). Was sie NICHT setzen: `href`,
   `caseHref` und `detail`. Die ersten beiden sind Wege durch die Oberfläche
   und haben in einem Domänenmodell nichts verloren — und `detail` kennt nur
   der Aufrufer: ob die Subtyp-Zeile existiert, steht nicht im Supertyp. Er
   legt sie beim Übergeben dazu. */

/**
 * Eine Zeile der Belegliste des Jahres.
 *
 * `documentCounterparty()` läuft bewusst **vor** dieser Funktion, nicht in
 * ihr: die Kaskade lebt in ihrer eigenen Datei, der Aufrufer reicht das
 * Ergebnis herein. So bleibt dieses Modul frei von jeder Ableitung und die
 * Regel an ihrem einen Ort.
 */
export function sourceDocumentFromListRow(row: {
  sourceDocId: string | null;
  invoiceId: string | null;
  title?: string | null;
  sourceDocType?: string | null;
  fileName: string | null;
  /** Fertig aufgelöst — `documentCounterparty()` beim Aufrufer. */
  counterparty: string | null;
  /** Fertig formatiert — `formatCaseNumber()` beim Aufrufer. */
  caseNumber: string | null;
  invoiceDate: string | null;
  receivedDate: string | null;
  uploadedAt?: string | null;
  docCategory?: string | null;
  docDirection?: string | null;
  documentForm?: string | null;
  documentKind?: string | null;
  documentStatus?: SourceDocStatus | null;
  reviewReason?: SourceDocReviewReason | null;
  doneAt?: string | null;
  doneReason?: string | null;
  doneVia?: SourceDocDoneVia | null;
}): Omit<SourceDocumentVM, "detail"> {
  return {
    id: row.sourceDocId ?? row.invoiceId ?? "",
    title: row.title ?? null,
    // NOT NULL in der Datenbank; die Listenzeile lässt es trotzdem `null` zu,
    // weil sie über einen LEFT JOIN kommt. Leer heißt hier „kein Rückfall" —
    // die Kennung fällt dann auf die Kurz-Id.
    fileName: row.fileName ?? "",
    sourceDocType: (row.sourceDocType as SourceDocumentVM["sourceDocType"]) ?? null,
    classDocumentForm: row.documentForm ?? null,
    counterparty: row.counterparty,
    documentDate: row.invoiceDate,
    // Der Perioden-Anker. Fehlt er, gehört der Beleg in einen der beiden
    // Hänger-Reiter — dort führt ohnehin die Datei.
    receivedDate: row.receivedDate ?? "",
    uploadedAt: row.uploadedAt ?? null,
    doneAt: row.doneAt ?? null,
    doneReason: row.doneReason ?? null,
    doneVia: row.doneVia ?? null,
    docCategory: (row.docCategory as SourceDocumentVM["docCategory"]) ?? null,
    docDirection: (row.docDirection as SourceDocumentVM["docDirection"]) ?? null,
    classDocumentKind: row.documentKind ?? null,
    status: row.documentStatus ?? null,
    reviewReason: row.reviewReason ?? null,
    caseNumber: row.caseNumber,
    hasInvoiceRow: row.invoiceId != null,
  };
}

/**
 * Der Beleg der Detailseite (Basis-Datensatz des Typ-Dispatch).
 *
 * Er trägt mehr als eine Listenzeile: die Zusammenfassungen des Classifiers,
 * die Konfidenz, den Gruppentyp. Was er NICHT trägt, ist der Betrag — der
 * hängt an der Rechnungszeile und kommt über `detail` dazu.
 */
export function sourceDocumentFromDispatch(doc: {
  sourceDocId: string;
  title?: string | null;
  fileName: string | null;
  sourceDocType: string | null;
  classDocumentForm: string | null;
  classDocumentKind: string | null;
  collectionKind: string | null;
  docCategory: string | null;
  /** Fertig aufgelöst — `documentCounterparty()` beim Aufrufer. */
  counterparty: string | null;
  documentDate: string | null;
  receivedDate: string;
  uploadedAt: string | null;
  doneAt: string | null;
  doneReason: string | null;
  doneVia: SourceDocDoneVia | null;
  status: SourceDocStatus;
  reviewReason: SourceDocReviewReason | null;
  classConfidence: number | null;
  classOverriddenAt: string | null;
  parentSourceDocId: string | null;
  datevRefSystem: string | null;
  datevRefFolder: string | null;
  datevRefId: string | null;
}): Omit<SourceDocumentVM, "detail"> {
  return {
    id: doc.sourceDocId,
    title: doc.title ?? null,
    fileName: doc.fileName ?? "",
    sourceDocType: (doc.sourceDocType as SourceDocumentVM["sourceDocType"]) ?? null,
    classDocumentForm: doc.classDocumentForm,
    classDocumentKind: doc.classDocumentKind,
    collectionKind: doc.collectionKind,
    docCategory: (doc.docCategory as SourceDocumentVM["docCategory"]) ?? null,
    counterparty: doc.counterparty,
    documentDate: doc.documentDate,
    receivedDate: doc.receivedDate,
    uploadedAt: doc.uploadedAt,
    doneAt: doc.doneAt,
    doneReason: doc.doneReason,
    doneVia: doc.doneVia,
    status: doc.status,
    reviewReason: doc.reviewReason,
    classConfidence: doc.classConfidence,
    classOverriddenAt: doc.classOverriddenAt,
    parentSourceDocId: doc.parentSourceDocId,
    datevRefSystem: doc.datevRefSystem,
    datevRefFolder: doc.datevRefFolder,
    datevRefId: doc.datevRefId,
  };
}

/**
 * Der Seitenbereich eines Teilbelegs, zerlegt — `"5"` → `{ from: 5 }`,
 * `"4-5"` → `{ from: 4, to: 5 }`.
 *
 * Die Darstellung bekommt Zahlen, keinen Text: ob „Seite 5" oder „Seiten 4–5"
 * richtig ist, weiß nur, wer die Zahlen kennt, und 68 der 99 Teilbelege auf
 * Staging sind Ein-Seiten-Ausschnitte. Das Zerlegen steht deshalb hier, an der
 * einen Stelle, an der das Format der Spalte (`split_page_range`) bekannt ist.
 *
 * `"5-5"` ist dieselbe Angabe wie `"5"` und wird auch so geliefert. Was sich
 * nicht als Seitenzahl lesen lässt, gibt `null` — ein Ausschnitt, dessen
 * Grenzen niemand kennt, ist keine Angabe, und eine erfundene wäre schlimmer.
 */
export interface PageExcerpt {
  from: number;
  to?: number;
}

export function parsePageRange(value: string | null | undefined): PageExcerpt | null {
  if (!value) return null;
  // Bindestrich in der Spalte, Halbgeviertstrich in Texten, die jemand von
  // Hand gepflegt hat — beide meinen dieselbe Spanne.
  const parts = value.trim().split(/\s*[-–]\s*/);
  if (parts.length > 2) return null;
  const from = seitenzahl(parts[0]);
  if (from === null) return null;
  if (parts.length === 1) return { from };
  const to = seitenzahl(parts[1]);
  if (to === null || to < from) return null;
  return to === from ? { from } : { from, to };
}

function seitenzahl(raw: string | undefined): number | null {
  if (!raw || !/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 1 ? n : null;
}

/** F236: Buchungszustand eines Belegs — hängt ein lebender Satz dran (über sein Ereignis oder `source_doc_id`, F163)? */
export const DOCUMENT_BOOKING_STATES = ["booked", "unbooked", "open"] as const;
export type DocumentBookingState = (typeof DOCUMENT_BOOKING_STATES)[number];

/**
 * Eine Spanne als Wert der Spalte „Seiten" (DS 0212 G8): „5–7" bzw. „5" — ohne
 * das Wort „Seiten", das steht im Kopf und im Titel der Zelle (F342).
 */
export function formatPageSpan(range: PageExcerpt | null): string | null {
  if (!range) return null;
  return range.to === undefined || range.to === range.from ? `${range.from}` : `${range.from}–${range.to}`;
}

/** F236: Seitenbereiche lesbar — sortiert, Überlappende und Angrenzende zusammengezogen. */
export function formatPageRanges(ranges: readonly PageExcerpt[]): string {
  const merged: { from: number; to: number }[] = [];
  for (const r of [...ranges].sort((a, b) => a.from - b.from)) {
    const last = merged[merged.length - 1];
    const to = r.to ?? r.from;
    if (last && r.from <= last.to + 1) last.to = Math.max(last.to, to);
    else merged.push({ from: r.from, to });
  }
  if (merged.length === 0) return "";
  const text = merged.map((r) => (r.to === r.from ? `${r.from}` : `${r.from}–${r.to}`)).join(", ");
  return merged.length === 1 && merged[0]!.to === merged[0]!.from ? `Seite ${text}` : `Seiten ${text}`;
}
