/**
 * F1202 — Lebenszyklus des Mandanten: die Werte von `platform_clients.lifecycle_state` und die eine Tabelle der
 * erlaubten Übergänge (Konzept `docs/concepts/client-onboarding-journey.md` §4 verweist hierher). Geschrieben wird
 * nur über `transitionClientLifecycle` (`modules/clients`).
 */
import { berlinDay } from "@/ludwig/shared/dates";
import type { Party } from "./assignment";

/**
 * Where a client stands in Ludwig, from creation through setup and analysis to active booking, paused or closed.
 * @valueSet
 * @glossary Client lifecycle state (Lebenszyklus des Mandanten)
 */
export const CLIENT_LIFECYCLE_STATES = [
  "created",
  "importing",
  "processing",
  "evaluating",
  "setup_review",
  "analyzing",
  "analysis_review",
  "active",
  "paused",
  "closed",
  "failed",
] as const;
export type ClientLifecycleState = (typeof CLIENT_LIFECYCLE_STATES)[number];

/**
 * Zustände, in denen der Booker bucht; Menschen und Agenten buchen nur `active`.
 * @valueSet
 * @technical
 */
export const BOOKABLE_LIFECYCLE_STATES = ["active", "analyzing"] as const satisfies readonly ClientLifecycleState[];
export type BookableLifecycleState = (typeof BOOKABLE_LIFECYCLE_STATES)[number];

/**
 * Why a client is paused: waiting for the firm's go-ahead after setup, or on hold for now.
 * @valueSet
 * @glossary Client lifecycle state (Lebenszyklus des Mandanten)
 */
export const CLIENT_PAUSE_REASONS = ["awaiting_firm_go", "on_hold"] as const;
export type ClientPauseReason = (typeof CLIENT_PAUSE_REASONS)[number];

/**
 * Why a client was closed. `superseded` and `legacy` come only from the data step of F1203 and cannot be chosen.
 * @valueSet
 * @glossary Client lifecycle state (Lebenszyklus des Mandanten)
 */
export const CLIENT_CLOSE_REASONS = ["not_suitable", "firm_cancelled", "mandate_ended", "superseded", "legacy"] as const;
export type ClientCloseReason = (typeof CLIENT_CLOSE_REASONS)[number];

/**
 * The close reasons a person can choose when closing a client; the rest of `CLIENT_CLOSE_REASONS` comes only from
 * the data step of F1203.
 * @valueSet
 * @glossary Client lifecycle state (Lebenszyklus des Mandanten)
 */
export const SELECTABLE_CLIENT_CLOSE_REASONS = ["not_suitable", "firm_cancelled", "mandate_ended"] as const satisfies readonly ClientCloseReason[];
export type SelectableClientCloseReason = (typeof SELECTABLE_CLIENT_CLOSE_REASONS)[number];

export interface ClientLifecycleTransition {
  from: ClientLifecycleState | null;
  to: ClientLifecycleState;
  trigger: string;
  label: string;
  by: "user" | "system";
}

/** Jeder Zustand außer `closed` kann beendet werden (Zeile `*` → `closed` des Konzepts, je Zustand ausgeschrieben). */
const CLOSE_FROM = CLIENT_LIFECYCLE_STATES.filter((s) => s !== "closed");

/** Die erlaubten Übergänge. Die Prüfung im Kern geht über das Paar von/nach; `trigger` und `label` sagen, wodurch. */
export const CLIENT_LIFECYCLE_TRANSITIONS: readonly ClientLifecycleTransition[] = [
  { from: null, to: "created", trigger: "client_created", label: "Mandant in Ludwig angelegt", by: "user" },
  { from: "created", to: "importing", trigger: "import_started", label: "die Daten aus DATEV werden geholt", by: "system" },
  { from: "importing", to: "processing", trigger: "import_finished", label: "Daten geladen, sie werden aufbereitet", by: "system" },
  {
    from: "processing",
    to: "setup_review",
    trigger: "preparation_finished",
    label: "Aufbereitung fertig, die Einrichtung wartet auf die Kanzlei",
    by: "system",
  },
  {
    from: "processing",
    to: "evaluating",
    trigger: "history_evaluation_started",
    label: "der Booker wertet die DATEV-Historie aus",
    by: "system",
  },
  {
    from: "evaluating",
    to: "setup_review",
    trigger: "history_evaluation_finished",
    label: "Historie ausgewertet, die Einrichtung wartet auf die Kanzlei",
    by: "system",
  },
  { from: "evaluating", to: "setup_review", trigger: "history_evaluation_skipped", label: "ohne Auswertung fortgefahren", by: "user" },
  { from: "evaluating", to: "created", trigger: "reimport_requested", label: "neu aus DATEV nachziehen", by: "user" },
  { from: "importing", to: "failed", trigger: "run_failed", label: "der Import ist abgebrochen", by: "system" },
  { from: "processing", to: "failed", trigger: "run_failed", label: "die Aufbereitung ist abgebrochen", by: "system" },
  { from: "failed", to: "created", trigger: "retry_requested", label: "erneut versuchen", by: "user" },
  { from: "failed", to: "created", trigger: "run_retried", label: "der Lauf wird automatisch wiederholt", by: "system" },
  { from: "processing", to: "created", trigger: "retry_requested", label: "hängenden Lauf erneut versuchen", by: "user" },
  { from: "failed", to: "created", trigger: "reimport_requested", label: "neu aus DATEV nachziehen", by: "user" },
  { from: "setup_review", to: "created", trigger: "reimport_requested", label: "neu aus DATEV nachziehen", by: "user" },
  {
    from: "active",
    to: "created",
    trigger: "reimport_requested",
    label: "neu aus DATEV nachziehen; bis zur erneuten Bestätigung wird nicht gebucht",
    by: "user",
  },
  { from: "setup_review", to: "active", trigger: "setup_confirmed", label: "Einrichtung bestätigt, der Mandant wird gebucht", by: "user" },
  {
    from: "setup_review",
    to: "paused",
    trigger: "setup_confirmed_awaiting_go",
    label: "Einrichtung bestätigt, Buchen beginnt nach dem OK der Kanzlei",
    by: "user",
  },
  { from: "active", to: "paused", trigger: "paused", label: "pausiert", by: "user" },
  { from: "paused", to: "active", trigger: "resumed", label: "fortgesetzt", by: "user" },
  ...CLOSE_FROM.map((from) => ({ from, to: "closed" as const, trigger: "closed", label: "beendet", by: "user" as const })),
  { from: "closed", to: "paused", trigger: "reopened", label: "wieder geöffnet (war schon gestartet)", by: "user" },
  { from: "closed", to: "setup_review", trigger: "reopened", label: "wieder geöffnet (war noch nicht gestartet)", by: "user" },
  { from: "setup_review", to: "analyzing", trigger: "analysis_started", label: "Analyse gestartet", by: "user" },
  {
    from: "analyzing",
    to: "analysis_review",
    trigger: "analysis_finished",
    label: "Analyse fertig, das Ergebnis wartet auf Prüfung",
    by: "system",
  },
  { from: "analyzing", to: "failed", trigger: "run_failed", label: "die Analyse ist abgebrochen", by: "system" },
  { from: "failed", to: "analyzing", trigger: "retry_requested", label: "Analyse erneut versuchen", by: "user" },
  { from: "analysis_review", to: "analyzing", trigger: "analysis_started", label: "weitere Runde", by: "user" },
  { from: "analysis_review", to: "setup_review", trigger: "back_to_setup", label: "zurück zur Einrichtung", by: "user" },
  { from: "analysis_review", to: "created", trigger: "reimport_requested", label: "neu aus DATEV nachziehen", by: "user" },
  { from: "analysis_review", to: "active", trigger: "go_live", label: "gestartet", by: "user" },
  {
    from: "analysis_review",
    to: "paused",
    trigger: "go_live_awaiting_go",
    label: "gestartet, Buchen beginnt nach dem OK der Kanzlei",
    by: "user",
  },
];

/** Gibt es den Übergang `from → to` in der Tabelle? */
export function isClientLifecycleTransition(from: ClientLifecycleState, to: ClientLifecycleState): boolean {
  return CLIENT_LIFECYCLE_TRANSITIONS.some((t) => t.from === from && t.to === to);
}

/** F1204: ab so vielen Tagen in einem wartenden Zustand wird ein Mandant hervorgehoben. */
export const LIFECYCLE_WAITING_HIGHLIGHT_DAYS = 7;

/** F1204: In diesen Zuständen wartet der Mandant auf jemanden (Lauf, Booker, Kanzlei); `paused` nur mit `awaiting_firm_go`. */
const WAITING_STATES: ReadonlySet<ClientLifecycleState> = new Set<ClientLifecycleState>([
  "processing",
  "evaluating",
  "setup_review",
  "analyzing",
  "analysis_review",
  "failed",
]);

/**
 * F1204: Wartet der Mandant, wie viele Tage schon, und ist das überfällig? `days` zählt Kalendertage in
 * Europe/Berlin (gestern 23:59 bis heute 00:01 ist 1).
 */
export function lifecycleWaiting(input: {
  state: ClientLifecycleState;
  pauseReason: ClientPauseReason | null;
  since: Date;
  now: Date;
}): { waiting: boolean; days: number; overdue: boolean } {
  const waiting =
    WAITING_STATES.has(input.state) || (input.state === "paused" && input.pauseReason === "awaiting_firm_go");
  const days = Math.round(
    (Date.parse(`${berlinDay(input.now)}T00:00:00Z`) - Date.parse(`${berlinDay(input.since)}T00:00:00Z`)) / 86_400_000,
  );
  return { waiting, days, overdue: waiting && days >= LIFECYCLE_WAITING_HIGHLIGHT_DAYS };
}

/**
 * F1234: Wer ist im Lebenszyklus dran? Ludwigs eigene Abläufe (`system`), der Booker (`booking_module`), das
 * Ludwig-Team (`technical`), die Kanzlei (`accounting`) oder niemand (`none`). In der Analyse holt im Schritt
 * `documents` die Kanzlei Belege nach, sonst arbeitet der Booker.
 */
export function lifecycleAssignee(input: {
  state: ClientLifecycleState;
  pauseReason: ClientPauseReason | null;
  /** Schritt der offenen Analyse-Runde (`client_analysis_rounds.step`), sonst null. */
  analysisStep: string | null;
}): Party {
  switch (input.state) {
    case "created":
    case "importing":
    case "processing":
      return "system";
    case "evaluating":
      return "booking_module";
    case "setup_review":
    case "analysis_review":
    case "failed":
      return "technical";
    case "analyzing":
      return input.analysisStep === "documents" ? "accounting" : "booking_module";
    case "paused":
      return input.pauseReason === "awaiting_firm_go" ? "accounting" : "none";
    case "active":
    case "closed":
      return "none";
    default: {
      const unknown: never = input.state;
      throw new Error(`lifecycleAssignee: unbekannter Zustand ${String(unknown)}`);
    }
  }
}

/** F1234/F1236: wer im Lebenszyklus dran ist, in Worten (Kanzleiseite, Assistent, Dashboard); sonst „—“. */
export const LIFECYCLE_ASSIGNEE_LABEL: Record<Party, string> = {
  technical: "Ludwig-Team",
  accounting: "Kanzlei",
  booking_module: "Booker",
  system: "Ludwig",
  review_module: "—",
  agent: "—",
  client: "—",
  none: "—",
};
