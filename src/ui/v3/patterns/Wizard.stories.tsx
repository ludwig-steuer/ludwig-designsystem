import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";

import { Button } from "../primitives/Button";
import { AmountCell } from "../primitives/Cells";
import { MenuItem, OverflowMenu } from "../primitives/OverflowMenu";
import { FileDrop } from "../primitives/FileDrop";
import { Field, Input } from "../primitives/Form";
import { Card, CardHead, HeadRow, Row, Table } from "../primitives/Table";
import { Wizard, type WizardStep, type WizardStepState } from "./Wizard";

const meta: Meta<typeof Wizard> = { title: "v3/Patterns/Rahmen/Wizard", component: Wizard };
export default meta;
type Story = StoryObj<typeof Wizard>;

const THREE: WizardStep[] = [
  {
    label: "Datei wählen",
    title: "Kontoauszug hochladen",
    intro: "CSV aus dem Onlinebanking der Musterfirma GmbH. Trennzeichen und Kodierung erkennt Ludwig selbst.",
  },
  {
    label: "Vorschau prüfen",
    title: "Vorschau prüfen",
    intro: "Ludwig zeigt die ersten Zeilen so, wie sie übernommen werden. Stimmen Datum und Betrag, geht es weiter.",
  },
  { label: "Ergebnis", title: "Ergebnis" },
];

/**
 * Drei Schritte, der zweite ist dran: seine Nummer sitzt auf primary, sein
 * Wort trägt `aria-current="step"`. Über dem Inhalt steht der Kopf des
 * Schritts aus `title` und `intro` (0220): Flächentitel als `h2`, darunter
 * die Einleitung gedämpft, dann mit Abstand der Inhalt. Ohne `footer` und
 * `progress` steht kein Fuß im DOM — vergleiche `WithFooter`.
 */
export const Filled: Story = {
  render: () => (
    <Wizard steps={THREE} current={1} states={["done", "active", "pending"]}>
      <Field label="Trennzeichen" hint="Aus der ersten Zeile geraten." htmlFor="trennzeichen">
        <Input id="trennzeichen" defaultValue=";" />
      </Field>
    </Wizard>
  ),
};

/**
 * Alle vier Zustände in einer Leiste. Keiner steht auf Farbe allein (V7):
 * erledigt zeigt den Haken, gescheitert das Warnzeichen auf danger, dran die
 * Nummer auf primary, offen die Nummer gedämpft. Die Schritte tragen keinen
 * `title` — dann gibt es keinen Kopf, der Inhalt beginnt oben.
 */
export const States: Story = {
  render: () => (
    <Wizard
      steps={[
        { label: "Datei wählen" },
        { label: "Spalten zuordnen" },
        { label: "Vorschau prüfen" },
        { label: "Ergebnis" },
      ]}
      current={2}
      states={["done", "error", "active", "pending"]}
    >
      <p className="lw-ui-text">
        Zwei von 340 Zeilen ohne Konto. Der Schritt „Spalten zuordnen" ist rot,
        bis beide zugeordnet sind.
      </p>
    </Wizard>
  ),
};

/**
 * Der Fuß: links der Fortschritt aus `progress` (wird bei jedem Wechsel
 * angesagt), rechts „Zurück" secondary und „Weiter" primary mit sichtbarer
 * Taste (V14) beieinander — wie im Dialog (Owner 2026-10-01). Die Worte im
 * Fuß wählt der Aufrufer, die Hülle stellt die Plätze.
 */
export const WithFooter: Story = {
  render: () => (
    <Wizard
      steps={[...THREE, { label: "Abschluss" }]}
      current={1}
      states={["done", "active", "pending", "pending"]}
      progress="Schritt 2 von 4"
      footer={
        <>
          <Button variant="secondary">Zurück</Button>
          <Button variant="primary" hotkey="⏎">
            Weiter
          </Button>
        </>
      }
    >
      <Field label="Buchungskreis" htmlFor="buchungskreis">
        <Input id="buchungskreis" defaultValue="Musterfirma GmbH · 2026" />
      </Field>
    </Wizard>
  ),
};

/**
 * Zweitaktionen und die untere Leiste (0253). Am Desktop steht
 * „Als Entwurf sichern" neben „Zurück" und „Weiter". Unter 640 px klebt der
 * Fuß am unteren Rand: Die Zweitaktion (`is-secondary`) weicht, und dieselbe
 * Handlung steht im ⋯ (`.v2bar__more`), denn nichts fällt weg. Die Schaltflächen
 * sind dort 44 px hoch. Ansehen bei 390 px; der lange Inhalt lässt den Fuß
 * kleben, während er scrollt.
 */
export const SecondaryActions: Story = {
  render: () => (
    <Wizard
      steps={[...THREE, { label: "Abschluss" }]}
      current={1}
      states={["done", "active", "pending", "pending"]}
      progress="Schritt 2 von 4"
      footer={
        <>
          <Button variant="secondary" className="is-secondary">
            Als Entwurf sichern
          </Button>
          <span className="v2bar__more">
            <OverflowMenu>
              <MenuItem onClick={() => {}}>Als Entwurf sichern</MenuItem>
            </OverflowMenu>
          </span>
          <Button variant="secondary">Zurück</Button>
          <Button variant="primary" hotkey="⏎">
            Weiter
          </Button>
        </>
      }
    >
      <Card>
        <CardHead title="Vorschau" sub="20 von 214 Zeilen" />
        <Table cols="110px 1fr 120px">
          <HeadRow>
            <span>Datum</span>
            <span>Verwendungszweck</span>
            <span className="v2num">Betrag</span>
          </HeadRow>
          {Array.from({ length: 20 }, (_, i) => (
            <Row key={i}>
              <span>{`${String(i + 1).padStart(2, "0")}.09.2026`}</span>
              <span>{i % 3 === 0 ? "Miete Büro Musterstraße 12, September" : "Kartenzahlung Bürobedarf GmbH"}</span>
              <AmountCell value={i % 3 === 0 ? -1800 : -64.9} />
            </Row>
          ))}
        </Table>
      </Card>
    </Wizard>
  ),
};

/**
 * Rand: sieben Schritte mit langen Wörtern. Die Spalten bleiben gleich breit,
 * die Wörter brechen nicht um, sondern kürzen mit Ellipse.
 */
export const ManySteps: Story = {
  render: () => (
    <Wizard
      steps={[
        { label: "Datei wählen und Kodierung bestimmen" },
        { label: "Trennzeichen und Kopfzeile prüfen" },
        { label: "Spalten den Feldern zuordnen" },
        { label: "Gegenkonten auflösen" },
        { label: "Vorschau der ersten 50 Zeilen" },
        { label: "Buchungsstapel anlegen" },
        { label: "Ergebnis und Protokoll" },
      ]}
      current={3}
      states={["done", "done", "error", "active", "pending", "pending", "pending"]}
    >
      <p className="lw-ui-text">Sieben Schritte sind viel. Ab hier gehört der Ablauf zerlegt.</p>
    </Wizard>
  ),
};

/**
 * Ohne Nummer (`numbered={false}`, F1255): Steht der Wizard unter einem
 * `ProcessStepper`, zählt dieser schon. Die Leiste zeigt nur die Wörter, kein
 * „Schritt n". Den Zustand trägt die Form der Plakette: offen ein leerer Ring,
 * dran ein Punkt auf primary, erledigt der Haken, gescheitert das
 * Warnzeichen. Der Fortschritt im Fuß bleibt Sache des Aufrufers.
 */
export const Unnumbered: Story = {
  render: () => (
    <Wizard
      numbered={false}
      steps={[
        { label: "Stammdaten" },
        { label: "Bankkonten" },
        { label: "DATEV-Verbindung", title: "DATEV-Verbindung prüfen" },
        { label: "Zusammenfassung" },
      ]}
      current={2}
      states={["done", "error", "active", "pending"]}
      footer={
        <>
          <Button variant="secondary">Zurück</Button>
          <Button variant="primary" hotkey="⏎">
            Weiter
          </Button>
        </>
      }
    >
      <p className="lw-ui-text">
        Ein Bankkonto der Musterfirma GmbH hat keine IBAN. Der Schritt „Bankkonten“ bleibt
        rot, bis sie eingetragen ist.
      </p>
    </Wizard>
  ),
};

/* ── InUse: the CsvImportWizard flow, with working back/next ──────────────── */

function ImportRun() {
  const [step, setStep] = useState(0);
  const states: WizardStepState[] = THREE.map((_, i) =>
    i < step ? "done" : i === step ? "active" : "pending",
  );

  return (
    <Wizard
      steps={THREE}
      current={step}
      states={states}
      progress={`Schritt ${step + 1} von ${THREE.length}`}
      footer={
        <>
          <Button variant="secondary" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            Zurück
          </Button>
          <Button
            variant="primary"
            hotkey="⏎"
            disabled={step === THREE.length - 1}
            onClick={() => setStep((s) => s + 1)}
          >
            Weiter
          </Button>
        </>
      }
    >
      {step === 0 ? (
        <FileDrop
          label="Kontoauszug als CSV"
          accept=".csv"
          multiple={false}
          hint="CSV aus dem Onlinebanking, bis 10 MB."
          onFiles={() => {}}
        />
      ) : null}
      {step === 1 ? (
        <Card>
          <CardHead title="Vorschau" sub="3 von 340 Zeilen" headingLevel={3} />
          <Table cols="110px 1fr 130px">
            <HeadRow>
              <span>Datum</span>
              <span>Verwendungszweck</span>
              <span className="v2num">Betrag</span>
            </HeadRow>
            <Row>
              <span>02.09.2026</span>
              <span>Miete September</span>
              <span className="v2num">−1.450,00 €</span>
            </Row>
            <Row>
              <span>03.09.2026</span>
              <span>Rechnung 2026-0412</span>
              <span className="v2num">−1.800,00 €</span>
            </Row>
            <Row>
              <span>04.09.2026</span>
              <span>Zahlungseingang Musterkunde</span>
              <span className="v2num">2.380,00 €</span>
            </Row>
          </Table>
        </Card>
      ) : null}
      {step === 2 ? (
        <p className="lw-ui-text">340 Zeilen übernommen, 2 ohne Gegenkonto.</p>
      ) : null}
    </Wizard>
  );
}

/**
 * Wie `CsvImportWizard` in der App: Datei wählen → Vorschau → Ergebnis, mit
 * `useState` im Story-Rahmen, damit Zurück und Weiter wirklich laufen. Der
 * Zustand liegt beim Aufrufer, nicht in der Hülle.
 */
export const InUse: Story = { render: () => <ImportRun /> };
