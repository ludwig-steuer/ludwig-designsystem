import { documentHead, type BelegNameFelder } from "@/ludwig/modules/source-docs/domain/beleg-name";
import { sourceDocTypeLabel } from "@/ludwig/modules/source-docs/domain/source-doc-type";
// The record, under a name that does not collide with the component family.
import type { SourceDocumentVM as MirrorDocument } from "@/ludwig/modules/source-docs/domain/source-document-vm";
import type {
  SourceDocDoneVia,
  SourceDocReviewReason,
  SourceDocStatus,
} from "@/ludwig/modules/source-docs/domain/source-doc-status";
import { resolveStatus } from "@/ludwig/ui/status/status-registry";

import { Amount } from "../../primitives/Amount";
import { RecordKey } from "../../primitives/Cells";
import { Link } from "../../primitives/Link";
import { Row } from "../../primitives/Table";
import { Time } from "../../primitives/Time";
import { StatusBadge } from "../../patterns/StatusBadge";
import { StatusInfoButton } from "../../patterns/StatusInfoButton";
import { resolveSourceDocumentDetail } from "./source-document-detail";

/**
 * The reading family of a document (0074): cell, classification, row.
 *
 * One document stands in six lists today — the year's documents, the stuck
 * ones, the inbox, the submission list, the documents of a case and the
 * children of a split PDF — and all six of them assume a document is an
 * invoice. For 16 % of the data that is wrong: a contract, a bank statement,
 * a credit card statement or a travel expense report has no invoice number
 * and no gross amount.
 *
 * So the family carries the rule of the entity profile instead: **the order of
 * the data points is the same for every kind of document, and which field
 * fills a rank is decided by the registry** (`source-document-detail.ts`),
 * never by a branch in here. Where a kind fills nothing, the fallback of that
 * rank applies — and where there is no fallback either, the place stays empty.
 * There is no em dash for a field this kind of document does not have.
 *
 * None of the three sorts, filters, pages or acts: six rows are not a list
 * (that is `DataTable`, 0070), and every action of today's rows stays with the
 * caller, who sets it beside the row.
 */

/**
 * The document's one state machine (F289) and its two companions — **from the
 * domain** (`source-doc-status.ts`); re-exported so callers import one place.
 */
export type { SourceDocDoneVia, SourceDocReviewReason, SourceDocStatus };

/**
 * A source document, as this family shows it — **from the mirror**.
 *
 * The record lived only here until 2026-09-07: as long as it did, the app
 * could not read it as a contract, and every divergence surfaced at assembly
 * time (finding L-93). `62a2d0fa` moved it to
 * `source-docs/domain/source-document-vm.ts`, and this interface is what the
 * **display** adds on top of it.
 *
 * Two fields stay here: `href` and `caseHref` are routes — the caller owns
 * them, they are no part of the record. `caseNumber` („SV-…") and
 * `hasInvoiceRow` come from the mirror since F324 (L-207 done 2026-09-29).
 *
 * `detail` is **not** the mirror's. Over there it is the four core facts of an
 * invoice; here it is a union over the kinds of document, and it carries what
 * the specialization block shows (`net`, `vat`, and the
 * contract's own fields). The richer one wins, because dropping it would lose
 * what 0076 draws — finding **L-208**: the app should lift this union, not the
 * invoice half of it.
 */
export interface SourceDocumentVM extends MirrorDocument {
  /** Pages of the file — the early warning for a split PDF in the inbox (F335 V1; finding L-359). */
  pageCount?: number | null;
  /** The file basket it arrived in, „K-2026-0012" (finding L-359). */
  basketNumber?: string | null;
  /** The name of the split PDF this document was cut out of (finding L-359). */
  parentName?: string | null;
  caseHref?: string | null;
  /** Without it the row is not a link. */
  href?: string | null;
}

/**
 * The record as the mirror's name functions read it (R27, 0244):
 * `belegAnzeigename` names the document, `documentHead` heads the column.
 * `counterparty` comes resolved from the app, so it goes in as the partner.
 *
 * @when    A form of this family names a document — drawer title, topic line.
 * @instead The head of a row or a column, without amount and date → documentHeadOf.
 */
export function documentNameFields(d: SourceDocumentVM): BelegNameFelder {
  // The invoice's gross only, as the app passes it (`invoice.totalValue`) — a
  // contract's amount would make the same document read differently here.
  const invoice = d.detail?.kind === "invoice" ? d.detail : null;
  return {
    title: d.title ?? null,
    businessPartnerName: d.counterparty ?? null,
    grossValue: invoice?.gross ?? null,
    currency: invoice?.currency ?? null,
    documentForm: d.classDocumentForm ?? null,
    documentDate: d.documentDate ?? null,
    fileName: d.fileName,
  };
}

/**
 * The head of the name (R32, owner E3) from the mirror's `documentHead`:
 * title, counterparty, form, file — for a row or a column, where amount and
 * date stand apart. Only whether it fell through to the file is ours: a file
 * name is cut in the middle, not at the end.
 *
 * @when    The lead of a document row or the column „Beleg".
 * @instead The whole name, with amount and date → `belegAnzeigename(documentNameFields(d))`.
 */
export function documentHeadOf(d: SourceDocumentVM): { text: string; file: boolean } {
  const text = documentHead(documentNameFields(d));
  return { text, file: text === d.fileName.trim() };
}

/* ── Cutting ─────────────────────────────────────────────────────────────
   The limits are the p90 lengths of the entity profile. The full text always
   stays in the `title`. */

const MAX_COUNTERPARTY = 36;
const MAX_FILENAME_ROW = 48;
const MAX_REASON = 280;

/**
 * A page range as the reader says it: „Seite 5" for one, „Seiten 4–5" for
 * several.
 *
 * It exists because the range was a **string** until 0076's rework, and both
 * places that rendered it wrote „Seiten {pages}" — so **68 of 99** part
 * documents on staging read „Seiten 5". A single-page excerpt is the normal
 * case, not the exception; the plural was wrong more often than right.
 *
 * Two lines above one of those places, `pageCount` already did it correctly.
 * The rule the two together give: whoever knows the number picks the word —
 * never the caller, who would then pick a different one.
 *
 * @when    A page range has to be named — the excerpt line, the facts row.
 * @instead A count of pages („23 Seiten") → the caller has the number and the same choice.
 */
export function pageRangeLabel(from: number, to?: number): string {
  return to !== undefined && to !== from ? `Seiten ${from}–${to}` : `Seite ${from}`;
}

/**
 * @when    A name or a freetext that has to fit into a row or a tooltip.
 * @instead A file name → clipMiddle, whose extension survives. Long prose in a
 *          cell that may fold open → LongText.
 */
export function clipEnd(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

/**
 * Cut in the middle, so the extension stays readable: „Rechnung-2026-08-…-4471.pdf".
 *
 * ponytail: local to the family, not a primitive — `LongText` folds open
 * (`<details>`), which is wrong for a file name in a table row. It becomes a
 * primitive the moment somebody outside this family needs it.
 *
 * @when    A file name, wherever it has to be shortened — row (48), card and
 *          drawer (88).
 * @instead A name or a sentence → clipEnd. An account label in the bank cell
 *          that ends with a digit → clipped at the start in CSS, so its
 *          number stays (`.v2btx__acct--tail`, Owner 2026-12-09); without one
 *          it is clipped at the end.
 */
export function clipMiddle(text: string, max: number): string {
  if (text.length <= max) return text;
  const head = Math.ceil((max - 1) / 2);
  const tail = Math.floor((max - 1) / 2);
  return `${text.slice(0, head)}…${text.slice(text.length - tail)}`;
}

/**
 * A file name that has to survive a narrow column: the cut by character count
 * keeps the extension (`clipMiddle`), and the flex box keeps it too — the name
 * shrinks with an ellipsis, the suffix behind it does not. Without the second
 * half the middle cut would be pointless: the column would simply cut the
 * extension off again.
 *
 * @when    A file name stands in a column that can get narrow — a document
 *          row, the identifier line of a card.
 * @instead Any other text that has to shrink → `.v2trunc` with a `title`.
 *          The whole identifier of a document → sourceDocumentIdentifier.
 */
export function FileName({ value, max }: { value: string; max: number }) {
  const short = clipMiddle(value, max);
  const dot = short.lastIndexOf(".");
  const hasExtension = dot > 0 && short.length - dot <= 5;
  if (!hasExtension) return <span className="v2doc__keyname">{short}</span>;
  return (
    <>
      <span className="v2doc__keyname">{short.slice(0, dot)}</span>
      <span>{short.slice(dot)}</span>
    </>
  );
}

/* ── The two things every form of the family answers the same way ───────── */

/**
 * Rank 5 with its fallback chain: what the specialization fills in → the file
 * name → the short id. Four of the six lists build this chain today; without
 * it a non-invoice has no anchor to be recognized by.
 *
 * The last step is theoretical (`fileName` is `NOT NULL`) and stands here
 * because `BelegeTab` has it today.
 *
 * @when    A form has to name the document — row, cell, facts, drawer head.
 * @instead The label of its kind → `sourceDocTypeLabel()`. What the
 *          specialization fills into ranks 3 and 5 → resolveSourceDocumentDetail.
 */
export function sourceDocumentIdentifier(document: SourceDocumentVM): {
  value: string;
  mono: boolean;
  /**
   * The fallback took the file name. Callers need to know, because a file
   * name is not a key: it is set in mono like one, but it has to be **cut in
   * the middle** so the extension survives — and it must not be printed a
   * second time in a row that already leads with it.
   */
  isFileName?: boolean;
  /** The fallback took a piece of the record id — technical, never labelled for people. */
  isId?: boolean;
} {
  const detail = resolveSourceDocumentDetail(document.sourceDocType, document.detail);
  if (detail?.identifier) return detail.identifier;
  // Mono, like everywhere else a file name stands: the same name was set in
  // mono in its own column and in proportional type here — one document, two
  // typefaces in one row.
  if (document.fileName) return { value: document.fileName, mono: true, isFileName: true };
  return { value: document.id.slice(0, 8), mono: true, isId: true };
}

/**
 * Where a document stands — its **one** state machine (F289, belege.md R14).
 *
 * Done, it says **how** and **when**: the chip of `document_done_via`
 * („Gebucht", „Keine Buchung nötig") and the date. Not done, it says the state
 * of `document_status` („Wird ausgelesen", „Ludwig prüft", „Bereit zur
 * Buchung"), and in review the reason (`document_review_reason`) beside it.
 * Until F289 these were three axes and a completion stamp next to them.
 *
 * It is its own export because four forms need the same decision — row, cell,
 * facts, drawer head — and „where does it stand?" must not be answered twice.
 *
 * @when    Where a document stands, wherever that state is shown.
 * @instead The classification of the document → SourceDocumentClass. The
 *          stage of the extraction → StatusBadge `document_stage`.
 */
export function SourceDocumentCompletion({
  document,
  explain,
  href,
}: {
  document: SourceDocumentVM;
  /**
   * The reason **as text** under the chip, not only in the hover (0150).
   *
   * „Keine Buchung nötig" is the case that made this necessary: the word says
   * what happened, never why. Where there is room — the facts, the drawer —
   * the sentence stands there; in a row or a cell it stays in the tooltip,
   * because a second line per row is a second column of noise.
   *
   * The sentence is the one from the registry, and the free text of this one
   * document comes **first** where there is one: it is the more specific
   * answer, and a person wrote it.
   */
  explain?: boolean;
  /**
   * Where the batch that booked it stands — the way from „Gebucht" to the
   * thing that did it (0150).
   *
   * Optional and passed in, because the document does not know it: there is
   * no edge from `client_source_docs` to a booking cycle today (finding
   * L-276). Whoever has the number hands over the link; whoever does not
   * shows the state without one, as before.
   */
  href?: string | null;
}) {
  const state = documentState(document);
  if (!state) return <span className="v2muted">—</span>;
  const reason = state.note ? clipEnd(state.note, MAX_REASON) : null;
  // The chip carries the state; the click carries the question „what else
  // could it be?" — the same dialog the (i) opens, only with the whole chip as
  // its target (0150). `info={false}` because the wrapper **is** the trigger:
  // an (i) inside a button would be a button inside a button.
  const chip = <StatusBadge axis={state.axis} status={state.status} info={false} note={reason} />;
  return (
    <span className={explain ? "v2doccompl v2doccompl--explain" : "v2doccompl"}>
      <span className="v2doccompl__state">
        <StatusInfoButton axis={state.axis} current={state.status}>
          {chip}
        </StatusInfoButton>
        {/* „Done" means **when and how** (catalogue table of the spec).
            The way stood there, the date did not — and „done" without a date is
            the half of the answer one cannot check (acceptance 0070, M5). */}
        {state.done && document.doneAt ? <Time value={document.doneAt} format="date" /> : null}
        {state.done && href ? (
          <Link className="v2link" href={href}>
            Zum Buchungsstapel
          </Link>
        ) : null}
      </span>
      {explain ? <span className="v2doccompl__why">{state.sentence}</span> : null}
    </span>
  );
}

/**
 * The one decision behind `SourceDocumentCompletion`: which axis, which key,
 * which sentence. `null` when the record carries no state at all.
 *
 * Done without a `doneVia` is „Erledigt" of `document_status`, never nothing —
 * the reason was not recorded, the state was. In review the reason is the
 * note: „Ludwig prüft" alone does not say what is being checked.
 *
 * The sentence under the state: the free text of this document where there is
 * one (a person wrote it — never both, two answers to one question read as a
 * contradiction), else the registry's description of the reason or the state.
 */
function documentState(document: SourceDocumentVM): {
  axis: "document_status" | "document_done_via";
  status: string;
  done: boolean;
  note: string | null;
  sentence: string;
} | null {
  const done = document.status === "done" || (!document.status && Boolean(document.doneAt));
  if (done) {
    const axis = document.doneVia ? "document_done_via" : "document_status";
    const status = document.doneVia ?? "done";
    return {
      axis,
      status,
      done,
      note: document.doneReason ?? null,
      sentence: document.doneReason ?? resolveStatus(axis, status).description ?? "",
    };
  }
  if (!document.status) return null;
  const review = document.reviewReason ? resolveStatus("document_review_reason", document.reviewReason) : null;
  return {
    axis: "document_status",
    status: document.status,
    done,
    note: review?.label ?? null,
    sentence: review?.description ?? resolveStatus("document_status", document.status).description ?? "",
  };
}

/**
 * @when    A document named inside something else — the source behind a
 *          booking line, the document a case event refers to.
 * @instead A document in a list → SourceDocumentRow. Its classification alone →
 *          SourceDocumentClass. Its facts → SourceDocumentFacts. The document
 *          beside the work → SourceDocumentDrawer.
 */
export function SourceDocumentCell({
  document,
  href,
}: {
  document: SourceDocumentVM;
  href?: string;
}) {
  const ident = sourceDocumentIdentifier(document);
  const kind = sourceDocTypeLabel(document.sourceDocType, document.classDocumentForm);
  const target = href ?? document.href ?? undefined;
  const body = (
    <>
      {/* The key a text names it by (0284) — before the name, like every key. */}
      <RecordKey lead value={document.shortRef ?? null} />
      <span className={ident.mono ? "v2mono" : "v2doc__key"} title={ident.value}>
        {ident.mono ? ident.value : <FileName value={ident.value} max={MAX_FILENAME_ROW} />}
      </span>
      {/* Kind and counterparty in one quiet line: the mention stands inside
          somebody else's sentence, where two words of context are the point. */}
      <span className="v2sub">
        {kind}
        {document.counterparty ? ` · ${clipEnd(document.counterparty, MAX_COUNTERPARTY)}` : ""}
      </span>
      <SourceDocumentCompletion document={document} />
    </>
  );
  if (target) {
    return (
      <Link className="v2doc__cell v2link" href={target}>
        {body}
      </Link>
    );
  }
  return <span className="v2doc__cell">{body}</span>;
}

/**
 * @when    How a document is classified — category, direction, character,
 *          document group — in a row, a card or a head.
 * @instead The state „is it done?" → part of SourceDocumentRow and
 *          SourceDocumentFacts. The processing of an invoice → StatusBadge
 *          with axis `beleg`.
 */
export function SourceDocumentClass({ document }: { document: SourceDocumentVM }) {
  // 83 % of all documents are `original` — the normal case is not worth a
  // badge, and `unknown` says nothing either.
  const character =
    document.classDocumentKind && document.classDocumentKind !== "original"
      ? document.classDocumentKind
      : null;

  // Every NULL here means something and none of them means „unknown": no
  // category is a container or unclassified (B3), no direction is „not
  // applicable" (GLOSSARY), no group is „not a collection document". All three
  // show nothing at all.
  const badges = [
    document.docCategory ? (
      <StatusBadge key="cat" axis="document_category" status={document.docCategory} info={false} />
    ) : null,
    document.docDirection ? (
      <StatusBadge key="dir" axis="document_direction" status={document.docDirection} info={false} />
    ) : null,
    // The character **has** an axis since 2026-09-07 (`beleg_charakter`,
    // App-Commit `7184a8ac`, finding L-37). It was a `Badge` with a raw word
    // while it had none — now it is a state like the three around it, with
    // the axis' own wording and its explanation.
    character ? (
      <StatusBadge key="kind" axis="document_character" status={character} info={false} />
    ) : null,
    document.collectionKind ? (
      <StatusBadge key="coll" axis="collection_kind" status={document.collectionKind} info={false} />
    ) : null,
  ].filter(Boolean);

  if (badges.length === 0) return null;
  return <span className="v2doc__class">{badges}</span>;
}

/**
 * @when    A document in a list — the year, the case, the children of a split
 *          PDF, the inbox; the same row for every kind of document.
 * @instead Mentioned inside something else → SourceDocumentCell. Hundreds of
 *          rows with sorting, filters and paging → DataTable with a column set
 *          (0070). The document read on its own → SourceDocumentFacts,
 *          SourceDocumentDrawer.
 */
export function SourceDocumentRow({ document }: { document: SourceDocumentVM }) {
  const detail = resolveSourceDocumentDetail(document.sourceDocType, document.detail);
  const ident = sourceDocumentIdentifier(document);
  const kind = sourceDocTypeLabel(document.sourceDocType, document.classDocumentForm);
  // The head of the name leads (R32, 0244): title, counterparty, form; only
  // without all three the file name does (rank 1b) — and then it is not
  // repeated as the identifier below.
  const head = documentHeadOf(document);
  const lead = head.file
    ? { node: <FileName value={head.text} max={MAX_FILENAME_ROW} />, full: head.text }
    : // No cut by characters (0244): a title has up to 60, the CSS ellipsis
      // stops at the cell edge and the `title` carries it whole.
      { node: <span className="v2doc__keyname">{head.text}</span>, full: head.text };

  // Where the file name already leads (rank 1b), it is not repeated as the
  // identifier three columns further right — one document, one anchor.
  const identRepeatsLead = head.file && ident.value === document.fileName;

  return (
    <Row className="v2doc__row">
      {/* Rank 1 · 1b · 2 — and the link that covers the whole row (I11): one
          focus stop, its own text, no `<a>` inside an `<a>`. */}
      <span className="v2doc__lead">
        <span className="v2main v2doc__key" title={lead.full}>
          {/* The key inside the link that carries the name (0284 M4). */}
          {document.href ? (
            <Link className="v2rowlink" href={document.href}>
              <RecordKey lead value={document.shortRef ?? null} />
              {lead.node}
            </Link>
          ) : (
            <>
              <RecordKey lead value={document.shortRef ?? null} />
              {lead.node}
            </>
          )}
        </span>
        {/* The kind under the head — unless the head already is it (a form
            without a counterparty, 0244). */}
        {kind !== head.text ? <span className="v2sub">{kind}</span> : null}
      </span>

      {/* Rank 3 — the measure of the specialization. A bank statement has no
          amount: the place stays **empty**, it does not get an em dash. */}
      <span className="v2num">
        {detail?.measure ? (
          <Amount size="sm" value={detail.measure.value} currency={detail.measure.currency} />
        ) : null}
      </span>

      {/* Rank 4 — here an em dash is right: a document date exists for every
          kind of document, it was simply not read (97 % are filled). */}
      <Time value={document.documentDate ?? null} format="date" size="sm" />

      {/* Rank 5 — what the specialization fills in, else the file name, else
          the short id. */}
      <span
        className={ident.mono ? "v2mono v2doc__key" : "v2doc__key"}
        title={identRepeatsLead ? undefined : ident.value}
      >
        {identRepeatsLead ? null : ident.isFileName || !ident.mono ? (
          // A file name gets cut in the middle even in mono — a key does not.
          <FileName value={ident.value} max={MAX_FILENAME_ROW} />
        ) : (
          ident.value
        )}
      </span>

      {/* Rank 6 — the case, one click away. */}
      <span className="v2doc__case">
        {document.caseNumber ? (
          <RecordKey value={document.caseNumber} {...(document.caseHref ? { href: document.caseHref } : {})} />
        ) : null}
      </span>

      {/* Rank 7 — **„Ludwig-Eingang"**, the day the file landed here. Not
          `receivedDate`: that one is the receipt date at the client, which the
          DATEV import overwrites, so the same place would show two different
          things without saying which (owner, 2026-09-23). A caller that does
          not carry `uploadedAt` leaves the rank empty — the honest answer,
          and never the other date in its clothes. */}
      <Time value={document.uploadedAt ?? null} format="date" size="sm" />

      {/* A carrier of its own, because `SourceDocumentClass` may return `null`:
          a missing grid cell would shift every column after it. */}
      <span className="v2doc__classcell">
        <SourceDocumentClass document={document} />
      </span>
      <SourceDocumentCompletion document={document} />
    </Row>
  );
}
