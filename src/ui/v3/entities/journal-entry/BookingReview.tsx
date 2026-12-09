import type { ReactNode } from "react";

import type { Currency } from "@/ludwig/shared/money";
import { AXIS_LABEL, resolveStatus } from "@/ludwig/ui/status/status-registry";

import { Confidence, type ConfidenceLevel } from "../../patterns/Confidence";
import { ProvenanceSources } from "../../patterns/Provenance";
import { CheckItems, StateIcon, type CheckItem } from "../../patterns/Review";
import { StatusBadge } from "../../patterns/StatusBadge";
import { RecordKey } from "../../primitives/Cells";
import { Disclosure } from "../../primitives/Disclosure";
import type { TextRefs } from "../../primitives/Markdown";
import { StatusCallout } from "../../primitives/StatusCallout";
import { TechnicalFields, type TechnicalField } from "../../primitives/TechnicalFields";
import { TextBody } from "../../primitives/TextBody";
import { aiSourcesToProvenance, type AiSource, type JudgeVerdict } from "./AiBookingNotes";
import { JournalEntryCard, JournalEntryCell, type JournalLine } from "./JournalEntryCompact";
import type { ReviewReasonView } from "./ReviewReasonCell";

/**
 * The review of a case's entries — one view for the row's fold-out and the
 * case view (F355 / 0219, owner 2026-10-01; template: the case view).
 *
 * In the order of the work (0289, owner 2026-12-09): **the finding** — what is
 * wrong, opened by the row's own word; **the row's entry** — `entries[0]`,
 * with its key; **the other entries of the case**, folded; **the decision**.
 * Rationale, passed checks and the technical fields fold under each entry and
 * open only when they matter. The judge stands once: in the finding when he
 * found something, folded beside the passed checks when he only confirmed.
 *
 * In the list's grey fold-out (`compact`) every part is a white box — the
 * fold-out of the set stays grey, the boxes separate. In the case view
 * (`full`), inside a card, the same parts stand without boxes.
 */

export interface BookingReviewEntry {
  id: string;
  /** The entry's key, `SV-2026-0686/E1` — in its head, so it can be quoted without opening the case (0289). */
  entryKey?: string | null;
  /** **Every** line of the entry — tax, § 13b and the contra account included. Never filtered (§3a). */
  lines: readonly JournalLine[];
  currency: Currency;
  /** The full entry for `lines="full"`: `JournalEntryGrid` to read, `JournalEntryEditor` to edit — composed by the caller. */
  full?: ReactNode;
  /** This entry's kind as the app's registry words it — „Aufwand", „Zahlung" (P58). Module and version go to `technical`. */
  kindLabel?: string | null;
  kindDescription?: string | null;
  /** Axis `journal_entry`. */
  status?: string | null;
  /** Ludwig's own assessment (axis `confidence`); „Unsicher" opens the rationale. */
  confidence?: ConfidenceLevel | null;
  /** The agent's rationale — empty for routine (F356). */
  rationale?: string | null;
  /** The sources the rationale rests on; rules (`art: "rule"`) under their own heading, folded. */
  sources?: readonly AiSource[];
  verdict?: JudgeVerdict | null;
  judgeReasoning?: string | null;
  /** The checks **without** the judge's own (P-JUDGE): his verdict comes through `verdict`. */
  checks?: readonly CheckItem[];
  /** Behind „Technisch": rule codes, booking module with version, check codes, the entry's ID (0289). */
  technical?: readonly TechnicalField[];
  /** Document & VAT, or the payment — beside the entry. */
  evidence?: ReactNode;
  /** Actions on this entry alone („Diesen Satz ablehnen") — last in its block. */
  actions?: ReactNode;
}

export type BookingReviewBlock = "kind" | "confidence" | "rationale" | "checks" | "judge" | "evidence";

/**
 * Without a reason from the row, the finding names its strongest part with
 * the row's word for it — in the order of the registry's axis.
 */
const DERIVED_REASON = ["check_red", "judge_flag", "judge_adjust", "check_yellow", "judge_note"] as const;
const VERDICT_REASON: Record<Exclude<JudgeVerdict, "confirm">, (typeof DERIVED_REASON)[number]> = {
  flag: "judge_flag",
  adjust: "judge_adjust",
  confirm_with_note: "judge_note",
};

const isFinding = (c: CheckItem) => c.state === "red" || c.state === "yellow";
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

type Shared = {
  on: (b: BookingReviewBlock) => boolean;
  lines: "compact" | "full";
  refs?: TextRefs;
  accountHref?: (accountNumber: string) => string;
  taxKeyHref?: (taxKey: string) => string;
};

/** What of an entry is a finding: a verdict other than „Bestätigt", a red or yellow check. */
function findingOf(e: BookingReviewEntry, on: Shared["on"]) {
  const verdict = on("judge") && e.verdict && e.verdict !== "confirm" ? e.verdict : null;
  const checks = on("checks") ? (e.checks ?? []).filter(isFinding) : [];
  return { verdict, checks, any: verdict !== null || checks.length > 0 };
}

/**
 * @when    The entries of one case to be reviewed — in the fold-out of a list
 *          (`lines="compact"`) or as the case view (`lines="full"`, the editor
 *          in the slot) — finding first, the decision right under the entries.
 * @instead One entry to read on its own → JournalEntryGrid. Its lines alone →
 *          JournalEntryCard. Changing it → JournalEntryEditor (in `full`).
 */
export function BookingReview({
  entries,
  reason,
  actions,
  caseKind,
  lines = "compact",
  show = {},
  accountHref,
  taxKeyHref,
  refs,
}: {
  /** `entries[0]` is the row's entry — the app puts the one with the finding first; the rest fold under „Weitere Buchungen des Sachverhalts". */
  entries: readonly BookingReviewEntry[];
  /** The row's strongest review reason: it opens the finding with the same word as the column „Prüfgrund". */
  reason?: ReviewReasonView | null;
  /** The decision on the case („Übernehmen" …) — the last row, under all entries. */
  actions?: ReactNode;
  /**
   * The kind of the **case** where it differs from its entries — „Aufwand mit
   * Zahlung" for invoice plus payment (P58). Beside the other entries' heading.
   */
  caseKind?: { label: string; description?: string | null } | null;
  /** `compact`: the lines as in the journal. `full`: `entry.full`, else the compact lines; the other entries stand open. */
  lines?: "compact" | "full";
  /** Switch blocks off; all are on by default. An empty block never renders. */
  show?: Partial<Record<BookingReviewBlock, boolean>>;
  accountHref?: (accountNumber: string) => string;
  taxKeyHref?: (taxKey: string) => string;
  /** Keys in the reason and the judge's assessment that become links (0281) — the app opens them. */
  refs?: TextRefs;
}) {
  const [lead, ...others] = entries;
  // Nothing to review — the row says so; the app has the tab „Ohne Vorschlag" for it.
  if (!lead) return null;
  const on = (b: BookingReviewBlock) => show[b] !== false;
  const shared: Shared = {
    on,
    lines,
    ...(refs ? { refs } : {}),
    ...(accountHref ? { accountHref } : {}),
    ...(taxKeyHref ? { taxKeyHref } : {}),
  };
  const kindOf = (e: BookingReviewEntry) => (on("kind") && e.kindLabel ? e.kindLabel : null);

  return (
    <div className={lines === "compact" ? "v3bkr v3bkr--boxes" : "v3bkr"}>
      <Finding entries={entries} reason={reason ?? null} shared={shared} />
      <EntryBlock entry={lead} shared={shared}>
        <div className="v3bkr__head">
          <h3 className="lw-ui-group v3bkr__label">Buchung</h3>
          {lead.entryKey ? <RecordKey value={lead.entryKey} /> : null}
          {/* Each word with its name (owner 2026-10-27): „Satzart" from the GLOSSARY. */}
          {kindOf(lead) ? (
            <span className="lw-ui-hint v3bkr__meta" title={lead.kindDescription ?? undefined}>
              Satzart: {kindOf(lead)}
            </span>
          ) : null}
          <EntryMeta entry={lead} shared={shared} />
        </div>
      </EntryBlock>
      {others.length > 0 ? (
        <section className="v3bkr__sec">
          <div className="v3bkr__head">
            <h3 className="lw-ui-group v3bkr__label">Weitere Buchungen des Sachverhalts</h3>
            {/* The kinds of the case's entries together („Aufwand mit Zahlung", P58) —
                „Satzart" is per entry, so here its plural (0232, M5). */}
            {caseKind && on("kind") ? (
              <span className="lw-ui-hint v3bkr__meta" title={caseKind.description ?? undefined}>
                Satzarten: {caseKind.label}
              </span>
            ) : null}
          </div>
          <div className="v3bkr__others">
            {others.map((e) => (
              <Disclosure
                key={e.id}
                // The case view edits every entry, so they stand open there.
                defaultOpen={lines === "full" || findingOf(e, on).any}
                summary={
                  <span className="v3bkr__brief">
                    {kindOf(e) ? <span title={e.kindDescription ?? undefined}>{kindOf(e)}</span> : null}
                    {e.entryKey ? <RecordKey value={e.entryKey} tone="muted" /> : null}
                    {/* Numbers only and no links: a link inside a summary no longer folds the row. */}
                    <span className="v3bkr__accounts">
                      <JournalEntryCell lines={e.lines} currency={e.currency} showNames={false} />
                    </span>
                    <EntryMeta entry={e} shared={shared} />
                  </span>
                }
              >
                <EntryBlock entry={e} shared={shared} />
              </Disclosure>
            ))}
          </div>
        </section>
      ) : null}
      {actions ? <div className="v3bkr__decide">{actions}</div> : null}
    </div>
  );
}

/** Confidence and a state other than „Vorschlag" — in the lead's head and in each other entry's summary. */
function EntryMeta({ entry: e, shared: { on, lines } }: { entry: BookingReviewEntry; shared: Shared }) {
  const confidence = on("confidence") && e.confidence ? e.confidence : null;
  // In `full` the entry's own form (grid, editor) shows the status. „Vorschlag"
  // says nothing in a review where every entry is one; a different state does (Z2).
  const status = lines === "full" && e.full ? null : e.status && e.status !== "proposed" ? e.status : null;
  return (
    <>
      {confidence ? (
        // The hover says what the step means („Nicht ungeprüft freigeben.", 0232, M1).
        <span className="lw-ui-hint v3bkr__meta" title={resolveStatus("confidence", confidence).description}>
          {AXIS_LABEL.confidence}: <Confidence level={confidence} />
        </span>
      ) : null}
      {status ? (
        <span className="v3bkr__status">
          <StatusBadge axis="journal_entry" status={status} info={false} />
        </span>
      ) : null}
    </>
  );
}

/**
 * One entry: its lines, then the folds — rationale, the judge's plain
 * confirmation, the passed and the not checkable checks, the technical
 * fields. Findings are not here: they stand in the finding above.
 */
function EntryBlock({
  entry: e,
  shared: { on, lines, refs, accountHref, taxKeyHref },
  children,
}: {
  entry: BookingReviewEntry;
  shared: Shared;
  /** The head — only the row's entry has one; the others have their summary. */
  children?: ReactNode;
}) {
  const evidence = on("evidence") && e.evidence ? e.evidence : null;
  const sources = on("rationale") ? (e.sources ?? []) : [];
  const docs = sources.filter((s) => s.art !== "rule");
  const rules = sources.filter((s) => s.art === "rule");
  const why = on("rationale") && Boolean(e.rationale || sources.length > 0);
  const passed = on("checks") ? (e.checks ?? []).filter((c) => !isFinding(c)) : [];
  const confirmed = on("judge") && e.verdict === "confirm" && e.judgeReasoning ? e.judgeReasoning : null;
  const technical = e.technical && e.technical.length > 0 ? e.technical : null;
  const counts = [
    docs.length > 0 ? plural(docs.length, "Quelle", "Quellen") : null,
    rules.length > 0 ? plural(rules.length, "Regel", "Regeln") : null,
  ].filter(Boolean);

  return (
    <article className={evidence ? "v3bkr__item v3bkr__item--aside" : "v3bkr__item"}>
      <div className="v3bkr__main">
        <section className="v3bkr__sec">
          {children}
          <div className="v3bkr__entry">
            {lines === "full" && e.full ? (
              e.full
            ) : (
              <JournalEntryCard
                lines={e.lines}
                currency={e.currency}
                totals={false}
                {...(accountHref ? { accountHref } : {})}
                {...(taxKeyHref ? { taxKeyHref } : {})}
              />
            )}
          </div>
          {why || confirmed || passed.length > 0 || technical ? (
            <div className="v3bkr__folds">
              {why ? (
                // Open where the reader needs the why to decide: Ludwig unsure, or the judge flagged it.
                <Disclosure
                  defaultOpen={e.confidence === "red" || (on("judge") && e.verdict === "flag")}
                  summary={
                    <>
                      Begründung
                      {counts.length > 0 ? <span className="v2disc__count"> · {counts.join(" · ")}</span> : null}
                    </>
                  }
                >
                  <div className="v3bkr__why">
                    {/* Plain text, never Markdown (owner P77, 2026-12-08); keys as links (0281). */}
                    {e.rationale ? (
                      <TextBody text={e.rationale} max={700} className="lw-ui-text v3bkr__text" {...(refs ? { refs } : {})} />
                    ) : null}
                    {docs.length > 0 ? (
                      <div className="v3bkr__sources">
                        <h4 className="lw-ui-group v3bkr__label">Quellen</h4>
                        <ProvenanceSources sources={aiSourcesToProvenance(docs)} />
                      </div>
                    ) : null}
                    {/* A heading like „Quellen" that folds (owner 2026-12-09): the
                        rules group themselves into one „Regeln" line (0280). */}
                    {rules.length > 0 ? (
                      <div className="v3bkr__rules">
                        <ProvenanceSources sources={aiSourcesToProvenance(rules)} />
                      </div>
                    ) : null}
                  </div>
                </Disclosure>
              ) : null}
              {confirmed ? (
                // Drawn like a passed group of checks: sign, then the sentence.
                <Disclosure
                  tone="quiet"
                  summary={
                    <span className="v2pp__sum">
                      <StateIcon state="done" />
                      {AXIS_LABEL.judge}: {resolveStatus("judge", "confirm").label}
                    </span>
                  }
                >
                  <TextBody text={confirmed} max={700} className="lw-ui-text v3bkr__text" {...(refs ? { refs } : {})} />
                </Disclosure>
              ) : null}
              {/* Only passed and not checkable: each group already folds into one line. */}
              {passed.length > 0 ? <CheckItems items={passed} /> : null}
              {technical ? <TechnicalFields fields={technical} /> : null}
            </div>
          ) : null}
        </section>
      </div>
      {evidence ? <aside className="v3bkr__aside">{evidence}</aside> : null}
      {/* Last, also when the evidence goes under the entry (0219 M1). */}
      {e.actions ? <div className="v3bkr__actions">{e.actions}</div> : null}
    </article>
  );
}

/**
 * The finding: opened by the row's word and the registry's sentence for it,
 * then per entry the judge's whole text and the red and yellow checks. No
 * finding and no reason — no box.
 */
function Finding({
  entries,
  reason,
  shared: { on, refs },
}: {
  entries: readonly BookingReviewEntry[];
  reason: ReviewReasonView | null;
  shared: Shared;
}) {
  const found = entries.map((e) => ({ e, ...findingOf(e, on) })).filter((f) => f.any);
  if (!reason && found.length === 0) return null;

  const allChecks = found.flatMap((f) => f.checks);
  const verdicts = found.map((f) => f.verdict).filter((v) => v !== null);
  const derived = DERIVED_REASON.find((code) =>
    code === "check_red"
      ? allChecks.some((c) => c.state === "red")
      : code === "check_yellow"
        ? allChecks.some((c) => c.state === "yellow")
        : verdicts.some((v) => VERDICT_REASON[v] === code),
  );
  const code = reason ? reason.code.split(":")[0]! : derived!;
  const word = reason ? reason.label : resolveStatus("review_reason", code).label;
  const sentence = resolveStatus("review_reason", code).description ?? null;

  // A7: red only for a red check — that one blocks; a flag or a warning reason
  // is a warning; a note is a note and gets no warning sign.
  const tone = allChecks.some((c) => c.state === "red")
    ? "danger"
    : verdicts.includes("flag") || reason?.kind === "warning" || reason?.kind === "danger"
      ? "warning"
      : "neutral";
  // The verdict's badge only where the opening word does not already say it.
  const said = (v: Exclude<JudgeVerdict, "confirm">) => VERDICT_REASON[v] === code;
  const several = entries.length > 1;

  return (
    <div className="v3bkr__finding">
      <StatusCallout
        layout="sentence"
        tone={tone}
        icon={<StateIcon state={tone === "danger" ? "error" : tone === "warning" ? "warning" : "info"} />}
        kicker={`${word}.`}
        title={sentence}
        sub={
          <div className="v3bkr__found">
            {found.map(({ e, verdict, checks }) => (
              <div key={e.id} className="v3bkr__found-entry">
                {several ? (
                  <p className="lw-ui-group v3bkr__label">
                    Buchung{e.entryKey ? <> <RecordKey value={e.entryKey} tone="muted" /></> : null}
                    {e.kindLabel && on("kind") ? ` · ${e.kindLabel}` : null}
                  </p>
                ) : null}
                {verdict && !said(verdict) ? (
                  <div className="v3bkr__head">
                    <span className="lw-ui-hint v3bkr__meta">{AXIS_LABEL.judge}:</span>
                    <StatusBadge axis="judge" status={verdict} info={false} />
                  </div>
                ) : null}
                {verdict && e.judgeReasoning ? (
                  <TextBody text={e.judgeReasoning} max={700} className="lw-ui-text v3bkr__text" {...(refs ? { refs } : {})} />
                ) : null}
                {checks.length > 0 ? <CheckItems items={checks} /> : null}
              </div>
            ))}
            {found.length === 0 && reason?.detail ? <p className="lw-ui-text v3bkr__text">{reason.detail}</p> : null}
          </div>
        }
      />
    </div>
  );
}
