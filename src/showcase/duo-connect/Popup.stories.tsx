import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactNode } from "react";
import type { DuoSyncState } from "@/ludwig/modules/intake";
import { ActionIcon, Callout, Card, CardHead, ClickRow, Progress, StateIcon, StatusBadge, Table, Time } from "@/ui/v3";
import { NOW, STEP_TEXT, USER } from "./fixtures";
import { Board as StateBoard, ExtensionPopup, Single, type StateSpec } from "./Frame";

const line = { display: "flex", flexWrap: "wrap", gap: "var(--space-2)", alignItems: "center" } as const;

/**
 * The inset of one sync (Simon 2026-12-07): set apart from the state of the
 * plugin by its own frame and heading — „Laufender Abgleich" or „Letzter
 * Abgleich" — and clickable as a whole (`ClickRow`), so the sync is one click
 * away after its page was closed. The last line says where the click leads.
 */
/** In the plugin the click switches to the open main page (or opens one) and closes the popup — no URL, so ClickRow. */
const openMainPage = () => {};

function RunInset({ heading, more, children }: { heading: string; more: string; children: ReactNode }) {
  return (
    <Card>
      <CardHead title={heading} headingLevel={2} />
      <Table cols="minmax(0, 1fr)" priority={["primary"]}>
        <ClickRow onClick={openMainPage}>
          <span style={{ display: "grid", gap: "var(--space-1)" }}>
            <span style={{ display: "grid", gap: "var(--space-1)", color: "var(--color-text-muted)" }}>{children}</span>
            <span style={line}>
              {more}
              <ActionIcon action="forward" />
            </span>
          </span>
        </ClickRow>
      </Table>
    </Card>
  );
}

function LastRun({ state, text }: { state: DuoSyncState; text: string }) {
  return (
    <RunInset heading="Letzter Abgleich" more="Ergebnis ansehen">
      <strong style={{ color: "var(--color-text)" }}>Musterfirma GmbH</strong>
      <span style={line}>
        <StatusBadge axis="duo_sync" status={state} info={false} />
        <Time value={NOW} size="sm" />
      </span>
      <span>{text}</span>
    </RunInset>
  );
}

const CONNECTED = `Verbunden als ${USER.name}.`;

const D1 = () => (
  <ExtensionPopup
    action="Abgleich öffnen"
    status={CONNECTED}
    detail={<LastRun state="succeeded" text="12 Belege übertragen, Kontoumsätze von 2 Konten geholt" />}
  />
);

/** The state and the way on (Simon 2026-12-07): the note's colour, the word, and the next step in one sentence. */
const D2 = () => (
  <ExtensionPopup
    action="Plugin einrichten"
    status={
      <Callout>
        <span style={{ ...line, flexWrap: "nowrap", alignItems: "flex-start" }}>
          <StateIcon state="info" />
          <span>
            <strong>Nicht verbunden.</strong> Verbinden Sie das Plugin einmal mit Ludwig, damit es Belege und
            Kontoumsätze abgleichen kann.
          </span>
        </span>
      </Callout>
    }
  />
);

const D3 = () => (
  <ExtensionPopup
    action="Abgleich öffnen"
    status={CONNECTED}
    detail={
      <RunInset heading="Laufender Abgleich" more="Abgleich ansehen">
        <strong style={{ color: "var(--color-text)" }}>Musterfirma GmbH</strong>
        <span style={line}>
          <StatusBadge axis="duo_sync" status="running" info={false} />
          <span>{STEP_TEXT.fetch}</span>
        </span>
        <Progress done={37} total={120} size="sm" label="Beleg 37 von 120" />
      </RunInset>
    }
  />
);

const D4 = () => (
  <ExtensionPopup
    action="Abgleich öffnen"
    status={CONNECTED}
    detail={<LastRun state="succeeded_with_issues" text="1 Beleg nicht übertragen" />}
  />
);

const popup = "popup" as const;

const POPUP_STATES: StateSpec[] = [
  { id: "D1", title: "Popup · verbunden", uses: "ExtensionPopup, Card, CardHead, Row href, StatusBadge, Time", missing: "", surface: popup, render: () => <D1 /> },
  { id: "D2", title: "Popup · nicht verbunden", uses: "ExtensionPopup, Callout, StateIcon", missing: "", surface: popup, render: () => <D2 /> },
  { id: "D3", title: "Popup · Abgleich läuft", uses: "ExtensionPopup, Card, CardHead, Row href, StatusBadge, Progress", missing: "", surface: popup, render: () => <D3 /> },
  { id: "D4", title: "Popup · letzter Abgleich mit Problemen", uses: "ExtensionPopup, Card, CardHead, Row href, StatusBadge, Time", missing: "", surface: popup, render: () => <D4 /> },
];

const meta: Meta = {
  title: "Seiten/DUO-Connect/Popup",
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

function one(id: string): Story {
  const spec = POPUP_STATES.find((s) => s.id === id);
  if (!spec) throw new Error(`unknown state ${id}`);
  return { name: `${spec.id} · ${spec.title}`, render: () => <Single spec={spec} /> };
}

/** The popup in its four states, side by side. */
export const Board: Story = {
  render: () => (
    <StateBoard
      title="Popup — alle Zustände"
      lead="320 px, eine Spalte, ein Knopf. Der Knopf wechselt zu einer offenen Hauptseite, statt eine zweite zu öffnen. Der laufende bzw. letzte Abgleich steht als eigener, klickbarer Einschub; „Nicht verbunden“ als Hinweis mit dem nächsten Schritt (Nachtrag 9)."
      states={POPUP_STATES}
    />
  ),
};

export const D01Connected = one("D1");
export const D02NotConnected = one("D2");
export const D03Running = one("D3");
export const D04LastWithIssues = one("D4");
