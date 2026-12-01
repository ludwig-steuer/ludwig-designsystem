"use client";

import { Trash2, Undo2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { deriveTax, type EditorTaxAccounts } from "./tax-assist";
import {
  ISO_DATE,
  JOURNAL_CELL_WORD,
  journalBalanceText,
  journalLines,
  type JournalCell,
} from "./journal-entry";
// Direct import, not the barrel: `@/ui/status` also exports `FlowModal` and
// pulls `@/modules/invoices` with the DB driver into the bundle (P22).
import { ActionIcon } from "../../Icons";
import { IconButton } from "../../primitives/IconButton";
import { StatusBadge } from "../../patterns/StatusBadge";

import { formatAmount } from "../../format";
import { parseAmount } from "../../primitives/AmountInput";
import { Button } from "../../primitives/Button";
import { Dialog } from "../../primitives/Dialog";
import { Time } from "../../primitives/Time";
import { AccountField, type AccountCandidate, type AccountGroup } from "../account/AccountField";
import type { KnownDocumentNumber } from "@/ludwig/modules/accounting-cases/domain";

import { DocumentNumberField } from "../document-number/DocumentNumberField";
import type { DocumentNumberSourceLabels } from "../document-number/document-number-labels";
import { JournalEntryCard } from "./JournalEntryCompact";
import { TaxKeyCell } from "./TaxKey";
import { AiBookingNotes } from "./AiBookingNotes";

// One currency, one formatter (T7, 0043). The editor computes in gross and
// always needs a number, so `toNumber` falls back to 0 where `parseAmount`
// returns `null`/`"invalid"`.
const euro = (n: number) => formatAmount(n, "EUR");
const toNumber = (s: string | number | null | undefined) => {
  const n = parseAmount(String(s ?? "").replace("€", ""));
  return typeof n === "number" ? n : 0;
};

/**
 * The one journal entry editor (F123 T123.3).
 *
 * **One component for reading and editing**: the mode changes, the grid stays,
 * so whoever read an entry finds the same columns when correcting it.
 *
 * Column order is **DATEV's**: date · amount · D/C · tax key · account ·
 * document field 1 · text — the order the audience has read for years.
 * Amounts are **gross**, as on the document; the tax line is derived
 * (`./tax-assist.ts`), not typed.
 *
 * It cannot hold several entries per event: `saveEventBooking` consolidates to
 * one (owner, 2026-08-30). Splits are several lines in one entry.
 */

export type EditorMode = "simple" | "full";
export type EditorStatus = "proposed" | "accepted" | "posted" | "reversed";
export type Side = "S" | "H";

export interface EditorRow {
  id: string;
  datum: string;
  currency?: string;
  /** Brutto, deutsches Format („1.475,60"). */
  amount: string;
  side: Side;
  /** DATEV tax key ("9", "8", "94", …) or empty. */
  bu: string;
  /** Automatic accounts set the key themselves — then the field is locked. */
  buLocked?: boolean;
  account: string;
  accountName: string;
  externalDocumentNumber: string;
  externalDocumentNumber2?: string;
  text: string;
  costCenter1?: string;
  /** Candidates for this line's account field. */
  candidates?: Partial<Record<AccountGroup, AccountCandidate[]>>;
  /** The line is deleted but can be restored. */
  removed?: boolean;
}

export interface EditorMessage {
  code: string;
  message: string;
  /** What fixes the finding — the button sits at the message. */
  fixLabel?: string;
  onFix?: () => void;
}

export interface EditorAiReview {
  verdict: "confirm" | "confirm_with_note" | "adjust" | "flag" | null;
  confidence?: React.ComponentProps<typeof AiBookingNotes>["confidence"];
  rationale?: string | null;
  judgeReasoning?: string | null;
  sources?: React.ComponentProps<typeof AiBookingNotes>["sources"];
  errors?: string[];
}

export interface JournalEntryEditorProps {
  rows: EditorRow[];
  /** The contra account — the line that balances the entry. */
  contraAccount: { account: string; name: string; tag?: string } | null;
  /** The document the remainder is computed against. */
  documentNumber?: string | null;
  documentAmount?: number | null;
  documentSide?: Side;
  /**
   * The stored status of the entry. Absent: a draft that is not saved yet
   * (booked by hand) — it has no status, so the head shows no badge (0249).
   */
  status?: EditorStatus;
  editable: boolean;
  mode?: EditorMode;
  /** The entry is locked — with the reason and the one allowed way out. */
  locked?: { reason: string; actionLabel?: string; onAction?: () => void } | null;
  reversedReason?: string | null;
  deletable?: boolean;
  errors?: EditorMessage[];
  warnings?: EditorMessage[];
  hints?: EditorMessage[];
  aiReview?: EditorAiReview | null;
  /**
   * The tax accounts of the client's chart of accounts — enable tax
   * assistance and keep § 13b tax lines out of the document total. Without
   * them no tax line is derived and every row counts; the editor does not guess.
   */
  taxAccounts?: EditorTaxAccounts | null;
  onSearchAccounts?: (query: string) => Promise<AccountCandidate[]>;
  onSave?: (rows: EditorRow[], reason: string) => void | Promise<void>;
  onCancel?: () => void;
  onEdit?: () => void;
  onDelete?: (reason: string) => void | Promise<void>;
  /** Open an account's ledger (the caller's drawer). */
  onOpenLedger?: (account: string) => void;
  /**
   * Open the register of document numbers for **this row** (0014). Set → the
   * magnifier appears at the field; left out → no icon, like `AccountField`.
   * The row id goes along because the caller has to know where to put the
   * number that comes back.
   */
  onOpenDocumentNumberRegister?: (rowId: string) => void;
  /**
   * The number that **holds** for this case, with where it comes from — the
   * dominance order of the document-number sources (`belegnummer_quelle`,
   * computed in `modules/datev-truth`). Where the row differs from it,
   * `DocumentNumberField` says so; the editor computes nothing and guesses
   * nothing.
   */
  dominantDocumentNumber?: KnownDocumentNumber | null;
  /** The words of the nine sources — a prop, because there is no axis (L-71). */
  documentNumberSourceLabel?: DocumentNumberSourceLabels;
  /** Open the explanation of a tax key. */
  onOpenTaxKey?: (bu: string) => void;
  /**
   * Set → the contra account is **editable**, with the same `AccountField` as
   * the rows. Left out → read-only as before. The side (debit/credit) stays
   * fixed either way: it is the opposite side of the document and follows
   * from `belegSide` — a switch there would produce an entry that does not
   * balance. The `≠` in the totals row is the honester answer.
   */
  onContraAccountChange?: (accountNumber: string, accountName: string) => void;
  /** Candidates for the contra-account field, in the shape `AccountField` takes. */
  contraAccountCandidates?: React.ComponentProps<typeof AccountField>["candidates"];
  /** Quick actions: clarification account, same as last entry, private share. */
  quickActions?: { clarificationAccount?: () => void; sameAsLast?: () => void; privateShare?: () => void };
}


/**
 * The total of the lines on the document side — the remainder follows from it.
 * § 13b tax lines stay out: the document is net (P50).
 */
function documentSideTotal(
  rows: readonly EditorRow[],
  documentSide: Side,
  taxAccounts: EditorTaxAccounts | null | undefined,
): number {
  const reverseCharge = taxAccounts?.reverseChargeAccountNumbers ?? [];
  return rows
    .filter((r) => !r.removed && r.side === documentSide && !reverseCharge.includes(r.account))
    .reduce((s, r) => s + toNumber(r.amount), 0);
}

/**
 * @when    Viewing or editing a booking entry — one grid for both.
 * @instead A second editor for the same booking entry.
 */
export function JournalEntryEditor(props: JournalEntryEditorProps) {
  const {
    contraAccount: contraAccount,
    documentNumber: documentNumber,
    documentAmount: documentAmount,
    documentSide: documentSide = "S",
    status,
    editable,
    locked,
    reversedReason,
    deletable,
    errors = [],
    warnings = [],
    hints = [],
    aiReview,
    taxAccounts,
    onSearchAccounts,
    onSave,
    onCancel,
    onEdit,
    onDelete,
    onOpenLedger,
    onOpenTaxKey,
    onOpenDocumentNumberRegister,
    dominantDocumentNumber,
    documentNumberSourceLabel,
    onContraAccountChange,
    contraAccountCandidates,
    quickActions,
  } = props;

  const [rows, setRows] = useState<EditorRow[]>(props.rows);
  const [mode, setMode] = useState<EditorMode>(props.mode ?? "simple");
  const [reason, setReason] = useState("");
  const [journalOpen, setJournalOpen] = useState(false);
  const [reversalOpen, setReversalOpen] = useState(false);
  const [reversalReason, setReversalReason] = useState("");

  useEffect(() => setRows(props.rows), [props.rows]);

  const active = useMemo(() => rows.filter((r) => !r.removed), [rows]);
  const total = documentSideTotal(rows, documentSide, taxAccounts);
  const rest = documentAmount == null ? null : documentAmount - total;

  // **Warnings do not block.** They stand there in plain sight and saving
  // goes through; only errors stop it. The acknowledgement was an attempt to
  // force a decision — and a forced acknowledgement gets clicked, not read
  // (owner decision, 2026-09-07).
  const saveBlocked = errors.length > 0 || active.length === 0;

  /**
   * Do the active rows carry **different** values in document field 1? The
   * empty value counts — it is the most common deviation, and exactly the one
   * the server reports later as check `P-BELEG`.
   */
  const documentNumbersDiffer =
    active.length > 1 && new Set(active.map((r) => r.externalDocumentNumber.trim())).size > 1;

  const applyDocumentNumberToAll = useCallback((value: string) => {
    setRows((rs) => rs.map((r) => (r.removed ? r : { ...r, externalDocumentNumber: value })));
  }, []);

  const setRow = useCallback((id: string, patch: Partial<EditorRow>) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const save = useCallback(() => {
    if (saveBlocked || !onSave) return;
    void onSave(active, reason.trim());
  }, [saveBlocked, onSave, active, reason]);

  // Alt+V switches the view, Ctrl+Enter saves, Esc cancels — each shown at its button.
  useEffect(() => {
    if (!editable) return;
    function onKey(e: KeyboardEvent) {
      if (e.altKey && e.key.toLowerCase() === "v") {
        e.preventDefault();
        setMode((m) => (m === "simple" ? "full" : "simple"));
        return;
      }
      if (e.altKey && quickActions) {
        const k = e.key.toLowerCase();
        const fn =
          k === "k" ? quickActions.clarificationAccount
          : k === "w" ? quickActions.sameAsLast
          : k === "p" ? quickActions.privateShare
          : undefined;
        if (fn) {
          e.preventDefault();
          fn();
          return;
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        save();
        return;
      }
      if (e.key === "Escape" && onCancel) {
        e.preventDefault();
        onCancel();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editable, onCancel, quickActions, save]);

  const full = mode === "full";
  // The text keeps 160 px and the entry scrolls instead (as `journalGridTracks`
  // since 0044 M2): with `minmax(0,1fr)` the text fell to 0 px below ~1000 px
  // and its head ran into „KOST" — in the case view at 1280 px. The date is an
  // input with a picker: 88 px cut „21.08.2026" to „21.08.20".
  const cols = full
    ? "112px 56px 104px 40px 62px 148px 96px 96px minmax(160px,1fr) 80px 32px"
    : "112px 104px 40px 62px 148px 96px minmax(160px,1fr) 32px";

  return (
    <div className="bse">
      <Head
        documentNumber={documentNumber}
        documentAmount={documentAmount}
        status={status}
        rest={rest}
        full={full}
        onToggleMode={() => setMode(full ? "simple" : "full")}
      />

      {status === "reversed" ? (
        <div className="v2note v2note--warning" style={{ marginBottom: "var(--space-3)" }}>
          Diese Buchung wurde storniert. Sie bleibt als Beleg des Vorgangs stehen.
          {reversedReason ? ` Grund: ${reversedReason}` : ""}
        </div>
      ) : null}

      {locked ? (
        <div className="v2note v2note--soft" style={{ marginBottom: "var(--space-3)" }}>
          <div style={{ marginBottom: locked.onAction ? "var(--space-2)" : 0 }}>
            {locked.reason} Dieser Satz kann nicht bearbeitet werden.
          </div>
          {locked.onAction ? (
            <Button variant="secondary" size="sm" onClick={locked.onAction}>
              {locked.actionLabel ?? "Storno + Neu"}
            </Button>
          ) : null}
        </div>
      ) : null}

      {/* The action cell is pinned only while editing — read, it is empty or a
          ledger link, and an empty white strip would only cover text (H3). */}
      <div className={editable ? "bse__tbl bse__tbl--edit" : "bse__tbl"} style={{ "--bse-cols": cols } as React.CSSProperties}>
        <div className="bse__head">
          <span>Datum</span>
          {full ? <span>Whg.</span> : null}
          <span className="v2num">Umsatz</span>
          <span>S/H</span>
          <span>BU</span>
          <span>Konto</span>
          <span>Beleg 1</span>
          {full ? <span>Beleg 2</span> : null}
          <span>Text</span>
          {full ? <span>KOST</span> : null}
          <span />
        </div>

        {rows.map((r) =>
          r.removed ? (
            <div className="bse__removed" key={r.id}>
              <span>Zeile entfernt · {r.account} · {r.amount}</span>
              <button type="button" className="v2link" onClick={() => setRow(r.id, { removed: false })}>
                <Undo2 size={12} strokeWidth={1.5} /> Löschen rückgängig machen
              </button>
            </div>
          ) : (
            <EditorRow
              key={r.id}
              row={r}
              full={full}
              editable={editable && !locked}
              taxAccounts={taxAccounts}
              rest={rest}
              removable={active.length > 1}
              onChange={(patch) => setRow(r.id, patch)}
              onRemove={() => setRow(r.id, { removed: true })}
              onSearchAccounts={onSearchAccounts}
              onOpenLedger={onOpenLedger}
              onOpenTaxKey={onOpenTaxKey}
              {...(onOpenDocumentNumberRegister ? { onOpenDocumentNumberRegister } : {})}
              {...(dominantDocumentNumber ? { dominantDocumentNumber } : {})}
              {...(documentNumberSourceLabel ? { documentNumberSourceLabel } : {})}
              {...(documentNumbersDiffer
                ? { onApplyDocumentNumberToAll: () => applyDocumentNumberToAll(r.externalDocumentNumber) }
                : {})}
            />
          ),
        )}

        {contraAccount ? (
          <div className="bse__contra">
            <span className="bse__contra__label">
              {/* The side is fixed — it is the opposite side of the document. */}
              an {documentSide === "S" ? "H" : "S"}{" "}
              {editable && !locked && onContraAccountChange ? (
                // The same field as in the rows: same behaviour, same
                // keyboard, and the account-sheet icon (0013) comes along.
                <AccountField
                  value={contraAccount.account}
                  {...(contraAccount.name ? { valueName: contraAccount.name } : {})}
                  onChange={(account, candidate) =>
                    onContraAccountChange(account, candidate?.name ?? contraAccount.name)
                  }
                  candidates={contraAccountCandidates ?? {}}
                  {...(onSearchAccounts ? { onSearch: onSearchAccounts } : {})}
                  {...(onOpenLedger ? { onOpenLedger } : {})}
                  ariaLabel="Gegenkonto"
                />
              ) : (
                <>
                  {contraAccount.account} <span className="v2muted">{contraAccount.name}</span>
                  {contraAccount.tag ? <span className="bse__tag">{contraAccount.tag}</span> : null}
                  {onOpenLedger ? (
                    <button
                      type="button"
                      className="v2link v2link--quiet"
                      onClick={() => onOpenLedger(contraAccount.account)}
                    >
                      Kontenblatt
                    </button>
                  ) : null}
                </>
              )}
            </span>
            <span className="v2num">{euro(total)}</span>
          </div>
        ) : null}
      </div>

      {editable ? (
        <div className="bse__rowactions">
          <button
            type="button"
            className="v2link"
            onClick={() =>
              setRows((rs) => [
                ...rs,
                {
                  id: `neu-${Date.now()}`,
                  datum: rs[0]?.datum ?? "",
                  amount: rest && rest > 0 ? euro(rest).replace(/\s?€/, "") : "",
                  side: documentSide,
                  bu: "",
                  account: "",
                  accountName: "",
                  externalDocumentNumber: rs[0]?.externalDocumentNumber ?? "",
                  text: rs[0]?.text ?? "",
                },
              ])
            }
          >
            + Zeile (Split)
          </button>
          {quickActions?.clarificationAccount ? (
            <button type="button" className="v2link v2link--quiet" onClick={quickActions.clarificationAccount}>
              Klärungskonto · Alt+K
            </button>
          ) : null}
          {quickActions?.sameAsLast ? (
            <button type="button" className="v2link v2link--quiet" onClick={quickActions.sameAsLast}>
              Wie letzte Buchung · Alt+W
            </button>
          ) : null}
          {quickActions?.privateShare ? (
            <button type="button" className="v2link v2link--quiet" onClick={quickActions.privateShare}>
              Privatanteil · Alt+P
            </button>
          ) : null}
        </div>
      ) : null}

      <Journal
        rows={active}
        contraAccount={contraAccount}
        documentSide={documentSide}
        taxAccounts={taxAccounts}
        open={editable || journalOpen}
        onToggle={() => setJournalOpen((v) => !v)}
      />

      {aiReview ? (
        <AiBookingNotes
          verdict={aiReview.verdict}
          confidence={aiReview.confidence}
          rationale={aiReview.rationale}
          judgeReasoning={aiReview.judgeReasoning}
          sources={aiReview.sources}
          errors={aiReview.errors}
        />
      ) : null}

      <MessageBlock errors={errors} warnings={warnings} hints={hints} />

      {editable ? (
        <>
          <label className="v2field" style={{ marginTop: "var(--space-3)" }}>
            <span className="v2field__label">Grund der Änderung (optional)</span>
            <input
              className="v2in"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Was Sie geändert haben und warum — steht später im Protokoll."
            />
          </label>
          <div className="bse__foot">
            {deletable && onDelete ? (
              <button type="button" className="v2link v2link--quiet" onClick={() => setReversalOpen(true)}>
                Löschen
              </button>
            ) : null}
            <span style={{ marginLeft: "auto" }} />
            <Button variant="secondary" size="sm" hotkey="Esc" onClick={onCancel}>
              Abbrechen
            </Button>
            <Button variant="primary" size="sm" hotkey="Ctrl+↵" disabled={saveBlocked} onClick={save}>
              Speichern &amp; freigeben
              {errors.length > 0 ? ` · ${errors.length} Fehler` : ""}
            </Button>
          </div>
        </>
      ) : (
        <div className="bse__foot">
          {deletable && onDelete ? (
            <button type="button" className="v2link v2link--quiet" onClick={() => setReversalOpen(true)}>
              Löschen
            </button>
          ) : null}
          <span style={{ marginLeft: "auto" }} />
          {status !== "posted" && onEdit && !locked ? (
            <Button variant="secondary" size="sm" hotkey="E" onClick={onEdit}>
              Buchung bearbeiten
            </Button>
          ) : null}
        </div>
      )}

      <Dialog
        open={reversalOpen}
        onClose={() => setReversalOpen(false)}
        title="Buchung entfernen?"
        kicker="Nicht umkehrbar"
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setReversalOpen(false)}>
              Abbrechen
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={reversalReason.trim().length === 0}
              onClick={() => {
                void onDelete?.(reversalReason.trim());
                setReversalOpen(false);
              }}
            >
              Buchung stornieren
            </Button>
          </>
        }
      >
        <p style={{ marginTop: 0 }}>
          Die Buchung wird storniert, nicht gelöscht — sie bleibt als Beleg des Vorgangs stehen.
        </p>
        <label className="v2field">
          <span className="v2field__label">Grund</span>
          <textarea
            className="v2in"
            value={reversalReason}
            onChange={(e) => setReversalReason(e.target.value)}
            placeholder="Warum wird storniert?"
          />
        </label>
      </Dialog>
    </div>
  );
}

function Head({
  documentNumber: documentNumber,
  documentAmount: documentAmount,
  status,
  rest,
  full,
  onToggleMode,
}: {
  documentNumber?: string | null;
  documentAmount?: number | null;
  status?: EditorStatus;
  rest: number | null;
  full: boolean;
  onToggleMode: () => void;
}) {
  // The remainder is the editor's most important number: unless it is zero the
  // entry is not done. That is why it stands in the head, not at the end.
  const showRest = rest !== null && (full || Math.abs(rest) >= 0.005);
  return (
    <div className="bse__top">
      <span className="bse__doc">
        {documentNumber ? `Beleg ${documentNumber}` : "Ohne Belegnummer"}
        {documentAmount == null ? "" : ` · ${euro(documentAmount)}`}
      </span>
      {status ? <StatusBadge axis="journal_entry" status={status} info={false} /> : null}
      <span className="bse__top-end">
        {showRest ? (
          <span className={`bse__rest${Math.abs(rest!) < 0.005 ? " is-ok" : " is-off"}`}>
            Rest {euro(rest!)}
          </span>
        ) : null}
        <button
          type="button"
          className="v2link bse__mode"
          onClick={onToggleMode}
          title={full ? "Zur einfachen Sicht" : "Zur vollen Sicht — alle DATEV-Spalten"}
        >
          {full ? "Einfach" : "Voll"} · Alt+V
        </button>
      </span>
    </div>
  );
}

function EditorRow({
  row,
  full,
  editable,
  taxAccounts,
  rest,
  removable: removable,
  onChange,
  onRemove,
  onSearchAccounts,
  onOpenLedger,
  onOpenTaxKey,
  onOpenDocumentNumberRegister,
  dominantDocumentNumber,
  documentNumberSourceLabel,
  onApplyDocumentNumberToAll,
}: {
  row: EditorRow;
  full: boolean;
  editable: boolean;
  taxAccounts?: EditorTaxAccounts | null;
  rest: number | null;
  removable: boolean;
  onChange: (patch: Partial<EditorRow>) => void;
  onRemove: () => void;
  onSearchAccounts?: (q: string) => Promise<AccountCandidate[]>;
  onOpenLedger?: (account: string) => void;
  onOpenTaxKey?: (bu: string) => void;
  onOpenDocumentNumberRegister?: (rowId: string) => void;
  dominantDocumentNumber?: KnownDocumentNumber | null;
  documentNumberSourceLabel?: DocumentNumberSourceLabels;
  /** Set → the "apply to all rows" button stands under this row's field. */
  onApplyDocumentNumberToAll?: () => void;
}) {
  const gross = toNumber(row.amount);
  // The tax line is derived, never typed — the same calculation that creates
  // the linked line on save.
  const tax = deriveTax(
    { accountNumber: row.account, taxKey: row.bu || null, amount: gross },
    taxAccounts,
  );

  return (
    <div className="bse__row">
      <div className="bse__cells">
        {editable ? (
          <>
            {/* Each field in a `.bse__f` (0257): `display: contents` above
                640 px, so the grid is untouched; on the phone the field with
                its word above it, in DATEV order — the order of the tab key. */}
            <Field cell="date">
              <input className="v2in" type="date" value={row.datum} onChange={(e) => onChange({ datum: e.target.value })} aria-label="Buchungsdatum" />
            </Field>
            {full ? (
              <Field cell="currency">
                <input className="v2in" value={row.currency ?? "EUR"} onChange={(e) => onChange({ currency: e.target.value })} aria-label="Währung" />
              </Field>
            ) : null}
            <Field cell="amount">
            <input
              className="v2in v2num"
              value={row.amount}
              onChange={(e) => onChange({ amount: e.target.value })}
              onFocus={(e) => e.target.select()}
              onBlur={(e) => onChange({ amount: euro(toNumber(e.target.value)).replace(/\s?€/, "") })}
              aria-label="Umsatz"
            />
            </Field>
            <Field cell="side">
            <button
              type="button"
              className="bse__sh"
              onClick={() => onChange({ side: row.side === "S" ? "H" : "S" })}
              aria-label={`S/H: ${row.side === "S" ? "Soll" : "Haben"}`}
            >
              {row.side}
            </button>
            </Field>
            <Field cell="taxKey">
            <select
              className="v2in"
              value={row.bu}
              disabled={row.buLocked}
              title={row.buLocked ? "Automatikkonto — der Schlüssel steht am Konto" : undefined}
              onChange={(e) => onChange({ bu: e.target.value })}
              // „BU" is the word on the card and the column head — it has to be
              // part of the name (WCAG 2.5.3, 0257).
              aria-label="BU-Schlüssel"
            >
              <option value="">—</option>
              <option value="9">9</option>
              <option value="8">8</option>
              <option value="3">3</option>
              <option value="2">2</option>
              <option value="94">94</option>
              <option value="40">40</option>
            </select>
            </Field>
            <Field cell="account">
            <AccountField
              value={row.account}
              // The loaded name belongs in the field, not only in the
              // journal: without it the row shows a bare number as soon as
              // the account is not among the candidates by chance.
              // `AccountField` has the prop for exactly this (0013).
              {...(row.accountName ? { valueName: row.accountName } : {})}
              // The name comes along when the candidate carries it — without
              // it the row shows a number without a word, and the journal
              // beside it an empty account name.
              onChange={(account, candidate) =>
                onChange(candidate ? { account: account, accountName: candidate.name } : { account: account })
              }
              candidates={row.candidates ?? {}}
              onSearch={onSearchAccounts}
              // **The rest of 0013:** the account-sheet icon belongs at the
              // field, not only in the read-only grid. Without passing it
              // through, the way to the account sheet is missing exactly
              // where someone is choosing the account.
              {...(onOpenLedger ? { onOpenLedger } : {})}
              ariaLabel="Konto"
            />
            </Field>
            {/* Document number 1 is its own building block (0014): 36
                characters, where the current number comes from, the way into
                the register. A bare `<input>` here would be a second truth
                about the same rule. */}
            <Field cell="doc1">
            {documentNumberSourceLabel ? (
              <DocumentNumberField
                value={row.externalDocumentNumber}
                onChange={(externalDocumentNumber) => onChange({ externalDocumentNumber: externalDocumentNumber })}
                sourceLabel={documentNumberSourceLabel}
                {...(dominantDocumentNumber ? { dominant: dominantDocumentNumber } : {})}
                {...(onOpenDocumentNumberRegister
                  ? { onOpenRegister: () => onOpenDocumentNumberRegister(row.id) }
                  : {})}
              />
            ) : (
              <input className="v2in" value={row.externalDocumentNumber} onChange={(e) => onChange({ externalDocumentNumber: e.target.value })} aria-label="Belegfeld 1" />
            )}
            </Field>
            {full ? (
              <Field cell="doc2">
                <input className="v2in" value={row.externalDocumentNumber2 ?? ""} onChange={(e) => onChange({ externalDocumentNumber2: e.target.value })} aria-label="Belegfeld 2" />
              </Field>
            ) : null}
            <Field cell="text">
              <input className="v2in" value={row.text} onChange={(e) => onChange({ text: e.target.value })} aria-label="Buchungstext" />
            </Field>
            {full ? (
              <Field cell="cost">
                <input className="v2in" value={row.costCenter1 ?? ""} onChange={(e) => onChange({ costCenter1: e.target.value })} aria-label="KOST 1" />
              </Field>
            ) : null}
            {/* Not wrapped: the pinned last cell of the editing grid. */}
            <span data-cell="action">
              {removable ? (
                <button type="button" className="v2link v2link--quiet" onClick={onRemove} aria-label="Zeile entfernen">
                  <Trash2 size={13} strokeWidth={1.5} />
                </button>
              ) : null}
            </span>
          </>
        ) : (
          <>
            <span data-cell="date">
              <Word cell="date" />
              {/* ISO (the date input needs it) reads as TT.MM.JJJJ (T7); a date that
                  comes German already stands as given — not every caller sends ISO. */}
              {ISO_DATE.test(row.datum) ? <Time value={row.datum} format="date" size="sm" /> : row.datum}
            </span>
            {full ? <span data-cell="currency"><Word cell="currency" />{row.currency ?? "EUR"}</span> : null}
            <span className="v2num" data-cell="amount">{row.amount}</span>
            <span data-cell="side">{row.side}</span>
            <span data-cell="taxKey">
              <Word cell="taxKey" />
              {onOpenTaxKey && row.bu ? (
                // The same way as in the note line below: the reading row had
                // the key as dead text while the line under it linked it
                // (F271, owner on staging).
                <button type="button" className="v2link v2taxkey" onClick={() => onOpenTaxKey(row.bu)}>
                  <TaxKeyCell taxKey={row.bu} />
                </button>
              ) : (
                <TaxKeyCell taxKey={row.bu} />
              )}
            </span>
            <span className="bse__account" data-cell="account">
              {row.account} <span className="v2muted">{row.accountName}</span>
            </span>
            <span data-cell="doc1"><Word cell="doc1" />{row.externalDocumentNumber || "—"}</span>
            {full ? <span data-cell="doc2"><Word cell="doc2" />{row.externalDocumentNumber2 || "—"}</span> : null}
            <span className="bse__text" data-cell="text">{row.text ? <Word cell="text" /> : null}{row.text}</span>
            {full ? <span data-cell="cost"><Word cell="cost" />{row.costCenter1 || "—"}</span> : null}
            <span data-cell="action">
              {onOpenLedger && row.account ? (
                <IconButton
                  size="sm"
                  label={`Kontenblatt zu ${row.account}`}
                  icon={<ActionIcon action="ledger" size={14} />}
                  onClick={() => onOpenLedger(row.account)}
                />
              ) : null}
            </span>
          </>
        )}
      </div>

      <div className="bse__note">
        {tax ? (
          <span>
            {onOpenTaxKey ? (
              <button type="button" className="v2link v2taxkey" onClick={() => onOpenTaxKey(row.bu)}>
                BU <TaxKeyCell taxKey={row.bu} />
              </button>
            ) : (
              <>
                BU <TaxKeyCell taxKey={row.bu} />
              </>
            )}
            {" · Netto "}
            {euro(tax.net)} · {tax.ratePercent} % {euro(tax.tax)} →{" "}
            {tax.account.accountNumber} · Brutto {euro(gross)}
          </span>
        ) : null}
        {editable && rest !== null && Math.abs(rest) >= 0.005 ? (
          <button
            type="button"
            className="v2link"
            onClick={() => onChange({ amount: euro(toNumber(row.amount) + rest).replace(/\s?€/, "") })}
          >
            Rest {euro(rest)} einsetzen
          </button>
        ) : null}
        {/* Same make and same place as "insert the rest": a correction that
            stands where the finding shows up. The server raises the same one
            (check `P-BELEG`) — the button comes before it. */}
        {editable && onApplyDocumentNumberToAll ? (
          <button type="button" className="v2link" onClick={onApplyDocumentNumberToAll}>
            Belegfeld 1 in alle Zeilen übernehmen
          </button>
        ) : null}
      </div>
    </div>
  );
}

/**
 * What is actually saved, derived tax lines included. Always open while
 * editing: whoever types gross must see what comes of it.
 */
function Journal({
  rows,
  contraAccount: contraAccount,
  documentSide: documentSide,
  taxAccounts,
  open,
  onToggle,
}: {
  rows: readonly EditorRow[];
  /** The balancing line — shown separately on top, but part of the entry. */
  contraAccount: { account: string; name: string } | null;
  documentSide: Side;
  taxAccounts?: EditorTaxAccounts | null;
  open: boolean;
  onToggle: () => void;
}) {
  // The lines and the balance come from `journalLines` — the one derivation
  // grid, card and editor share. A copy of it lived here and summed the
  // § 13b tax rows into the contra account, so a balanced entry read
  // „Σ S 1,79 € ≠ Σ H 2,08 €" (lldev1 2026-10-01, P50).
  const lines = journalLines(rows, contraAccount, documentSide, taxAccounts);

  return (
    <div className="bse__journal">
      <button type="button" className="bse__journal__h" onClick={onToggle} aria-expanded={open}>
        <span className={`v2chev${open ? " is-open" : ""}`} />
        Journal (wird gespeichert)
        <span className="v2muted" style={{ marginLeft: "auto" }}>
          {journalBalanceText(lines)}
        </span>
      </button>
      {open ? (
        <div className="bse__journal__body">
          {/*
            The journal is drawn by `JournalEntryCard` (0044), not by markup of
            its own. It used to be four columns here and five there — two
            pictures of one entry, and the editor's was the one nobody
            maintained. `totals={false}`, because the sum already stands in the
            head above, where it is visible while the body is collapsed.
          */}
          <JournalEntryCard
            lines={lines.map((z) => ({
              side: z.side === "S" ? ("debit" as const) : ("credit" as const),
              accountNumber: z.account,
              accountName: z.name,
              text: z.text,
              amount: z.amount,
            }))}
            currency="EUR"
            totals={false}
          />
        </div>
      ) : null}
    </div>
  );
}

/**
 * Errors block saving; warnings and hints only stand there.
 *
 * The owner's decision of 2026-09-07 dropped the acknowledgement for
 * warnings: a warning you **must** tick gets ticked, not read — and it would
 * hold up the entry at a place where nothing is wrong, only conspicuous.
 */
function MessageBlock({
  errors,
  warnings,
  hints,
}: {
  errors: EditorMessage[];
  warnings: EditorMessage[];
  hints: EditorMessage[];
}) {
  if (errors.length + warnings.length + hints.length === 0) return null;
  return (
    <div style={{ marginTop: "var(--space-3)" }}>
      {errors.map((e) => (
        <div className="v2msg v2msg--error" key={e.code} role="alert">
          <span className="v2msg__body">
            <span className="v2pp__code">{e.code}</span> {e.message}
          </span>
          {e.onFix ? (
            <span className="v2msg__actions">
              <button type="button" className="v2link" onClick={e.onFix}>
                {e.fixLabel ?? "Beheben"}
              </button>
            </span>
          ) : null}
        </div>
      ))}
      {warnings.map((w) => (
        <div className="v2msg v2msg--warning" key={w.code}>
          <span className="v2msg__body">
            <span className="v2pp__code">{w.code}</span> {w.message}
          </span>
          {w.onFix ? (
            <span className="v2msg__actions">
              <button type="button" className="v2link" onClick={w.onFix}>
                {w.fixLabel ?? "Beheben"}
              </button>
            </span>
          ) : null}
        </div>
      ))}
      {/* A hint prints no code and takes no fix: the code identifies a check
          someone looks up (error, warning), a hint is an aside. `code` stays
          in the type because it is the key. */}
      {hints.map((h) => (
        <div className="v2msg v2msg--hint" key={h.code}>
          <span className="v2msg__body">{h.message}</span>
        </div>
      ))}
    </div>
  );
}

/** The word of a cell, only in the phone card (0257) — the head says it above 640 px. */
function Word({ cell }: { cell: JournalCell }): ReactNode {
  return <span className="v2tbl__cardlabel">{JOURNAL_CELL_WORD[cell]} </span>;
}

/**
 * A field with its word for the phone (0257). `display: contents` above
 * 640 px — the field stays the grid's own cell.
 */
function Field({ cell, children }: { cell: JournalCell; children: ReactNode }): ReactNode {
  return (
    <span className="bse__f" data-cell={cell}>
      <Word cell={cell} />
      {children}
    </span>
  );
}
