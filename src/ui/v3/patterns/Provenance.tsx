import { BadgeCheck, CircleDashed, Globe, History, Ruler, Scale, UserCheck, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import type { FactSourceKind } from "@/ludwig/modules/fact-records/domain/fact-source";
import { resolveStatus } from "@/ludwig/ui/status/status-registry";

import { ACTION_ICON, ENTITY_ICON } from "../Icons";

import { MonoCell } from "../primitives/Cells";
import { Disclosure } from "../primitives/Disclosure";
import { FieldList } from "../primitives/FieldList";
import { Link } from "../primitives/Link";
import type { TextRefs } from "../primitives/Markdown";
import { TextBody } from "../primitives/TextBody";
import { Time } from "../primitives/Time";
import { Confidence, type ConfidenceLevel } from "./Confidence";

/**
 * Why does this stand the way it stands, and who says so (0163, roadmap B5).
 *
 * The data carry the answer for many values — the origin of a proposal, the
 * rule code, the confidence, the reason, the sources — and each place in the
 * app shows a different slice of it, most places none. Two sizes of one
 * answer: the mark beside the value, and the derivation one click further.
 *
 * The pattern knows no entity: the word of the origin comes from the caller's
 * registry axis (`buchung_origin` …). The kind of a source has one mark for the
 * whole set, `FactSourceKindMark` (0247): word from the axis `fact_source_kind`. The judge's verdict stays in `AiBookingNotes` — agent
 * and judge exist only at the journal entry.
 */

export interface ProvenanceSource {
  key: string;
  /** Icon and word of the kind — from the caller. Without one (`null`) the name stands alone. */
  kind: ReactNode;
  label?: string | null;
  /**
   * Where inside the source — „S. 2", „Position 3", „Feld Rechtsform" (0246).
   * Worded by the caller: the pattern reads no page box and no line id.
   */
  locator?: string | null;
  quote?: string | null;
  /** The way to the source; without it the source is text. */
  href?: string | null;
  /**
   * Open the source **beside** the work instead of leading away — a drawer
   * (0186). Only a client caller has one; a server form simply does not pass
   * it, and then `href` or plain text stands there.
   */
  onOpen?: (() => void) | undefined;
  /**
   * The word of a folded group — „Regeln". Sources with the same word stand
   * after the open ones, folded into one line with their count (0280, owner
   * 2026-12-09: rule codes say nothing to the reader and pushed the document
   * out of sight). Without it the source stays open.
   */
  group?: string;
}

export interface Provenance {
  /**
   * The word of the origin — a `StatusBadge` of the caller's axis.
   *
   * **Optional only where the frame already says it** (0186): inside the box
   * „KI-Buchungshinweise" the origin stands in the title, and a row repeating
   * it would be the same statement twice. Everywhere else it belongs here —
   * without it the row is absent, never empty.
   */
  origin?: ReactNode;
  /** Who: „Agent · Lauf 4b19c2", a person, „DATEV-Import". */
  actor?: ReactNode;
  /** When, ISO. */
  at?: string | null;
  /** The rule that decided: its code and the sentence that says it. */
  rule?: { code?: string | null; sentence: string } | null;
  confidence?: { level: ConfidenceLevel | null; value?: number } | null;
  rationale?: string | null;
  /**
   * A second voice on the reason: how someone else assessed the decision —
   * the reviewing agent („Einschätzung des Judge"), a colleague. The **word**
   * comes from the caller; the pattern knows no reviewer. It stands right
   * under „Begründung" and looks exactly like it — cut and unfoldable — because
   * both are prose about the same decision (owner 2026-09-21).
   */
  assessment?: { label: string; text: string } | null;
  sources?: readonly ProvenanceSource[];
  /** Set only when someone changed the value by hand. */
  corrected?: { by: ReactNode; at: string } | null;
}

/**
 * **One sign per kind of source**, in the whole set (0247): the same kind looks
 * the same at an entry's reasoning and at a fact. Where the kind is an entity,
 * its sign is the entity's (`ENTITY_ICON`) — a document is a receipt here as
 * everywhere else; what a language model closed carries Ludwig's sign
 * (`ACTION_ICON.agent`, 0252); the rest keep a sign of their own. An exempt
 * enumeration in `check:icons`, like `StateIcon`'s.
 */
const SOURCE_ICON: Record<FactSourceKind, LucideIcon> = {
  source_doc: ENTITY_ICON["source-document"].icon,
  contract: ENTITY_ICON.contract.icon,
  bank_transaction: ENTITY_ICON["bank-transaction"].icon,
  clarification: ENTITY_ICON.clarification.icon,
  ledger_account: ENTITY_ICON["ledger-account"].icon,
  business_partner: ENTITY_ICON.partner.icon,
  client_profile: ENTITY_ICON.client.icon,
  vendor_history: History,
  rule: Ruler,
  law: Scale,
  web: Globe,
  external_service: BadgeCheck,
  default: CircleDashed,
  accounting_review: UserCheck,
  // A language model closed the value from the document's text: it comes from
  // Ludwig, not from a person — `ACTION_ICON.agent`, not the default's (0252).
  model: ACTION_ICON.agent.icon,
};

/**
 * The sign and the word of a kind of source — the word from the app's axis
 * `fact_source_kind`, the sign from the one table above.
 *
 * @when    Naming the kind of a source: at an entry's reasoning, at a fact —
 *          the `kind` of a ProvenanceSource.
 * @instead The whole list of sources → ProvenanceSources (it takes this as `kind`).
 */
export function FactSourceKindMark({ kind }: { kind: FactSourceKind }) {
  const Icon = SOURCE_ICON[kind];
  return (
    <>
      <Icon size={13} strokeWidth={1.5} aria-hidden="true" />
      <span className="ki__art">{resolveStatus("fact_source_kind", kind).label}</span>
    </>
  );
}

/** Above this the reason is cut for the hover — the whole of it is one click away. */
const SENTENCE_MAX = 160;

function sentenceOf(p: Provenance, reason?: string): string | null {
  if (reason) return reason;
  if (p.rationale) {
    return p.rationale.length > SENTENCE_MAX ? `${p.rationale.slice(0, SENTENCE_MAX - 1).trimEnd()}…` : p.rationale;
  }
  return p.rule?.sentence ?? null;
}

/**
 * @when    The origin of a value beside the value — a proposed account, a
 *          document number, an allocation in a row.
 * @instead The whole derivation → ProvenanceNote. A machine proposal with the
 *          judge's verdict → AiBookingNotes.
 */
export function ProvenanceMark({
  provenance: p,
  reason,
  href,
}: {
  provenance: Provenance;
  /** The one sentence for hover and screen reader; without it the reason, cut — else the origin speaks alone. */
  reason?: string;
  /** The way to the derivation. */
  href?: string;
}) {
  const sentence = sentenceOf(p, reason);
  const body = (
    <>
      <Origin provenance={p} />
      {sentence ? <span className="v2vh">{sentence}</span> : null}
    </>
  );
  return href ? (
    <Link href={href} className="v3prov" {...(sentence ? { title: sentence } : {})}>
      {body}
    </Link>
  ) : (
    <span className="v3prov" {...(sentence ? { title: sentence } : {})}>
      {body}
    </span>
  );
}

/** Origin and compact confidence — the part the mark and the note's summary share. */
function Origin({ provenance: p }: { provenance: Provenance }) {
  return (
    <>
      {p.origin}
      {p.confidence ? (
        <Confidence
          level={p.confidence.level}
          {...(p.confidence.value !== undefined ? { value: p.confidence.value } : {})}
          compact
        />
      ) : null}
    </>
  );
}

/**
 * @when    Why a value stands the way it stands: origin, rule, confidence,
 *          reason, sources — collapsed beside the value, open on the record.
 * @instead Only the origin beside a value → ProvenanceMark. The agent's
 *          proposal with the judge's verdict → AiBookingNotes. Before and
 *          after, field by field → DiffView (B3).
 */
export function ProvenanceNote({
  provenance,
  defaultOpen = false,
  extra,
  refs,
}: {
  provenance: Provenance;
  /** Begin open — for instance when someone corrected the value. */
  defaultOpen?: boolean;
  /**
   * What the caller hangs under the rows — at a booking entry the judge's
   * sentence and its findings (0186). The pattern holds the place; it knows no
   * judge.
   */
  extra?: ReactNode;
  /** Keys in the reason and the assessment that become links (0281). */
  refs?: TextRefs;
}) {
  const p = provenance;
  return (
    <Disclosure
      summary={
        <span className="v3prov__line">
          {/* No sentence here: the reason stands right below, open. */}
          <span className="v3prov">
            <Origin provenance={p} />
          </span>
          {p.actor ? <span className="v2sub">{p.actor}</span> : null}
          {p.at ? <Time value={p.at} format="date" size="sm" /> : null}
        </span>
      }
      {...(defaultOpen ? { defaultOpen } : {})}
    >
      <ProvenanceRows provenance={p} {...(refs ? { refs } : {})} />
      {extra}
    </Disclosure>
  );
}

/**
 * The sources of a derivation as a list — kind, label, quote. The same list as
 * the row „Quellen" in `ProvenanceRows`, for a surface that names it with its
 * own heading (0232: the section „Begründung" of `BookingReview`).
 *
 * Sources with a `group` fold into one line per group, after the open ones.
 *
 * @when    The sources of a reason under a heading of their own; the sources
 *          of one fact, with the place inside them (`locator`).
 * @instead Origin, rule, reason and sources together as label/value rows →
 *          ProvenanceRows. Many facts, each with its sources → FactTable.
 */
export function ProvenanceSources({ sources }: { sources: readonly ProvenanceSource[] }) {
  const groups = new Map<string, ProvenanceSource[]>();
  for (const s of sources) if (s.group) groups.set(s.group, [...(groups.get(s.group) ?? []), s]);
  if (groups.size === 0) return <SourceList sources={sources} />;
  const open = sources.filter((s) => !s.group);
  return (
    <>
      {open.length > 0 ? <SourceList sources={open} /> : null}
      {[...groups].map(([word, items]) => (
        <Disclosure key={word} summary={word} count={items.length} tone="quiet">
          <SourceList sources={items} />
        </Disclosure>
      ))}
    </>
  );
}

function SourceList({ sources }: { sources: readonly ProvenanceSource[] }) {
  return (
    <ul className="v3prov__sources">
      {sources.map((s) => (
        <li key={s.key}>
          {s.kind ? <span className="v3prov__kind">{s.kind}</span> : null}
          {/* Name and place in one run of text: the place wraps like words under
              the name (0246). No „·" between them — a button cannot be glued to
              the text after it, and a dot would open the wrapped line. The
              grey sets the place apart from the name. */}
          <span className="v3prov__name">
            {/* Opening beside beats jumping away (0151): where the caller has
                a drawer, the source is a button; where it has a URL, a link;
                otherwise it stays text. */}
            {s.onOpen ? (
              <button type="button" className="v2link" onClick={s.onOpen}>
                {s.label ?? "öffnen"}
              </button>
            ) : s.href ? (
              <Link href={s.href}>{s.label ?? "öffnen"}</Link>
            ) : s.label ? (
              <span>{s.label}</span>
            ) : null}
            {s.locator ? <> <span className="v3prov__loc">{s.locator}</span></> : null}
          </span>
          {s.quote ? <span className="v3prov__quote">„{s.quote}“</span> : null}
        </li>
      ))}
    </ul>
  );
}

/**
 * The rows of a derivation **without** the disclosure around it (0186).
 *
 * Its own export because two places need the same rows: the note above, and
 * the box „KI-Buchungshinweise" at a booking entry, which brings its own head
 * with verdict and confidence — there the origin stands in the title, and the
 * row is absent instead of repeating it.
 *
 * @when    The derivation inside a frame that already has its own head.
 * @instead With its own summary line → ProvenanceNote. Only the origin beside
 *          a value → ProvenanceMark. Only the sources, under a heading of their
 *          own → ProvenanceSources.
 */
export function ProvenanceRows({ provenance: p, refs }: { provenance: Provenance; refs?: TextRefs | undefined }) {
  const rows: [ReactNode, ReactNode][] = [];
  if (p.origin || p.actor || p.at) {
    rows.push([
      "Herkunft",
      <span key="o" className="v3prov__line">
        {p.origin}
        {p.actor ? <span>{p.actor}</span> : null}
        {p.at ? <Time value={p.at} format="date" /> : null}
      </span>,
    ]);
  }
  if (p.rule) {
    rows.push([
      "Regel",
      <span key="r" className="v3prov__line">
        {p.rule.code ? <MonoCell value={p.rule.code} /> : null}
        <span>{p.rule.sentence}</span>
      </span>,
    ]);
  }
  if (p.confidence) {
    rows.push([
      "Konfidenz",
      <Confidence
        key="c"
        level={p.confidence.level}
        {...(p.confidence.value !== undefined ? { value: p.confidence.value } : {})}
      />,
    ]);
  }
  // Plain text, never Markdown (owner P77, 2026-12-08): a reason is a sentence,
  // not a document. Folded past 180 characters as before; keys become links (0281).
  const prose = (key: string, text: string) => (
    <TextBody key={key} text={text} max={180} {...(refs ? { refs } : {})} />
  );
  if (p.rationale) rows.push(["Begründung", prose("b", p.rationale)]);
  if (p.assessment) rows.push([p.assessment.label, prose("a", p.assessment.text)]);
  if (p.sources && p.sources.length > 0) {
    rows.push(["Quellen", <ProvenanceSources key="s" sources={p.sources} />]);
  }
  if (p.corrected) {
    rows.push([
      "Von Hand korrigiert",
      <span key="k" className="v3prov__line">
        {p.corrected.by}
        <Time value={p.corrected.at} format="date" />
      </span>,
    ]);
  }

  if (rows.length === 0) return null;
  return <FieldList tone="bare" values="prose" rows={rows} />;
}
