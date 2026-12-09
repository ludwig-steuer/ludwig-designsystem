import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { PRUEFPUNKT_FRAGE, PRUEFPUNKT_KURZWORT, type PruefpunktCode } from "@/ludwig/core/accounting/pruefpunkte";
import { reviewScore, type ReviewReason } from "@/ludwig/modules/accounting-cases/domain";
import { resolveStatus } from "@/ludwig/ui/status/status-registry";
import { BookingReview, type BookingReviewEntry } from "@/ui/v3/entities/journal-entry/BookingReview";
import type { JournalLine } from "@/ui/v3/entities/journal-entry/JournalEntryCompact";
import { JournalEntryReviewList, type ProposalRow } from "@/ui/v3/entities/journal-entry/JournalEntryReviewList";
import type { ReviewReasonView } from "@/ui/v3/entities/journal-entry/ReviewReasonCell";
import type { CheckItem } from "@/ui/v3/patterns/Review";
import { Button } from "@/ui/v3/primitives/Button";
import { MenuItem, OverflowMenu } from "@/ui/v3/primitives/OverflowMenu";
import type { TechnicalField } from "@/ui/v3/primitives/TechnicalFields";

/**
 * Step 3 of the batch review, „Buchungen prüfen" — the row's fold-out in ten
 * constellations (0289, owner 2026-12-09): finding first, the row's entry with
 * its key, the case's other entries folded, the decision right under them.
 * The case number stands small under the name. Invented cases; the review
 * reasons and scores come from the mirror's own `reviewScore()`.
 */
const meta: Meta = {
  title: "Seiten/Stapelabnahme/Schritt 3",
  parameters: { layout: "padded" },
  // The fold-out of the first row stands open — that is what each story shows.
  play: async ({ canvasElement }) => {
    canvasElement.querySelector<HTMLButtonElement>('button[aria-expanded="false"]')?.click();
  },
};
export default meta;
type Story = StoryObj;

/* ── Fixture helpers ─────────────────────────────────────────────────── */

const line = (side: JournalLine["side"], accountNumber: string, accountName: string, amount: number, text: string, taxKey?: string): JournalLine => ({
  side,
  accountNumber,
  accountName,
  amount,
  text,
  ...(taxKey ? { taxKey } : {}),
});

const check = (code: PruefpunktCode, state: CheckItem["state"], reason: string): CheckItem => ({
  code,
  state,
  question: PRUEFPUNKT_FRAGE[code],
  reason,
});

/** The passed and not checkable checks of an ordinary invoice. */
const INVOICE_PASSED: CheckItem[] = [
  check("P-SUMME", "green", "Soll und Haben gehen auf."),
  check("P-BETRAG", "green", "Betrag und Beleg stimmen auf den Cent."),
  check("P-BELEG", "green", "Belegfeld 1 wie auf dem Beleg."),
  check("P-KONTO", "green", "Wie die Vorbuchungen dieser Gegenpartei."),
  check("P-PARTNER", "green", "Aussteller und Kreditor stimmen überein."),
  check("P-UST", "green", "Steuerschlüssel und Satz auf dem Beleg passen zusammen."),
  check("P-EMPFAENGER", "green", "Der Mandant ist Rechnungsempfänger."),
  check("P-DUBLETTE", "green", "Kein zweiter Beleg mit dieser Nummer."),
  check("P-13B", "open", "Kein Auslandsbezug am Beleg vermerkt."),
  check("P-GWG", "open", "Keine Anschaffung."),
  check("P-PRIVAT", "open", "Am Beleg nicht erkennbar."),
];
const PAYMENT_PASSED: CheckItem[] = [
  check("P-SUMME", "green", "Soll und Haben gehen auf."),
  check("P-BETRAG", "green", "Betrag wie auf der Auszugszeile."),
  check("P-AUSGLEICH", "green", "Der offene Posten ist mit dieser Zahlung ausgeglichen."),
];
/** The checks with some replaced by code; a code not in the list yet comes first. */
const replace = (checks: CheckItem[], ...over: CheckItem[]) => [
  ...over.filter((o) => !checks.some((c) => c.code === o.code)),
  ...checks.map((c) => over.find((o) => o.code === c.code) ?? c),
];

const techOf = (id: string, rules: readonly (readonly [string, string])[]): TechnicalField[] => [
  { label: "journal_entry.id", value: id, meaning: "Kennung des Satzes in Ludwig." },
  { label: "booking_module", value: "booker-v4 4.0.0", meaning: "Das Buchungsmodul, das den Satz vorgeschlagen hat." },
  ...rules.map(([code, label], i) => ({ label: `rules[${i}]`, value: code, meaning: label })),
];
const INVOICE_RULES = [
  ["booking_type.supplier_invoice@3", "Eingangsrechnung erkannt"],
  ["counterparty.hard_key_invoice@1", "Gegenpartei über die Rechnung zugeordnet"],
  ["account.vendor_history@2", "Konto wie die Vorbuchungen"],
  ["tax_key.vat_rate_from_document@1", "Steuerschlüssel aus dem Steuersatz des Belegs"],
] as const;
const PAYMENT_RULES = [
  ["booking_type.bank_payment@2", "Zahlung über die Auszugszeile erkannt"],
  ["open_item.match_amount_reference@1", "Offener Posten über Betrag und Verwendungszweck"],
] as const;
const rulesAsSources = (rules: readonly (readonly [string, string])[]) =>
  rules.map(([code, label]) => ({ key: code, art: "rule" as const, label }));

/** The entry kinds of the scenarios with their label, to give the score its kind. */
const KIND_LABEL = { expense: "Aufwand", payment: "Zahlung", revenue: "Erlös" } as const;
const kindOf = (label?: string | null) =>
  (Object.keys(KIND_LABEL) as (keyof typeof KIND_LABEL)[]).find((k) => KIND_LABEL[k] === label) ?? null;

/** The review reasons as the app resolves them: the mirror's score, the registry's words, the check's short word. */
function reasonView(r: ReviewReason): ReviewReasonView | null {
  if (!r.code) return null;
  const d = resolveStatus("review_reason", r.code);
  const word = r.checkCode ? new Map<string, string>(Object.entries(PRUEFPUNKT_KURZWORT)).get(r.checkCode) : null;
  return { code: r.checkCode ? `${r.code}:${r.checkCode}` : r.code, label: word ?? d.label, kind: d.kind, detail: r.detail };
}

interface Scenario {
  id: string;
  date: string;
  title: string;
  counterparty: string;
  caseNumber: string;
  documentNumber?: string;
  documentShortRef?: string;
  prior: number;
  /** Lead first — the entry with the finding, as the app orders. */
  entries: BookingReviewEntry[];
  caseKind?: { label: string; description?: string };
  confidenceValue?: number;
  reverseCharge?: boolean;
  decided?: boolean;
}

function scoreOf(s: Scenario) {
  const parts = s.entries.map((e) =>
    reviewScore({
      journalEntryId: e.id,
      origin: "ai_proposed",
      entryKind: kindOf(e.kindLabel),
      verdict: e.verdict ?? null,
      judgeCriteria: [],
      confidence: e.confidence ?? null,
      taxKeys: e.lines.flatMap((l) => (l.taxKey ? [l.taxKey] : [])),
      reverseCharge: s.reverseCharge ?? false,
      checks: (e.checks ?? []).flatMap(({ code, state, reason }) => (state === "running" ? [] : [{ code, state, reason }])),
      priorSameBookings: s.prior,
      judgeComment: e.judgeReasoning ?? null,
      confidenceValue: s.confidenceValue ?? null,
    }),
  );
  const best = parts.reduce((a, b) => (b.score > a.score ? b : a));
  const seen = new Set<string>();
  const reasons = parts
    .flatMap((p) => p.reasons)
    .sort((a, b) => b.points - a.points)
    .map(reasonView)
    .filter((r): r is ReviewReasonView => r !== null && !seen.has(r.code) && Boolean(seen.add(r.code)));
  return { score: { score: best.score, reasons: best.reasons, hard: best.hard }, reasons };
}

function rowOf(s: Scenario, i = 0): ProposalRow {
  const lead = s.entries[0]!;
  const debit = lead.lines.filter((l) => l.side === "debit").sort((a, b) => b.amount - a.amount);
  const credit = lead.lines.filter((l) => l.side === "credit").sort((a, b) => b.amount - a.amount);
  const { score, reasons } = scoreOf(s);
  return {
    id: s.id,
    number: String(i + 1),
    date: s.date,
    title: s.title,
    caseKind: "single",
    counterparty: s.counterparty,
    caseNumber: s.caseNumber,
    priorSameBookings: s.prior,
    accounts: {
      debit: debit.map((l) => ({ number: l.accountNumber, name: l.accountName ?? null })),
      credit: credit.map((l) => ({ number: l.accountNumber, name: l.accountName ?? null })),
      lineCount: lead.lines.length,
    },
    amount: debit.reduce((sum, l) => sum + l.amount, 0),
    currency: "EUR",
    taxKey: lead.lines.find((l) => l.taxKey)?.taxKey ?? null,
    documentNumber: s.documentNumber ?? null,
    documentShortRef: s.documentShortRef ?? null,
    verdict: lead.verdict ?? null,
    confidence: lead.confidence ?? null,
    kindLabel: lead.kindLabel ?? null,
    decided: s.decided ?? false,
    reviewScore: score,
    reviewReasons: reasons,
  };
}

/** The decision on the case, in the single view's words (0289, owner 2026-12-09). */
const DECISION = (
  <>
    <Button variant="primary" size="sm">
      Übernehmen
    </Button>
    <Button variant="secondary" size="sm">
      Mit Hinweis übernehmen
    </Button>
    <Button variant="secondary" size="sm">
      Zurück an Ludwig
    </Button>
    <Button variant="secondary" size="sm">
      Bearbeiten
    </Button>
    <OverflowMenu>
      <MenuItem>Klärung an Mandant</MenuItem>
      <MenuItem>Zurückstellen</MenuItem>
      <MenuItem tone="danger">Ablehnen</MenuItem>
    </OverflowMenu>
  </>
);
const RELEASED = (
  <Button variant="secondary" size="sm">
    Freigabe zurückziehen
  </Button>
);

const HREFS = { accountHref: (n: string) => `#account=${n}`, taxKeyHref: (k: string) => `#taxKey=${k}` };

/* ── Background rows: routine, so the open row stands among others ──── */

const BACKGROUND: Scenario[] = [
  {
    id: "bg-1",
    date: "2026-09-02",
    title: "Miete September",
    counterparty: "Hausverwaltung Kranich KG",
    caseNumber: "SV-2026-0640",
    prior: 8,
    entries: [
      {
        id: "bg-1-e1",
        entryKey: "SV-2026-0640/E1",
        lines: [line("debit", "4210", "Miete", 1850, "Miete 09/2026"), line("credit", "70402", "Hausverwaltung Kranich KG", 1850, "Miete 09/2026")],
        currency: "EUR",
        kindLabel: "Aufwand",
        confidence: "green",
        verdict: "confirm",
        checks: INVOICE_PASSED,
      },
    ],
  },
  {
    id: "bg-2",
    date: "2026-09-05",
    title: "Mobilfunk August",
    counterparty: "Funkwerk Mobil GmbH",
    caseNumber: "SV-2026-0648",
    prior: 11,
    entries: [
      {
        id: "bg-2-e1",
        entryKey: "SV-2026-0648/E1",
        lines: [
          line("debit", "4920", "Telefon", 41.93, "Mobilfunk 08/2026", "9"),
          line("debit", "1576", "Abziehbare Vorsteuer 19 %", 7.97, "Mobilfunk 08/2026"),
          line("credit", "70310", "Funkwerk Mobil GmbH", 49.9, "Mobilfunk 08/2026"),
        ],
        currency: "EUR",
        kindLabel: "Aufwand",
        confidence: "green",
        verdict: "confirm",
        checks: INVOICE_PASSED,
      },
    ],
  },
];

/** One story: the scenario's row first and open, two routine rows after it. */
function step3(s: Scenario, actions: React.ReactNode = DECISION): Story {
  const all = [s, ...BACKGROUND];
  const byId = new Map(all.map((x) => [x.id, x]));
  return {
    render: () => (
      <JournalEntryReviewList
        head={{ title: "Buchungen prüfen", sub: "3 offen" }}
        variant="compact"
        rows={all.map((x, i) => rowOf(x, i))}
        {...HREFS}
        expand={(row) => {
          const x = byId.get(row.id)!;
          const reasons = rowOf(x).reviewReasons ?? [];
          return (
            <BookingReview
              {...HREFS}
              show={{ evidence: false }}
              entries={x.entries}
              reason={reasons[0] ?? null}
              {...(x.caseKind ? { caseKind: x.caseKind } : {})}
              actions={x === s ? actions : DECISION}
            />
          );
        }}
      />
    ),
  };
}

/* ── The ten constellations ─────────────────────────────────────────── */

/** 1 — Routine: one entry, the judge confirms, nothing to check. No finding, everything folded, the decision under the entry. */
export const Routine = step3({
  id: "routine",
  date: "2026-09-08",
  title: "Druckerpapier und Toner",
  counterparty: "Bürobedarf Meier GmbH",
  caseNumber: "SV-2026-0652",
  documentNumber: "RE-4512",
  documentShortRef: "D-0412",
  prior: 6,
  entries: [
    {
      id: "routine-e1",
      entryKey: "SV-2026-0652/E1",
      lines: [
        line("debit", "4930", "Bürobedarf", 186.4, "Papier, Toner RE-4512", "9"),
        line("debit", "1576", "Abziehbare Vorsteuer 19 %", 35.42, "Papier, Toner RE-4512"),
        line("credit", "70044", "Bürobedarf Meier GmbH", 221.82, "Papier, Toner RE-4512"),
      ],
      currency: "EUR",
      kindLabel: "Aufwand",
      status: "proposed",
      confidence: "green",
      verdict: "confirm",
      rationale: "Gebucht wie die sechs Rechnungen davor auf 4930 Bürobedarf.",
      sources: [{ key: "doc", art: "document", label: "Rechnung RE-4512" }, ...rulesAsSources(INVOICE_RULES)],
      checks: INVOICE_PASSED,
      technical: techOf("7e21c0d4-9a5b-4c1f-8e3d-2b6f1a904c11", INVOICE_RULES),
    },
  ],
});

const HOSTING_NOTE =
  "Richtig auf 4806 gebucht. Die Rechnung deckt zwölf Monate ab (01.09.2026–31.08.2027). Endet das Wirtschaftsjahr des Mandanten am 31.12., gehören acht Monate ins Folgejahr: zum Jahresabschluss 223,60 € (8/12 des Nettobetrags) als aktiven Rechnungsabgrenzungsposten auf 0980 abgrenzen. Bei Einnahmen-Überschuss-Rechnung entfällt das.";

/** 2 — The owner's case: expense with payment, a note from the judge about the accrual. The payment folds under „Weitere Buchungen". */
export const JudgeNote = step3({
  id: "note",
  date: "2026-09-03",
  title: "Webhosting Jahrespaket",
  counterparty: "Webhosting Nordlicht GmbH",
  caseNumber: "SV-2026-0686",
  documentNumber: "WN-2026-11873",
  documentShortRef: "D-0431",
  prior: 1,
  caseKind: { label: "Aufwand mit Zahlung", description: "Rechnung und Zahlung in einem Sachverhalt." },
  entries: [
    {
      id: "note-e1",
      entryKey: "SV-2026-0686/E1",
      lines: [
        line("debit", "4806", "Wartungskosten für Hard- und Software", 335.4, "Hosting 09/2026–08/2027 WN-2026-11873", "9"),
        line("debit", "1576", "Abziehbare Vorsteuer 19 %", 63.73, "Hosting 09/2026–08/2027 WN-2026-11873"),
        line("credit", "70188", "Webhosting Nordlicht GmbH", 399.13, "Hosting 09/2026–08/2027 WN-2026-11873"),
      ],
      currency: "EUR",
      kindLabel: "Aufwand",
      status: "proposed",
      confidence: "green",
      verdict: "confirm_with_note",
      judgeReasoning: HOSTING_NOTE,
      rationale:
        "Webhosting Nordlicht GmbH stellt das Hosting jährlich im Voraus in Rechnung. Gebucht wie im Vorjahr auf 4806 Wartungskosten für Hard- und Software, Vorsteuer 19 % laut Rechnung.",
      sources: [
        { key: "doc", art: "document", label: "Rechnung WN-2026-11873", quote: "Leistungszeitraum 01.09.2026–31.08.2027 · Netto 335,40 €" },
        { key: "hist", art: "history", label: "Vorbuchung Webhosting Nordlicht GmbH", quote: "4806, 04.09.2025" },
        ...rulesAsSources(INVOICE_RULES),
      ],
      checks: INVOICE_PASSED,
      technical: techOf("3f9a1b77-0c2e-4d58-b1a6-5e7c9d204f3b", INVOICE_RULES),
    },
    {
      id: "note-e2",
      entryKey: "SV-2026-0686/E2",
      lines: [line("debit", "70188", "Webhosting Nordlicht GmbH", 399.13, "WN-2026-11873"), line("credit", "1200", "Bank", 399.13, "WN-2026-11873")],
      currency: "EUR",
      kindLabel: "Zahlung",
      status: "proposed",
      confidence: "green",
      verdict: "confirm",
      checks: PAYMENT_PASSED,
      technical: techOf("a14c6e90-7b3d-4f2a-9c81-0d5e2b7f6a38", PAYMENT_RULES),
    },
  ],
});

/** 3 — Charge-back: the second entry is the flagged one, so it stands first; its rationale opens. The invoice folds below. */
export const FlaggedPayment = step3({
  id: "flag",
  date: "2026-09-16",
  title: "Rücklastschrift Rechnung AR-2026-0412",
  counterparty: "Malerbetrieb Hoffmann e. K.",
  caseNumber: "SV-2026-0719",
  documentShortRef: "D-0455",
  prior: 0,
  entries: [
    {
      id: "flag-e2",
      entryKey: "SV-2026-0719/E2",
      lines: [
        line("debit", "1200", "Bank", 1428, "Rücklastschrift AR-2026-0412"),
        line("credit", "10023", "Malerbetrieb Hoffmann e. K.", 1428, "Rücklastschrift AR-2026-0412"),
      ],
      currency: "EUR",
      kindLabel: "Zahlung",
      status: "proposed",
      confidence: "orange",
      verdict: "flag",
      judgeReasoning:
        "Die Lastschrift vom 14.09. ist zurückgegangen (Rücklastschrift, Gebühr 3,50 €). Ludwig hat sie wie einen Zahlungseingang gebucht: 1200 an 10023. Richtig ist die Umkehr: 10023 an 1200 über 1.428,00 €, damit die Forderung gegen Malerbetrieb Hoffmann wieder offen ist, und die Gebühr 6855 an 1200 über 3,50 €.",
      rationale:
        "Die Auszugszeile vom 16.09. nennt AR-2026-0412 und Malerbetrieb Hoffmann; Ludwig hat sie dem offenen Posten der Rechnung zugeordnet. Das Wort „Rücklastschrift“ im Verwendungszweck ist dabei nicht ausgewertet worden.",
      sources: [
        { key: "bank", art: "document", label: "Auszugszeile 16.09.2026", quote: "RUECKLASTSCHRIFT AR-2026-0412 MALERBETRIEB HOFFMANN 1.431,50" },
        ...rulesAsSources(PAYMENT_RULES),
      ],
      checks: replace(PAYMENT_PASSED, check("P-AUSGLEICH", "yellow", "Die Zahlung gleicht keinen offenen Posten aus: AR-2026-0412 ist schon bezahlt.")),
      technical: techOf("c7d2e815-3a4f-4b9e-8d60-91f2a3b5c7e4", PAYMENT_RULES),
    },
    {
      id: "flag-e1",
      entryKey: "SV-2026-0719/E1",
      lines: [
        line("debit", "10023", "Malerbetrieb Hoffmann e. K.", 1428, "AR-2026-0412 Wandanstrich Büro"),
        line("credit", "8400", "Erlöse 19 % USt", 1200, "AR-2026-0412 Wandanstrich Büro", "3"),
        line("credit", "1776", "Umsatzsteuer 19 %", 228, "AR-2026-0412 Wandanstrich Büro"),
      ],
      currency: "EUR",
      kindLabel: "Erlös",
      status: "accepted",
      confidence: "green",
      verdict: "confirm",
      checks: INVOICE_PASSED,
    },
  ],
});

/** 4 — Adjusted by the judge: posting text and document field; no before/after yet (0289 Ausbau, B3). */
export const Adjusted = step3({
  id: "adjust",
  date: "2026-09-04",
  title: "Kraftstoff Firmenwagen",
  counterparty: "Tankstelle Elbufer GmbH",
  caseNumber: "SV-2026-0661",
  documentNumber: "0815-2231",
  documentShortRef: "D-0438",
  prior: 14,
  entries: [
    {
      id: "adjust-e1",
      entryKey: "SV-2026-0661/E1",
      lines: [
        line("debit", "4530", "Laufende Kfz-Betriebskosten", 71.43, "Kraftstoff HH-LW 482, 03.09.2026", "9"),
        line("debit", "1576", "Abziehbare Vorsteuer 19 %", 13.57, "Kraftstoff HH-LW 482, 03.09.2026"),
        line("credit", "1200", "Bank", 85, "Kraftstoff HH-LW 482, 03.09.2026"),
      ],
      currency: "EUR",
      kindLabel: "Aufwand",
      status: "proposed",
      confidence: "green",
      verdict: "adjust",
      judgeReasoning:
        "Buchungstext von „Rechnung 0815“ auf „Kraftstoff HH-LW 482, 03.09.2026“ geändert und Belegfeld 1 auf die Bonnummer 0815-2231 gesetzt. Konto, Steuerschlüssel und Betrag stimmen.",
      rationale: "Tankbeleg mit Kennzeichen HH-LW 482; gebucht wie die vierzehn Tankbelege davor.",
      sources: [{ key: "doc", art: "document", label: "Kassenbon 0815-2231" }, ...rulesAsSources(INVOICE_RULES)],
      checks: INVOICE_PASSED,
      technical: techOf("e0b4f6a2-5d7c-4e19-a3b8-6c2d1f9e0a57", INVOICE_RULES),
    },
  ],
});

/** 5 — A red check the judge did not see: „Betrag weicht ab" opens, frame red; the judge's plain confirmation folds beside the passed checks. */
export const RedCheck = step3({
  id: "red",
  date: "2026-09-01",
  title: "Wartung Heizungsanlage",
  counterparty: "Haustechnik Brandl GmbH & Co. KG",
  caseNumber: "SV-2026-0633",
  documentNumber: "HB-77812",
  documentShortRef: "D-0409",
  prior: 2,
  entries: [
    {
      id: "red-e1",
      entryKey: "SV-2026-0633/E1",
      lines: [
        line("debit", "4260", "Instandhaltung betrieblicher Räume", 1580, "Wartung Heizung HB-77812", "9"),
        line("debit", "1576", "Abziehbare Vorsteuer 19 %", 300.2, "Wartung Heizung HB-77812"),
        line("credit", "70277", "Haustechnik Brandl GmbH & Co. KG", 1880.2, "Wartung Heizung HB-77812"),
      ],
      currency: "EUR",
      kindLabel: "Aufwand",
      status: "proposed",
      confidence: "yellow",
      verdict: "confirm",
      judgeReasoning: "Konto und Steuerschlüssel passen zur Leistung; wie die Wartung im Vorjahr.",
      rationale: "Jährliche Wartung der Heizungsanlage; gebucht wie im Vorjahr auf 4260.",
      sources: [{ key: "doc", art: "document", label: "Rechnung HB-77812", quote: "Gesamtbetrag 1.808,80 €" }, ...rulesAsSources(INVOICE_RULES)],
      checks: replace(INVOICE_PASSED, check("P-BETRAG", "red", "Gebucht 1.880,20 €, der Beleg nennt 1.808,80 €.")),
      technical: techOf("5a8e2c19-4f0b-47d3-b6e1-c9a07d3f2e84", INVOICE_RULES),
    },
  ],
});

/** 6 — Not cross-checked: no verdict yet. The finding is the reason alone. */
export const WithoutJudge = step3({
  id: "nojudge",
  date: "2026-09-11",
  title: "Fachliteratur Steuerrecht",
  counterparty: "Fachbuchhandlung Lessing OHG",
  caseNumber: "SV-2026-0701",
  documentNumber: "FL-30917",
  documentShortRef: "D-0447",
  prior: 3,
  entries: [
    {
      id: "nojudge-e1",
      entryKey: "SV-2026-0701/E1",
      lines: [
        line("debit", "4940", "Zeitschriften, Bücher", 112.15, "Fachliteratur FL-30917", "8"),
        line("debit", "1571", "Abziehbare Vorsteuer 7 %", 7.85, "Fachliteratur FL-30917"),
        line("credit", "70390", "Fachbuchhandlung Lessing OHG", 120, "Fachliteratur FL-30917"),
      ],
      currency: "EUR",
      kindLabel: "Aufwand",
      status: "proposed",
      confidence: "green",
      verdict: null,
      rationale: "Bücher zu 7 %; gebucht wie die drei Bestellungen davor auf 4940.",
      sources: [{ key: "doc", art: "document", label: "Rechnung FL-30917" }, ...rulesAsSources(INVOICE_RULES)],
      checks: INVOICE_PASSED,
    },
  ],
});

/** 7 — Ludwig guessed: „Ludwig unsicher", the rationale stands open — the why decides here. */
export const Unsure = step3({
  id: "unsure",
  date: "2026-09-12",
  title: "Bestellung 302-118",
  counterparty: "Versandhaus Brandt GmbH",
  caseNumber: "SV-2026-0704",
  documentNumber: "302-118",
  documentShortRef: "D-0449",
  prior: 1,
  confidenceValue: 0.38,
  entries: [
    {
      id: "unsure-e1",
      entryKey: "SV-2026-0704/E1",
      lines: [
        line("debit", "4980", "Betriebsbedarf", 84.03, "Bestellung 302-118", "9"),
        line("debit", "1576", "Abziehbare Vorsteuer 19 %", 15.97, "Bestellung 302-118"),
        line("credit", "70519", "Versandhaus Brandt GmbH", 100, "Bestellung 302-118"),
      ],
      currency: "EUR",
      kindLabel: "Aufwand",
      status: "proposed",
      confidence: "red",
      verdict: "confirm",
      rationale:
        "Die Rechnung nennt nur „Bestellung 302-118“ ohne Artikel. Gebucht wie die letzte Bestellung bei Versandhaus Brandt auf 4980 Betriebsbedarf; ob Büromaterial, Werkzeug oder Privates dabei ist, geht aus dem Beleg nicht hervor.",
      sources: [{ key: "doc", art: "document", label: "Rechnung 302-118", quote: "1 Sendung · 100,00 € inkl. 19 % USt" }, ...rulesAsSources(INVOICE_RULES)],
      checks: INVOICE_PASSED,
      technical: techOf("9c3b7d41-2e6a-4f85-b0d9-7a1e4c6f3b20", INVOICE_RULES),
    },
  ],
});

/** 8 — Findings on two entries: the flagged payment leads; the invoice with its open service period opens below. */
export const SeveralFindings = step3({
  id: "several",
  date: "2026-09-18",
  title: "Messestand Herbstmesse",
  counterparty: "Messebau Albrecht & Söhne GmbH",
  caseNumber: "SV-2026-0726",
  documentNumber: "MA-2026-0391",
  documentShortRef: "D-0461",
  prior: 0,
  caseKind: { label: "Aufwand mit Zahlung", description: "Rechnung und Zahlung in einem Sachverhalt." },
  entries: [
    {
      id: "several-e2",
      entryKey: "SV-2026-0726/E2",
      lines: [
        line("debit", "70611", "Messebau Albrecht & Söhne GmbH", 4688.66, "MA-2026-0391"),
        line("credit", "1200", "Bank", 4688.66, "MA-2026-0391"),
      ],
      currency: "EUR",
      kindLabel: "Zahlung",
      status: "proposed",
      confidence: "yellow",
      verdict: "flag",
      judgeReasoning:
        "Gezahlt sind 4.688,66 €, offen waren 4.784,35 €: 2 % Skonto (95,69 €) sind nicht gebucht. Der offene Posten bleibt so mit 95,69 € stehen. Skonto auf 3736 Erhaltene Skonti 19 % buchen, mit Vorsteuerkorrektur.",
      rationale: "Die Auszugszeile nennt MA-2026-0391; Ludwig hat sie dem offenen Posten der Rechnung zugeordnet.",
      sources: [{ key: "bank", art: "document", label: "Auszugszeile 18.09.2026" }, ...rulesAsSources(PAYMENT_RULES)],
      checks: replace(PAYMENT_PASSED, check("P-AUSGLEICH", "yellow", "Nach der Zahlung bleiben 95,69 € offen.")),
      technical: techOf("1d6f8a03-b2c4-4e7d-95a1-3e0c7b9d2f66", PAYMENT_RULES),
    },
    {
      id: "several-e1",
      entryKey: "SV-2026-0726/E1",
      lines: [
        line("debit", "4600", "Werbekosten", 4020.46, "Messestand MA-2026-0391", "9"),
        line("debit", "1576", "Abziehbare Vorsteuer 19 %", 763.89, "Messestand MA-2026-0391"),
        line("credit", "70611", "Messebau Albrecht & Söhne GmbH", 4784.35, "Messestand MA-2026-0391"),
      ],
      currency: "EUR",
      kindLabel: "Aufwand",
      status: "proposed",
      confidence: "yellow",
      verdict: "confirm_with_note",
      judgeReasoning: "Richtig auf 4600. Die Messe findet erst im Oktober statt; Leistungszeitraum und Buchungsmonat fallen auseinander.",
      checks: replace(INVOICE_PASSED, check("P-LEISTUNG", "yellow", "Leistung im Oktober 2026, gebucht im September.")),
      technical: techOf("6b2e9f14-8c3a-4d71-a0e5-2f7d1c8b4a93", INVOICE_RULES),
    },
  ],
});

/** 9 — Already accepted: no finding to act on, the row says „entschieden"; the only way back is to withdraw the release. */
export const Released = step3(
  {
    id: "released",
    date: "2026-09-02",
    title: "Reinigung Büroräume August",
    counterparty: "Glanzwerk Gebäudeservice GmbH",
    caseNumber: "SV-2026-0642",
    documentNumber: "GW-8812",
    documentShortRef: "D-0414",
    prior: 7,
    decided: true,
    entries: [
      {
        id: "released-e1",
        entryKey: "SV-2026-0642/E1",
        lines: [
          line("debit", "4250", "Reinigung", 420, "Reinigung 08/2026 GW-8812", "9"),
          line("debit", "1576", "Abziehbare Vorsteuer 19 %", 79.8, "Reinigung 08/2026 GW-8812"),
          line("credit", "70233", "Glanzwerk Gebäudeservice GmbH", 499.8, "Reinigung 08/2026 GW-8812"),
        ],
        currency: "EUR",
        kindLabel: "Aufwand",
        status: "accepted",
        confidence: "green",
        verdict: "confirm",
        checks: INVOICE_PASSED,
      },
    ],
  },
  RELEASED,
);

/** 10 — § 13b against the credit card, four lines, long names: the entry scrolls in itself, nothing breaks the column. */
export const ReverseCharge = step3({
  id: "rc",
  date: "2026-09-09",
  title: "Jahreslizenz Analyseplattform Enterprise inklusive Support und Schulungskontingent",
  counterparty: "Gephyra Cloud Services Ireland Limited",
  caseNumber: "SV-2026-0695",
  documentNumber: "INV-IE-2026-004417",
  documentShortRef: "D-0442",
  prior: 0,
  reverseCharge: true,
  entries: [
    {
      id: "rc-e1",
      entryKey: "SV-2026-0695/E1",
      lines: [
        line("debit", "4964", "Aufwendungen für die zeitlich befristete Überlassung von Rechten (Lizenzen, Konzessionen)", 12480, "Lizenz Analyseplattform 2026/27", "94"),
        line("debit", "1577", "Abziehbare Vorsteuer nach § 13b UStG 19 %", 2371.2, "Lizenz Analyseplattform 2026/27"),
        line("credit", "1787", "Umsatzsteuer nach § 13b UStG 19 %", 2371.2, "Lizenz Analyseplattform 2026/27"),
        line("credit", "1802", "Bank Kreditkarte", 12480, "Lizenz Analyseplattform 2026/27"),
      ],
      currency: "EUR",
      kindLabel: "Aufwand",
      kindDescription: "Sachkonto und Geldkonto im selben Satz.",
      status: "proposed",
      confidence: "yellow",
      verdict: "confirm",
      rationale: "Lizenz eines Anbieters in Irland ohne deutsche Umsatzsteuer, per Kreditkarte bezahlt: § 13b, BU 94, Sachverhalt 7 (sonstige Leistung aus dem übrigen Gemeinschaftsgebiet).",
      sources: [{ key: "doc", art: "document", label: "Invoice INV-IE-2026-004417", quote: "Reverse charge — VAT to be accounted for by the recipient" }, ...rulesAsSources(INVOICE_RULES)],
      checks: replace(INVOICE_PASSED, check("P-13B", "green", "Ausländischer Unternehmer, Hinweis auf Steuerschuldnerschaft des Leistungsempfängers.")),
      technical: techOf("f2a7c9e1-6d4b-4a08-b3f5-8e1d0c2a7b49", INVOICE_RULES),
    },
  ],
});
