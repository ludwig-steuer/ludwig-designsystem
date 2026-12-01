import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { JournalEntryGrid } from "./JournalEntryGrid";
import type { JournalRow } from "./journal-entry";
import { Card, CardHead } from "../../primitives/Table";
import { CaseDetailView } from "../accounting-case/CaseDetailView";
import { EntityHeader } from "../../patterns/EntityHeader";
import { Tabs } from "../../primitives/Nav";
import { EntityIcon } from "../../Icons";
import { TAX_ACCOUNTS_SKR03, TAX_ACCOUNTS_SKR04 } from "./fixtures";

const meta: Meta<typeof JournalEntryGrid> = {
  title: "v3/Entitäten/Buchungssatz/JournalEntryGrid",
  component: JournalEntryGrid,
};
export default meta;
type Story = StoryObj<typeof JournalEntryGrid>;

const ROW = (over: Partial<JournalRow> & { id: string }): JournalRow => ({
  datum: "2026-08-26",
  amount: "1.000,00",
  side: "S",
  bu: "9",
  account: "6815",
  accountName: "Bürobedarf",
  externalDocumentNumber: "RE-4471",
  text: "Bürobedarf Meier GmbH",
  ...over,
});

const ROWS: JournalRow[] = [
  ROW({ id: "r1" }),
  ROW({
    id: "r2",
    amount: "475,60",
    account: "6845",
    accountName: "EDV-Zubehör",
    text: "Toner",
    externalDocumentNumber2: "LS-9912",
    costCenter1: "K-100",
  }),
];

const CONTRA = { account: "70044", name: "Bürobedarf Meier GmbH", tag: "Kreditor" };

function Frame({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div style={{ padding: "var(--space-5)", maxWidth: 1180 }}>
      <Card>
        <CardHead title="Buchungssatz" sub={sub ?? "gebucht am 26.08.2026"} />
        <div style={{ padding: "var(--space-4)" }}>{children}</div>
      </Card>
    </div>
  );
}

/** Der Normalfall: sieben Spalten, das Gegenkonto darunter. */
export const Simple: Story = {
  render: () => (
    <Frame>
      <JournalEntryGrid
        rows={ROWS}
        status="posted"
        contraAccount={CONTRA}
        documentNumber="RE-4471"
        documentAmount={1475.6}
      />
    </Frame>
  ),
};

/**
 * § 13b — vier Zeilen, der Beleg ist netto. Die VSt-Zeile 1577 steht auf der
 * Belegseite, zählt aber nicht in den Rest: 8,66 gegen 8,66 → Rest 0,00 € (P50).
 */
export const ReverseCharge13b: Story = {
  render: () => (
    <Frame>
      <JournalEntryGrid
        rows={[
          ROW({ id: "rc1", amount: "8,66", bu: "94", account: "4806", accountName: "Wartungskosten Hard- und Software", externalDocumentNumber: "INV-2026-0400", text: "OpenAI API" }),
          ROW({ id: "rc2", amount: "1,65", bu: "", account: "1577", accountName: "Abziehbare Vorsteuer § 13b UStG 19 %", externalDocumentNumber: "INV-2026-0400", text: "OpenAI API" }),
          ROW({ id: "rc3", amount: "1,65", bu: "", side: "H", account: "1787", accountName: "Umsatzsteuer § 13b UStG 19 %", externalDocumentNumber: "INV-2026-0400", text: "OpenAI API" }),
          ROW({ id: "rc4", amount: "8,66", bu: "", side: "H", account: "1618", accountName: "Kreditkarte", externalDocumentNumber: "INV-2026-0400", text: "OpenAI API" }),
        ]}
        status="posted"
        documentNumber="INV-2026-0400"
        documentAmount={8.66}
        taxAccounts={TAX_ACCOUNTS_SKR03}
        journal
      />
    </Frame>
  ),
};

/**
 * `mode="full"` — zehn Spalten, und der Umschalter ist ein **Link**: der Modus
 * gehört zur Adresse, nicht zum Zustand. Ohne `modeHref` gibt es ihn nicht,
 * und damit auch keine gedruckte Taste ohne Wirkung (V14).
 */
export const Full: Story = {
  render: () => (
    <Frame sub="volle Sicht">
      <JournalEntryGrid
        rows={ROWS}
        status="posted"
        mode="full"
        modeHref={{ simple: "?sicht=einfach", full: "?sicht=voll" }}
        contraAccount={CONTRA}
        documentNumber="RE-4471"
        documentAmount={1475.6}
      />
    </Frame>
  ),
};

/**
 * Die Klappe „Journal (wird gespeichert)" in der DATEV-Stapelordnung: Konto ·
 * Kontoname · Buchungstext · Soll · Haben. Sie ist ein `<details>` und
 * funktioniert ohne JavaScript; die Summe steht in der Kopfzeile, damit sie
 * auch zugeklappt sichtbar ist.
 *
 * **`taxAccounts` beweist sich hier.** Ohne die Steuerkonten des
 * Kontenplans kann `deriveTax` das Steuerkonto nicht bestimmen, und eine Zeile
 * mit BU-Schlüssel bleibt eine Zeile; mit denen von SKR04 wird aus der Zeile
 * mit Schlüssel 9 ein Paar aus Netto und Vorsteuer. Der Editor an derselben
 * Rechnung zeigte vier Zeilen, das Raster drei — die Prop war der Unterschied
 * (Wiederabnahme 0113, M3; seit 0277 Steuerkonten statt Kontenrahmen).
 */
export const WithJournal: Story = {
  render: () => (
    <Frame>
      <JournalEntryGrid
        rows={ROWS}
        status="posted"
        journal
        taxAccounts={TAX_ACCOUNTS_SKR04}
        contraAccount={CONTRA}
        documentNumber="RE-4471"
        documentAmount={1475.6}
      />
    </Frame>
  ),
};

/** `onOpenLedger` je Zeile — als `ActionIcon`, nicht als Unicode-Zeichen. */
export const WithLedgerLink: Story = {
  render: () => (
    <Frame>
      <JournalEntryGrid
        rows={ROWS}
        status="accepted"
        contraAccount={CONTRA}
        documentNumber="RE-4471"
        documentAmount={1475.6}
        onOpenLedger={() => {}}
      />
    </Frame>
  ),
};

/**
 * Fehler, Warnung und Hinweis nebeneinander — **ohne** Beheben-Knopf: hier
 * gibt es nichts zu beheben. Wer die Zeile ändern will, öffnet den Editor.
 */
export const WithMessages: Story = {
  render: () => (
    <Frame sub="Vorschlag, mit Befunden">
      <JournalEntryGrid
        rows={ROWS}
        status="proposed"
        contraAccount={CONTRA}
        documentNumber="RE-4471"
        documentAmount={1600}
        messages={{
          errors: [{ code: "E-SUMME", message: "Der Rest geht nicht auf null." }],
          warnings: [{ code: "P-BELEG", message: "Belegfeld 1 ist in den Zeilen verschieden." }],
          hints: [{ code: "H-KOST", message: "Ohne Kostenstelle — für dieses Konto üblich." }],
        }}
      />
    </Frame>
  ),
};

/**
 * Ohne Zeilen. Die Spec führt das als **nicht anwendbar** — ein Satz ohne
 * Zeile ist kein Zustand des Rasters, sondern ein Fehler des Aufrufers. Genau
 * deshalb steht der Fall hier: er soll sichtbar abgefangen sein.
 */
export const Empty: Story = {
  render: () => (
    <Frame sub="ohne Zeilen">
      <JournalEntryGrid rows={[]} status="proposed" documentNumber="RE-4471" />
    </Frame>
  ),
};

/**
 * Die Ränder: ein Kontoname an der Grenze, ein negativer Betrag, sechs Zeilen
 * — und ein Satz, dessen Rest **nicht** aufgeht.
 */
export const Edges: Story = {
  render: () => (
    <Frame sub="Randfälle">
      <JournalEntryGrid
        rows={[
          ROW({
            id: "e1",
            accountName: "Reparaturen und Instandhaltung von Betriebs- und Geschäftsausstattung",
            amount: "12.480,55",
          }),
          ROW({ id: "e2", amount: "-240,00", text: "Gutschrift Teillieferung", bu: "" }),
          ROW({ id: "e3", amount: "0,00", text: "Nullzeile aus dem Import", account: "6800", accountName: "" }),
          ...ROWS.map((r) => ({ ...r, id: `${r.id}-b` })),
        ]}
        status="proposed"
        mode="full"
        modeHref={{ simple: "?sicht=einfach", full: "?sicht=voll" }}
        contraAccount={CONTRA}
        documentNumber="RE-4471"
        documentAmount={1475.6}
        journal
      />
    </Frame>
  ),
};

/** Im Einsatz: im Sachverhalt, wo das Raster gelesen und nicht bearbeitet wird. */
export const InUse: Story = {
  render: () => (
    <div style={{ padding: "var(--space-5)", maxWidth: 1180 }}>
      <CaseDetailView
        header={
          <EntityHeader
            icon={<EntityIcon entity="journal-entry" size={20} />}
            overline="Sachverhalt · Musterbau GmbH"
            title="Bürobedarf Meier GmbH"
            meta="RE-4471 · 1.475,60 €"
          />
        }
        tabs={
          <Tabs
            items={[
              { key: "journal_entry", label: "Buchung" },
              { key: "document", label: "Beleg" },
            ]}
            active="journal_entry"
            ariaLabel="Ansichten des Sachverhalts"
          />
        }
      >
        <Card>
          <CardHead title="Buchungssatz" sub="gebucht am 26.08.2026" />
          <div style={{ padding: "var(--space-4)" }}>
            <JournalEntryGrid
              rows={ROWS}
              status="posted"
              contraAccount={CONTRA}
              documentNumber="RE-4471"
              documentAmount={1475.6}
              journal
            />
          </div>
        </Card>
      </CaseDetailView>
    </div>
  ),
};

/**
 * Inside a form that already says where the entry stands (0176): the head
 * keeps the document and the balance, the state chip is gone — twice would be
 * D24 — and the way to the ledger is a **URL**, so middle click works.
 */
export const InAForm: Story = {
  render: () => (
    <Frame sub="in JournalEntryFacts">
      <JournalEntryGrid
        rows={ROWS}
        status="accepted"
        showStatus={false}
        documentNumber="RE-4471"
        documentAmount={1475.6}
        accountHref={(account) => `#account=${account}`}
        taxKeyHref={(taxKey) => `#taxKey=${taxKey}`}
      />
    </Frame>
  ),
};
