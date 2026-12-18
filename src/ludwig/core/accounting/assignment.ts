/**
 * F999a1 — wer an einem Gegenstand dran ist (`assignee`) und in welchem Schritt (`step`): die kanonischen Listen
 * (docs/booking-module/concepts/parties.md §1, docs/booking-module/concepts/booking-process.md §3). Die CHECKs der Migration
 * `*_assignee_columns_and_handovers.sql` tragen genau diese Werte; geschrieben wird nur über `assignSubjects`.
 */

/**
 * Who can be on turn or author something in Ludwig (docs/booking-module/concepts/parties.md §1).
 * @valueSet
 * @canonical
 * @glossary Party / assignee
 */
export const PARTIES = ["system", "booking_module", "review_module", "agent", "accounting", "client", "technical", "none"] as const;
export type Party = (typeof PARTIES)[number];

/**
 * The steps of docs/booking-module/concepts/booking-process.md §3. Assign (2a) and book (2b) are both `booking`.
 * @valueSet
 * @canonical
 * @glossary Party / assignee
 */
export const STEPS = ["documents", "booking", "review", "acceptance"] as const;
export type Step = (typeof STEPS)[number];

/**
 * Subjects that can be a task.
 * @valueSet
 * @canonical
 * @glossary Party / assignee
 */
export const ASSIGNABLE_SUBJECTS = ["event", "bank_transaction", "document", "entry", "clarification", "expectation", "open_point"] as const;
export type AssignableSubject = (typeof ASSIGNABLE_SUBJECTS)[number];

/**
 * Subjects whose assignee is a stored column; the others translate fields of their own row only (T999a1.4).
 * @valueSet
 * @glossary Party / assignee
 * @distinctFrom REVISION_ROOTS Gegenstände mit gespeicherter Zuständigkeit, nicht die Wurzeln mit Revision; Fall, Partner und Konto haben keine Zuständigkeit.
 */
export const STORED_ASSIGNEE_SUBJECTS = ["event", "bank_transaction", "document", "entry"] as const satisfies readonly AssignableSubject[];
export type StoredAssigneeSubject = (typeof STORED_ASSIGNEE_SUBJECTS)[number];

/**
 * Allowed party × step pairs; `none` has no step. Checked in the core and as a DB CHECK.
 * @valueSet
 * @canonical
 * @glossary Party / assignee
 */
export const ASSIGNMENT_PAIRS = {
  system: ["documents"],
  booking_module: ["booking"],
  review_module: ["review"],
  agent: ["documents", "booking", "review"],
  accounting: ["documents", "booking", "review", "acceptance"],
  client: ["documents", "booking"],
  technical: ["documents", "booking", "review", "acceptance"],
  none: [],
} as const satisfies Record<Party, readonly Step[]>;

/**
 * Rows of the assignment rules (F999a2a); the deciding row is the reason in the handover log.
 * @valueSet
 * @glossary Party / assignee
 */
export const EVENT_RULE_ROWS = [
  "no_work", "document_with_firm", "waiting_for_answer", "waiting_for_document", "handed_over", "on_booking_side",
  "awaiting_datev_match",
] as const satisfies readonly AssignmentReason[];
/**
 * Rows of the bank transaction assignment rule (F999a2a).
 * @valueSet
 * @glossary Party / assignee
 */
export const BANK_TRANSACTION_RULE_ROWS = ["no_work", "unassigned", "awaiting_datev_match"] as const satisfies readonly AssignmentReason[];
/**
 * Rows of the document assignment rule (F999a2c).
 * @valueSet
 * @glossary Party / assignee
 */
export const DOCUMENT_RULE_ROWS = [
  "no_work", "reading", "document_review", "document_with_firm", "awaiting_assignment", "awaiting_basket",
] as const satisfies readonly AssignmentReason[];
/**
 * Rows of the journal entry assignment rule (F999a2c).
 * @valueSet
 * @glossary Party / assignee
 */
export const ENTRY_RULE_ROWS = [
  "no_work", "returned_for_repair", "awaiting_review", "awaiting_acceptance",
] as const satisfies readonly AssignmentReason[];
export type EventRuleRow = (typeof EVENT_RULE_ROWS)[number];
export type BankTransactionRuleRow = (typeof BANK_TRANSACTION_RULE_ROWS)[number];
export type DocumentRuleRow = (typeof DOCUMENT_RULE_ROWS)[number];
export type EntryRuleRow = (typeof ENTRY_RULE_ROWS)[number];

/**
 * What made a writer refresh or set the assignment (goes to the handover log as trigger).
 * @valueSet
 * @canonical
 * @glossary Party / assignee
 */
export const ASSIGNMENT_TRIGGERS = [
  "case_turn", "case_closed", "clarification", "expectation", "document_status", "entry", "no_booking",
  "event_written", "bank_match", "bank_import", "batch_move", "case_reopened", "time_passed", "backfill", "seed",
  "kickoff", "hand_over", "reconcile", "review", "export", "document_read",
  // Nur noch in alten Übergaben: der Schalter je Mandant ist weg (Owner 2026-12-09), der CHECK behält den Wert.
  "booking_party_switched",
] as const;
export type AssignmentTrigger = (typeof ASSIGNMENT_TRIGGERS)[number];

/**
 * Why a booking module hands an item over (F999e2, `<object>_hand_over`).
 * @valueSet
 * @canonical
 * @glossary Hand-over reason
 */
export const HAND_OVER_REASONS = ["not_covered", "uncertain", "data_missing"] as const;
export type HandOverReason = (typeof HAND_OVER_REASONS)[number];

/**
 * Why the assignee changed: explicit reasons plus the rule rows. Closed list; F975 is rewritten onto it.
 * @valueSet
 * @canonical
 * @glossary Party / assignee
 */
export const ASSIGNMENT_REASONS = [
  "backfill", "kickoff", "handed_over", "clarification_raised", "clarification_answered",
  "entry_proposed", "entry_returned", "entry_withdrawn", "entry_accepted", "no_booking", "fault",
  "stuck_escalated", "routed_by_firm", "case_closed", "superseded", "document_ready", "document_escalated",
  // rule rows (EVENT_, BANK_TRANSACTION_, DOCUMENT_, ENTRY_RULE_ROWS) without duplicates; a test checks they are all contained:
  "no_work", "document_with_firm", "waiting_for_answer", "waiting_for_document", "on_booking_side", "unassigned",
  "reading", "document_review", "awaiting_assignment", "awaiting_basket",
  "returned_for_repair", "awaiting_review", "awaiting_acceptance", "awaiting_datev_match",
] as const;
export type AssignmentReason = (typeof ASSIGNMENT_REASONS)[number];

/** Ein Paar aus Partei und Schritt; `none` ohne Schritt. */
export interface Assignment {
  assignee: Party;
  step: Step | null;
}

/** `true`, wenn das Paar in `ASSIGNMENT_PAIRS` steht (`none` nur ohne Schritt). */
export function isAllowedAssignment(assignee: Party, step: Step | null): boolean {
  if (assignee === "none") return step === null;
  const steps = (ASSIGNMENT_PAIRS as Record<string, readonly Step[] | undefined>)[assignee];
  return step !== null && steps !== undefined && steps.includes(step);
}
