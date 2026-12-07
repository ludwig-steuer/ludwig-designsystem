import { Badge } from "../primitives/Badge";
import { ActionIcon, EntityIcon } from "../Icons";
import { AXIS_ENTITY, AXIS_LABEL } from "./entity-icons";
import { StatusInfoButton, type StatusLegendPart } from "./StatusInfoButton";
import {
  axisLegend,
  resolveStage,
  resolveStatus,
  type StatusAxis,
  type StatusDotTone,
} from "@/ludwig/ui/status/status-registry";

export interface StatusBadgeProps {
  /** Which status axis — decides label, colour and explanation. */
  axis: StatusAxis;
  status: string | null | undefined;
  /** Only `document_status` (while `extracting`): the pipeline stage reached (`processing_stage`) as detail. */
  stage?: string | null;
  /**
   * `"dot"`: a dot instead of the word, in lists and rows (S, XS) — where the
   * registry gives the value a `dot` tone; otherwise the word badge stands, so
   * the dot appears only where the registry carries it (0278, owner
   * 2026-12-06). Its form and colour come from `.v3sdot--<tone>`; the word is
   * the `aria-label`, the tooltip the same as the badge's. `showIcon`,
   * `chevron` and `stage` do not apply to a dot.
   */
  variant?: "badge" | "dot";
  /** Show the icon if the axis has one (default true). */
  showIcon?: boolean;
  /**
   * (i) next to the chip: opens the shared `StatusInfoDialog` with ALL values
   * of the axis. On by default; switch off where the chip itself is clickable
   * (e.g. `EntityStatusBadgeButton`).
   */
  info?: boolean;
  /**
   * A chevron behind the label, for a chip that opens a menu of follow-up
   * states (0049). Markup only — the `aria-haspopup`/`aria-expanded`
   * relation belongs on the trigger, and `Popover` already sets it there.
   */
  chevron?: boolean;
  /**
   * Free text of this one record, appended to the tooltip — a completion's
   * reason (`completed_reason`), a replacement's note. It belongs to the record,
   * not the state, and never replaces the word on the badge (V7).
   */
  note?: string | null;
  className?: string;
}

/**
 * The app's status chip. Label, colour and explanation come from the registry
 * (`status-registry.ts`), so the same state looks the same everywhere.
 *
 * Three levels of explanation: the label, the hover (`title`: axis, state,
 * meaning — no client JS), and the (i) with every value of the axis. The chip
 * stays server-renderable; only the (i) is a client island.
 *
 * @when    A state from a status axis (document_status, accounting_case,
 *          journal_entry, job …). The one allowed status display (R1);
 *          `variant="dot"` in lists and rows, where the axis carries a `dot`.
 * @instead A property without an axis — kind, role, counter → Badge.
 *          A state with an explanation and an action → StatusCallout.
 */
export function StatusBadge({
  axis,
  status,
  stage,
  variant = "badge",
  showIcon = true,
  info = true,
  chevron = false,
  note,
  className,
}: StatusBadgeProps) {
  const desc = resolveStatus(axis, status);
  // The tone comes from `dot` only, never from `kind`: the two are separate
  // decisions in the registry, even where they agree (`exported` is green as
  // both since owner 2026-12-07, F1047).
  const dot = variant === "dot" ? desc.dot : undefined;
  const stageDesc = axis === "document_status" ? resolveStage(stage) : null;
  const entity = AXIS_ENTITY[axis];
  const raw = typeof status === "string" ? status.trim() : "";
  const title = [
    `${AXIS_LABEL[axis]}: ${desc.label}`,
    stageDesc ? `Stufe: ${stageDesc.label}` : null,
    desc.description ?? null,
    note ?? null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <span
      title={dot ? undefined : title}
      className={className}
      style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
    >
      {dot ? (
        <span role="img" aria-label={desc.label} title={title} className={`v3sdot v3sdot--${dot}`} />
      ) : (
        <Badge tone={desc.kind}>
          {showIcon && entity ? (
            <span style={{ display: "inline-flex", marginRight: 4 }}>
              <EntityIcon entity={entity} size={12} />
            </span>
          ) : null}
          {desc.label}
          {chevron ? (
            <span style={{ display: "inline-flex", marginLeft: 3 }}>
              <ActionIcon action="expand" size={12} />
            </span>
          ) : null}
        </Badge>
      )}
      {!dot && stageDesc ? (
        <span style={{ fontSize: "var(--fs-ui-xs)", color: "var(--color-text-muted)" }}>
          · {stageDesc.label}
        </span>
      ) : null}
      {info ? <StatusInfoButton axis={axis} current={raw || null} /> : null}
    </span>
  );
}

/** Tones in a legend: the way of a booking, then its two ends (owner 2026-12-06). */
const DOT_ORDER: readonly StatusDotTone[] = ["info", "success", "success_strong", "danger", "neutral"];

/**
 * The dots of a list, looked up without opening anything: one quiet line
 * under the list, with some distance (owner 2026-12-06, 0278). One entry per
 * tone; values that share a dot share it here too („Freigegeben,
 * Exportiert"). Values without a dot are left out — their row shows the word.
 * Words from the registry only; server-renderable.
 *
 * @when    Under a list or table whose rows show states as dots — the strand
 *          of a case, a table of bookings.
 * @instead The meaning of every state → StatusInfoButton / StatusLegendButton
 *          at the column head. One state → StatusBadge.
 */
export function StatusDotLegend({
  parts,
  title,
}: {
  /** The axes whose dots the list shows, as in `StatusLegendButton`. */
  parts: readonly StatusLegendPart[];
  /** The lead word; default the first axis's name („Weg nach DATEV"). */
  title?: string;
}) {
  const words = new Map<StatusDotTone, string[]>();
  for (const { axis, only } of parts) {
    for (const it of axisLegend(axis, only)) {
      const dot = resolveStatus(axis, it.value).dot;
      if (!dot) continue;
      const list = words.get(dot) ?? [];
      if (!list.includes(it.label)) list.push(it.label);
      words.set(dot, list);
    }
  }
  const tones = DOT_ORDER.filter((t) => words.has(t));
  if (tones.length === 0 || !parts[0]) return null;
  return (
    <div className="v3sdotlegend">
      <span className="v3sdotlegend__title">{title ?? AXIS_LABEL[parts[0].axis]}</span>
      {tones.map((tone) => (
        <span key={tone} className="v3sdotlegend__item">
          <span className={`v3sdot v3sdot--${tone}`} aria-hidden="true" />
          {words.get(tone)?.join(", ")}
        </span>
      ))}
    </div>
  );
}
