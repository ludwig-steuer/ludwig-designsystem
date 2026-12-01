import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";

import { JournalEntryEditor, type EditorRow } from "./JournalEntryEditor";
import { REGISTER, SOURCE_LABEL } from "../document-number/fixtures";
import { TAX_ACCOUNTS_OWN_INPUT_TAX, TAX_ACCOUNTS_SKR03, TAX_ACCOUNTS_SKR04 } from "./fixtures";

const meta: Meta<typeof JournalEntryEditor> = {
  title: "v3/Entitäten/Buchungssatz/JournalEntryEditor",
  component: JournalEntryEditor,
};
export default meta;
type Story = StoryObj<typeof JournalEntryEditor>;

/**
 * The 24 states from `Buchungseditor-Zustände.dc.html`, re-enacted because the
 * running screen shows only one at a time — and the rare ones (locked,
 * reversed, several errors) are where bugs settle.
 */

const CANDIDATES = {
  agent: [{ number: "6815", name: "Bürobedarf", reason: "Vorschlag von Ludwig" }],
  partner: [{ number: "6820", name: "Porto", reason: "zuletzt 12× bei dieser Gegenpartei" }],
};

const ROW: EditorRow = {
  id: "1",
  datum: "2026-08-21",
  amount: "1.475,60",
  side: "S",
  bu: "9",
  account: "6815",
  accountName: "Bürobedarf",
  externalDocumentNumber: "RE-4471",
  text: "Bürobedarf August",
  candidates: CANDIDATES,
};

const AGAINST = { account: "70044", name: "Bürobedarf Meier GmbH", tag: "Kreditor" };

const BASE = {
  rows: [ROW],
  contraAccount: AGAINST,
  documentNumber: "RE-4471",
  documentAmount: 1475.6,
  documentSide: "S" as const,
  status: "proposed" as const,
  taxAccounts: TAX_ACCOUNTS_SKR04,
  onSearchAccounts: async () => [{ number: "6600", name: "Werbekosten" }],
};

const Frame = ({ children }: { children: React.ReactNode }) => (
  <div className="v2card" style={{ padding: 18, maxWidth: 900 }}>
    {children}
  </div>
);

/**
 * S1 — im Formular, mit einer Warnung. Sie **blockiert nicht**: der Satz
 * lässt sich speichern, die Warnung steht sichtbar daneben und bietet ihren
 * Weg an („6820 einsetzen"). Die Quittungspflicht ist mit dem Owner-Entscheid
 * vom 2026-09-07 gestrichen — eine Warnung, die man abhaken **muss**, wird
 * abgehakt und nicht gelesen.
 */
export const S1_EditWithWarning: Story = {
  render: () => (
    <Frame>
      <JournalEntryEditor
        {...BASE}
        editable
        warnings={[
          {
            code: "P-KONTO",
            message: "Diese Gegenpartei wird sonst auf 6820 gebucht.",
            fixLabel: "6820 einsetzen",
            onFix: () => {},
          },
        ]}
        onCancel={() => {}}
        onSave={() => {}}
      />
    </Frame>
  ),
};

/** S2 — Split über zwei Zeilen, Vollansicht mit Währung, Beleg 2 und KOST. */
export const S2_SplitFull: Story = {
  render: () => (
    <Frame>
      <JournalEntryEditor
        {...BASE}
        mode="full"
        editable
        rows={[
          { ...ROW, amount: "1.000,00", text: "Bürobedarf", costCenter1: "100" },
          { ...ROW, id: "2", amount: "475,60", account: "6845", accountName: "EDV-Zubehör", text: "Toner", costCenter1: "200" },
        ]}
        onCancel={() => {}}
        onSave={() => {}}
      />
    </Frame>
  ),
};

/** S3 — Automatikkonto: der Schlüssel steht am Konto, das Feld ist gesperrt. */
export const S3_AutomaticAccount: Story = {
  render: () => (
    <Frame>
      <JournalEntryEditor
        {...BASE}
        editable
        rows={[{ ...ROW, account: "4400", accountName: "Erlöse 19 % USt", buLocked: true }]}
        hints={[{ code: "P-UST", message: "4400 ist ein Automatikkonto — der Steuerschlüssel kommt vom Konto." }]}
        onCancel={() => {}}
        onSave={() => {}}
      />
    </Frame>
  ),
};

/** S5 — der Betrag weicht vom Beleg ab: der Rest steht rot im Header. */
export const S5_RemainderDoesNotBalance: Story = {
  render: () => (
    <Frame>
      <JournalEntryEditor
        {...BASE}
        editable
        rows={[{ ...ROW, amount: "1.400,00" }]}
        warnings={[{ code: "P-BETRAG", message: "Beleg 1.475,60 €, gebucht 1.400,00 € — Abweichung 75,60 €." }]}
        onCancel={() => {}}
        onSave={() => {}}
      />
    </Frame>
  ),
};

const REVERSE_CHARGE_ROW = (over: Partial<EditorRow> & { id: string }): EditorRow => ({
  ...ROW,
  externalDocumentNumber: "INV-2026-0400",
  text: "OpenAI API",
  candidates: undefined,
  ...over,
});

const REVERSE_CHARGE_ROWS: EditorRow[] = [
  REVERSE_CHARGE_ROW({ id: "rc1", amount: "8,66", bu: "94", account: "4806", accountName: "Wartungskosten Hard- und Software" }),
  REVERSE_CHARGE_ROW({ id: "rc2", amount: "1,65", bu: "", account: "1577", accountName: "Abziehbare Vorsteuer § 13b UStG 19 %" }),
  REVERSE_CHARGE_ROW({ id: "rc3", amount: "1,65", bu: "", side: "H", account: "1787", accountName: "Umsatzsteuer § 13b UStG 19 %" }),
  REVERSE_CHARGE_ROW({ id: "rc4", amount: "8,66", bu: "", side: "H", account: "1618", accountName: "Kreditkarte" }),
];

const FTC = { externalDocumentNumber: "OCAKSCTE-0037", text: "FTC Gephyra" };

/**
 * § 13b — der Kern legt das Steuerpaar selbst an (VSt 1577 Soll, USt 1787
 * Haben). Der Beleg ist netto: die VSt-Zeile auf der Belegseite zählt **nicht**
 * in den Rest, sonst stünde „Rest −1,65 €" rot an einem richtigen Satz (P50).
 * Alle vier Zeilen bleiben sichtbar; nur die Summe im Kopf lässt sie weg.
 *
 * Darunter derselbe Fall **mit Gegenkonto** — FTC Gephyra, Beleg
 * OCAKSCTE-0037, SKR04, Kreditor 70145: das Gegenkonto trägt nur den
 * Belegbetrag, 1,50 — nicht 1,79. Der Kopf des Journals sagt „Σ S 1,79 € = Σ H
 * 1,79 €". Bis 2026-10-01 stand dort „≠ Σ H 2,08 €": der Editor rechnete mit
 * einer eigenen, veralteten Kopie von `journalLines`.
 */
export const ReverseCharge13b: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 24 }}>
      <Frame>
        <JournalEntryEditor
          {...BASE}
          contraAccount={null}
          documentNumber="INV-2026-0400"
          documentAmount={8.66}
          taxAccounts={TAX_ACCOUNTS_SKR03}
          rows={REVERSE_CHARGE_ROWS}
          editable
          onCancel={() => {}}
          onSave={() => {}}
        />
      </Frame>
      <Frame>
        <JournalEntryEditor
          {...BASE}
          contraAccount={{ ...AGAINST, account: "70145", name: "FTC Gephyra" }}
          documentNumber="OCAKSCTE-0037"
          documentAmount={1.5}
          taxAccounts={TAX_ACCOUNTS_SKR04}
          rows={[
            REVERSE_CHARGE_ROW({ ...FTC, id: "ftc1", amount: "1,50", bu: "94", account: "6837", accountName: "Aufwendungen für die zeitlich befristete Überlassung von Rechten" }),
            REVERSE_CHARGE_ROW({ ...FTC, id: "ftc2", amount: "0,29", bu: "", account: "1407", accountName: "Abziehbare Vorsteuer nach § 13b UStG 19 %" }),
            REVERSE_CHARGE_ROW({ ...FTC, id: "ftc3", amount: "0,29", bu: "", side: "H", account: "3837", accountName: "Umsatzsteuer nach § 13b UStG 19 %" }),
          ]}
          editable
          onCancel={() => {}}
          onSave={() => {}}
        />
      </Frame>
    </div>
  ),
};

/**
 * Eigenes Vorsteuerkonto: Der Mandant bucht alle Vorsteuer zu 19 % auf 1400
 * „Abziehbare Vorsteuer“, nicht auf das Standardkonto 1406. Die abgeleitete
 * Steuerzeile im Journal steht deshalb auf 1400 — der Editor nimmt das Konto
 * aus den Steuerkonten des Kontenplans (`taxAccounts`), nicht aus dem
 * Kontenrahmen. Brutto 119,00 € → 100,00 € auf 6815 und 19,00 € auf 1400.
 */
export const ClientInputTaxAccount: Story = {
  render: () => (
    <Frame>
      <JournalEntryEditor
        {...BASE}
        taxAccounts={TAX_ACCOUNTS_OWN_INPUT_TAX}
        rows={[{ ...ROW, amount: "119,00", candidates: undefined }]}
        documentAmount={119}
        editable
        onCancel={() => {}}
        onSave={() => {}}
      />
    </Frame>
  ),
};

/** S12 — mehrere Fehler: Speichern bleibt gesperrt, jeder Fehler nennt sich. */
export const S12_MultipleErrors: Story = {
  render: () => (
    <Frame>
      <JournalEntryEditor
        {...BASE}
        editable
        rows={[{ ...ROW, amount: "1.400,00", account: "" }]}
        errors={[
          { code: "P-SUMME", message: "Soll 1.400,00 € gegen Haben 1.475,60 €." },
          { code: "E-KONTO", message: "Für die erste Zeile fehlt das Konto." },
        ]}
        onCancel={() => {}}
        onSave={() => {}}
      />
    </Frame>
  ),
};

/** S23 — der Judge beanstandet, und es liegt zusätzlich ein Fehler an. */
export const S23_JudgeFlaggedWithError: Story = {
  render: () => (
    <Frame>
      <JournalEntryEditor
        {...BASE}
        editable
        errors={[{ code: "P-UST", message: "Beleg weist 7 % aus, gebucht ist BU 9 (19 %)." }]}
        aiReview={{
          verdict: "flag",
          confidence: "red",
          rationale: "Steuersatz aus der Positionszeile übernommen.",
          judgeReasoning: "Der Beleg weist 7 % aus. Der Satz bucht 19 % — bitte manuell prüfen.",
          errors: ["Steuersatz widerspricht dem Beleg."],
          sources: [{ key: "1", art: "document", label: "RE-4471", quote: "zzgl. 7 % USt" }],
        }}
        onCancel={() => {}}
        onSave={() => {}}
      />
    </Frame>
  ),
};

/**
 * **Der Regelfall der Stapelabnahme: bestätigt — und die Begründung steht
 * trotzdem da.**
 *
 * Bis 2026-09-10 verschwand der ganze Kasten, sobald der Judge `confirm`
 * sagte und kein Befund anlag. Der Gedanke dahinter war richtig — wer jedem
 * bestätigten Satz seine Begründung aufdrängt, macht sie wertlos —, aber die
 * Folge war falsch: in der Stapelabnahme ist `confirm` der Regelfall, und
 * damit fehlte die Begründung genau dort, wo jemand hundert Sätze durchgeht
 * und bei einem wissen will, warum er so aussieht.
 *
 * Jetzt gilt: **eingeklappt, aber vorhanden.** Aufgeklappt wird weiterhin nur,
 * wo der Judge es verlangt (`flag`) oder ein Fehler anliegt.
 *
 * Die **Konfidenz steht als Wort** neben der Überschrift, nicht nur als
 * farbiger Punkt: hier ist Platz, und eine Farbe ohne Wort ist keine Aussage
 * (V7). `compact` bleibt der Buchungszeile, wo die Spalte schmal ist.
 */
export const S24_ConfirmedWithRationale: Story = {
  render: () => (
    <Frame>
      <JournalEntryEditor
        {...BASE}
        editable={false}
        aiReview={{
          verdict: "confirm",
          confidence: "green",
          rationale:
            "Der Lieferant ist als Vermieter hinterlegt, der Betrag entspricht der Vormonatsmiete, und die Laufzeit des Vertrags deckt den August.",
          judgeReasoning: "Konto, Steuersatz und Betrag stimmen mit dem Vertrag überein.",
          sources: [
            { key: "1", art: "rule", label: "Wiederkehr: Miete Musterstraße" },
            { key: "2", art: "document", label: "RE-2026-0042" },
          ],
        }}
        onCancel={() => {}}
        onSave={() => {}}
      />
    </Frame>
  ),
};

/**
 * Die Gegenprobe: **nichts zu sagen, also kein Kasten.** Ohne Begründung,
 * ohne Judge-Satz, ohne Quelle und ohne Befund gibt es nichts aufzuklappen —
 * und ein Kasten, der leer aufgeht, ist ein gebrochenes Versprechen.
 */
export const S25_NothingToExplain: Story = {
  render: () => (
    <Frame>
      <JournalEntryEditor
        {...BASE}
        editable={false}
        aiReview={{ verdict: "confirm", confidence: "green" }}
        onCancel={() => {}}
        onSave={() => {}}
      />
    </Frame>
  ),
};

/**
 * Ohne Zeilen. Die Spec führt „leer" als **nicht anwendbar** — ein
 * Buchungssatz ohne Zeile ist kein Zustand des Editors, sondern ein Fehler
 * des Aufrufers. Die Story steht trotzdem hier, und genau deshalb: der Fehler
 * soll **sichtbar abgefangen** sein, nicht in einer leeren Fläche enden.
 * Gemessen: „Keine Buchungszeilen.", der Hinweis „Noch keine Zeile …",
 * Speichern gesperrt.
 */
export const Empty: Story = {
  render: () => (
    <Frame>
      <JournalEntryEditor
        {...BASE}
        rows={[]}
        contraAccount={null}
        editable
        hints={[{ code: "E-LEER", message: "Noch keine Zeile — mit „+ Zeile (Split)“ beginnen." }]}
        onCancel={() => {}}
        onSave={() => {}}
      />
    </Frame>
  ),
};

/* ── 0015 · The three points of the release ───────────────────────────────
   They stand at the end because they are not among the 24 states of the
   prototype: they are abilities the caller switches on. */

/**
 * §2 — **Belegfeld 1 in alle Zeilen übernehmen.** Der Knopf steht dort, wo
 * „Rest einsetzen" steht, und erscheint nur, wenn die aktiven Zeilen
 * verschiedene Werte tragen (der leere Wert zählt mit — er ist die häufigste
 * Abweichung). Das Feld selbst ist `DocumentNumberField` (0014), mit dem Weg
 * ins Register und dem Hinweis, wenn die geltende Nummer eine andere ist.
 */
export const DocumentNumberAcrossRows: Story = {
  render: function Render() {
    const [rows, setRows] = useState<EditorRow[]>([
      { ...ROW, externalDocumentNumber: "RE-4471" },
      { ...ROW, id: "2", amount: "89,90", account: "6820", accountName: "Porto", externalDocumentNumber: "", text: "Porto August" },
    ]);
    return (
      <Frame>
        <JournalEntryEditor
          {...BASE}
          rows={rows}
          key={rows.map((r) => r.externalDocumentNumber).join("|")}
          editable
          documentNumberSourceLabel={SOURCE_LABEL}
          // The number that holds: the one from DATEV beats the computed one.
          dominantDocumentNumber={REGISTER[1]}
          onOpenDocumentNumberRegister={() => {}}
          onSave={(next) => setRows(next)}
        />
      </Frame>
    );
  },
};

/**
 * §3 — **das Gegenkonto ist bearbeitbar**, mit demselben `AccountField` wie
 * die Zeilen. Die Seite (S/H) bleibt fest: sie ist die Gegenseite des Belegs,
 * und ein Umschalter dort erzeugte einen Satz, der nicht aufgeht. Das `≠` in
 * der Summenzeile ist die ehrlichere Rückmeldung.
 */
export const ContraAccountEditable: Story = {
  render: function Render() {
    const [gk, setGk] = useState(AGAINST);
    return (
      <Frame>
        <JournalEntryEditor
          {...BASE}
          contraAccount={gk}
          editable
          onContraAccountChange={(account, name) => setGk({ ...gk, account: account, name })}
          contraAccountCandidates={{
            partner: [{ number: "70044", name: "Bürobedarf Meier GmbH", reason: "Kreditor des Belegs" }],
            all: [{ number: "1200", name: "Bank" }],
          }}
          onOpenLedger={() => {}}
          onSave={() => {}}
        />
      </Frame>
    );
  },
};

/**
 * Was **nur** der Editor kann, in einer Story: die drei Schnellaktionen
 * (`quickActions`, mit Alt+K/W/P am Knopf), der Weg zum Steuerschlüssel
 * (`onOpenTaxKey`), die Sperre (`locked`) samt Storno-Grund — und die drei
 * Wege aus dem Lesezustand heraus: `onEdit` schreibt den Satz um, `onDelete`
 * storniert ihn, `deletable` entscheidet, ob es den Weg überhaupt gibt.
 *
 * Diese Props hatten bis zum Schnitt keinen Nachweis: die Datei lag mit
 * 17 Stories über der Grenze, und zwei davon standen ausdrücklich als offene
 * Lücke in 0015 (M11). Nach dem Schnitt ist Platz — das Lesen zeigt jetzt
 * `JournalEntryGrid` (0113). Der dritte Block hier ist der Nachtrag der
 * Abnahme vom 2026-09-07: `onEdit`, `onDelete` und `deletable` hingen an den
 * acht entfernten Lese-Stories und standen danach ohne da.
 */
export const S20_EditorOnly: Story = {
  render: function Render() {
    const [log, setLog] = useState<string[]>([]);
    return (
      <Frame>
        <JournalEntryEditor
          {...BASE}
          editable
          quickActions={{
            clarificationAccount: () => {},
            sameAsLast: () => {},
            privateShare: () => {},
          }}
          onOpenTaxKey={() => {}}
        />
        <div style={{ height: "var(--space-5)" }} />
        <JournalEntryEditor
          {...BASE}
          status="reversed"
          editable={false}
          locked={{ reason: "Der Satz ist storniert und nicht mehr zu ändern." }}
          reversedReason="Doppelt erfasst, siehe RE-4471-B."
        />
        <div style={{ height: "var(--space-5)" }} />
        {/* Read-only, but with both ways out: "Ändern" and "Löschen". `deletable`
            without `onDelete` showed no button — the key would exist but do nothing (V14). */}
        <JournalEntryEditor
          {...BASE}
          status="accepted"
          editable={false}
          deletable
          onEdit={() => setLog((p) => [...p, "Ändern"])}
          onDelete={(reason) => setLog((p) => [...p, `Storniert: ${reason}`])}
          // The way into the ledger, **read-only** too: it hung on no editor story
          // until 0113, since the eight reading stories moved into the grid.
          onOpenLedger={() => setLog((p) => [...p, "Kontenblatt"])}
          // The same for the tax key (F271): the reading row had it as dead
          // text while the note line under it was already a way.
          onOpenTaxKey={(bu) => setLog((p) => [...p, `Schlüssel ${bu}`])}
        />
        <p className="v2muted">
          {log.length === 0 ? "Noch nichts ausgelöst." : log.join(" · ")}
        </p>
      </Frame>
    );
  },
};

/**
 * 0249 — **Booked by hand** („Selbst buchen", F760): a case without a
 * proposal opens with a draft from the invoice — date, gross amount,
 * Belegfeld 1; the account is still open. The draft is not saved yet and has
 * no status, so the head shows no badge, not „Vorschlag".
 */
export const DraftByHand: Story = {
  render: () => {
    const { status: _, ...base } = BASE;
    return (
      <Frame>
        <JournalEntryEditor
          {...base}
          rows={[{ ...ROW, bu: "", account: "", accountName: "", text: "", candidates: { partner: CANDIDATES.partner } }]}
          editable
          onCancel={() => {}}
          onSave={() => {}}
        />
      </Frame>
    );
  },
};
