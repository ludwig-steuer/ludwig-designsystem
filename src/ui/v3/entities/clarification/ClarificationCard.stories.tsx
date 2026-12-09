import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useState } from "react";

import { Drawer } from "../../primitives/Drawer";
import { Segmented } from "../../primitives/Nav";
import { STORY_REFS } from "../../primitives/text-refs-fixtures";
import { RecordPager } from "../../primitives/RecordPager";
import { Card, CardHead } from "../../primitives/Table";
import { ClarificationCard, type ClarificationDetailVM } from "./ClarificationCard";
import { ClarificationThread } from "./ClarificationThread";
import { ITEMS as THREAD } from "./thread-fixtures";
import { RESOLVED_WORD, type ClarificationVM } from "./Clarification";

const meta: Meta<typeof ClarificationCard> = {
  title: "v3/Entitäten/Klärung/ClarificationCard",
  component: ClarificationCard,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof ClarificationCard>;

const BASE: ClarificationVM = {
  id: "c1",
  title: "Bewirtung oder Reisekosten? Beleg nennt beides",
  state: "open",
  severity: "required",
  type: "question",
  audience: "accounting",
  raisedAt: "2026-08-26T09:12:00+02:00",
};

const AGENT_DETAIL: ClarificationDetailVM = {
  question: "Soll der Beleg als Bewirtung (4650) oder als Reisekosten (4670) gebucht werden?",
  context:
    "Der Beleg der Musterfirma GmbH nennt vier Personen und eine Übernachtung. Bewirtung " +
    "verlangt die Teilnehmerangabe, Reisekosten nicht — die Zuordnung ändert den Vorsteuerabzug.",
  text:
    "Der Beleg trägt sowohl Speisen (68,40 €) als auch eine Übernachtung (172,00 €). " +
    "Bei gemischten Belegen bucht Ludwig nach dem überwiegenden Anteil, sofern die " +
    "Kanzlei nichts anderes festlegt.",
  recommendation: "Reisekosten (4670)",
  facts: [
    { label: "Betrag", value: "240,40 €" },
    { label: "Belegdatum", value: "21.08.2026" },
    { label: "Gegenpart", value: "Musterfirma GmbH" },
    { label: "Teilnehmer laut Beleg", value: "4" },
  ],
  sources: [
    { kind: "source_doc", label: "Beleg RE-2026-4471", href: "#" },
    { kind: "ledger_account", label: "4670 Reisekosten Arbeitnehmer", href: "#" },
  ],
  // Raw, as stored on the row — the words come from the domain
  // (`clarification_question_type` and the module, findings L-10 and L-11).
  questionType: "agent_clarification",
  sourceModule: "booking-module",
  answerKind: "single_choice",
  answerOptions: ["Bewirtung (4650)", "Reisekosten (4670)"],
  allowFreeText: true,
};

const EVIDENCE: ClarificationDetailVM["evidence"] = {
  cases: [{ id: "case-0042", number: "2026-0042", title: "Bewirtung Musterfirma GmbH mit Übernachtung" }],
  statements: [{ id: "imp-2026-08", paymentAccount: "1800 Sparkasse Musterstadt", periodFrom: "2026-08-01", periodTo: "2026-08-31" }],
  documents: [
    { id: "doc-4471", shortRef: "D-0303", cited: true, date: "2026-08-21", name: "Musterfirma GmbH", number: "RE-2026-4471", amount: 240.4, currency: "EUR" },
    // Without key — the mixed group in the box (0284 H2): „—" in „Nummer", the pick on the date.
    { id: "doc-4470", date: "2026-08-14", name: "Hotel am Markt GmbH & Co. KG", number: "HM-88213", amount: 172, currency: "EUR" },
  ],
  accounts: [
    { id: "4650", number: "4650", name: "Bewirtungskosten" },
    { id: "4670", cited: true, number: "4670", name: "Reisekosten Arbeitnehmer" },
  ],
  payments: [
    { id: "bt-1", shortRef: "T-0261", date: "2026-08-23", amount: -240.4, currency: "EUR", counterparty: "Musterfirma GmbH", purpose: "EREF+RE-2026-4471 SVWZ+RE-2026-4471 Bewirtung 21.08.2026", paymentAccount: "Sparkasse Musterstadt" },
    { id: "bt-2", shortRef: "T-0264", date: "2026-08-29", amount: -2840.12, currency: "EUR", counterparty: "Katharina Oberländer-Wittmann", purpose: "Lohn – Aktueller Monat August 2026 Personalnummer 0042", paymentAccount: "Sparkasse Musterstadt" },
  ],
  entries: [
    { id: "je-1", date: "2026-08-21", debit: "4670", credit: "70021", amount: 240.4, currency: "EUR", taxKey: "9", state: "proposed" },
    { id: "je-2", date: "2026-07-18", debit: "4650", credit: "70021", amount: 118.2, currency: "EUR", taxKey: "9", state: "posted" },
    { id: "je-3", date: "2026-06-30", debit: "4650", credit: "70021", amount: 86.5, currency: "EUR", taxKey: "9", state: "accepted" },
  ],
  other: [{ kind: "clarification", id: "cl-7", label: "Rückfrage vom 12.07.2026: Bewirtung mit Übernachtung" }],
};

/**
 * In the batch review (0214): the link to the case, recommendation and basis,
 * sources and context in one block — every kind a fold-out with its count,
 * named entries first —, the options as whole rows, the free text beside
 * them, the small exits under the main button.
 */
export const InBatchReview: Story = {
  render: () => {
    const [picked, setPicked] = useState<string | null>(null);
    return (
      <div style={{ maxWidth: 760 }}>
        <ClarificationCard
          clarification={{ ...BASE, ...AGENT_DETAIL, evidence: EVIDENCE, raisedBy: null }}
          mode="answer"
          caseLink={{ label: "Sachverhalt 2026-0042 · Bewirtung Musterfirma", href: "#case=2026-0042" }}
          onSelect={(item) => setPicked(`${item.kind}:${item.id}`)}
          submitLabel="Antwort speichern und zurück an Ludwig"
          onAnswer={async () => {}}
          onResolve={async () => {}}
          onDefer={async () => {}}
        />
        <p className="lw-ui-hint">{picked ? `Drawer öffnet: ${picked}` : "Klick auf eine Zeile öffnet einen Drawer."}</p>
        {/* The thread of the case under the card (0214): the question on screen last, marked. */}
        <ClarificationThread items={THREAD} currentId="q4" />
      </div>
    );
  },
};

/** At the case: the same card without the case link; without options only the answer field. */
export const AtCaseFreeText: Story = {
  render: () => (
    <div style={{ maxWidth: 760 }}>
      <ClarificationCard
        clarification={{ ...BASE, ...AGENT_DETAIL, answerOptions: [], answerKind: "free_text", evidence: { accounts: EVIDENCE!.accounts ?? [] } }}
        mode="answer"
        onAnswer={async () => {}}
        onResolve={async () => {}}
        onDefer={async () => {}}
      />
    </div>
  ),
};

/** Deferred: lifting it is a small line like the other exits, not a button below the card. */
export const DeferredWithUndo: Story = {
  render: () => (
    <div style={{ maxWidth: 760 }}>
      <ClarificationCard
        clarification={{ ...BASE, ...AGENT_DETAIL, state: "deferred", deferredUntil: "2026-10-12", deferredReason: "wartet auf Unterlagen" }}
        mode="answer"
        onAnswer={async () => {}}
        onResolve={async () => {}}
        onDefer={async () => {}}
        onUndefer={async () => {}}
      />
    </div>
  ),
};

export const Filled: Story = {
  render: () => (
    <Card>
      <CardHead title="Rückfrage" sub="gelesen, nicht beantwortet" />
      <div style={{ padding: "var(--space-4)" }}>
        <ClarificationCard clarification={{ ...BASE, ...AGENT_DETAIL }} />
      </div>
    </Card>
  ),
};

/** All three answer shapes side by side, each with a working round trip. */
export const Answering: Story = {
  render: function Answering() {
    const [log, setLog] = useState<string[]>([]);
    const answer = async (what: string) =>
      setLog((prev) => [...prev, `${new Date().toLocaleTimeString("de-DE")} · ${what}`]);

    return (
      <div style={{ display: "grid", gap: "var(--space-6)" }}>
        <Card>
          <CardHead title="Auswahl" sub="single_choice mit Ergänzung" />
          <div style={{ padding: "var(--space-4)" }}>
            <ClarificationCard
              mode="answer"
              clarification={{ ...BASE, ...AGENT_DETAIL }}
              onAnswer={(a) => answer(`Auswahl: ${a.optionId ?? "—"}${a.text ? ` (${a.text})` : ""}`)}
              onResolve={(reason) => answer(`${RESOLVED_WORD}: ${reason}`)}
              onDefer={(until, reason) => answer(`Zurückgestellt bis ${until}: ${reason}`)}
            />
          </div>
        </Card>

        <Card>
          <CardHead title="Ja/Nein" sub="yes_no als zwei Optionen" />
          <div style={{ padding: "var(--space-4)" }}>
            <ClarificationCard
              mode="answer"
              clarification={{
                ...BASE,
                id: "c2",
                title: "Ist die Rechnung bereits bezahlt?",
                severity: "optional",
                question: null,
                context: null,
                text: "Auf dem Konto ist kein Abgang zu finden.",
                answerKind: "yes_no",
                // No options passed: yes_no brings its own two (0222 Nachtrag).
                questionType: "opos_clearing_mismatch",
                sourceModule: "datev-mirror",
              }}
              onAnswer={(a) => answer(`Ja/Nein: optionId ${a.optionId ?? "—"}`)}
            />
          </div>
        </Card>

        <Card>
          <CardHead title="Freitext" sub="free_text ohne Optionen" />
          <div style={{ padding: "var(--space-4)" }}>
            <ClarificationCard
              mode="answer"
              clarification={{
                ...BASE,
                id: "c3",
                title: "Wie soll der Zuschuss behandelt werden?",
                question: null,
                context: null,
                text: "Der Betrag von 1.800,00 € lässt sich keiner Rechnung zuordnen.",
                answerKind: "free_text",
                questionType: "other",
                sourceModule: "booking-module",
              }}
              onAnswer={(a) => answer(`Freitext: ${a.text ?? "—"}`)}
              onDefer={(until, reason) => answer(`Zurückgestellt bis ${until}: ${reason}`)}
              // The third time: from here only a person may defer, and this
              // viewer is the agent. The button stays and says why it will
              // not go.
              deferLockedReason="Zweimal zurückgestellt — ab jetzt nur noch von Hand"
            />
          </div>
        </Card>

        <Card>
          <CardHead title="Altlast" sub="document_upload — kein Upload mehr" />
          <div style={{ padding: "var(--space-4)" }}>
            <ClarificationCard
              mode="answer"
              clarification={{
                ...BASE,
                id: "c4",
                title: "Rechnung von o2 über 23,80 € fehlt",
                question: null,
                context: null,
                text: "Zu der Abbuchung liegt kein Beleg vor.",
                answerKind: "document_upload",
                questionTypeLabel: "Beleg fehlt",
                originLabel: "Buchungsvorschlag",
              }}
              onAnswer={() => answer("darf nicht passieren")}
              // **The case the exits exist for.** This question cannot be
              // answered any more — the upload went with F125 — so resolving
              // and deferring are the only ways left. While they hung on
              // `canAnswer`, this one had neither.
              onResolve={(reason) => answer(`${RESOLVED_WORD}: ${reason}`)}
              onDefer={(until, reason) => answer(`Zurückgestellt bis ${until}: ${reason}`)}
            />
          </div>
        </Card>

        <Card>
          <CardHead title="Rundlauf" sub="was die Karte gemeldet hat" />
          <div style={{ padding: "var(--space-4)" }}>
            {log.length === 0 ? (
              <span className="v2muted">Noch nichts gesendet.</span>
            ) : (
              <ul style={{ margin: 0, paddingLeft: "var(--space-4)" }}>
                {log.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>
    );
  },
};

export const WithRecommendation: Story = {
  render: () => (
    <Card>
      <CardHead title="Empfehlung (Altbestand)" sub="wörtlicher Treffer wird zur Vorauswahl, ohne Markierung" />
      <div style={{ padding: "var(--space-4)" }}>
        <ClarificationCard
          mode="answer"
          clarification={{ ...BASE, ...AGENT_DETAIL }}
          onAnswer={async () => {}}
        />
      </div>
    </Card>
  ),
};

/** The app's shape since 2026-10-24: the option named apart, the recommendation only the why. */
const RECOMMENDED: Pick<ClarificationDetailVM, "recommendedOption" | "recommendation"> = {
  recommendedOption: "Reisekosten (4670)",
  recommendation:
    "Die Übernachtung macht 172,00 € der 240,40 € aus, und bei gemischten Belegen zählt der überwiegende Anteil.",
};

/** Answering (0214, owner 2026-10-24): the recommended option preselected and marked, the callout gives only the why. */
export const WithRecommendedOption: Story = {
  render: () => (
    <Card>
      <CardHead title="Empfohlene Option" sub="vorgewählt, in der Zeile markiert, Callout nur das Warum" />
      <div style={{ padding: "var(--space-4)" }}>
        <ClarificationCard mode="answer" clarification={{ ...BASE, ...AGENT_DETAIL, ...RECOMMENDED }} onAnswer={async () => {}} />
      </div>
    </Card>
  ),
};

/** Reading: no row to mark, so the callout names the option before its why. */
export const RecommendedOptionRead: Story = {
  render: () => (
    <Card>
      <CardHead title="Empfohlene Option, gelesen" sub="der Callout nennt die Option" />
      <div style={{ padding: "var(--space-4)" }}>
        <ClarificationCard clarification={{ ...BASE, ...AGENT_DETAIL, ...RECOMMENDED }} />
      </div>
    </Card>
  ),
};

/** The option without a why: answering, the word in the row says it all; reading, the callout names the option alone. */
export const RecommendedOptionWithoutReason: Story = {
  render: () => (
    <Card>
      <CardHead title="Empfohlene Option ohne Begründung" sub="oben beim Antworten, unten gelesen" />
      <div style={{ padding: "var(--space-4)", display: "grid", gap: "var(--space-6)" }}>
        <ClarificationCard
          mode="answer"
          clarification={{ ...BASE, ...AGENT_DETAIL, ...RECOMMENDED, recommendation: null }}
          onAnswer={async () => {}}
        />
        <ClarificationCard clarification={{ ...BASE, ...AGENT_DETAIL, ...RECOMMENDED, recommendation: null }} />
      </div>
    </Card>
  ),
};

/** Without an audit trail: asker and answerer alone already make the history. */
export const People: Story = {
  render: () => (
    <Card>
      <CardHead title="Ohne Audit-Spur" sub="raisedBy und answeredBy als Actor bzw. String" />
      <div style={{ padding: "var(--space-4)" }}>
        <ClarificationCard
          clarification={{
            ...BASE,
            ...AGENT_DETAIL,
            state: "answered",
            answeredAt: "2026-08-26T15:04:00+02:00",
            raisedBy: { kind: "agent", id: null, label: null },
            answeredBy: "S. Vogt",
          }}
        />
      </div>
    </Card>
  ),
};

export const History: Story = {
  render: () => (
    <Card>
      <CardHead title="Verlauf" sub="gefragt · beantwortet · anderweitig geklärt, je mit Person und Datum" />
      <div style={{ padding: "var(--space-4)" }}>
        <ClarificationCard
          clarification={{
            ...BASE,
            ...AGENT_DETAIL,
            state: "answered",
            answeredAt: "2026-08-26T15:04:00+02:00",
            history: [
              { kind: "raised", at: "2026-08-26T09:12:00+02:00", by: null },
              {
                kind: "answered",
                at: "2026-08-26T15:04:00+02:00",
                by: "S. Vogt",
                text: "Reisekosten (4670) — die Übernachtung überwiegt.",
              },
              {
                kind: "resolved",
                at: "2026-08-27T08:30:00+02:00",
                by: "S. Vogt",
                text: "Rest telefonisch mit dem Mandanten.",
              },
            ],
          }}
        />
      </div>
    </Card>
  ),
};

/** A question the firm raised itself: text only, no facts, no sources. */
export const ByHand: Story = {
  render: () => (
    <Card>
      <CardHead title="Von Hand gestellt" sub="Herkunft Kanzlei — keine leeren Blöcke" />
      <div style={{ padding: "var(--space-4)" }}>
        <ClarificationCard
          mode="answer"
          clarification={{
            ...BASE,
            id: "c5",
            title: "Gehört der Laptop ins Anlagevermögen?",
            audience: "client",
            text: "Bitte sagen Sie uns, ob das Gerät privat mitgenutzt wird.",
            answerKind: "free_text",
            originLabel: "Kanzlei",
          }}
          onAnswer={async () => {}}
        />
      </div>
    </Card>
  ),
};

export const InPortal: Story = {
  render: () => (
    <Card>
      <CardHead title="Im Portal" sub="client_text, ohne Schwere und Herkunft" />
      <div style={{ padding: "var(--space-4)" }}>
        <ClarificationCard
          mode="answer"
          clarification={{
            ...BASE,
            id: "c6",
            title: "Wurde das Fahrrad weiterverkauft?",
            audience: "client",
            severity: "optional",
            text:
              "Wir haben eine Rechnung über ein Fahrrad gefunden. Damit wir richtig buchen: " +
              "Haben Sie es weiterverkauft oder nutzen Sie es selbst?",
            answerKind: "single_choice",
            answerOptions: ["Wird weiterverkauft", "Eigene Nutzung"],
          }}
          onAnswer={async () => {}}
        />
      </div>
    </Card>
  ),
};

/**
 * A deferral after it has been set — **three situations side by side**: once,
 * repeatedly, and hanging on a counter-question. The date stands absolute
 * (T7), the reason beside it, and from the second time the card says which
 * one it is: that is the warning before the lock, and it arrives before the
 * lock does.
 *
 * The first card runs in `answer` mode on purpose: a deferral is „not now",
 * not a ban — whoever can answer today should not have to wait for the
 * deferral day.
 */
export const Deferred: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-6)" }}>
      <Card>
        <CardHead title="Einmal zurückgestellt" sub="Datum, Grund — und der Antwortbereich bleibt" />
        <div style={{ padding: "var(--space-4)" }}>
          <ClarificationCard
            mode="answer"
            onAnswer={async () => {}}
            onDefer={async () => {}}
            clarification={{
              ...BASE,
              ...AGENT_DETAIL,
              state: "deferred",
              deferredUntil: "2026-09-15",
              deferredReason: "wartet auf den Jahresabschluss des Mandanten",
              deferredCount: 1,
            }}
          />
        </div>
      </Card>

      <Card>
        <CardHead title="Zum dritten Mal" sub="die Warnung vor der Sperre" />
        <div style={{ padding: "var(--space-4)" }}>
          <ClarificationCard
            clarification={{
              ...BASE,
              id: "c8",
              ...AGENT_DETAIL,
              state: "deferred",
              deferredUntil: "2026-09-30",
              deferredReason: "Mandant meldet sich nicht",
              deferredCount: 3,
            }}
          />
        </div>
      </Card>

      <Card>
        <CardHead title="An einer Gegenfrage" sub="das Datum ist nicht die Bedingung" />
        <div style={{ padding: "var(--space-4)" }}>
          <ClarificationCard
            clarification={{
              ...BASE,
              id: "c9",
              ...AGENT_DETAIL,
              state: "deferred",
              deferredUntil: "2026-09-20",
              deferredReason: "hängt an der Rückfrage zum Mietvertrag",
              deferredCount: 1,
              deferredBy: {
                id: "c7",
                number: "R-0035",
                title: "Läuft der Mietvertrag über 2026 hinaus?",
                href: "#sachverhalt-2026-0412",
              },
            }}
          />
        </div>
      </Card>
    </div>
  ),
};

export const Loading: Story = {
  render: () => (
    <Card>
      <CardHead title="Sendet" sub="pending am Knopf" />
      <div style={{ padding: "var(--space-4)" }}>
        <ClarificationCard
          mode="answer"
          clarification={{ ...BASE, ...AGENT_DETAIL }}
          onAnswer={async () => {}}
          pending
        />
      </div>
    </Card>
  ),
};

export const ErrorState: Story = {
  render: () => (
    <Card>
      <CardHead title="Fehlgeschlagen" sub="Fehler am Knopf, Eingabe bleibt" />
      <div style={{ padding: "var(--space-4)" }}>
        <ClarificationCard
          mode="answer"
          clarification={{ ...BASE, ...AGENT_DETAIL }}
          onAnswer={async () => {}}
          error="Die Frage ist bereits beantwortet."
        />
      </div>
    </Card>
  ),
};

/* --- `variant="step"` (0222): one question at a time in the batch review --- */

/**
 * A question as the batch review asks it — fictional, modelled on a real kind
 * (seat of the supplier against §13b): long account name, foreign currency,
 * every group of the box filled.
 */
const STEP_QUESTION: ClarificationVM & ClarificationDetailVM = {
  id: "q-0412",
  // Short, as a person would write it: „<topic>: <counterparty> <amount>" (0242).
  title: "Steuerschlüssel unklar: Wolkenhaus S.à r.l. 42,84 €",
  state: "open",
  severity: "required",
  type: "question",
  audience: "accounting",
  raisedAt: "2026-10-09T19:14:47+02:00",
  raisedBy: { kind: "agent", id: null, label: null },
  question: "Wie soll die Rechnung WH-26-00871 von Wolkenhaus über 42,84 € (Dezember 2025) gebucht werden?",
  context:
    "Die Rechnung von **Wolkenhaus S.à r.l.** lautet über 50,00 USD (42,84 €) und weist 6,84 € USt (19 %) aus. " +
    "Die Erkennung hat Deutschland als Sitzland gelesen, Wolkenhaus sitzt in Luxemburg. 2025 liefen Wolkenhaus-Rechnungen " +
    "auf **6837 Lizenzen und Konzessionen mit BU 506** (§13b EU) gegen **70412**. Vorsteuer 19 % lehnt der Server wegen " +
    "der USD-Rechnung ab, §13b wegen des Sitzlands DE.",
  text: "",
  facts: [
    { label: "Rechnung", value: "36,00 € netto + 6,84 € USt = 42,84 € (50,00 USD)" },
    { label: "Kartenzahlung", value: "42,91 € am 02.01.2026" },
    { label: "Präzedenz 2025", value: "6837 an 70412 BU 506" },
  ],
  answerKind: "single_choice",
  answerOptions: [
    "Wie 2025: 6837 mit BU 506 gegen 70412 (Sitzland Luxemburg)",
    "Brutto ohne Steuerschlüssel auf 6837 gegen 70412",
    "Mit Vorsteuer 19 % (BU 9) auf 6837 gegen 70412",
  ],
  recommendedOption: "Wie 2025: 6837 mit BU 506 gegen 70412 (Sitzland Luxemburg)",
  recommendation: "So hat die Kanzlei Wolkenhaus bisher gebucht; das Sitzland am Kreditor wird auf Luxemburg korrigiert.",
  allowFreeText: true,
  questionType: "agent_clarification",
  sourceModule: "booking-module",
  evidence: {
    cases: [{ id: "case-0412", number: "2026-0412", title: "Wolkenhaus S.à r.l., Cloud-Speicher Dezember 2025" }],
    documents: [
      { id: "doc-0871", shortRef: "D-0871", cited: true, date: "2026-01-01", name: "Wolkenhaus S.à r.l.", number: "WH-26-00871", amount: 42.84, currency: "EUR" },
      // Without key — the mixed group (0284 H2): „—" in „Nummer", the pick on the date.
      { id: "doc-0870", date: "2025-12-01", name: "Wolkenhaus S.à r.l.", number: "WH-25-00870", amount: 42.11, currency: "EUR" },
    ],
    payments: [
      {
        id: "bt-0207",
        shortRef: "T-0207",
        date: "2026-01-02",
        amount: -42.91,
        currency: "EUR",
        counterparty: "WOLKENHAUS SARL",
        purpose: "WOLKENHAUS*STORAGE 50.00 USD KURS 1,1652",
        paymentAccount: "1802 Geschäftskonto",
      },
    ],
    statements: [{ id: "imp-1802-2026-01", paymentAccount: "1802 Geschäftskonto", periodFrom: "2026-01-01", periodTo: "2026-01-31" }],
    accounts: [
      { id: "6837", cited: true, number: "6837", name: "Aufwendungen für die zeitlich befristete Überlassung von Rechten (Lizenzen, Konzessionen)" },
      { id: "70412", cited: true, number: "70412", name: "Wolkenhaus S.à r.l." },
    ],
    entries: [{ id: "je-2025-1187", date: "2025-12-02", debit: "6837", credit: "70412", amount: 41.97, currency: "EUR", taxKey: "506" }],
  },
};

/** The page around the step card: full width, the drawer line under it. */
const StepFrame = ({ children, picked }: { children: React.ReactNode; picked?: string | null }) => (
  <div style={{ maxWidth: 1180 }}>
    {children}
    {picked !== undefined ? (
      <p className="lw-ui-hint">{picked ? `Drawer öffnet: ${picked}` : "Ein Eintrag im Kasten „Kontext“ öffnet seinen Drawer."}</p>
    ) : null}
  </div>
);

/**
 * The example of the clarification contract v1 (0282): the number before the
 * title, two options each with what follows from it, a context with a table
 * (amounts right, `---:`) and the recommendation with its why.
 */
const CONTRACT_V1: ClarificationVM & ClarificationDetailVM = {
  id: "q-contract-v1",
  number: "R-0042",
  title: "Zahlungszuordnung: Kontor Brandt 402,22 €",
  state: "open",
  severity: "required",
  type: "question",
  audience: "accounting",
  raisedAt: "2026-12-09T08:41:00+01:00",
  raisedBy: { kind: "agent", id: null, label: null },
  question: "Welche Rechnung gleicht die Zahlung T-0261 über 402,22 EUR aus?",
  context: [
    "Die Zahlung nennt die Rechnungsnummer 20260007. Zwei offene Posten passen:",
    "",
    "| Sachverhalt | Rechnung | Datum | Betrag |",
    "|---|---|---|---:|",
    "| SV-2026-0074 | 20260007 | 03.11.2026 | 402,22 EUR |",
    "| SV-2026-0098 | 20260007-1 | 17.11.2026 | 402,22 EUR |",
  ].join("\n"),
  text: "",
  answerKind: "single_choice",
  answerOptions: ["Mit der Rechnung aus SV-2026-0074 ausgleichen", "Mit der Rechnung aus SV-2026-0098 ausgleichen"],
  answerOptionMeanings: {
    "Mit der Rechnung aus SV-2026-0074 ausgleichen": "Die Zahlung gleicht den Posten in SV-2026-0074 aus; SV-2026-0098 bleibt offen.",
    "Mit der Rechnung aus SV-2026-0098 ausgleichen": "Die Zahlung gleicht den Posten in SV-2026-0098 aus; SV-2026-0074 bleibt offen.",
  },
  recommendedOption: "Mit der Rechnung aus SV-2026-0074 ausgleichen",
  recommendation: "Rechnungsnummer und Datum passen nur zu diesem Posten.",
  allowFreeText: true,
  questionType: "agent_clarification",
  sourceModule: "booking-module",
};

/** Contract v1 in the step form: number, meanings under the options, table, recommendation (0282). */
export const ContractV1: Story = {
  name: "Vertrag v1",
  render: () => (
    <StepFrame picked={null}>
      <ClarificationCard
        variant="step"
        mode="answer"
        refs={STORY_REFS}
        clarification={CONTRACT_V1}
        submitLabel="Speichern und weiter"
        onAnswer={async () => {}}
        onAskClient={async () => {}}
        onResolve={async () => {}}
        onDefer={async () => {}}
      />
    </StepFrame>
  ),
};

const NO_RECOMMENDATION: ClarificationVM & ClarificationDetailVM = {
  ...CONTRACT_V1,
  id: "q-contract-v1-none",
  number: "R-0043",
  question: "Welche Rechnung gleicht die Zahlung T-0262 über 402,22 EUR aus?",
  context: [
    "Die Zahlung nennt weder Rechnungsnummer noch Datum. Zwei offene Posten passen im Betrag:",
    "",
    "| Sachverhalt | Rechnung | Datum | Betrag |",
    "|---|---|---|---:|",
    "| SV-2026-0074 | 20260007 | 03.11.2026 | 402,22 EUR |",
    "| SV-2026-0098 | 20260007-1 | 17.11.2026 | 402,22 EUR |",
  ].join("\n"),
  recommendedOption: null,
  recommendation: null,
  noRecommendation: "Beide Posten passen im Betrag, und die Zahlung nennt nichts, das sie unterscheidet.",
};

/**
 * Contract v1 without a recommendation (0282): „Keine Empfehlung" with its
 * reason where the recommendation would stand — under the options in the step
 * form, above the facts in the card, also once answered.
 */
export const NoRecommendation: Story = {
  name: "Ohne Empfehlung",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-6)" }}>
      <StepFrame>
        <ClarificationCard
          variant="step"
          mode="answer"
          refs={STORY_REFS}
          clarification={NO_RECOMMENDATION}
          submitLabel="Speichern und weiter"
          onAnswer={async () => {}}
          onResolve={async () => {}}
          onDefer={async () => {}}
        />
      </StepFrame>
      <Card>
        <CardHead title="Rückfrage" sub="beantwortet" />
        <div style={{ padding: "var(--space-4)" }}>
          <ClarificationCard
            mode="read"
            refs={STORY_REFS}
            clarification={{
              ...NO_RECOMMENDATION,
              id: "q-contract-v1-none-read",
              state: "answered",
              answeredAt: "2026-12-09T10:02:00+01:00",
              history: [
                { kind: "raised", at: NO_RECOMMENDATION.raisedAt, by: { kind: "agent", id: null, label: null } },
                {
                  kind: "answered",
                  at: "2026-12-09T10:02:00+01:00",
                  by: { kind: "user", id: "u-1", label: "Petra Lindner" },
                  text: "Mit der Rechnung aus SV-2026-0098 ausgleichen",
                },
              ],
            }}
          />
        </div>
      </Card>
    </div>
  ),
};

/**
 * Keys in question and context are links (0281), the context is Markdown: the
 * table stands as a table and may be wider than the running text, which keeps
 * the reading measure.
 */
export const StepWithRefs: Story = {
  render: () => (
    <StepFrame picked={null}>
      <ClarificationCard
        variant="step"
        mode="answer"
        refs={STORY_REFS}
        clarification={{
          ...STEP_QUESTION,
          id: "q-0412-refs",
          question: "Wie soll die Wolkenhaus-Rechnung D-48213 über 42,84 € gebucht werden? Die Kartenzahlung T-90417 ist ihr schon zugeordnet.",
          context: [
            "Die Rechnung von **Wolkenhaus S.à r.l.** weist 6,84 € USt (19 %) aus, Wolkenhaus sitzt aber in Luxemburg. 2025 liefen alle Wolkenhaus-Rechnungen auf **6837 mit BU 506** (§13b EU) gegen 70412, zuletzt **SV-2025-0911/E1**:",
            "",
            "| Satz | Konto | Gegenkonto | BU | Betrag |",
            "|---|---|---|---|---:|",
            "| SV-2025-0874/E1 | 6837 Lizenzen und Konzessionen | 70412 Wolkenhaus S.à r.l. | 506 | 41,12 € |",
            "| SV-2025-0911/E1 | 6837 Lizenzen und Konzessionen | 70412 Wolkenhaus S.à r.l. | 506 | 41,97 € |",
          ].join("\n"),
        }}
        submitLabel="Speichern und weiter"
        onAnswer={async () => {}}
        onAskClient={async () => {}}
        onResolve={async () => {}}
        onDefer={async () => {}}
      />
    </StepFrame>
  ),
};

/**
 * The slim question (0222): the title as the headline, the question as a
 * sentence under it (0242), context, the facts closed (0241), the options with the recommended one marked and its why right under
 * them, every way out in one row — and „Kontext" on the right.
 */
export const Step: Story = {
  render: () => {
    const [picked, setPicked] = useState<string | null>(null);
    return (
      <StepFrame picked={picked}>
        <ClarificationCard
          variant="step"
          mode="answer"
          clarification={STEP_QUESTION}
          submitLabel="Speichern und weiter"
          onSelect={(item) => setPicked(`${item.kind}:${item.id}`)}
          onAnswer={async () => {}}
          onAskClient={async () => {}}
          onResolve={async () => {}}
          onDefer={async () => {}}
        />
      </StepFrame>
    );
  },
};

/** Without options the field stands open, and the row has no „Anmerkung schreiben"; one group in the box; optional, so a hint and no badge. */
export const StepFreeText: Story = {
  render: () => (
    <StepFrame>
      <ClarificationCard
        variant="step"
        mode="answer"
        clarification={{
          ...STEP_QUESTION,
          id: "q-0131",
          // Optional: the hint under the question instead of a badge (owner 2026-10-26).
          severity: "optional",
          title: "Tabula-Rechnung vom 03.01.2026 ohne Projekt",
          question: "Zu welchem Projekt gehört die Tabula-Rechnung über 54,00 USD vom 03.01.2026?",
          context: "Die Rechnung nennt nur das Konto **team@musterfirma.de**. Für Tabula gibt es zwei Kostenstellen.",
          facts: [{ label: "Betrag", value: "54,00 USD" }],
          answerKind: "free_text",
          answerOptions: [],
          recommendedOption: null,
          recommendation: null,
          evidence: {
            documents: [
              { id: "doc-0131", cited: true, date: "2026-01-03", name: "Tabula Cloud Inc.", number: "INV-2026-000183", amount: 54, currency: "USD" },
            ],
          },
        }}
        submitLabel="Speichern und weiter"
        onAnswer={async () => {}}
        onAskClient={async () => {}}
        onResolve={async () => {}}
        onDefer={async () => {}}
      />
    </StepFrame>
  ),
};

/**
 * „Beim Mandanten klären": the note replaces the answer; saved, the card says
 * so and keeps the note. Below, a question already marked: the callout from
 * the start, and the note field filled with it (`freeText.defaultValue`,
 * acceptance 0222 H1). Esc in the note goes back without saving.
 */
export const StepAskClient: Story = {
  render: () => {
    const [note, setNote] = useState<string | null>(null);
    const [marked, setMarked] = useState<string | null>("Bitte die Rechnung von Wolkenhaus mit dem Leistungszeitraum nachreichen.");
    const ask = (set: (t: string) => void) => async (text: string) => {
      await new Promise((r) => setTimeout(r, 400));
      set(text);
    };
    return (
      <StepFrame>
        <div style={{ display: "grid", gap: "var(--space-6)" }}>
          <ClarificationCard
            variant="step"
            mode="answer"
            clarification={{ ...STEP_QUESTION, clientNote: note }}
            submitLabel="Speichern und weiter"
            onAnswer={async () => {}}
            onAskClient={ask(setNote)}
            onResolve={async () => {}}
            onDefer={async () => {}}
          />
          <ClarificationCard
            variant="step"
            mode="answer"
            clarification={{ ...STEP_QUESTION, id: "q-0412-marked", clientNote: marked }}
            submitLabel="Speichern und weiter"
            onAnswer={async () => {}}
            onAskClient={ask(setMarked)}
            onResolve={async () => {}}
            onDefer={async () => {}}
          />
        </div>
      </StepFrame>
    );
  },
};

/** Deferred, with a history that says more than „asked": the row offers „Zurückstellung aufheben". */
export const StepDeferredWithHistory: Story = {
  render: () => (
    <StepFrame>
      <ClarificationCard
        variant="step"
        mode="answer"
        clarification={{
          ...STEP_QUESTION,
          state: "deferred",
          deferredUntil: "2026-11-05",
          deferredReason: "Rückfrage beim Mandanten läuft",
          history: [
            { kind: "raised", at: "2026-10-09T14:22:01+02:00", by: null },
            { kind: "deferred", at: "2026-10-12T09:41:00+02:00", by: "S. Vogt", text: "Rückfrage beim Mandanten läuft" },
          ],
        }}
        submitLabel="Speichern und weiter"
        onAnswer={async () => {}}
        onAskClient={async () => {}}
        onResolve={async () => {}}
        onDefer={async () => {}}
        onUndefer={async () => {}}
      />
    </StepFrame>
  ),
};

/** Saving (`pending`) and a failed save (`error`) — the choice stays. */
export const StepLoadingAndError: Story = {
  render: () => (
    <StepFrame>
      <div style={{ display: "grid", gap: "var(--space-6)" }}>
        <ClarificationCard variant="step" mode="answer" clarification={STEP_QUESTION} submitLabel="Speichern und weiter" pending onAnswer={async () => {}} onResolve={async () => {}} />
        <ClarificationCard
          variant="step"
          mode="answer"
          clarification={STEP_QUESTION}
          submitLabel="Speichern und weiter"
          error="Die Antwort wurde nicht gespeichert. Die Verbindung zum Server ist abgebrochen. Versuchen Sie es noch einmal."
          onAnswer={async () => {}}
          onResolve={async () => {}}
        />
      </div>
    </StepFrame>
  ),
};

/**
 * A yes/no question in the step form (0222 Nachtrag, finding in the app
 * 2026-10-26): two rows „Ja" and „Nein", the recommended one marked; the
 * answer goes out as `optionId: "yes" | "no"` — the app maps it to its
 * boolean. The free text and the ways as with any choice.
 */
export const StepYesNo: Story = {
  render: () => {
    const [sent, setSent] = useState<string | null>(null);
    return (
      <StepFrame>
        <ClarificationCard
          variant="step"
          mode="answer"
          clarification={{
            ...STEP_QUESTION,
            id: "q-0421",
            title: "Druckerei-Hansen-Rechnung vom 30.01.2026, bezahlt am 03.02.2026",
            question: "Soll die Rechnung im Rechnungsmonat Januar gebucht werden?",
            context:
              "Die Rechnung der **Druckerei Hansen** über 238,00 € ist auf den 30.01.2026 datiert, die Leistung lag im Januar. " +
              "Bezahlt wurde am 03.02.2026 vom Geschäftskonto.",
            facts: [
              { label: "Rechnungsdatum", value: "30.01.2026" },
              { label: "Zahlung", value: "238,00 € am 03.02.2026" },
            ],
            answerKind: "yes_no",
            answerOptions: [],
            recommendedOption: "yes",
            recommendation: "Leistung und Rechnung liegen im Januar; die Zahlung im Februar ändert den Monat der Buchung nicht.",
            evidence: {
              documents: [
                { id: "doc-0421", cited: true, date: "2026-01-30", name: "Druckerei Hansen", number: "DH-2026-0117", amount: 238, currency: "EUR" },
              ],
              payments: [
                {
                  id: "bt-0314",
                  date: "2026-02-03",
                  amount: -238,
                  currency: "EUR",
                  counterparty: "Druckerei Hansen",
                  purpose: "RE DH-2026-0117",
                  paymentAccount: "1802 Geschäftskonto",
                },
              ],
            },
          }}
          submitLabel="Speichern und weiter"
          onAnswer={async (a) => setSent(`optionId: ${a.optionId ?? "—"}${a.text ? ` · Text: ${a.text}` : ""}`)}
          onAskClient={async () => {}}
          onResolve={async () => {}}
          onDefer={async () => {}}
        />
        {sent ? <p className="lw-ui-hint">Gesendet: {sent}</p> : null}
        {/* Read mode: no row carries the mark, the callout names the word — „Ja", not the key. */}
        <div style={{ marginTop: "var(--space-6)" }}>
          <ClarificationCard
            mode="read"
            clarification={{
              ...STEP_QUESTION,
              id: "q-0421-read",
              title: "Soll die Rechnung im Rechnungsmonat Januar gebucht werden?",
              question: null,
              context: null,
              facts: [],
              answerKind: "yes_no",
              answerOptions: [],
              recommendedOption: "yes",
              recommendation: "Leistung und Rechnung liegen im Januar.",
              evidence: undefined,
            }}
          />
        </div>
      </StepFrame>
    );
  },
};

/**
 * Paging under one card (0222, „Zustand je Frage"): each question starts from
 * its own preselection, and the note mode does not travel to the next one.
 */
export const StepPaging: Story = {
  render: () => {
    const questions: (ClarificationVM & ClarificationDetailVM)[] = [
      STEP_QUESTION,
      {
        ...STEP_QUESTION,
        id: "q-0129",
        title: "Gegenpartei weicht ab: Beleg nennt „Brightline Technology GmbH“",
        question: "Welche Gegenpartei gilt für diesen Sachverhalt?",
        context:
          "Der Sachverhalt ist bereits einer Gegenpartei zugeordnet, der neu angehängte Beleg weist aber auf eine andere hin. Zuordnungen werden nicht still überschrieben.",
        facts: [
          { label: "Zuordnung des Sachverhalts", value: "Serverhaus Nord GmbH" },
          { label: "Signal des Belegs", value: "Brightline Technology GmbH (Konto 10129)" },
        ],
        answerOptions: ["Zuordnung des Sachverhalts behalten", "Auf „Brightline Technology GmbH“ ändern"],
        recommendedOption: "Zuordnung des Sachverhalts behalten",
        recommendation: "Der Beleg nennt Serverhaus Nord als Leistenden; Brightline Technology steht nur in der Rechnungsadresse.",
        evidence: { cases: [{ id: "case-0129", number: "2026-0129", title: "Serverhaus Nord GmbH, Serverkosten Januar" }] },
      },
      // A third, so the middle one has both arrows: a focus on the pager stays
      // there while paging (rule I13; acceptance 0222, hint of the second check).
      {
        ...STEP_QUESTION,
        id: "q-0133",
        title: "Druckerei-Hansen-Rechnung ohne Leistungsmonat",
        question: "In welchem Monat lag die Leistung der Druckerei Hansen?",
        context: "Die Rechnung DH-2026-0094 nennt kein Leistungsdatum. Bezahlt wurde am 12.01.2026.",
        facts: [{ label: "Rechnungsbetrag", value: "119,00 €" }],
        answerOptions: ["Dezember 2025", "Januar 2026"],
        recommendedOption: null,
        recommendation: null,
        evidence: { cases: [{ id: "case-0133", number: "2026-0133", title: "Druckerei Hansen, Flyer" }] },
      },
    ];
    const [i, setI] = useState(0);
    return (
      <StepFrame>
        <div style={{ display: "grid", gap: "var(--space-3)" }}>
          <RecordPager
            label="Frage"
            position={i + 1}
            total={questions.length}
            onPrev={i > 0 ? () => setI(i - 1) : null}
            onNext={i < questions.length - 1 ? () => setI(i + 1) : null}
          />
          <ClarificationCard
            variant="step"
            mode="answer"
            clarification={questions[i]!}
            submitLabel="Speichern und weiter"
            onAnswer={async () => setI(Math.min(i + 1, questions.length - 1))}
            onAskClient={async () => {}}
            onResolve={async () => {}}
          />
        </div>
      </StepFrame>
    );
  },
};

/**
 * Opens every „Grundlage" fold-out once, as a click would: the card starts it
 * closed (0241) and has no prop to open it. The facts stories below show the
 * table of 0238, so they open it.
 */
function useFactsOpen() {
  useEffect(() => {
    for (const d of document.querySelectorAll<HTMLDetailsElement>("details.v2disc")) {
      if (d.querySelector(":scope > .v2disc__body .v3fact__cell")) d.open = true;
    }
  }, []);
}

/** Facts with their source (0238): as a link, as plain text, and none. */
const FACTS_WITH_SOURCES: ClarificationDetailVM["facts"] = [
  { label: "Betrag", value: "240,40 €", source: { label: "Beleg RE-2026-4471", kind: "document", id: "doc-4471", href: "#doc-4471" } },
  { label: "Belegdatum", value: "21.08.2026", source: { label: "Beleg RE-2026-4471", kind: "document", id: "doc-4471", href: "#doc-4471" } },
  { label: "Gegenkonto bisher", value: "4650 Bewirtungskosten", source: { label: "Buchung vom 18.07.2026", kind: "entry", id: "je-2", href: "#je-2" } },
  { label: "Übernachtung", value: "172,00 €", source: { label: "laut Hotelrechnung im Anhang" } },
  { label: "Teilnehmer laut Beleg", value: "4" },
];

/**
 * Basis with a source column (0238): a source with kind and id opens like a
 * row under „Weitere Quellen", a source as text stays text, a fact without one
 * leaves the cell empty.
 */
export const FactsWithSources: Story = {
  render: () => {
    useFactsOpen();
    return (
      <div style={{ maxWidth: 760 }}>
        <ClarificationCard clarification={{ ...BASE, ...AGENT_DETAIL, facts: FACTS_WITH_SOURCES }} mode="read" />
      </div>
    );
  },
};

/** Old questions without a source: the same table, two columns, no empty third (0238). */
export const FactsWithoutSources: Story = {
  render: () => {
    useFactsOpen();
    return (
      <div style={{ maxWidth: 760 }}>
        <ClarificationCard clarification={{ ...BASE, ...AGENT_DETAIL }} mode="read" />
      </div>
    );
  },
};

/** Round trip: a click on a source calls `onSelect` — in the card and in the step form (0238). */
export const FactsSourcePick: Story = {
  render: () => {
    const [picked, setPicked] = useState<string | null>(null);
    const pick = (item: { kind: string; id: string }) => setPicked(`${item.kind}:${item.id}`);
    useFactsOpen();
    return (
      <div style={{ maxWidth: 1180, display: "grid", gap: "var(--space-4)" }}>
        <p className="lw-ui-hint" role="status">{picked ? `Drawer öffnet: ${picked}` : "Klick auf eine Quelle öffnet ihren Drawer."}</p>
        <div style={{ maxWidth: 760 }}>
          <ClarificationCard clarification={{ ...BASE, ...AGENT_DETAIL, facts: FACTS_WITH_SOURCES }} mode="read" onSelect={pick} />
        </div>
        <ClarificationCard
          variant="step"
          mode="answer"
          clarification={{ ...STEP_QUESTION, facts: FACTS_WITH_SOURCES }}
          submitLabel="Speichern und weiter"
          onSelect={pick}
          onAnswer={async () => {}}
        />
      </div>
    );
  },
};

/** In place: an answered question in the drawer „Fragen dieses Stapels" (`sm`), a long source and a long value (0238). */
export const FactsInDrawer: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    const [picked, setPicked] = useState<string | null>(null);
    useFactsOpen();
    return (
      <>
        <p className="lw-ui-hint">{picked ? `Drawer öffnet: ${picked}` : "Der Drawer steht offen."}</p>
        <Drawer open={open} onClose={() => setOpen(false)} title="Fragen dieses Stapels" size="sm">
          <ClarificationCard
            mode="read"
            onSelect={(item) => setPicked(`${item.kind}:${item.id}`)}
            clarification={{
              ...BASE,
              ...AGENT_DETAIL,
              state: "answered",
              facts: [
                ...(FACTS_WITH_SOURCES ?? []),
                {
                  label: "Verwendungszweck der Zahlung",
                  value: "EREF+RE-2026-4471 SVWZ+RE-2026-4471 Bewirtung und Übernachtung 21.08.2026",
                  source: { label: "Zahlung vom 23.08.2026 · Sparkasse Musterstadt, Geschäftskonto 1800", kind: "payment", id: "bt-1" },
                },
              ],
            }}
          />
        </Drawer>
      </>
    );
  },
};


const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const ANSWER_ONE = {
  kind: "answered" as const,
  at: "2026-12-08T15:04:00+01:00",
  by: "S. Vogt",
  text: "Bewirtung (4650) — es war ein Kundentermin.",
};
const REOPENED = { kind: "reopened" as const, at: "2026-12-09T09:40:00+01:00", by: "S. Vogt" };
const ANSWER_TWO = {
  kind: "answered" as const,
  at: "2026-12-09T09:46:00+01:00",
  by: "S. Vogt",
  text: "Reisekosten (4670) — die Übernachtung überwiegt, der Termin war Nebensache.",
};
const ANSWERED_ONCE: ClarificationVM & ClarificationDetailVM = {
  ...BASE,
  ...AGENT_DETAIL,
  id: "c-reopen",
  number: "R-0044",
  state: "answered",
  answeredAt: ANSWER_ONE.at,
  history: [{ kind: "raised", at: BASE.raisedAt, by: null }, ANSWER_ONE],
};

/**
 * The loop of 0285: answered → „Wieder öffnen" → confirmation in the card →
 * open, answer again → the history shows both answers with „Wieder geöffnet"
 * between them. The story plays the app: it reloads the question as open.
 */
function Reopenable({ variant, fail, refuse }: { variant: "card" | "step"; fail?: boolean; refuse?: boolean }) {
  const [c, setC] = useState(ANSWERED_ONCE);
  const [error, setError] = useState<string | null>(null);
  const answered = c.state === "answered";
  return (
    <ClarificationCard
      variant={variant}
      mode={answered ? "read" : "answer"}
      clarification={c}
      {...(variant === "step" ? { submitLabel: "Speichern und weiter" } : {})}
      {...(error ? { error } : {})}
      onReopen={async () => {
        setError(null);
        await wait(800);
        if (fail) throw new Error("Die Frage wurde nicht wieder geöffnet: Die Verbindung zu Ludwig ist unterbrochen. Versuchen Sie es erneut.");
        // The app refuses (owner 2026-12-09): the reason comes back through `error`.
        if (refuse) {
          setError("Die Frage wurde nicht wieder geöffnet: Ludwig bucht den Sachverhalt gerade. Öffnen Sie die Frage nach dem Lauf wieder.");
          return;
        }
        setC((x) => ({ ...x, state: "open", history: [...(x.history ?? []), REOPENED] }));
      }}
      onAnswer={async (a) => {
        await wait(400);
        setC((x) => ({
          ...x,
          state: "answered",
          answeredAt: ANSWER_TWO.at,
          history: [...(x.history ?? []), { ...ANSWER_TWO, text: a.text?.trim() || a.optionId || ANSWER_TWO.text }],
        }));
      }}
    />
  );
}

const openConfirm = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  [...canvasElement.querySelectorAll("button")].find((b) => b.textContent?.trim() === "Wieder öffnen")?.click();
};

/** Read mode, answered: „Wieder öffnen" where the exits stand; the click asks in the card first. */
export const Reopen: Story = {
  name: "Wieder öffnen",
  render: () => (
    <Card>
      <CardHead title="Rückfrage" sub="beantwortet — wieder öffnen, die Bestätigung steht in der Karte" />
      <div style={{ padding: "var(--space-4)" }}>
        <Reopenable variant="card" />
      </div>
    </Card>
  ),
};

/** The confirmation open (played): the owner's sentence, „Wieder öffnen" primary, „Abbrechen"; Esc cancels. */
export const ReopenConfirm: Story = {
  name: "Wieder öffnen · Bestätigung",
  render: () => (
    <Card>
      <CardHead title="Rückfrage" sub="Bestätigung offen" />
      <div style={{ padding: "var(--space-4)" }}>
        <Reopenable variant="card" />
      </div>
    </Card>
  ),
  play: openConfirm,
};

/** The save fails: the error stands at the button, the confirmation stays open. */
export const ReopenError: Story = {
  name: "Wieder öffnen · Fehler",
  render: () => (
    <Card>
      <CardHead title="Rückfrage" sub="Wieder öffnen schlägt fehl" />
      <div style={{ padding: "var(--space-4)" }}>
        <Reopenable variant="card" fail />
      </div>
    </Card>
  ),
  play: openConfirm,
};

/** The app refuses (one-off effect, exported, locked, a run open): the reason through `error`, in the confirmation, announced; it stays open. */
export const ReopenRefused: Story = {
  name: "Wieder öffnen · abgelehnt",
  render: () => (
    <Card>
      <CardHead title="Rückfrage" sub="die App lehnt ab — der Grund über error" />
      <div style={{ padding: "var(--space-4)" }}>
        <Reopenable variant="card" refuse />
      </div>
    </Card>
  ),
  play: openConfirm,
};

/** `pending` from the caller locks the way and both buttons of the confirmation. */
export const ReopenPending: Story = {
  name: "Wieder öffnen · gesperrt",
  render: () => (
    <Card>
      <CardHead title="Rückfrage" sub="pending — gesperrt" />
      <div style={{ padding: "var(--space-4)" }}>
        <ClarificationCard mode="read" pending clarification={ANSWERED_ONCE} onReopen={async () => {}} />
      </div>
    </Card>
  ),
};

/** The step form: the way stands in the row of ways, in the answer zone. */
export const StepReopen: Story = {
  name: "Schritt: wieder öffnen",
  render: () => (
    <StepFrame>
      <Reopenable variant="step" />
    </StepFrame>
  ),
};

/** „Wieder geöffnet" between two answers — card, step form and thread. */
export const ReopenedHistory: Story = {
  name: "Verlauf mit „Wieder geöffnet“",
  render: () => {
    const twice: ClarificationVM & ClarificationDetailVM = {
      ...ANSWERED_ONCE,
      answeredAt: ANSWER_TWO.at,
      history: [...(ANSWERED_ONCE.history ?? []), REOPENED, ANSWER_TWO],
    };
    return (
      <div style={{ display: "grid", gap: "var(--space-6)" }}>
        <Card>
          <CardHead title="Karte" />
          <div style={{ padding: "var(--space-4)" }}>
            <ClarificationCard mode="read" clarification={twice} />
          </div>
        </Card>
        <StepFrame>
          <ClarificationCard variant="step" mode="read" clarification={twice} />
        </StepFrame>
        <Card>
          <CardHead title="Strang" />
          <ClarificationThread
            items={[
              {
                ...THREAD[0]!,
                history: [
                  THREAD[0]!.history![0]!,
                  { ...REOPENED, by: "Tom Krause" },
                  { ...ANSWER_TWO, by: "Tom Krause", text: "Nein · Die Rechnung gehört zur Schwesterfirma, sie wird umgebucht." },
                ],
              },
            ]}
            defaultOpen
          />
        </Card>
      </div>
    );
  },
  // The question in the thread folds open: its steps are what this story shows.
  play: async ({ canvasElement }) => {
    canvasElement.querySelector<HTMLDetailsElement>(".v3clt__item details")?.setAttribute("open", "");
  },
};

/**
 * The queue of F1101 (0285, point 3): `RecordPager` with `Segmented`
 * „Offen · Erledigt" as `href` options in its `actions` slot; part and place
 * stand in the URL (here the hash — the iframe reloads on `?`). „Offen" pages
 * the open questions, „Erledigt" the answered ones in read mode with
 * „Wieder öffnen". Reopened, a question leaves the done part — the next one
 * takes its place, the count moves. Paging ends an open confirmation, and a
 * focus on the pager stays there (acceptance 0285, M2).
 */
export const StepDoneQueue: Story = {
  name: "Schritt: Erledigt blättern",
  render: function Queue() {
    const answered = (q: ClarificationVM & ClarificationDetailVM, n: string, at: string, text: string) => ({
      ...q,
      number: n,
      state: "answered" as const,
      answeredAt: at,
      history: [{ kind: "raised" as const, at: q.raisedAt, by: null }, { kind: "answered" as const, at, by: "S. Vogt", text }],
    });
    const [all, setAll] = useState<(ClarificationVM & ClarificationDetailVM)[]>(() => [
      { ...STEP_QUESTION, number: "R-0047" },
      {
        ...STEP_QUESTION,
        id: "q-0133",
        number: "R-0048",
        title: "Druckerei-Hansen-Rechnung ohne Leistungsmonat",
        question: "In welchem Monat lag die Leistung der Druckerei Hansen?",
        context: "Die Rechnung DH-2026-0094 nennt kein Leistungsdatum. Bezahlt wurde am 12.01.2026.",
        facts: [{ label: "Rechnungsbetrag", value: "119,00 €" }],
        answerOptions: ["Dezember 2025", "Januar 2026"],
        recommendedOption: null,
        recommendation: null,
        evidence: { cases: [{ id: "case-0133", number: "2026-0133", title: "Druckerei Hansen, Flyer" }] },
      },
      ANSWERED_ONCE,
      answered(
        {
          ...STEP_QUESTION,
          id: "q-0129",
          title: "Gegenpartei weicht ab: Beleg nennt „Brightline Technology GmbH“",
          question: "Welche Gegenpartei gilt für diesen Sachverhalt?",
          context: "Der Sachverhalt ist bereits einer Gegenpartei zugeordnet, der neu angehängte Beleg weist auf eine andere hin.",
          answerOptions: ["Zuordnung des Sachverhalts behalten", "Auf „Brightline Technology GmbH“ ändern"],
          recommendedOption: "Zuordnung des Sachverhalts behalten",
          recommendation: null,
        },
        "R-0045",
        "2026-12-08T16:40:00+01:00",
        "Zuordnung des Sachverhalts behalten",
      ),
      answered(
        { ...STEP_QUESTION, id: "q-0140", title: "Steuerschlüssel unklar: Kontor Brandt 402,22 €", question: "Mit welchem Steuerschlüssel soll die Rechnung von Kontor Brandt gebucht werden?" },
        "R-0046",
        "2026-12-08T17:05:00+01:00",
        "Vorsteuer 19 % (BU 9)",
      ),
    ]);
    const [hash, setHash] = useState("part=done&i=0");
    useEffect(() => {
      window.history.replaceState(null, "", "#part=done&i=0");
      const on = () => setHash(window.location.hash.slice(1));
      window.addEventListener("hashchange", on);
      return () => window.removeEventListener("hashchange", on);
    }, []);
    const params = new URLSearchParams(hash);
    const part = params.get("part") === "open" ? "open" : "done";
    const open = all.filter((q) => q.state !== "answered");
    const done = all.filter((q) => q.state === "answered");
    const list = part === "open" ? open : done;
    const i = Math.min(Number(params.get("i") ?? 0), Math.max(list.length - 1, 0));
    const at = (p: string, n: number) => `#part=${p}&i=${n}`;
    const c = list[i];
    const update = (id: string, next: (q: ClarificationVM & ClarificationDetailVM) => ClarificationVM & ClarificationDetailVM) =>
      setAll((xs) => xs.map((q) => (q.id === id ? next(q) : q)));
    return (
      <StepFrame>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "var(--space-3)" }}>
          <RecordPager
            label="Frage"
            {...(list.length > 0 ? { position: i + 1, total: list.length } : {})}
            prevHref={i > 0 ? at(part, i - 1) : null}
            nextHref={i < list.length - 1 ? at(part, i + 1) : null}
            actions={
              <Segmented
                ariaLabel="Teil der Warteschlange"
                options={[
                  { key: "open", label: "Offen", count: open.length, href: at("open", 0) },
                  { key: "done", label: "Erledigt", count: done.length, href: at("done", 0) },
                ]}
                active={part}
              />
            }
          />
          {c ? (
            <ClarificationCard
              variant="step"
              mode={part === "open" ? "answer" : "read"}
              clarification={c}
              submitLabel="Speichern und weiter"
              onAnswer={async (a) => {
                await wait(400);
                update(c.id, (q) => ({
                  ...q,
                  state: "answered",
                  answeredAt: ANSWER_TWO.at,
                  history: [...(q.history ?? []), { ...ANSWER_TWO, text: a.text?.trim() || a.optionId || ANSWER_TWO.text }],
                }));
              }}
              onReopen={async () => {
                await wait(800);
                update(c.id, (q) => ({ ...q, state: "open", history: [...(q.history ?? []), REOPENED] }));
              }}
            />
          ) : (
            <p className="lw-ui-hint">{part === "open" ? `Alle ${done.length} Fragen sind beantwortet.` : "Noch keine Frage beantwortet."}</p>
          )}
        </div>
      </StepFrame>
    );
  },
};
