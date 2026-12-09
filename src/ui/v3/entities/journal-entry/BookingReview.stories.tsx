import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";

import type { CheckItem } from "../../patterns/Review";
import { Button } from "../../primitives/Button";
import { ExpandableRow } from "../../primitives/ExpandableRow";
import { FieldList } from "../../primitives/FieldList";
import { MenuItem, OverflowMenu } from "../../primitives/OverflowMenu";
import type { TechnicalField } from "../../primitives/TechnicalFields";
import { STORY_REFS } from "../../primitives/text-refs-fixtures";
import { Card, CardHead, HeadRow, Table } from "../../primitives/Table";
import { BookingReview, type BookingReviewEntry } from "./BookingReview";
import type { JournalLine } from "./JournalEntryCompact";
import { JournalEntryEditor, type EditorRow } from "./JournalEntryEditor";
import { JournalEntryGrid } from "./JournalEntryGrid";
import { TAX_ACCOUNTS_SKR03 } from "./fixtures";

const meta: Meta<typeof BookingReview> = {
  title: "v3/Entitäten/Buchungssatz/BookingReview",
  component: BookingReview,
};
export default meta;
type Story = StoryObj<typeof BookingReview>;

const HREFS = { accountHref: (n: string) => `#account=${n}`, taxKeyHref: (k: string) => `#taxKey=${k}` };

/** An invoice for office supplies: expense, input tax, creditor — every line. */
const INVOICE_LINES: JournalLine[] = [
  { side: "debit", accountNumber: "4930", accountName: "Bürobedarf", amount: 1240.0, text: "Bürobedarf August", taxKey: "9" },
  { side: "debit", accountNumber: "1576", accountName: "Abziehbare Vorsteuer 19 %", amount: 235.6, text: "Bürobedarf August" },
  { side: "credit", accountNumber: "70044", accountName: "Bürobedarf Meier GmbH", amount: 1475.6, text: "Bürobedarf August" },
];
const PAYMENT_LINES: JournalLine[] = [
  { side: "debit", accountNumber: "70044", accountName: "Bürobedarf Meier GmbH", amount: 1475.6, text: "Zahlung RE-4471" },
  { side: "credit", accountNumber: "1800", accountName: "Bank", amount: 1475.6, text: "Zahlung RE-4471" },
];
/** § 13b booked straight against the bank — one entry, the tax pair and the bank line all shown (§3a). */
const REVERSE_CHARGE_BANK_LINES: JournalLine[] = [
  { side: "debit", accountNumber: "6837", accountName: "Aufwendungen für die zeitlich befristete Überlassung von Rechten", amount: 1.5, text: "FTC Gephyra", taxKey: "94" },
  { side: "debit", accountNumber: "1407", accountName: "Abziehbare Vorsteuer nach § 13b UStG 19 %", amount: 0.29, text: "FTC Gephyra" },
  { side: "credit", accountNumber: "3837", accountName: "Umsatzsteuer nach § 13b UStG 19 %", amount: 0.29, text: "FTC Gephyra" },
  { side: "credit", accountNumber: "1802", accountName: "Bank Kreditkarte", amount: 1.5, text: "FTC Gephyra" },
];

const CHECKS_WITH_FINDING: CheckItem[] = [
  { code: "P-BELEG", question: "Stimmt die Belegnummer mit dem Beleg überein?", reason: "Belegfeld 1 „RE-4417“ weicht von der Nummer auf dem Beleg „RE-4471“ ab.", state: "red" },
  { code: "P-UST", question: "Passt der Steuerschlüssel zum ausgewiesenen Steuersatz?", reason: "Steuerschlüssel und Satz auf dem Beleg passen zusammen.", state: "green" },
  { code: "P-BETRAG", question: "Stimmt der gebuchte Betrag mit dem Beleg überein?", reason: "Betrag und Beleg stimmen auf den Cent.", state: "green" },
  { code: "P-KONTO", question: "Passt das Sachkonto zur Leistung?", reason: "Wie die letzten drei Buchungen dieser Gegenpartei.", state: "green" },
  { code: "P-13B", question: "Ist die Umkehr der Steuerschuld richtig behandelt?", reason: "Ob § 13b greift, ist am Beleg nicht vermerkt.", state: "open" },
];
const CHECKS_PASSED: CheckItem[] = [
  { code: "P-BETRAG", question: "Stimmt der gebuchte Betrag mit dem Beleg überein?", reason: "Betrag und Beleg stimmen auf den Cent.", state: "green" },
  { code: "P-KONTO", question: "Passt das Sachkonto zur Leistung?", reason: "Wie die letzten drei Buchungen dieser Gegenpartei.", state: "green" },
];
const CHECKS_PAYMENT: CheckItem[] = [
  { code: "P-BETRAG", question: "Stimmt der gebuchte Betrag mit der Auszugszeile überein?", reason: "1.475,60 € wie auf dem Auszug vom 04.09.2026.", state: "green" },
  { code: "P-AUSGLEICH", question: "Gleicht die Zahlung den offenen Posten aus?", reason: "RE-4471 ist mit dieser Zahlung ausgeglichen.", state: "green" },
];

const RATIONALE = "Bürobedarf Meier GmbH liefert seit 2024 Büromaterial; die letzten drei Rechnungen stehen auf 4930 Bürobedarf.";
const JUDGE =
  "Steuerschlüssel von 8 auf 9 korrigiert: die Rechnung weist 19 % aus, nicht 7 %. Konto 4930 Bürobedarf passt zu den Vorbuchungen und zum Leistungsinhalt; Gegenkonto, Betrag und Belegdatum stimmen mit der Rechnung überein. Der Satz kann nach der Korrektur ohne weitere Rückfrage freigegeben werden.";
/** The rules as the app writes them (staging, 2026-12-09) — code and plain name. */
const RULES = [
  ["booking_type.supplier_invoice@3", "Eingangsrechnung erkannt"],
  ["counterparty.hard_key_invoice@1", "Gegenpartei über die Rechnung zugeordnet"],
  ["account.vendor_history@2", "Konto wie die Vorbuchungen"],
  ["tax_key.vat_rate_from_document@1", "Steuerschlüssel aus dem Steuersatz des Belegs"],
  ["period.invoice_date@1", "Buchungsmonat aus dem Rechnungsdatum"],
  ["amount.net_gross_check@2", "Netto, Steuer und Brutto stimmen"],
  ["cost_center.none@1", "Keine Kostenstelle nötig"],
] as const;
const SOURCES = [
  { key: "doc", art: "document" as const, label: "Rechnung RE-4471", quote: "Nettobetrag 1.240,00 € · USt 19 % 235,60 €" },
  { key: "hist", art: "history" as const, label: "Vorbuchungen Bürobedarf Meier GmbH", quote: "3 × 4930 Bürobedarf, zuletzt 18.07.2026" },
  // Rules with their plain name; the code stands under „Technisch" (0289).
  ...RULES.map(([code, label]) => ({ key: code, art: "rule" as const, label })),
];

/** What „Technisch" holds for an entry: module with version, rule codes, the entry's ID (0289). */
const TECHNICAL: TechnicalField[] = [
  { label: "journal_entry.id", value: "5b0c9e2a-41f7-4d1e-9a3b-7f2e8d61c4a0", meaning: "Kennung des Satzes in Ludwig." },
  { label: "booking_module", value: "booker-v4 4.0.0", meaning: "Das Buchungsmodul, das den Satz vorgeschlagen hat." },
  ...RULES.map(([code, label], i) => ({ label: `rules[${i}]`, value: code, meaning: label })),
];

/** The decision on the case, as the step's single view words it (0289, owner 2026-12-09). */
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

const DOCUMENT = (
  <FieldList
    title="Beleg & USt"
    rows={[
      ["Aussteller", "Bürobedarf Meier GmbH"],
      ["Nummer / Datum", "RE-4471 · 21.08.2026"],
      ["Leistungszeitraum", "August 2026"],
      ["Netto / USt / Brutto", "1.240,00 € · 235,60 € · 1.475,60 €"],
      ["Empfänger", "der Mandant"],
    ]}
  />
);

/**
 * Liste, kompakt — wie im Aufklapper von Schritt 3 (0289): oben der Befund,
 * eröffnet mit dem Prüfgrund der Zeile („Belegnummer“), darin das Urteil der
 * Prüf-KI mit ihrem ganzen Text und die rote Prüfung. Darunter die Buchung mit
 * Kennung; Begründung, bestandene Prüfungen und „Technisch“ zu. Zuletzt die
 * Entscheidung.
 */
export const ListCompact: Story = {
  render: () => (
    <div style={{ maxWidth: 1180, background: "var(--color-bg-soft)", padding: "var(--space-5)" }}>
      <BookingReview
        {...HREFS}
        show={{ evidence: false }}
        reason={{ code: "check_red:P-BELEG", label: "Belegnummer", kind: "warning", detail: "RE-4417 statt RE-4471" }}
        actions={DECISION}
        entries={[
          {
            id: "je-1",
            entryKey: "SV-2026-0686/E1",
            lines: INVOICE_LINES,
            currency: "EUR",
            kindLabel: "Aufwand",
            kindDescription: "Ein Sachkonto für Aufwand, ein Personenkonto — eine Eingangsrechnung.",
            status: "proposed",
            confidence: "yellow",
            rationale: RATIONALE,
            sources: SOURCES,
            verdict: "adjust",
            judgeReasoning: JUDGE,
            checks: CHECKS_WITH_FINDING,
            technical: TECHNICAL,
            evidence: DOCUMENT,
          },
        ]}
      />
    </div>
  ),
};

/**
 * Keys in the reason and the judge's sentence are links (0281): the app hands
 * its pattern over as `refs` and opens the drawer itself. The reason stays
 * plain text — `**` is two stars here, not bold (owner P77, 2026-12-08).
 */
export const WithRefs: Story = {
  render: () => (
    <div style={{ maxWidth: 1180, background: "var(--color-bg-soft)", padding: "var(--space-5)" }}>
      <BookingReview
        {...HREFS}
        refs={STORY_REFS}
        show={{ evidence: false }}
        reason={{ code: "judge_adjust", label: "Korrigiert", kind: "info" }}
        entries={[
          {
            id: "je-1",
            entryKey: "SV-2026-0686/E1",
            lines: INVOICE_LINES,
            currency: "EUR",
            kindLabel: "Aufwand",
            status: "proposed",
            confidence: "yellow",
            rationale:
              "Wie SV-2026-0412/E1 auf 4930 Bürobedarf: Beleg D-48213 nennt **Büromaterial**, die Zahlung T-90417 vom 03.09.2026 gleicht ihn aus.\nKein Hinweis auf Anlagegut.",
            sources: SOURCES,
            verdict: "adjust",
            judgeReasoning:
              "Steuerschlüssel von 8 auf 9 korrigiert: Beleg D-48213 weist 19 % aus. Derselbe Fehler stand in SV-2026-0686/E3 und wurde dort schon beanstandet.",
            checks: CHECKS_WITH_FINDING,
          },
        ]}
      />
    </div>
  ),
};

const GRID_ROW = (over: Partial<EditorRow> & { id: string }): EditorRow => ({
  datum: "2026-08-21",
  amount: "1.475,60",
  side: "S",
  bu: "9",
  account: "4930",
  accountName: "Bürobedarf",
  // The finding of the fixture: Belegfeld 1 typed as „RE-4417", the document says „RE-4471".
  externalDocumentNumber: "RE-4417",
  text: "Bürobedarf August",
  ...over,
});

/** Liste, voll — der Satz mit allen DATEV-Spalten, lesend (`JournalEntryGrid` im Slot). */
export const ListFull: Story = {
  render: () => (
    <div style={{ maxWidth: 1180, background: "var(--color-bg-soft)", padding: "var(--space-5)" }}>
      <BookingReview
        lines="full"
        show={{ evidence: false }}
        entries={[
          {
            id: "je-1",
            lines: INVOICE_LINES,
            currency: "EUR",
            kindLabel: "Aufwand",
            status: "proposed",
            rationale: RATIONALE,
            checks: CHECKS_WITH_FINDING,
            full: (
              <JournalEntryGrid
                rows={[GRID_ROW({ id: "1" })]}
                status="proposed"
                mode="full"
                contraAccount={{ account: "70044", name: "Bürobedarf Meier GmbH" }}
                documentNumber="RE-4471"
                documentAmount={1475.6}
                taxAccounts={TAX_ACCOUNTS_SKR03}
              />
            ),
          },
        ]}
      />
    </div>
  ),
};


/**
 * Fall-Ansicht, voll und bearbeitbar: der Editor steht im Slot und bearbeitet
 * den Satz; Beleg & USt rechts; „Diesen Satz ablehnen" unter den Blöcken. Die
 * Zahlung steht unter „Weitere Buchungen des Sachverhalts“ offen — die
 * Fall-Ansicht bearbeitet jeden Satz (0289).
 */
export const CaseEditable: Story = {
  render: function Render() {
    const [editing, setEditing] = useState(true);
    return (
      <div style={{ maxWidth: 1246 }}>
        <BookingReview
          lines="full"
          caseKind={{ label: "Aufwand mit Zahlung", description: "Rechnung und Zahlung in einem Sachverhalt." }}
          reason={{ code: "check_red:P-BELEG", label: "Belegnummer", kind: "warning" }}
          entries={[
            {
              id: "je-1",
              entryKey: "SV-2026-0686/E1",
              lines: INVOICE_LINES,
              currency: "EUR",
              kindLabel: "Aufwand",
              status: "proposed",
              confidence: "yellow",
              rationale: RATIONALE,
              sources: SOURCES,
              verdict: "adjust",
              judgeReasoning: JUDGE,
              checks: CHECKS_WITH_FINDING,
              evidence: DOCUMENT,
              actions: (
                <Button variant="tertiary" size="sm">
                  Diesen Satz ablehnen
                </Button>
              ),
              full: (
                <JournalEntryEditor
                  mode="full"
                  rows={[GRID_ROW({ id: "1" })]}
                  contraAccount={{ account: "70044", name: "Bürobedarf Meier GmbH" }}
                  documentNumber="RE-4471"
                  documentAmount={1475.6}
                  documentSide="S"
                  status="proposed"
                  taxAccounts={TAX_ACCOUNTS_SKR03}
                  editable={editing}
                  onEdit={() => setEditing(true)}
                  onCancel={() => setEditing(false)}
                  onSave={() => setEditing(false)}
                />
              ),
            },
            {
              id: "je-pay",
              entryKey: "SV-2026-0686/E2",
              lines: PAYMENT_LINES,
              currency: "EUR",
              kindLabel: "Zahlung",
              status: "proposed",
              confidence: "green",
              checks: CHECKS_PAYMENT,
            },
          ]}
        />
      </div>
    );
  },
};

/**
 * Ohne Urteil der Prüf-KI (`show.judge = false`), etwa in einer Sicht für den
 * Mandanten: derselbe Satz wie „Liste, kompakt“, der Befund nennt nur noch die
 * rote Prüfung; kein „Prüf-KI:“, kein Text der Prüf-KI, auch nicht in den Falten.
 */
export const JudgeHidden: Story = {
  render: () => (
    <div style={{ maxWidth: 1180, background: "var(--color-bg-soft)", padding: "var(--space-5)" }}>
      <BookingReview
        {...HREFS}
        show={{ evidence: false, judge: false }}
        reason={{ code: "check_red:P-BELEG", label: "Belegnummer", kind: "warning", detail: "RE-4417 statt RE-4471" }}
        entries={[
          {
            id: "je-1",
            entryKey: "SV-2026-0686/E1",
            lines: INVOICE_LINES,
            currency: "EUR",
            kindLabel: "Aufwand",
            status: "proposed",
            confidence: "yellow",
            rationale: RATIONALE,
            sources: SOURCES,
            verdict: "adjust",
            judgeReasoning: JUDGE,
            checks: CHECKS_WITH_FINDING,
          },
        ]}
      />
    </div>
  ),
};

/**
 * Routinefall: kein Prüfgrund, die Prüf-KI bestätigt — kein Befund, kein Kasten.
 * Es bleiben die Buchung, „Prüf-KI: Bestätigt“ mit ihrem Satz und die
 * bestandenen Prüfungen, alles zu, und die Entscheidung.
 */
export const RoutineCase: Story = {
  render: () => (
    <div style={{ maxWidth: 1180, background: "var(--color-bg-soft)", padding: "var(--space-5)" }}>
      <BookingReview
        {...HREFS}
        actions={DECISION}
        entries={[
          {
            id: "je-1",
            entryKey: "SV-2026-0702/E1",
            lines: INVOICE_LINES,
            currency: "EUR",
            kindLabel: "Aufwand",
            status: "proposed",
            confidence: "green",
            rationale: null,
            verdict: "confirm",
            judgeReasoning: "Wie die drei Vorbuchungen dieser Gegenpartei; Beleg, Betrag und Steuersatz stimmen.",
            checks: CHECKS_PASSED,
          },
        ]}
      />
    </div>
  ),
};

/**
 * „Aufwand mit Zahlung" (P58), zwei Formen. Oben ein Sachverhalt mit zwei
 * Sätzen: die Rechnung ist die Buchung der Zeile, die Zahlung steht zu unter
 * „Weitere Buchungen des Sachverhalts“ — Satzart, Kennung, Konten, Betrag,
 * Zustand —, daneben die Satzarten des Sachverhalts. Darunter ein Einzelsatz,
 * der Aufwand direkt an die Bank bucht, mit allen vier Zeilen einschließlich
 * des § 13b-Steuerpaars.
 */
export const ExpenseWithPayment: Story = {
  render: () => {
    const twoEntries: BookingReviewEntry[] = [
      { id: "je-inv", entryKey: "SV-2026-0686/E1", lines: INVOICE_LINES, currency: "EUR", kindLabel: "Aufwand", status: "proposed", confidence: "green", checks: CHECKS_PASSED },
      // Already accepted: a state other than „Vorschlag" stands as a StatusBadge in its line (0232).
      { id: "je-pay", entryKey: "SV-2026-0686/E2", lines: PAYMENT_LINES, currency: "EUR", kindLabel: "Zahlung", status: "accepted", confidence: "green", checks: CHECKS_PAYMENT },
    ];
    return (
      <div style={{ display: "grid", gap: "var(--space-6)", maxWidth: 1180 }}>
        <div style={{ background: "var(--color-bg-soft)", padding: "var(--space-5)" }}>
          <BookingReview
            {...HREFS}
            caseKind={{ label: "Aufwand mit Zahlung", description: "Rechnung und Zahlung in einem Sachverhalt." }}
            entries={twoEntries}
            actions={DECISION}
          />
        </div>
        <div style={{ background: "var(--color-bg-soft)", padding: "var(--space-5)" }}>
          <BookingReview
            {...HREFS}
            reason={{ code: "reverse_charge", label: "§13b", kind: "info", detail: "BU 94 · Sachverhalt 7" }}
            entries={[
              {
                id: "je-ftc",
                entryKey: "SV-2026-0711/E1",
                lines: REVERSE_CHARGE_BANK_LINES,
                currency: "EUR",
                // One entry with expense and bank account: its Satzart is „Aufwand" (GLOSSARY).
                kindLabel: "Aufwand",
                kindDescription: "Sachkonto und Geldkonto im selben Satz.",
                status: "proposed",
                rationale: "Lizenzgebühr eines Anbieters in Irland, per Kreditkarte bezahlt — § 13b, BU 94.",
                checks: CHECKS_PASSED,
              },
            ]}
          />
        </div>
      </div>
    );
  },
};

/**
 * Im Einsatz, so breit wie in der App bei 1280 px mit Seitenleiste und
 * Schritt-Leiste (~728 px): die Belege stehen unter dem Satz, vor der Handlung;
 * der volle Satz steht als `JournalEntryEditor` (lesend, mit „Bearbeiten") in
 * seiner weißen Fläche — wie in der Fall-Ansicht. Die DATEV-Spalten passen in
 * dieser Breite nicht ganz: der Satz scrollt in sich quer, Text behält 160 px,
 * die Handlung am Zeilenende bleibt stehen (0015, Nachtrag Spurbreiten).
 */
export const InUse: Story = {
  render: () => (
    <div style={{ maxWidth: 728 }}>
      <BookingReview
        lines="full"
        entries={[
          {
            id: "je-1",
            lines: INVOICE_LINES,
            currency: "EUR",
            kindLabel: "Aufwand",
            status: "proposed",
            confidence: "yellow",
            rationale: RATIONALE,
            sources: SOURCES,
            verdict: "adjust",
            judgeReasoning: JUDGE,
            checks: CHECKS_WITH_FINDING,
            evidence: DOCUMENT,
            actions: (
              <Button variant="tertiary" size="sm">
                Diesen Satz ablehnen
              </Button>
            ),
            full: (
              <JournalEntryEditor
                mode="full"
                rows={[GRID_ROW({ id: "1" })]}
                contraAccount={{ account: "70044", name: "Bürobedarf Meier GmbH" }}
                documentNumber="RE-4471"
                documentAmount={1475.6}
                documentSide="S"
                status="proposed"
                taxAccounts={TAX_ACCOUNTS_SKR03}
                editable={false}
                onEdit={() => {}}
              />
            ),
          },
        ]}
      />
    </div>
  ),
};


const FOLDOUT_LINES: JournalLine[] = [
  { side: "debit", accountNumber: "3100", accountName: "Fremdleistungen", amount: 1500.0, text: "UX-Beratung August LB-361353", taxKey: "9" },
  { side: "debit", accountNumber: "1576", accountName: "Abziehbare Vorsteuer 19 %", amount: 285.0, text: "UX-Beratung August LB-361353" },
  { side: "credit", accountNumber: "70412", accountName: "Studio Lindgrün UX Design", amount: 1785.0, text: "UX-Beratung August LB-361353" },
];
const FOLDOUT_PASSED = [
  ["P-SUMME", "Gleichen sich Soll und Haben aus?"],
  ["P-BETRAG", "Stimmt der gebuchte Betrag mit dem Beleg überein?"],
  ["P-UST", "Passt der Steuerschlüssel zum ausgewiesenen Steuersatz?"],
  ["P-BELEG", "Stimmt die Belegnummer mit dem Beleg überein?"],
  ["P-DATUM", "Liegt das Belegdatum im Zeitraum des Stapels?"],
  ["P-KONTO", "Passt das Sachkonto zur Leistung?"],
  ["P-KRED", "Ist der Kreditor der Aussteller des Belegs?"],
  ["P-VST", "Ist die Vorsteuer abziehbar ausgewiesen?"],
  ["P-EMPF", "Ist der Mandant Empfänger der Rechnung?"],
  ["P-DUBL", "Ist der Beleg nicht schon gebucht?"],
  ["P-TEXT", "Nennt der Buchungstext Leistung und Belegnummer?"],
  ["P-HIST", "Passt die Buchung zu den Vorbuchungen dieser Gegenpartei?"],
  ["P-BU", "Ist der Steuerschlüssel für das Konto zulässig?"],
] as const;
const FOLDOUT_NOT_CHECKABLE = [
  ["P-13B", "Ist die Umkehr der Steuerschuld richtig behandelt?"],
  ["P-ZAHL", "Ist die Rechnung schon bezahlt?"],
  ["P-SKONTO", "Wurde ein Skonto gezogen?"],
  ["P-LZ", "Stimmt der Leistungszeitraum mit dem Buchungsmonat?"],
  ["P-ANZ", "Ist eine Anzahlung verrechnet?"],
  ["P-GWG", "Ist ein geringwertiges Wirtschaftsgut darunter?"],
  ["P-PRIV", "Gibt es einen privaten Anteil?"],
  ["P-AUSL", "Liegt ein Auslandsbezug vor?"],
  ["P-RC", "Ist die Rechnung eine Gutschrift?"],
  ["P-VERTR", "Passt die Leistung zum Vertrag?"],
  ["P-KST", "Ist eine Kostenstelle nötig?"],
] as const;

/**
 * Im Aufklapper der Liste (0232, 0289): weiße Kästen im grauen Aufklapper.
 * Ohne Befund steht oben die Buchung; Begründung mit Quellen, 13 bestandene
 * und 11 nicht prüfbare Prüfungen je eine Zeile, zu. Die Entscheidung direkt
 * darunter.
 */
export const InFoldout: Story = {
  render: () => (
    <div style={{ maxWidth: 1180 }}>
      {/* With its card head (h2), as in the step: the section heads below are h3 (0232, N2). */}
      <Card>
        <CardHead title="Buchungsvorschläge" sub="1 offen" />
        <Table cols="var(--v2-tbl-pick) 96px minmax(0, 1.4fr) minmax(0, 1fr) 80px 120px">
          <HeadRow>
            <span />
            <span>Datum</span>
            <span>Beleg</span>
            <span>Gegenpartei</span>
            <span>Konto</span>
            <span className="v2num">Betrag</span>
          </HeadRow>
          <ExpandableRow
            defaultOpen
            summary={
              <>
                <span>12.09.2026</span>
                <span>Rechnung LB-361353</span>
                <span>Studio Lindgrün UX Design</span>
                <span className="lw-mono">3100</span>
                <span className="v2num">1.785,00 €</span>
              </>
            }
          >
            <BookingReview
              {...HREFS}
              entries={[
                {
                  id: "je-foldout",
                  entryKey: "SV-2026-0655/E1",
                  lines: FOLDOUT_LINES,
                  currency: "EUR",
                  kindLabel: "Aufwand",
                  kindDescription: "Ein Sachkonto für Aufwand, ein Personenkonto — eine Eingangsrechnung.",
                  status: "proposed",
                  confidence: "green",
                  rationale:
                    "Studio Lindgrün stellt monatlich UX-Beratung für die Produktentwicklung in Rechnung. Die Rechnung LB-361353 weist 1.500,00 € netto und 19 % Umsatzsteuer aus, Leistungszeitraum August 2026. Gebucht wie die Rechnungen für Juni und Juli: auf 3100 Fremdleistungen mit Vorsteuer 19 %, gegen den Kreditor 70412.",
                  sources: [
                    { key: "doc", art: "document", label: "Rechnung LB-361353", quote: "Leistung: UX-Beratung August 2026 · Netto 1.500,00 € · USt 19 % 285,00 €" },
                    { key: "hist", art: "history", label: "Vorbuchungen Studio Lindgrün UX Design", quote: "2 × 3100 Fremdleistungen, zuletzt 14.08.2026" },
                  ],
                  checks: [
                    ...FOLDOUT_PASSED.map(([code, question]) => ({ code, question, reason: "Erfüllt.", state: "green" as const })),
                    ...FOLDOUT_NOT_CHECKABLE.map(([code, question]) => ({ code, question, reason: "Am Beleg nicht vermerkt.", state: "open" as const })),
                  ],
                  technical: TECHNICAL.slice(0, 2),
                },
              ]}
              actions={DECISION}
            />
          </ExpandableRow>
        </Table>
      </Card>
    </div>
  ),
};
