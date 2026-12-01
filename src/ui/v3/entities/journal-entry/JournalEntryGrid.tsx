import type { CSSProperties, ReactNode } from "react";

import { ActionIcon } from "../../Icons";
import { Disclosure } from "../../primitives/Disclosure";
import { IconButton } from "../../primitives/IconButton";
import { Link } from "../../primitives/Link";
import { StatusBadge } from "../../patterns/StatusBadge";
import { JournalEntryCard } from "./JournalEntryCompact";
import { TaxKeyCell } from "./TaxKey";
import { formatAmount } from "../../format";
import { Time } from "../../primitives/Time";
import {
  ISO_DATE,
  documentSideTotal,
  journalBalanceText,
  journalGridTracks,
  JOURNAL_CELL_WORD,
  type JournalCell,
  journalLines,
  rowAmount,
  type ContraAccount,
  type JournalMode,
  type JournalRow,
  type JournalStatus,
  type Side,
} from "./journal-entry";
import type { EditorTaxAccounts } from "./tax-assist";

const euro = (n: number) => formatAmount(n, "EUR");

export interface JournalGridMessage {
  code: string;
  message: string;
}

export interface JournalEntryGridProps {
  rows: readonly JournalRow[];
  status: JournalStatus;
  mode?: JournalMode;
  /** The two addresses of the switch. Without it there is no switch. */
  modeHref?: { simple: string; full: string };
  contraAccount?: ContraAccount | null;
  documentNumber?: string | null;
  documentAmount?: number | null;
  documentSide?: Side;
  /** Shows the fold „Journal (wird gespeichert)" with the batch lines. */
  journal?: boolean;
  /**
   * The tax accounts of the client's chart of accounts: derive the tax line of
   * a gross row and keep § 13b tax rows out of the document total. Without
   * them every row is shown as stored and counts.
   */
  taxAccounts?: EditorTaxAccounts | null;
  /** The way into the ledger, per row. Without it the rows carry no link. */
  onOpenLedger?: (accountNumber: string) => void;
  /**
   * The same way as a URL — what 0155 settled everywhere else: a search
   * param, not a callback. A server form cannot hand over `onOpenLedger`
   * (nachtrag 0113, found in 0176). Both set: the URL wins, because middle
   * click and „open in new tab" belong to a target that has one.
   */
  accountHref?: (accountNumber: string) => string;
  /**
   * The way to the reference work of the tax keys, per stored key (F271).
   * The rows carry no „Sachverhalt L+L" (`JournalRow`), so a § 13b key keeps
   * its stored form.
   */
  taxKeyHref?: (taxKey: string) => string;
  /**
   * The state chip in the head. `false` where the form around it already
   * shows the way to DATEV — the state twice in one view is D24 (nachtrag
   * 0113, found in 0176).
   */
  showStatus?: boolean;
  messages?: {
    errors?: readonly JournalGridMessage[];
    warnings?: readonly JournalGridMessage[];
    hints?: readonly JournalGridMessage[];
  };
}

/**
 * A posted entry, read — the columns of the DATEV batch, the balance, and on
 * request the journal that will be saved.
 *
 * **It takes nothing.** No field, no save, no reversal, no quick action: that
 * is `JournalEntryEditor`. The two do not share their markup, because a field
 * differs from a value in every cell; they share the data (`journal-entry.ts`)
 * and the order of the columns, which is what makes the two pictures one
 * entry.
 *
 * It holds **no state**: the mode switch is a link (`modeHref`), the journal
 * fold is a `<details>`. That is the whole point of the split (0113) — the
 * reading half of this family does not need `"use client"`.
 *
 * @when    Showing an entry that is already booked, or one nobody may change.
 * @instead Changing it → JournalEntryEditor. The lines alone, without head
 *          and columns → JournalEntryCard.
 */
export function JournalEntryGrid({
  rows,
  status,
  mode = "simple",
  modeHref,
  contraAccount = null,
  documentNumber,
  documentAmount,
  documentSide = "S",
  journal = false,
  taxAccounts,
  onOpenLedger,
  accountHref,
  taxKeyHref,
  showStatus = true,
  messages,
}: JournalEntryGridProps) {
  const full = mode === "full";
  const total = documentSideTotal(rows, documentSide, taxAccounts);
  const rest = documentAmount == null ? null : documentAmount - total;
  const lines = journalLines(rows, contraAccount, documentSide, taxAccounts);

  return (
    <div className="bse">
      <div className="bse__top">
        <span className="bse__doc">
          {documentNumber ? `Beleg ${documentNumber}` : "Ohne Belegnummer"}
          {documentAmount == null ? "" : ` · ${euro(documentAmount)}`}
        </span>
        {showStatus ? <StatusBadge axis="journal_entry" status={status} info={false} /> : null}
        <span className="bse__top-end">
          {rest !== null && (full || Math.abs(rest) >= 0.005) ? (
            <span className={`bse__rest${Math.abs(rest) < 0.005 ? " is-ok" : " is-off"}`}>
              Rest {euro(rest)}
            </span>
          ) : null}
          {/* A link, not a button: the mode is a property of the address, and
              that is what keeps this component free of state. Without the two
              addresses there is no switch — and no printed key either, which
              is the case V14 forbids (0015 M5). */}
          {modeHref ? (
            <Link className="v2link bse__mode" href={full ? modeHref.simple : modeHref.full}>
              {full ? "Einfach" : "Voll"}
            </Link>
          ) : null}
        </span>
      </div>

      {/* Above the grid, as the spec says: the entry starts with the contra side,
          the rows below are its split — as **one** group, or the parts spread over
          the full width (0113, M4). The side is shown, not selectable. */}
      {contraAccount ? (
        <div className="bse__contra">
          <span className="bse__contra__label">
            <span className="v2muted">Gegenkonto</span> an{" "}
            {documentSide === "S" ? "H" : "S"}{" "}
            <span className="v2mono">{contraAccount.account}</span>
            <span className="v2muted">{contraAccount.name}</span>
            {contraAccount.tag ? <span className="bse__tag">{contraAccount.tag}</span> : null}
          </span>
        </div>
      ) : null}

      {rows.length === 0 ? (
        <p className="v2muted bse__empty">Keine Buchungszeilen.</p>
      ) : (
        <div className="bse__tbl" style={{ "--bse-cols": journalGridTracks[mode] } as CSSProperties}>
          <div className="bse__head" role="row">
            <span>Datum</span>
            {full ? <span>Whg.</span> : null}
            <span className="v2num">Umsatz</span>
            <span>S/H</span>
            <span>BU</span>
            {full ? <span>Konto</span> : null}
            <span>{full ? "Beleg 1" : "Konto"}</span>
            {full ? <span>Beleg 2</span> : null}
            {/* Document field 1 comes **before** the posting text — DATEV's order,
                the same as the editor's (0113, M5). */}
            {full ? null : <span className="v2mono">Beleg 1</span>}
            <span>Text</span>
            {full ? <span>KOST</span> : null}
          </div>
          {rows.map((row) => (
            <Row
              key={row.id}
              row={row}
              full={full}
              {...(onOpenLedger ? { onOpenLedger } : {})}
              {...(accountHref ? { accountHref } : {})}
              {...(taxKeyHref ? { taxKeyHref } : {})}
            />
          ))}
        </div>
      )}

      <Messages messages={messages} />

      {journal ? (
        <div className="bse__journal">
          {/* A `<details>`, not React state: the fold works without JavaScript,
              and this component stays a server component (0113). */}
          <Disclosure summary={`Journal (wird gespeichert) — ${journalBalanceText(lines)}`}>
            <JournalEntryCard
              lines={lines.map((l) => ({
                side: l.side === "S" ? ("debit" as const) : ("credit" as const),
                accountNumber: l.account,
                accountName: l.name,
                text: l.text,
                amount: l.amount,
              }))}
              currency="EUR"
              totals={false}
            />
          </Disclosure>
        </div>
      ) : null}
    </div>
  );
}

/** One line, read. Every cell is a value; none of them takes anything. */
function Row({
  row,
  full,
  onOpenLedger,
  accountHref,
  taxKeyHref,
}: {
  row: JournalRow;
  full: boolean;
  onOpenLedger?: (accountNumber: string) => void;
  accountHref?: (accountNumber: string) => string;
  taxKeyHref?: (taxKey: string) => string;
}) {
  const account = (
    <span className="bse__account-cell" data-cell="account">
      <span className="v2mono">{row.account}</span>
      {row.accountName ? <span className="v2muted bse__account-name">{row.accountName}</span> : null}
      {accountHref ? (
        // The URL wins over the callback: middle click, „open in new tab" and
        // the status bar belong to a target that has one (0155).
        <IconButton
          size="sm"
          label={`Kontenblatt zu ${row.account}`}
          icon={<ActionIcon action="ledger" size={14} />}
          href={accountHref(row.account)}
        />
      ) : onOpenLedger ? (
        // `IconButton`, not a bare button with a class of its own: the
        // building block brings the hit area, the hover answer and the focus
        // ring with it — the invented `.v2iconbtn` was in no stylesheet and
        // left a 14-px sign without an answer (acceptance 0113).
        <IconButton
          size="sm"
          label={`Kontenblatt zu ${row.account}`}
          icon={<ActionIcon action="ledger" size={14} />}
          onClick={() => onOpenLedger(row.account)}
        />
      ) : null}
    </span>
  );

  return (
    <div className="bse__row">
      <div className="bse__cells" role="row">
        <span data-cell="date">
          <Word cell="date" />
          {/* ISO (the date input needs it) reads as TT.MM.JJJJ (T7); a date that
              comes German already stands as given — not every caller sends ISO. */}
          {ISO_DATE.test(row.datum) ? <Time value={row.datum} format="date" size="sm" /> : row.datum}
        </span>
        {full ? (
          <span className="v2muted" data-cell="currency">
            <Word cell="currency" />
            {row.currency ?? "EUR"}
          </span>
        ) : null}
        <span className="v2num" data-cell="amount">
          {euro(rowAmount(row.amount))}
        </span>
        <span data-cell="side">{row.side}</span>
        <span data-cell="taxKey">
          <Word cell="taxKey" />
          <TaxKeyCell taxKey={row.bu} {...(taxKeyHref ? { taxKeyHref } : {})} />
        </span>
        {full ? account : null}
        {full ? <span className="v2mono" data-cell="doc1"><Word cell="doc1" of={row.externalDocumentNumber ?? ""} />{row.externalDocumentNumber}</span> : account}
        {full ? <span className="v2mono" data-cell="doc2"><Word cell="doc2" of={row.externalDocumentNumber2 ?? ""} />{row.externalDocumentNumber2 ?? ""}</span> : null}
        {full ? null : <span className="v2mono" data-cell="doc1"><Word cell="doc1" of={row.externalDocumentNumber ?? ""} />{row.externalDocumentNumber}</span>}
        <span className="v2trunc" title={row.text} data-cell="text">
          <Word cell="text" of={row.text ?? ""} />
          {row.text}
        </span>
        {full ? <span className="v2muted" data-cell="cost"><Word cell="cost" of={row.costCenter1 ?? ""} />{row.costCenter1 ?? ""}</span> : null}
      </div>
    </div>
  );
}

/**
 * The word of a cell, only in the phone card (0257) — the head says it above
 * 640 px. With `of`, no word over an empty value, as in the row card (0255,
 * M2); callers pass `?? ""`, so a missing field counts as empty.
 */
function Word({ cell, of }: { cell: JournalCell; of?: string | null }): ReactNode {
  if (of !== undefined && !of) return null;
  return <span className="v2tbl__cardlabel">{JOURNAL_CELL_WORD[cell]} </span>;
}

/**
 * Errors, warnings and hints — the same three the editor shows, without the
 * fix button: there is nothing here to fix.
 */
function Messages({ messages }: { messages?: JournalEntryGridProps["messages"] }): ReactNode {
  const errors = messages?.errors ?? [];
  const warnings = messages?.warnings ?? [];
  const hints = messages?.hints ?? [];
  if (errors.length + warnings.length + hints.length === 0) return null;
  return (
    <div className="bse__msgs">
      {errors.map((e) => (
        <div className="v2msg v2msg--error" key={e.code} role="alert">
          <span className="v2msg__body">
            <span className="v2pp__code">{e.code}</span> {e.message}
          </span>
        </div>
      ))}
      {warnings.map((w) => (
        <div className="v2msg v2msg--warning" key={w.code}>
          <span className="v2msg__body">
            <span className="v2pp__code">{w.code}</span> {w.message}
          </span>
        </div>
      ))}
      {hints.map((h) => (
        <div className="v2msg v2msg--hint" key={h.code}>
          <span className="v2msg__body">{h.message}</span>
        </div>
      ))}
    </div>
  );
}
