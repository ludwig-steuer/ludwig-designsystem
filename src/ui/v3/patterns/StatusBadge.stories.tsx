import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { Popover } from "../primitives/Popover";
import { AXIS_LABEL } from "./entity-icons";
import { StatusBadge, StatusDotLegend } from "./StatusBadge";
import { STATUS_REGISTRY, axisLegend, resolveStatus, type StatusAxis } from "@/ludwig/ui/status/status-registry";

const meta: Meta<typeof StatusBadge> = {
  title: "v3/Patterns/Prüfen/StatusBadge",
  component: StatusBadge,
  args: { axis: "accounting_case", status: "open" },
};
export default meta;
type Story = StoryObj<typeof StatusBadge>;

const AXES = Object.keys(STATUS_REGISTRY) as StatusAxis[];

function AxisBlock({ axis, info }: { axis: StatusAxis; info?: boolean }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ fontSize: "var(--fs-ui)", color: "var(--color-text-subtle)", marginBottom: 6 }}>
        <code>{axis}</code> — {AXIS_LABEL[axis]}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {Object.keys(STATUS_REGISTRY[axis]).map((value) => (
          <StatusBadge key={value} axis={axis} status={value} info={info ?? false} />
        ))}
      </div>
    </div>
  );
}

/**
 * **Alle** Achsen mit **allen** Ausprägungen — direkt aus der
 * `STATUS_REGISTRY` erzeugt, nicht von Hand gelistet. Kommt eine Achse oder
 * ein Zustand dazu, steht er beim nächsten Öffnen hier drin; eine
 * handgepflegte Liste wäre am Tag ihrer Erstellung veraltet.
 */
export const AllAxes: Story = {
  render: () => (
    <div>
      {AXES.map((axis) => (
        <AxisBlock key={axis} axis={axis} />
      ))}
    </div>
  ),
};

/** Die drei Haupt-Entitäten, die einen echten Flow haben. */
export const CoreAxes: Story = {
  render: () => (
    <div>
      <AxisBlock axis="document_status" />
      <AxisBlock axis="accounting_case" />
      <AxisBlock axis="journal_entry" />
    </div>
  ),
};

const DOT_AXES = ["journal_entry", "journal_entry_datev_stage"] as const satisfies readonly StatusAxis[];
/** The three grounds a row has: plain, hover, selected. */
const ROW_GROUNDS = ["var(--color-bg)", "var(--color-bg-soft)", "var(--color-accent-50)"];

/**
 * `variant="dot"` (0278): every value of the two booking axes as its dot — a
 * form per tone, colour never alone — on the three grounds of a row, the word
 * underneath only as this story's caption. Below: the fallback (an axis
 * without `dot`, an unknown value: the word) and one dot with its (i), whose
 * legend shows the dots.
 */
export const Dot: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      {ROW_GROUNDS.map((ground) => (
        <div key={ground} style={{ background: ground, padding: "var(--space-3)", display: "grid", gap: "var(--space-3)" }}>
          {DOT_AXES.map((axis) => (
            <div key={axis} style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-4)" }}>
              {Object.keys(STATUS_REGISTRY[axis]).map((value) => (
                <figure key={value} style={{ margin: 0, display: "grid", justifyItems: "start", gap: 4, width: 128 }}>
                  <StatusBadge axis={axis} status={value} variant="dot" info={false} />
                  <figcaption style={{ fontSize: "var(--fs-ui-xs)", color: "var(--color-text-muted)" }}>
                    {resolveStatus(axis, value).label}
                  </figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>
      ))}
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
        <StatusBadge axis="mirror_match" status={Object.keys(STATUS_REGISTRY.mirror_match)[0]} variant="dot" info={false} />
        <StatusBadge axis="journal_entry" status="unknown_value" variant="dot" info={false} />
        <StatusBadge axis="journal_entry_datev_stage" status="not_in_datev" variant="dot" />
      </div>
    </div>
  ),
};

/**
 * `StatusDotLegend` (0278, owner 2026-12-06): the line under a list where the
 * dots are looked up. One axis; two axes whose words merge per tone; an axis
 * without dots (nothing renders); and the same legend in a 320 px column,
 * where it wraps item by item, never inside one.
 */
export const DotLegend: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-6)" }}>
      <StatusDotLegend parts={[{ axis: "journal_entry_datev_stage" }]} />
      <StatusDotLegend title="Buchung" parts={[{ axis: "journal_entry_datev_stage" }, { axis: "journal_entry" }]} />
      <StatusDotLegend parts={[{ axis: "mirror_match" }]} />
      <div style={{ maxWidth: 320 }}>
        <StatusDotLegend parts={[{ axis: "journal_entry_datev_stage" }]} />
      </div>
    </div>
  ),
};

/** Einzelner Chip mit (i) — öffnet die Legende der ganzen Achse. */
export const WithInfoDialog: Story = { args: { axis: "journal_entry", status: "proposed", info: true } };

/** Nur beim Beleg: die erreichte Pipeline-Stufe als Detail am Chip. */
export const DocumentWithStage: Story = {
  args: { axis: "document_status", status: "extracting", stage: "preprocessed", info: false },
};

/** Unbekannter DB-Wert — die Registry fällt sichtbar zurück, statt zu lügen. */
export const UnknownValue: Story = {
  args: { axis: "accounting_case", status: "gibt_es_nicht", info: false },
};
/** `null` (Spalte noch nicht gesetzt). */
export const WithoutValue: Story = { args: { axis: "journal_entry", status: null, info: false } };

/**
 * `chevron` (0049): der Chip als Auslöser eines Menüs. Die Folgezustände
 * kommen aus `axisLegend(axis, only)` — die Registry beschreibt Zustände,
 * **keine Übergänge**, also nennt der Aufrufer die erlaubten. Das
 * `aria-haspopup` sitzt am Auslöser, nicht am Chip: `Popover` setzt es dort
 * selbst, und ein zweites am Chip wäre eine falsche Behauptung.
 */
export const StatusMenu: Story = {
  render: function Render() {
    const [status, setStatus] = useState("open");
    const [open, setOpen] = useState(false);
    // What is reachable from here — the caller's decision.
    const next = axisLegend("accounting_case", [
      "needs_clarification",
      "waiting_for_documents",
      "closed_accepted",
      "closed_rejected",
    ]);
    return (
      <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
        <Popover
          open={open}
          onOpenChange={setOpen}
          trigger={
            <button type="button" className="v2btn v2btn--tertiary v2btn--sm">
              <StatusBadge axis="accounting_case" status={status} info={false} chevron />
            </button>
          }
        >
          <div style={{ display: "grid", gap: 2, minWidth: 260 }}>
            {next.map((it) => (
              <button
                key={it.value}
                type="button"
                className="v2menu__item"
                onClick={() => {
                  setStatus(it.value);
                  setOpen(false);
                }}
              >
                <StatusBadge axis="accounting_case" status={it.value} info={false} />
              </button>
            ))}
          </div>
        </Popover>
        <p style={{ fontSize: "var(--fs-ui-sm)", color: "var(--color-text-muted)", margin: 0 }}>
          Gewählt: <code>{status}</code>
        </p>
      </div>
    );
  },
};
