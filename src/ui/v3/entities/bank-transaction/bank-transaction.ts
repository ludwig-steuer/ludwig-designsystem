import type { SepaTags } from "@/ludwig/modules/bank-transactions/domain/statement-line";
import type { BankTransactionSource } from "@/ludwig/modules/bank-transactions/domain/types";
import type { Currency } from "@/ludwig/shared/money";
import type { CaseLink } from "../accounting-case/case-title";

/**
 * What a statement line looks like in the set — **once**, for all five forms
 * (0100–0103).
 *
 * The mirror carries the **import** side of this entity (`BankTransactionRow`
 * from the parsers) and, since `cc141f7b`, every derivation. What it does not
 * carry is the **display** side: `BankTransactionAssignmentRow` lives in the
 * app's `infrastructure/` and stays there, because it is shaped by the query
 * that builds it. That is the remaining half of finding L-56, and this file is
 * the answer to it: three nested cuts, not three copies.
 *
 * The nesting is the rank order of the profile, and it is not decoration —
 * a cell must be able to take a row, and a row a detail, without a mapping
 * step at the call site.
 */

/** XS — what a foreign view needs to **name** a payment (ranks 1–4, 11). */
export interface BankTransactionCellData {
  // No `id`: the cell reads none, and a mandatory field nobody reads makes
  // every caller fetch one to show a line of text. The type stays structural —
  // a row that carries an id still fits (acceptance 0100, M1).
  /** Rank 4. The **posting** date, never the value date (finding L-61). */
  postingDate: string;
  /**
   * Rank 2. **The sign is the direction**: positive = incoming, negative =
   * outgoing. There is no direction column, and there must not be one.
   *
   * A number, not the app's `string`: every form of the set hands amounts to
   * `Amount`, which formats numbers. Parsing once at the boundary is honest;
   * parsing in five components is a copy of the same decision.
   */
  amount: number;
  currency: Currency;
  /** Rank 3. Missing in 3 % of the lines — then the purpose is the identity. */
  counterpartyName: string | null;
  /** Rank 1 — the raw column value; `derivePurposeParts` cuts it up. */
  purpose: string | null;
  /** Rank 11 — parsed at import time; without it the derivation re-parses. */
  sepaTags?: SepaTags | null;
  /**
   * `client_bank_transactions.short_ref`, „T-1233" (0284): what a text names
   * the line by — before the counterparty at every form, first in the facts.
   */
  shortRef?: string | null;
}

/**
 * S — the line of the statement (adds ranks 5–8).
 *
 * Everything here is **state**: how far the line has come. That is what
 * separates the row from the cell, and why a foreign view that only mentions
 * a payment must not show it.
 */
export interface BankTransactionRowData extends BankTransactionCellData {
  /**
   * The key of the row. It sits here and not on the cell: a list needs one
   * (`rowKey`), a mention in running text does not — and a mandatory field
   * nobody reads makes every caller fetch one to show a line of text
   * (acceptance 0100, M1).
   */
  id: string;
  /**
   * Rank 5 and 13 — `client_bank_transactions.match_stage`, axis
   * `bank_match_stage` since `cc141f7b`. `null` means the cascade has not run,
   * which is not the same as „no match".
   */
  matchStage: string | null;
  /** Rank 6 — all assigned cases, in event order. 65 % of lines have none. */
  cases: CaseAssignment[];
  /** Σ |eventAmount| over all events — what is left over is `amount − this`. */
  allocatedSum: number;
  /** Rank 8 — open clarifications of the case, not of the line. */
  openClarificationsCount: number;
  /**
   * Rank 10 — the counterparty's IBAN, where it is known (about 85 %). Here
   * too, not only in the detail: the full statement shows it small under the
   * name (owner 2026-09-21), because the name varies and the IBAN does not.
   */
  counterpartyIban?: string | null;
  /**
   * Is this payment **done** — fully assigned (Z1/Z2) and every event
   * accepted, posted or „no booking required" (0193)? The answer comes from
   * the app's domain (`isSettled`, finding L-340), not from here: filter,
   * count and mark have to use one rule. `undefined` — the caller does not
   * know yet — shows no mark at all; the set does not work it out itself.
   */
  settled?: boolean;
}

/**
 * L — everything that stands on a payment (adds ranks 9, 10, 12, 14–18).
 *
 * Only the drawer and the facts show this much; the row would drown in it.
 */
export interface BankTransactionDetailData extends BankTransactionRowData {
  /** Rank 9 — value date. Deviates from the posting date regularly (L-61). */
  valueDate: string | null;
  /** Rank 10 — the identity that holds when the name varies. */
  counterpartyIban: string | null;
  /** Rank 12. */
  counterpartyBic: string | null;
  /** Rank 14. The mirror carries the union (`types.ts:10`); writing the three
   *  values out again is a copy that survives every change over there
   *  unnoticed — the same find as in 0099. */
  source: BankTransactionSource;
  /** Rank 15 — the import run: what it was called and when it ran. */
  importBatchLabel: string | null;
  importedAt: string;
  /**
   * Rank 16. Filled everywhere and today **identical** to `amount`; it earns
   * a row only when the two differ.
   */
  amountEur: number;
  /** Rank 17 — only Qonto lines have one (6 %). */
  externalId: string | null;
  /** Rank 18 — „for audit and debugging" per the column comment. */
  rawPayload: Record<string, unknown>;
}

/**
 * What the facts and the fold-out of a line read: the line, plus whatever of
 * the detail the caller has. The drawer passes all of it; a list passes the
 * cheap columns and leaves out the raw payload.
 */
export type BankTransactionFactsData = BankTransactionRowData & Partial<BankTransactionDetailData>;

/**
 * A case as a payment sees it: the link of 0095, plus the state of **this**
 * event.
 *
 * `CaseLink` names and finds a case; what it cannot say is how far the one
 * booking that connects it to this line has come. That distinction is the
 * sentence the whole family rests on: the state belongs to the event, not to
 * the case — the same case can stand twice in a statement with only one of
 * the two payments booked.
 */
export interface CaseAssignment extends CaseLink {
  /**
   * The booking state of this event, axis `ereignis`. `null` means no booking
   * hangs on it — which is not „not booked yet", see `noBookingRequiredReason`.
   */
  eventBookingState: string | null;
  /** Set means „no booking will ever come here", and the text is the reason. */
  noBookingRequiredReason: string | null;
}
