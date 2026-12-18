import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactNode } from "react";
import { StatusBadge } from "../patterns/StatusBadge";
import { AppShell, TopBar } from "./AppShell";
import { Button } from "./Button";
import { MonoCell } from "./Cells";
import { Link } from "./Link";
import { Tabs } from "./Nav";
import { NavList, type NavSection } from "./NavList";
import { ObjectBand } from "./ObjectBand";
import { PageHeader } from "./PageHeader";
import { Card, CardHead, HeadRow, Row, Table } from "./Table";
import { Time } from "./Time";

const meta: Meta<typeof ObjectBand> = {
  title: "v3/Primitives/Rahmen/ObjectBand",
  component: ObjectBand,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof ObjectBand>;

/**
 * Outside the shell the band would stick out of the canvas: it takes back the
 * side padding of `.app__main`, which changes with the width. This frame is
 * that container.
 */
const Frame = ({ children }: { children: ReactNode }) => <div className="app__main">{children}</div>;

/** The app's year switch stands in the slot; here a button in its place. */
const Year = () => (
  <Button size="sm" variant="secondary">
    Jahr 2026
  </Button>
);

/** Ein Mandant im Betrieb: wer, welche Nummer, welcher Zustand seit wann, das Jahr. */
export const Client: Story = {
  render: () => (
    <Frame>
      <ObjectBand
        name="Musterbau GmbH"
        legalName="Musterbau GmbH & Co. KG"
        number={{ label: "DATEV", value: "10234" }}
        status={<StatusBadge axis="client_lifecycle" status="active" />}
        since="2026-12-02"
        link={{ href: "#care", label: "In der Kundenbetreuung öffnen" }}
        scope={<Year />}
      />
    </Frame>
  ),
};

/**
 * Eine Kanzlei: dieselbe Form, ihre Kennung ist die Beraternummer. Kein Jahr —
 * die Kanzlei hat keins. Den Zustand bringt die Achse `tenant_lifecycle`.
 */
export const Practice: Story = {
  render: () => (
    <Frame>
      <ObjectBand
        name="Berger & Partner"
        legalName="Berger & Partner Steuerberatungsgesellschaft mbB"
        number={{ label: "Beraternummer", value: "1234567" }}
        status={<StatusBadge axis="tenant_lifecycle" status="active" />}
      />
    </Frame>
  ),
};

/** Vier Zustände am selben Platz: der Ton kommt aus der Registry, das Wort steht dabei. */
export const States: Story = {
  render: () => (
    <Frame>
      <ObjectBand
        name="Musterbau GmbH"
        number={{ label: "DATEV", value: "10234" }}
        status={<StatusBadge axis="client_lifecycle" status="setup_review" />}
        since="2026-12-16"
      />
      <ObjectBand
        name="Bäckerei Schulz"
        number={{ label: "DATEV", value: "10871" }}
        status={<StatusBadge axis="client_lifecycle" status="paused" />}
        since="2026-11-30"
      />
      <ObjectBand
        name="Hofmann Elektrotechnik e. K."
        number={{ label: "DATEV", value: "11402" }}
        status={<StatusBadge axis="client_lifecycle" status="failed" />}
        since="2026-12-18"
      />
      <ObjectBand
        name="Weber Immobilien GbR"
        number={{ label: "DATEV", value: "10012" }}
        status={<StatusBadge axis="client_lifecycle" status="closed" />}
        since="2026-06-30"
      />
    </Frame>
  ),
};

/** Nur der Name: kein leerer Platz, kein Trenner. */
export const NameOnly: Story = {
  args: { name: "Bäckerei Schulz" },
  render: (args) => (
    <Frame>
      <ObjectBand {...args} />
    </Frame>
  ),
};

/** Der Name kürzt mit Ellipse, der volle steht im Tooltip; der Zustand rückt in die zweite Zeile, nichts läuft über. */
export const LongNames: Story = {
  render: () => (
    <Frame>
      <ObjectBand
        name="Gesellschaft für Gebäudetechnik, Facility-Management und Energieberatung Rhein-Main"
        legalName="Gesellschaft für Gebäudetechnik, Facility-Management und Energieberatung Rhein-Main mbH & Co. Kommanditgesellschaft"
        number={{ label: "DATEV", value: "99999" }}
        status={<StatusBadge axis="client_lifecycle" status="analysis_review" />}
        since="2026-12-11"
        link={{ href: "#care", label: "In der Kundenbetreuung öffnen" }}
        scope={<Year />}
      />
    </Frame>
  ),
};

const SECTIONS: NavSection[] = [
  { label: "Kundenbetreuung", items: [{ href: "/care/clients/musterbau", label: "Übersicht" }] },
  {
    label: "Einstellungen",
    items: [
      { href: "/care/clients/musterbau/configuration", label: "Konfiguration" },
      { href: "/care/clients/musterbau/administration", label: "Verwaltung" },
    ],
  },
];

/** Two accounts, twelve statements each — enough to scroll under the band. */
const STATEMENTS = Array.from({ length: 24 }, (_, i) => ({
  no: `${12 - (i % 12)}/2026`,
  account: i < 12 ? "1200" : "1210",
  date: `2026-${String(12 - (i % 12)).padStart(2, "0")}-01`,
}));

/**
 * Im Rahmen: das Band sagt, wer; der Seitenkopf, welche Seite; die Reiter
 * teilen sie. Bei 1280 und 390 px ansehen — auf dem Handy eine Zeile, die
 * mitscrollt. Mit Tab durch die Auszüge: kein Fokus verschwindet unter dem
 * Band (2.4.11).
 */
export const InUse: Story = {
  render: () => (
    <AppShell
      sidebar={
        <>
          <div className="sb__logo">
            <span>Ludwig</span>
          </div>
          <NavList sections={SECTIONS} activePath="/care/clients/musterbau/configuration" />
        </>
      }
      topbar={<TopBar crumb="Kundenbetreuung · Musterbau GmbH · Konfiguration" />}
    >
      <ObjectBand
        name="Musterbau GmbH"
        legalName="Musterbau GmbH & Co. KG"
        number={{ label: "DATEV", value: "10234" }}
        status={<StatusBadge axis="client_lifecycle" status="active" />}
        since="2026-12-02"
        scope={<Year />}
      />
      <PageHeader title="Konfiguration" description="Wie Ludwig für diesen Mandanten bucht." />
      <Tabs
        ariaLabel="Konfiguration"
        active="sources"
        items={[
          { key: "identity", label: "Identität", href: "#identity" },
          { key: "sources", label: "Kontoarten und Auszüge", href: "#sources" },
          { key: "rules", label: "Buchungsregeln", href: "#rules" },
          { key: "recurring", label: "Wiederkehrende Buchungen", href: "#recurring" },
        ]}
      />
      <Card>
        <CardHead title="Auszüge" sub="24 von 24" />
        <Table cols="1fr 120px 140px">
          <HeadRow>
            <span>Auszug</span>
            <span>Konto</span>
            <span>Eingang</span>
          </HeadRow>
          {STATEMENTS.map((st) => (
            <Row key={`${st.account}-${st.no}`}>
              <Link href={`#statement-${st.account}-${st.no}`} className="v2link">
                {`Kontoauszug ${st.no}`}
              </Link>
              <MonoCell value={st.account} />
              <Time value={st.date} format="date" />
            </Row>
          ))}
        </Table>
      </Card>
    </AppShell>
  ),
};
