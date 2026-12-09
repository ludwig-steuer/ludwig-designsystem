"use client";

import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  BanknoteArrowDown,
  FileQuestionMark,
  FileText,
  History,
  MessageCircleQuestionMark,
  Repeat,
  SlidersHorizontal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import {
  clarificationState,
  expectationMaturity,
  type CaseDisposition,
  type ClarificationType,
  type ExpectationKind,
} from "@/ludwig/modules/accounting-cases/domain";
import type { TimelineEventVM } from "@/ludwig/modules/accounting-cases/domain";
import type { Currency } from "@/ludwig/shared/money";
import { AXIS_LABEL, resolveStatus } from "@/ludwig/ui/status/status-registry";
import { calendarDay, formatAmount, formatTime } from "../../format";
import { Amount } from "../../primitives/Amount";
import { Badge } from "../../primitives/Badge";
import { StatusBadge, StatusDotLegend } from "../../patterns/StatusBadge";
import { Timeline, type TimelineItem } from "../../patterns/Timeline";
import { STATUS_REGISTRY } from "@/ludwig/ui/status/status-registry";

/**
 * The history of a case, in one strand (0040).
 *
 * Three tables answer one question — „what happened, what is still missing?":
 * events, clarification **questions** and the expectations that are still
 * open. Comments (`type = "comment"`) are skipped — they are context at the
 * case, not something that happened, and 13 of 166 rows in the data are
 * comments: in the strand they would flood the story (Owner 2026-09-04).
 * They stay visible where they belong, in `ClarificationList` (0059).
 *
 * Today those three sources stand in three places and every card carries five
 * lines; here every entry is **one** line, left-aligned (owner 2026-12-06,
 * 0278): state dot · kind · title · amount, then the words the dot cannot say.
 * Everything else — file, summary, journal entry, answer — belongs into the
 * detail next to the strand.
 *
 * The component owns the **mapping**, not the truth: which column carries the
 * line, which axis carries the state. It derives no state itself —
 * `clarificationState` and `expectationMaturity` come from `src/ludwig/`, the
 * booking state comes ready from the app.
 */

/** One row of `ludwig.client_accounting_event`; the app merges bookings first. */
export interface CaseTimelineEvent {
  id: string;
  /**
   * `kind` — CHECK: document_received · payment_in · payment_out ·
   * internal_transfer · adjustment · accrual · open_item_carryover. Stays a
   * `string` until the mirror carries the type (finding 1 of 0040).
   */
  kind: string;
  /** `event_date`, calendar day `YYYY-MM-DD`. */
  date: string;
  /** `title`, or the default the app derives — this component derives none. */
  title: string;
  /** `amount`; `null` or 0 means „not set" — then no amount. */
  amount: number | null;
  /**
   * The share of **this** case in a payment that settles several (B-02).
   * `amount` is then the whole bank line — 3.570 € for three invoices — and
   * that number is simply wrong at this case, so the share is what shows; the
   * whole stands in the amount's tooltip (app `c478af21`).
   */
  allocatedAmount?: number | null;
  /**
   * The one sentence at the event (B-03): „Differenz 23,80 € = Skonto",
   * „Hinweis Kanzlei, Abnahme 03/2026". It is **not** `stateNote` — that one
   * hangs on the state badge and says why nothing is booked.
   */
  note?: string | null;
  /** `accrual_period` („2026-03") — which period this charge belongs to (B-05). */
  accrualPeriod?: string | null;
  /**
   * The rule behind a recurring charge, **as a word** (F251): its template
   * text, else its counterparty. The rule table has no name column; the id
   * alone says nothing in a line, so the strand shows only this.
   */
  recurringRuleLabel?: TimelineEventVM["recurringRuleLabel"];
  /**
   * The bank line a pass-through twin was created from (F251, B-04). The twin
   * has no bank line of its own, so without this the entry cannot say where it
   * came from.
   */
  passThroughBankTransaction?: TimelineEventVM["passThroughBankTransaction"];
  currency: Currency;
  /** Value of axis `ereignis`: open · proposed · accepted · posted · … */
  state: string;
  /** `superseded_by_event_id` is set. */
  superseded?: boolean;
  /** `no_booking_required_reason` — the tooltip of the badge. */
  stateNote?: string | null;
  /**
   * Where the entry comes from, where that is not Ludwig itself (0152).
   *
   * **`datev` means: this came over from the mirror.** The brief calls for
   * Ludwig's and DATEV's entries in **one** strand, sorted by date, and it is
   * right — the history of a case is one, not two sources. But they are not
   * the same thing: one can be worked on, the other is read. So the word
   * DATEV stands **in the line**, not as a colour and not as an icon alone
   * (V7), and the caller shows no actions for it.
   */
  source?: "ludwig" | "datev";
  /**
   * The state of the booking that hangs on this event — axis `buchung`.
   *
   * **A second line at the event, not a second entry** (0152, open question 1):
   * an event and its booking are **one** operation. Two strand entries for it
   * would be two claims about the same thing, and a case with 120 events would
   * have a strand of 240 lines.
   */
  bookingState?: string | null;
  /**
   * The same booking's way to DATEV — a value of axis
   * `journal_entry_datev_stage` (`deriveEntryDatevStage` in the app, F1047).
   * It carries the dot; `bookingState` only stands in where it is missing.
   */
  bookingStage?: string | null;
}

/** One row of `ludwig.client_accounting_case_clarification`. */
export interface CaseTimelineClarification {
  id: string;
  type: ClarificationType;
  title: string;
  /** Its key `R-0042` (contract v1), before the title in the one form of keys (0283). */
  number?: string;
  /** `created_at` — the strand shows the day, the detail the time. */
  raisedAt: string;
  answeredAt?: string | null;
  deferredUntil?: string | null;
  severity: "required" | "optional";
  /** Detail only. */
  audience?: CaseDisposition;
}

/** One row of `ludwig.client_accounting_case_expectation`. */
export interface CaseTimelineExpectation {
  id: string;
  kind: ExpectationKind;
  /** `due_date`, calendar day — the only entry that lies in the future. */
  dueDate: string;
  escalationLevel: number;
  /** `resolved_at` — set means: not rendered, the resolving event is in the strand. */
  resolvedAt?: string | null;
  counterpartyName?: string | null;
  amount?: number | null;
  /** The table has no currency column — the caller passes the case's (finding 4). */
  currency: Currency;
}

/** What `onSelect` returns and what `selectedId` matches. */
export type CaseTimelineEntry =
  | { type: "event"; event: CaseTimelineEvent }
  | { type: "clarification"; clarification: CaseTimelineClarification }
  | { type: "expectation"; expectation: CaseTimelineExpectation };

/** One icon per kind. The word comes from the registry or from `kindLabels`. */
const EVENT_ICON: Record<string, LucideIcon> = {
  document_received: FileText,
  payment_in: ArrowDownLeft,
  payment_out: ArrowUpRight,
  internal_transfer: ArrowLeftRight,
  adjustment: SlidersHorizontal,
  accrual: Repeat,
  open_item_carryover: History,
};

/** No icon without a word (T8, V7) — it sits on the wrapper, where it is read. */
function KindIcon({ of: Glyph, label }: { of: LucideIcon; label: string }) {
  return (
    <span className="v2tl__kind" role="img" aria-label={label} title={label}>
      <Glyph size={14} strokeWidth={1.5} aria-hidden="true" />
    </span>
  );
}

function amountCell(
  value: number | null | undefined,
  currency: Currency,
  negative = false,
  title?: string,
) {
  if (value === null || value === undefined || value === 0) return null;
  return (
    <Amount
      value={negative ? -Math.abs(value) : value}
      currency={currency}
      size="sm"
      {...(title ? { title } : {})}
    />
  );
}

/** „2026-03" → „03/2026". The period is a month, not a day — no day is shown. */
function periodLabel(period: string): string {
  const [year, month] = period.split("-");
  return year && month ? `${month}/${year}` : period;
}

/**
 * The front of an entry: the state mark, then the kind icon. The mark's box
 * stands in **every** entry, empty without a booking — otherwise the icons and
 * titles of entries with and without a dot would start at two edges (0278).
 * Amount and words follow the title (`rightPlacement="inline"`): the two
 * reserved right-hand columns of 0040 are gone (owner 2026-12-06, named
 * exception to V3).
 */
function lead(mark: ReactNode, icon: ReactNode) {
  return (
    <>
      <span className="v2ct__mark">{mark}</span>
      {icon}
    </>
  );
}

/** The words of the booking itself — the dot says them, the event need not. */
const BOOKING_WORDS = new Set(["proposed", "accepted", "posted"]);

/**
 * @when    The history of one accounting case: events, clarifications and open
 *          expectations in one strand, next to the detail of the selected entry.
 * @instead A history that is not a case → Timeline. What is to be done →
 *          TodoList. Two states compared → ComparisonTable. The technical
 *          trail (actor, action, outcome) → the „Historie" tab.
 */
export function CaseTimeline({
  events,
  clarifications = [],
  expectations = [],
  selectedId,
  onSelect,
  kindLabels,
  today,
  loading,
  focusIds,
}: {
  events: CaseTimelineEvent[];
  clarifications?: CaseTimelineClarification[];
  expectations?: CaseTimelineExpectation[];
  selectedId?: string | null;
  /** Without it the strand is text, not a control. */
  onSelect?: (entry: CaseTimelineEntry) => void;
  /**
   * German word per event kind — a transition until the registry carries the
   * axis `ereignis_art` (finding 1 of 0040).
   */
  kindLabels?: Record<string, string>;
  /** Reference day `YYYY-MM-DD` for maturity and clarification state. */
  today?: string;
  loading?: boolean;
  /**
   * Only these entries stand out; every other one steps back, readable but
   * pale — a filter elsewhere on the page („events of account 1200") shown in
   * the strand without removing anything from it. `null` or absent: all
   * entries as they are. The app had this as `dimSet` in its own strand
   * (F249); the strand stays whole, because a gap would be a statement.
   */
  focusIds?: readonly string[] | null;
}) {
  const focus = focusIds ? new Set(focusIds) : null;
  const outOfFocus = (id: string) => focus !== null && !focus.has(id);
  const byId = new Map<string, CaseTimelineEntry>();
  const items: TimelineItem[] = [];

  // Same day: expectation before clarification before event — the strand is
  // sorted stably, so this order survives (0040).
  for (const e of expectations) {
    if (e.resolvedAt) continue;
    const maturity = expectationMaturity({
      dueDate: e.dueDate,
      escalationLevel: e.escalationLevel,
      resolvedAt: e.resolvedAt,
      today,
    });
    const word = resolveStatus("expectation_kind", e.kind).label;
    byId.set(e.id, { type: "expectation", expectation: e });
    items.push({
      id: e.id,
      at: e.dueDate,
      ...(outOfFocus(e.id) ? { dim: true } : {}),
      title: e.counterpartyName ? `${word}: ${e.counterpartyName}` : word,
      icon: lead(
        null,
        <KindIcon of={e.kind === "payment" ? BanknoteArrowDown : FileQuestionMark} label={word} />,
      ),
      right: (
        <>
          {amountCell(e.amount, e.currency)}
          <StatusBadge axis="expectation_maturity" status={maturity} info={false} />
        </>
      ),
    });
  }

  for (const c of clarifications) {
    // A comment is not an event — see the note at the top of this file.
    if (c.type === "comment") continue;
    const state = clarificationState({
      answeredAt: c.answeredAt,
      deferredUntil: c.deferredUntil,
      today,
    });
    const word = resolveStatus("clarification_type", c.type).label;
    byId.set(c.id, { type: "clarification", clarification: c });
    items.push({
      id: c.id,
      at: calendarDay(c.raisedAt),
      ...(outOfFocus(c.id) ? { dim: true } : {}),
      title: c.title,
      ...(c.number ? { recordKey: c.number } : {}),
      icon: lead(null, <KindIcon of={MessageCircleQuestionMark} label={word} />),
      right: (
        <>
          <StatusBadge axis="clarification" status={state} info={false} />
          {/* Blocking is a second axis, and only while the question is open. */}
          {state !== "answered" && c.severity === "required" ? (
            <StatusBadge axis="clarification_severity" status="required" info={false} />
          ) : null}
        </>
      ),
    });
  }

  for (const ev of events) {
    // The booking's state is the dot (owner 2026-12-06, 0278): its way to
    // DATEV where the app gives it, else its status. The event's word stands
    // only where it says what the dot does not — without a booking always
    // („Buchung fehlt", „Keine Buchung nötig"), with one only past the
    // booking's own words (`blocked`, `superseded`). One state word per entry
    // stays the rule (owner 2026-09-18).
    const eventStatus = ev.superseded ? "superseded" : ev.state;
    const showEventWord = !(ev.bookingStage || ev.bookingState) || !BOOKING_WORDS.has(eventStatus);
    // `stateNote` hangs on the event's word; where the dot takes its place,
    // the dot's tooltip carries it, so nothing of it is lost.
    const dotNote = showEventWord ? null : ev.stateNote;
    const dot = ev.bookingStage ? (
      <StatusBadge axis="journal_entry_datev_stage" status={ev.bookingStage} variant="dot" note={dotNote} info={false} />
    ) : ev.bookingState ? (
      <StatusBadge axis="journal_entry" status={ev.bookingState} variant="dot" note={dotNote} info={false} />
    ) : null;
    // Axis first (`ereignis_art`, L-02), prop as override, raw value last — the
    // same order as in the strand below.
    const label =
      kindLabels?.[ev.kind] ?? STATUS_REGISTRY.event_kind[ev.kind]?.label ?? ev.kind;
    const Glyph = EVENT_ICON[ev.kind] ?? FileText;
    byId.set(ev.id, { type: "event", event: ev });
    // The share beats the whole where there is one (B-02): at this case the
    // whole bank line is not this case's number.
    const shown = ev.allocatedAmount ?? ev.amount;
    const partial =
      ev.allocatedAmount != null &&
      ev.amount != null &&
      Math.abs(ev.allocatedAmount) !== Math.abs(ev.amount);
    const twin = ev.passThroughBankTransaction;
    const sub = [
      ev.accrualPeriod ? `Periode ${periodLabel(ev.accrualPeriod)}` : null,
      ev.recurringRuleLabel ? `Regel: ${ev.recurringRuleLabel}` : null,
      twin
        ? `aus der Bankzeile vom ${formatTime(twin.postingDate, "date")}${twin.counterpartyName ? ` (${twin.counterpartyName})` : ""}`
        : null,
      ev.note,
    ]
      .filter(Boolean)
      .join(" · ");
    items.push({
      id: ev.id,
      at: ev.date,
      title: ev.title,
      ...(sub ? { sub } : {}),
      icon: lead(dot, <KindIcon of={Glyph} label={label} />),
      right: (
        <>
          {amountCell(
            shown,
            ev.currency,
            ev.kind === "payment_out",
            partial ? `Anteil an ${formatAmount(Math.abs(ev.amount ?? 0), ev.currency)}` : undefined,
          )}
          {/* The source **before** the state: „where does this come from"
              decides whether anything can be done with it at all. As a word,
              not as a colour — it is no state (V7). */}
          {ev.source === "datev" ? <Badge tone="neutral">DATEV</Badge> : null}
          {/* A superseded event is not worked on any more: it carries that
              state; the entry itself stays selectable. `stateNote` (why no
              booking is needed) hangs on the word as a tooltip. */}
          {showEventWord ? (
            <StatusBadge axis="event_booking" status={eventStatus} note={ev.stateNote} info={false} />
          ) : null}
        </>
      ),
      dim: ev.superseded || outOfFocus(ev.id),
    });
  }

  // The legend of the dots hangs under the strand (owner 2026-12-06, 0278):
  // the axes the dots come from, nothing when no entry has one.
  const legendParts = [
    ...(events.some((ev) => ev.bookingStage) ? [{ axis: "journal_entry_datev_stage" as const }] : []),
    ...(events.some((ev) => !ev.bookingStage && ev.bookingState) ? [{ axis: "journal_entry" as const }] : []),
  ];

  return (
    <>
      <Timeline
        entries={items}
        loading={loading}
        selectedId={selectedId}
        emptyText="Noch nichts geschehen."
        rightPlacement="inline"
        // Calendar days under day headings: a time column would stay empty, and
        // the distance between two events says nothing in a case (owner 2026-09-18).
        showTime={false}
        gapDays={false}
        onOpen={
          onSelect
            ? (id) => {
                const entry = byId.get(id);
                if (entry) onSelect(entry);
              }
            : undefined
        }
      />
      {!loading && legendParts.length > 0 ? (
        // Both axes in one strand (a booking without its way to DATEV): the
        // lead word is the booking's, not „Weg nach DATEV".
        <StatusDotLegend
          parts={legendParts}
          {...(legendParts.length > 1 ? { title: AXIS_LABEL.journal_entry } : {})}
        />
      ) : null}
    </>
  );
}
