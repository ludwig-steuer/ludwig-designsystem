import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useMemo, useState, type ReactNode } from "react";
import type { DuoSyncState } from "@/ludwig/modules/intake";
import { resolveStatus } from "@/ludwig/ui/status/status-registry";
import {
  ActionIcon,
  Badge,
  Button,
  Callout,
  Card,
  CardHead,
  CardSection,
  CheckItems,
  Combobox,
  CopyTextButton,
  DateField,
  DateRange,
  Disclosure,
  Field,
  FilterChips,
  GroupRow,
  HeadRow,
  Input,
  LogList,
  PhaseProgress,
  ProblemCard,
  Progress,
  RadioGroup,
  Row,
  SearchInput,
  SelectCell,
  Spinner,
  StateIcon,
  StatusBadge,
  StatusCallout,
  StatusInfoButton,
  StepRail,
  Table,
  TextButton,
  Time,
  type ChipOption,
  type CheckItem,
  type ComboboxOption,
  type PhaseProgressItem,
  type RailItem,
} from "@/ui/v3";
import {
  ACTIVE_STEPS,
  BATCH_DONE,
  BATCH_RUNNING,
  CLIENTS,
  LOG,
  MANY_BATCH,
  MANY_CLIENTS,
  NOW,
  READINESS,
  RESULT_ROWS,
  STEP_TEXT,
  type BatchRow,
  type Client,
  type StepKey,
} from "./fixtures";
import { useHash } from "../hash";
import { SupportHelp, supportFacts } from "./support";
import { Board as StateBoard, ExtensionShell, Single, type StateSpec } from "./Frame";

/* ── Shared pieces ─────────────────────────────────────────────────────── */

const stack = { display: "grid", gap: "var(--space-4)" } as const;
const row = { display: "flex", flexWrap: "wrap", gap: "var(--space-3)", alignItems: "center" } as const;

function clientLabel(c: Client): string {
  return c.datevNumber ? `${c.name} · ${c.datevNumber}` : c.name;
}

/** The word of a state of the axis `duo_sync`, from the registry. */
function word(state: DuoSyncState): string {
  return resolveStatus("duo_sync", state).label;
}

/** Search by name **or** DATEV number: the number sits in the label. */
function ClientPicker({ initial, clients = CLIENTS }: { initial: string | null; clients?: Client[] }) {
  const [value, setValue] = useState<string | null>(initial);
  const options: ComboboxOption[] = clients.map((c) => ({
    value: c.id,
    label: clientLabel(c),
    hint: c.skipReason ?? undefined,
  }));
  return (
    <Combobox
      label="Mandant"
      value={value}
      onChange={setValue}
      options={options}
      placeholder="Name oder DATEV-Mandantennummer"
    />
  );
}

/** One line instead of every step (owner 2026-11-27); the handover is off by default. */
function StepsLine() {
  const all = ACTIVE_STEPS.includes("handover");
  return (
    <p className="lw-ui-hint">
      {all ? "Alle Schritte" : "Alle Schritte, ohne Belegübergabe"} ·{" "}
      <TextButton href="#einstellungen">Schritte ändern</TextButton>
    </p>
  );
}

/** „Zuletzt" with the way to that result (Nachtrag 9: the result no longer stands above the form). */
function LastRun({
  state = "succeeded",
  text = "12 Belege übertragen",
  href = "#view=result",
}: {
  state?: DuoSyncState;
  text?: string;
  href?: string;
}) {
  return (
    <p className="lw-ui-hint" style={row}>
      <span>Zuletzt:</span>
      <Time value={NOW} size="sm" />
      <StatusBadge axis="duo_sync" status={state} />
      <span>{text}</span>
      <TextButton href={href}>Ergebnis ansehen</TextButton>
    </p>
  );
}

function ReadyCard({ children }: { children: ReactNode }) {
  return (
    <Card>
      <CardHead
        title="Abgleichen"
        sub="Holt neue Belege und Kontoumsätze aus DATEV und sortiert gebuchte Belege ein."
      />
      <CardSection>
        <div style={stack}>{children}</div>
      </CardSection>
    </Card>
  );
}

const KEEP_OPEN = (
  <Callout>Lassen Sie diese Seite und das DATEV-Fenster geöffnet, bis der Abgleich fertig ist.</Callout>
);

/** The warning sign of a sentence callout — the tone's sign, never without the word. */
const WARNING_SIGN = <StateIcon state="warning" />;

/* ── Steps of a sync (0265): one helper for every state ──────────────── */

type PhaseExtra = Pick<PhaseProgressItem, "count" | "note" | "issue">;

function phase(key: StepKey, status: PhaseProgressItem["status"], extra: PhaseExtra = {}): PhaseProgressItem {
  return { key, label: STEP_TEXT[key], status, ...extra };
}

const AT_37 = { done: 37, total: 120, unit: "Beleg" };

const PHASES_RUNNING: PhaseProgressItem[] = [
  phase("filing", "done", { note: "4 Belege einsortiert" }),
  phase("fetch", "active", { count: AT_37 }),
  phase("accounts", "pending"),
];

/* The same rows as during the run, in their end state (owner 2026-11-27). */
const PHASES_OK: PhaseProgressItem[] = [
  phase("filing", "done", { note: "4 Belege einsortiert" }),
  phase("fetch", "done", { note: "12 übertragen, 47 schon in Ludwig" }),
  phase("accounts", "done", { note: "2 Konten" }),
];

/** A cancel stands where it happened: `held` for a warning cause, `failed` for an error (0265). */
function phasesCancelled(at: "held" | "failed"): PhaseProgressItem[] {
  return [
    phase("filing", "done", { note: "4 Belege einsortiert" }),
    phase("fetch", at, { count: AT_37 }),
    phase("accounts", "pending", { note: "nicht ausgeführt" }),
  ];
}

/* ── Setup ─────────────────────────────────────────────────────────────── */

function setupSteps(current: "connect" | "check"): RailItem[] {
  return [
    { key: "connect", index: 1, label: "Verbinden", tone: current === "connect" ? "open" : "done", counterText: null, href: null, current: current === "connect" },
    { key: "check", index: 2, label: "Prüfen", tone: "open", counterText: null, href: null, current: current === "check" },
    { key: "done", index: 3, label: "Fertig", tone: "open", counterText: null, href: null },
  ];
}

function TokenField() {
  return (
    <div style={stack}>
      <Field
        label="Token"
        htmlFor="duo-token"
        hint="Das Token erzeugt die Administration in Ludwig. Ein neues Token ersetzt ein gespeichertes."
      >
        <Input id="duo-token" type="password" autoComplete="off" spellCheck={false} />
      </Field>
      <div>
        <Button size="sm">Token speichern</Button>
      </div>
    </div>
  );
}

function ConnectCard({ again }: { again?: boolean }) {
  return (
    <Card>
      <CardHead title="Mit Ludwig verbinden" />
      <CardSection>
        <div style={stack}>
          <p className="lw-ui-text">
            Verbinden Sie das Plugin einmal mit Ihrem Ludwig-Zugang. Ein neuer Tab öffnet sich; dort bestätigen Sie mit
            „Verbinden“.
          </p>
          <div>
            <Button variant="primary">{again ? "Neu verbinden" : "Mit Ludwig verbinden"}</Button>
          </div>
          <Disclosure summary="Token von Hand eintragen" tone="quiet">
            <TokenField />
          </Disclosure>
        </div>
      </CardSection>
    </Card>
  );
}

const A1 = () => (
  <ExtensionShell area="sync">
    <StepRail ariaLabel="Einrichtung" layout="bar" items={setupSteps("connect")} />
    <ConnectCard />
  </ExtensionShell>
);

const A1b = () => (
  <ExtensionShell area="sync">
    <StepRail ariaLabel="Einrichtung" layout="bar" items={setupSteps("connect")} />
    <Card>
      <CardHead title="Mit Ludwig verbinden" />
      <CardSection>
        <div style={stack}>
          <Spinner label="Warten auf Ihre Bestätigung in Ludwig …" />
          <p className="lw-ui-text">
            Bitte bestätigen Sie im Ludwig-Tab mit „Verbinden“. Der Tab schließt sich danach von selbst, und es geht hier
            weiter.
          </p>
          <div style={row}>
            <Button>Ludwig-Tab zeigen</Button>
            <Button variant="tertiary">Erneut verbinden</Button>
          </div>
          <p className="lw-ui-hint">
            Den Anmeldelink in einem anderen Browser geöffnet? Dann klicken Sie hier auf „Erneut verbinden“.
          </p>
        </div>
      </CardSection>
    </Card>
  </ExtensionShell>
);

/** C6 while it runs: every point in its place, the running ones with the spinner (0270). */
const CHECKING: CheckItem[] = READINESS.filter((p) => p.code !== "BP-07").map((p): CheckItem => {
  const done: Record<string, string> = {
    "BP-01": "Version 0.11.0 ist aktuell.",
    "BP-02": "Ludwig antwortet.",
    "BP-03": "Verbunden als Anna Berger.",
    "BP-04": "12 Mandanten, 10 mit DATEV-Mandantennummer.",
    "BP-09": "Vom Server geladen.",
    "BP-10": "Diese Seite ist die einzige.",
  };
  const reason = done[p.code];
  return reason
    ? { code: p.code, question: p.question, reason, state: "green" }
    : { code: p.code, question: p.question, reason: "", state: "running" };
});

const A1c = () => (
  <ExtensionShell area="sync">
    <StepRail ariaLabel="Einrichtung" layout="bar" items={setupSteps("check")} />
    <Card>
      <CardHead title="Alles bereit?" sub="Wird geprüft · 6 von 9 Punkten fertig" />
      <CheckItems items={CHECKING} live />
      <CardSection>
        <div style={row}>
          <Button variant="primary" disabled>
            Weiter zum Abgleich
          </Button>
          <span className="lw-ui-hint">Möglich, sobald kein Punkt einen Fehler zeigt.</span>
        </div>
      </CardSection>
    </Card>
  </ExtensionShell>
);

const A2 = () => (
  <ExtensionShell area="sync" mark="dot">
    <Callout tone="warning">
      <strong>Verbindung abgelaufen.</strong> Eine Verbindung gilt 365 Tage; diese endete am 26.11.2026. Verbinden Sie
      das Plugin neu, Ihre Einstellungen bleiben erhalten.
    </Callout>
    <ConnectCard again />
  </ExtensionShell>
);

const A3 = () => (
  <ExtensionShell area="sync" mark="alarm">
    <ProblemCard
      resolution="user"
      title="Ludwig DUO-Connect ist zu alt."
      cause="Installiert ist Version 0.10.1, Ludwig verlangt mindestens 0.11.0. Bis dahin ist der Abgleich gesperrt."
      step="Die Erweiterung aktualisiert sich meist von selbst; sonst öffnen Sie die Erweiterungen des Browsers und wählen „Aktualisieren“."
      action={<Button variant="primary" size="sm">Anleitung öffnen</Button>}
    />
  </ExtensionShell>
);

/* ── Ready ─────────────────────────────────────────────────────────────── */

/** After deselecting, the button counts the ticked clients instead of „Alle" (Simon 2026-12-07). */
function startLabel(choice: "one" | "all", ticked: number, deselected: number): string {
  if (choice === "one") return "Mandant abgleichen";
  if (deselected === 0) return "Alle Mandanten abgleichen";
  return ticked === 1 ? "1 Mandant abgleichen" : `${ticked} Mandanten abgleichen`;
}

/**
 * A4–A6, A14 (owner 2026-11-27): the choice is always in sight — „Ein Mandant"
 * with the search under it, or „Alle Mandanten" with the count and the list.
 * The button names what the choice will do.
 */
function ReadyChoice({
  initial,
  client = "c01",
  clients = CLIENTS,
  extra,
  blocked,
  last = <LastRun />,
  listHref,
  deselected = 0,
}: {
  initial: "one" | "all";
  client?: string;
  clients?: Client[];
  /** Under the choice of one client: the cut-off question (A4b). */
  extra?: ReactNode;
  /** In place of the button: what stops the start (A14). */
  blocked?: ReactNode;
  last?: ReactNode;
  /** The list before the batch is a view of its own (Nachtrag 9). */
  listHref?: string;
  /** Clients deselected in the list, for the count after coming back. */
  deselected?: number;
}) {
  const [choice, setChoice] = useState<"one" | "all">(initial);
  const runnable = clients.filter((c) => !c.skipReason).length;
  return (
    <ExtensionShell area="sync" mark={blocked ? "alarm" : undefined}>
      <ReadyCard>
        <RadioGroup
          name="duo-scope"
          label="Abgleich für"
          value={choice}
          onChange={(v) => setChoice(v === "all" ? "all" : "one")}
          options={[
            { value: "one", label: "Ein Mandant" },
            {
              value: "all",
              label: `Alle Mandanten (${clients.length})`,
              hint:
                deselected > 0
                  ? `${runnable - deselected} von ${runnable} werden abgeglichen · ${clients.length - runnable} übersprungen`
                  : `${runnable} werden abgeglichen · ${clients.length - runnable} übersprungen`,
            },
          ]}
          underChecked={
            choice === "one" ? (
              <div style={stack}>
                <ClientPicker initial={client} clients={clients} />
                {extra}
              </div>
            ) : (
              <TextButton href={listHref ?? "#view=list"}>Liste ansehen und einzelne abwählen</TextButton>
            )
          }
        />
        <StepsLine />
        {blocked ?? (
          <div>
            <Button variant="primary">{startLabel(choice, runnable - deselected, deselected)}</Button>
          </div>
        )}
        {last}
      </ReadyCard>
    </ExtensionShell>
  );
}

const A4 = () => <ReadyChoice initial="one" />;

function A4bBody() {
  const [from, setFrom] = useState<string | null>("2026-07-01");
  return (
    <ReadyChoice
      initial="one"
      client="c10"
      extra={
        <Field
          label="Belege übernehmen ab"
          htmlFor="duo-cutoff"
          hint="Erster Belegabruf für diesen Mandanten. Ältere Belege bleiben in DATEV. Die Frage kommt je Mandant nur einmal."
        >
          <DateField id="duo-cutoff" value={from} onChange={setFrom} max="2026-11-27" />
        </Field>
      }
      last={<p className="lw-ui-hint">Noch kein Abgleich für Hotel Seeblick Betriebs-GmbH.</p>}
    />
  );
}

/** A6: the clients of the batch; deselecting holds for this batch only. */
function OverviewTable({ clients }: { clients: Client[] }) {
  const [off, setOff] = useState<ReadonlySet<string>>(new Set());
  const [query, setQuery] = useState("");
  const many = clients.length > 20;
  const match = (c: Client) =>
    !query || c.name.toLowerCase().includes(query.toLowerCase()) || (c.datevNumber ?? "").includes(query);
  const runnable = clients.filter((c) => !c.skipReason);
  const skipped = clients.filter((c) => c.skipReason);
  const shown = runnable.filter(match);
  const on = runnable.length - off.size;
  const toggle = (id: string, checked: boolean) =>
    setOff((prev) => {
      const next = new Set(prev);
      if (checked) next.delete(id);
      else next.add(id);
      return next;
    });
  return (
    <div style={stack}>
      {many ? (
        <SearchInput placeholder="Mandant oder DATEV-Mandantennummer suchen" value={query} onChange={setQuery} />
      ) : null}
      <Table
        cols="var(--space-6) minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1.3fr)"
        priority={["primary", "primary", "meta", "meta"]}
        sections={[
          {
            key: "skipped",
            children: (
              <>
                <GroupRow>Werden übersprungen ({skipped.length})</GroupRow>
                {skipped.filter(match).map((c) => (
                  <Row key={c.id}>
                    <span />
                    <span>{c.name}</span>
                    <td colSpan={2}>{c.skipReason}</td>
                  </Row>
                ))}
              </>
            ),
          },
        ]}
      >
        <HeadRow>
          <SelectCell
            checked={off.size === 0}
            onChange={(checked) => setOff(checked ? new Set() : new Set(runnable.map((c) => c.id)))}
            label={`Alle ${runnable.length} auswählen`}
          />
          <span>Mandant</span>
          <span>Letzter Abgleich</span>
          <span>Abrufzeitraum</span>
        </HeadRow>
        <GroupRow>
          Werden abgeglichen ({on} von {runnable.length})
        </GroupRow>
        {shown.map((c) => (
          <Row key={c.id}>
            <SelectCell checked={!off.has(c.id)} onChange={(v) => toggle(c.id, v)} label={`${c.name} abgleichen`} />
            <span>{clientLabel(c)}</span>
            <span>{c.lastSync ? <Time value={c.lastSync} format="date" /> : "noch nie"}</span>
            <span>
              <DateRange from={c.from} to={c.to} />
            </span>
          </Row>
        ))}
      </Table>
    </div>
  );
}

/* ── Running ───────────────────────────────────────────────────────────── */

function RunningCard({ title, extra, children }: { title: string; extra?: ReactNode; children: ReactNode }) {
  return (
    <Card>
      <CardHead
        title={title}
        sub={
          <>
            Gestartet <Time value="2026-11-27T09:11:00+01:00" format="time" size="sm" />
          </>
        }
        actions={
          <Button variant="tertiary" size="sm">
            Abgleich abbrechen
          </Button>
        }
      />
      <CardSection>
        <div style={stack}>
          {extra}
          {children}
        </div>
      </CardSection>
    </Card>
  );
}

const A7 = () => (
  <ExtensionShell area="sync" mark="dot">
    {KEEP_OPEN}
    <RunningCard title="Musterfirma GmbH wird abgeglichen">
      <PhaseProgress phases={PHASES_RUNNING} label="Abgleich Musterfirma GmbH" />
    </RunningCard>
  </ExtensionShell>
);

const A7b = () => (
  <ExtensionShell area="sync" mark="dot">
    {KEEP_OPEN}
    <RunningCard
      title="Hotel Seeblick Betriebs-GmbH wird abgeglichen"
      extra={
        <StatusCallout
          layout="sentence"
          kicker="Erster Belegabruf für Hotel Seeblick Betriebs-GmbH."
          title="In DATEV liegen 214 Belege seit dem 01.07.2026, 38 kennt Ludwig schon, 176 werden übertragen. Das dauert einige Minuten."
          actions={<TextButton>Belegabruf abbrechen</TextButton>}
        />
      }
    >
      <PhaseProgress
        label="Abgleich Hotel Seeblick Betriebs-GmbH"
        phases={[
          phase("filing", "done", { note: "nichts einzusortieren" }),
          phase("fetch", "active", { count: { done: 12, total: 176, unit: "Beleg" } }),
          phase("accounts", "pending"),
        ]}
      />
    </RunningCard>
  </ExtensionShell>
);

const A9 = () => (
  <ExtensionShell area="sync" mark="dot">
    <StatusCallout
      layout="sentence"
      tone="warning"
      icon={WARNING_SIGN}
      kicker="Bitte melden Sie sich bei DATEV an."
      title="Der Abgleich wartet, bis die Anmeldung im DATEV-Fenster abgeschlossen ist, und läuft dann von selbst weiter."
      actions={<Button size="sm">DATEV-Fenster zeigen</Button>}
    />
    <RunningCard title="Musterfirma GmbH wird abgeglichen">
      <PhaseProgress
        label="Abgleich Musterfirma GmbH"
        phases={[
          phase("filing", "held", { note: "wartet auf Anmeldung" }),
          phase("fetch", "pending"),
          phase("accounts", "pending"),
        ]}
      />
    </RunningCard>
  </ExtensionShell>
);

/* ── Batch ─────────────────────────────────────────────────────────────── */

const PROBLEM_STATES: DuoSyncState[] = ["succeeded_with_issues", "cancelled"];
const ENDED: DuoSyncState[] = ["succeeded", "succeeded_with_issues", "cancelled"];

/** The count line (0272): fixed order, problems first; a 0 stays in its place, grey and not choosable. */
const COUNT_ORDER: DuoSyncState[] = ["succeeded_with_issues", "cancelled", "running", "queued", "succeeded", "skipped"];

const BATCH_LINK_COLS = "minmax(0, 1.5fr) minmax(0, 0.9fr) minmax(0, 1.4fr) var(--space-6)";

/** Nachtrag 9: the whole row of an ended sync leads into the client's result; the others lead nowhere. */
function BatchLinkRow({ r, href }: { r: BatchRow; href?: string }) {
  return (
    <Row href={href}>
      <span>{r.client.name}</span>
      <span>
        <StatusBadge axis="duo_sync" status={r.state} info={false} />
      </span>
      <span>{r.summary}</span>
      <td className="v2num">
        {href ? (
          <span style={{ display: "flex", justifyContent: "flex-end" }}>
            <ActionIcon action="forward" />
          </span>
        ) : null}
      </td>
    </Row>
  );
}

/**
 * A8/A13 (owner 2026-11-27): the count line over the list — every state with
 * its number, each a filter — then the group „Mit Problemen", then „Alle
 * übrigen" in their fixed order. A client changes group once, when its sync
 * ends with a problem: an event, not a jump. `ended`: the rest folded with its
 * count. A row of an ended sync leads into that client's result (Nachtrag 9).
 */
function BatchTable({
  rows,
  ended,
  rowHref,
}: {
  rows: BatchRow[];
  ended?: boolean;
  /** Where a row leads: the client's result (Nachtrag 9); none for waiting, running, skipped. */
  rowHref: (r: BatchRow) => string | undefined;
}) {
  const [filter, setFilter] = useState<string>("all");
  const [restOpen, setRestOpen] = useState(!ended);
  const options: ChipOption[] = [
    { key: "all", label: "Alle", count: rows.length },
    ...COUNT_ORDER.map((s): ChipOption => {
      const count = rows.filter((r) => r.state === s).length;
      return { key: s, label: word(s), count, disabled: count === 0 && filter !== s };
    }),
  ];
  const shown = filter === "all" ? rows : rows.filter((r) => r.state === filter);
  const problems = shown.filter((r) => PROBLEM_STATES.includes(r.state));
  const rest = shown.filter((r) => !PROBLEM_STATES.includes(r.state));
  const view = (r: BatchRow) => <BatchLinkRow key={r.client.id} r={r} href={rowHref(r)} />;
  return (
    <>
    {/* Above the card, never in it (FilterChips @when) — 0272 acceptance H7. */}
    <FilterChips label="Stand" options={options} active={filter} onPick={setFilter} />
    <Card>
      <CardHead title="Mandanten" sub={`${shown.length} von ${rows.length}`} />
      <Table
        cols={BATCH_LINK_COLS}
        priority={["primary", "primary", "meta", "meta"]}
        sections={[
          {
            key: "issues",
            children:
              problems.length > 0 ? (
                <>
                  <GroupRow>Mit Problemen · {problems.length}</GroupRow>
                  {problems.map((r) => view(r))}
                </>
              ) : null,
          },
          {
            key: "rest",
            children:
              rest.length > 0 ? (
                <>
                  <GroupRow>
                    <TextButton
                      icon={<ActionIcon action={restOpen ? "expand" : "collapse"} />}
                      onClick={() => setRestOpen(!restOpen)}
                      aria-expanded={restOpen}
                    >
                      {problems.length > 0 ? "Alle übrigen" : "Mandanten"} · {rest.length}
                    </TextButton>
                  </GroupRow>
                  {restOpen ? rest.map((r) => view(r)) : null}
                </>
              ) : null,
          },
        ]}
      >
        <HeadRow>
          <span>Mandant</span>
          <span>
            Stand <StatusInfoButton axis="duo_sync" />
          </span>
          <span>Ergebnis</span>
          <span />
        </HeadRow>
      </Table>
    </Card>
    </>
  );
}

/** EA-13: the head counts whom it syncs once that is fewer than all (deselected, or „Übrige Mandanten abgleichen"). */
function batchTitle(count?: number): string {
  if (count === undefined) return "Alle Mandanten werden abgeglichen";
  return count === 1 ? "1 Mandant wird abgeglichen" : `${count} Mandanten werden abgeglichen`;
}

function BatchHead({
  done,
  total,
  skipped,
  stopping,
  count,
}: {
  done: number;
  total: number;
  skipped: number;
  stopping?: boolean;
  count?: number;
}) {
  return (
    <Card>
      <CardHead
        title={batchTitle(count)}
        sub={`${skipped} übersprungen`}
        actions={
          stopping ? null : (
            <Button variant="tertiary" size="sm">
              Durchgang anhalten
            </Button>
          )
        }
      />
      <CardSection>
        <Progress done={done} total={total} label={`Mandant ${done + 1} von ${total}`} />
      </CardSection>
    </Card>
  );
}

function NowBlock({ name }: { name: string }) {
  return (
    <Card>
      <CardHead title={`Jetzt: ${name}`} headingLevel={3} />
      <CardSection>
        <PhaseProgress phases={PHASES_RUNNING} label={`Abgleich ${name}`} />
      </CardSection>
    </Card>
  );
}

/** `partial`: the batch runs over fewer than all (deselected, or „Übrige Mandanten abgleichen") — the head counts (EA-13). */
function BatchRunning({ rows, stopping, partial }: { rows: BatchRow[]; stopping?: boolean; partial?: boolean }) {
  const runnable = rows.filter((r) => r.state !== "skipped");
  const done = runnable.filter((r) => r.state !== "queued" && r.state !== "running").length;
  const current = rows.find((r) => r.state === "running");
  const waiting = runnable.filter((r) => r.state === "queued").length;
  return (
    <ExtensionShell area="sync" mark="dot">
      {KEEP_OPEN}
      {stopping ? (
        <StatusCallout
          layout="sentence"
          kicker="Wird angehalten."
          title={`${current?.client.name ?? "Der laufende Mandant"} wird noch fertig abgeglichen, die übrigen ${waiting} werden übersprungen.`}
          actions={<Button size="sm">Doch weitermachen</Button>}
        />
      ) : null}
      <BatchHead
        done={done}
        total={runnable.length}
        skipped={rows.length - runnable.length}
        stopping={stopping}
        count={partial ? runnable.length : undefined}
      />
      {current ? <NowBlock name={current.client.name} /> : null}
      <BatchTable rows={rows} rowHref={(r) => (ENDED.includes(r.state) ? "#view=client" : undefined)} />
    </ExtensionShell>
  );
}

/* ── Results ───────────────────────────────────────────────────────────── */

function ResultHead({ name }: { name: string }) {
  return (
    <CardHead
      title={`Ergebnis · ${name}`}
      sub={
        <>
          <Time value={NOW} size="sm" /> · Abrufzeitraum 13.11.2026 bis 27.11.2026, von Ludwig bestimmt
        </>
      }
    />
  );
}

function ResultTable() {
  return (
    <Table cols="minmax(0, 0.7fr) minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1.4fr)" priority={["meta", "primary", "primary", "meta"]}>
      <HeadRow>
        <span>Art</span>
        <span>Bezeichnung</span>
        <span>Stand</span>
        <span>Angaben</span>
      </HeadRow>
      {RESULT_ROWS.map((r) => (
        <Row key={r.title}>
          <span>{r.kind}</span>
          <span>{r.title}</span>
          <span>
            <Badge tone={r.tone}>{r.status}</Badge>
          </span>
          <span>{r.detail}</span>
        </Row>
      ))}
    </Table>
  );
}

const A14 = () => (
  <ReadyChoice
    initial="one"
    client="c11"
    last={null}
    blocked={
      <ProblemCard
        resolution="user"
        context="Ingenieurbüro Brandt"
        title="Mandant ohne DATEV-Mandantennummer."
        cause="In Ludwig fehlt für Ingenieurbüro Brandt die DATEV-Mandantennummer; ohne sie findet das Plugin den Mandanten in DATEV nicht."
        step="Tragen Sie die Nummer in Ludwig ein und gleichen Sie dann ab."
        action={
          <>
            <Button size="sm" icon={<ActionIcon action="external" />}>
              In Ludwig öffnen
            </Button>
            <TextButton href="#einstellungen">Alle Prüfpunkte ansehen</TextButton>
          </>
        }
      />
    }
  />
);

/* ── Single views (owner 2026-12-07, Nachtrag 9) ─────────────────────────
 * Simon 2026-12-07: one thing per view. The overview chooses and starts; the
 * result replaces „Läuft" without the form under it; whatever answers „what
 * exactly happened" is a view of its own. Every view below the overview has
 * its way back top left, naming its target (V14) — the form of B4 „Zurück zum
 * Verlauf". The view sits in the URL hash, so the browser's back works too.
 */

/** Hash targets of the views; static tiles get plain anchors, the flow story follows them. */
interface Ways {
  overview: string;
  list: string;
  result: string;
  course: string;
  detail: string;
  log: string;
  batch: string;
  client: string;
}

const WAYS: Ways = {
  overview: "#view=overview",
  list: "#view=list",
  result: "#view=result",
  course: "#view=course",
  detail: "#view=detail",
  log: "#view=log",
  batch: "#view=batch",
  client: "#view=client",
};

/** The way back, top left of every view below the overview; the label names the target (V14), never „Zurück" alone. */
function BackTo({ href, children }: { href: string; children: string }) {
  return (
    <div>
      <TextButton href={href} icon={<ActionIcon action="back" />}>
        {children}
      </TextButton>
    </div>
  );
}

interface WayIn {
  key: string;
  label: ReactNode;
  /** Right of the label: a count, a short note. */
  meta?: ReactNode;
  href: string;
}

/** Rows that lead into a view of their own: the whole row is the link (`Row href`), the chevron says so. */
function WaysIn({ ways }: { ways: WayIn[] }) {
  return (
    // One cell: label, count and chevron stay on one line at 390 px too (L1 would stack two cells).
    <Table cols="minmax(0, 1fr)" priority={["primary"]}>
      {ways.map((w) => (
        <Row key={w.key} href={w.href}>
          <span style={{ ...row, justifyContent: "space-between", flexWrap: "nowrap" }}>
            <span>{w.label}</span>{" "}
            <span className="v2num" style={{ ...row, flexWrap: "nowrap", color: "var(--color-text)" }}>
              {w.meta}
              <ActionIcon action="forward" />
            </span>
          </span>
        </Row>
      ))}
    </Table>
  );
}

/** A4 after a sync with problems: „Ergebnis ansehen" leads back to it. */
function A4ProblemsView({ ways }: { ways: Ways }) {
  return <ReadyChoice initial="one" last={<LastRun state="succeeded_with_issues" text="1 Beleg nicht übertragen" href={ways.result} />} />;
}

/** A5 with the list as a view of its own instead of the fold; `deselected` shows the count after coming back. */
function A5View({ ways, deselected = 0 }: { ways: Ways; deselected?: number }) {
  return <ReadyChoice initial="all" listHref={ways.list} deselected={deselected} />;
}

/** A6, the list before the batch, as a view: back to the overview; deselecting holds at once and for this batch only (DU-05). */
function A6View({ ways, clients = CLIENTS }: { ways: Ways; clients?: Client[] }) {
  const runnable = clients.filter((c) => !c.skipReason).length;
  return (
    <ExtensionShell area="sync">
      <BackTo href={ways.overview}>Zurück zur Übersicht</BackTo>
      <Card>
        <CardHead
          title="Liste vor dem Durchgang"
          sub={`${runnable} werden abgeglichen · ${clients.length - runnable} übersprungen`}
        />
        <CardSection>
          <div style={stack}>
            <OverviewTable clients={clients} />
            <p className="lw-ui-hint">Die Abwahl gilt nur für diesen Durchgang.</p>
          </div>
        </CardSection>
      </Card>
    </ExtensionShell>
  );
}

/* Texts of the cards: Nachtrag 7, by code. */

const NOT_PDF_TECH = "document_not_pdf · Schritt Neue Belege aus DATEV holen\nBeleg 2026-0419: Content-Type text/html statt application/pdf";

/** The full card, one view further („Ablauf und Ursache"): cause and technical text live here, not on the result. */
function NotPdfCard({ count = 1 }: { count?: number }) {
  return (
    <ProblemCard
      resolution="support"
      context={STEP_TEXT.fetch}
      title="Beleg-Datei nicht abrufbar."
      cause={
        count === 1
          ? "DATEV liefert für einen Beleg keine Datei, die Ludwig übernehmen kann."
          : `DATEV liefert für ${count} Belege keine Datei, die Ludwig übernehmen kann.`
      }
      step={
        count === 1
          ? "Sehen Sie sich den Beleg in DATEV an. Betrifft es mehrere Belege, schreiben Sie dem Ludwig-Support."
          : "Sehen Sie sich die Belege in DATEV an und schreiben Sie dem Ludwig-Support."
      }
      technical={NOT_PDF_TECH}
    />
  );
}

const ACCOUNT_UNKNOWN = (
  <ProblemCard
    level="warning"
    resolution="support"
    context={STEP_TEXT.accounts}
    title="Ludwig kennt dieses Konto noch nicht."
    cause="Das Bankkonto aus DATEV ist in Ludwig noch keinem Zahlungskonto des Mandanten zugeordnet."
    step="Der Ludwig-Support ordnet es zu; danach holt der nächste Abgleich die Kontoumsätze."
    technical={"account_unknown · Schritt Kontoumsätze aus DATEV holen\nIBAN DE02 1203 0000 0000 2020 51 ohne Zahlungskonto in Ludwig"}
  />
);

const ELEMENT_MISSING = (
  <ProblemCard
    resolution="support"
    context={STEP_TEXT.fetch}
    title="DATEV sieht anders aus als erwartet."
    cause="Ein Teil der DATEV-Oberfläche, den der Abgleich braucht, wurde nicht gefunden."
    step="Gleichen Sie erneut ab. Tritt es wieder auf, schreiben Sie dem Ludwig-Support."
    technical={"duo_element_missing · Schritt Neue Belege aus DATEV holen\nElement „Export starten“ nach 30 s nicht gefunden (Seite Belegübersicht)"}
  />
);

const PHASES_ONE_ISSUE: PhaseProgressItem[] = [
  phase("filing", "done", { note: "4 Belege einsortiert" }),
  phase("fetch", "done", { issue: "11 übertragen, 1 nicht übertragen" }),
  phase("accounts", "done", { note: "2 Konten" }),
];

const PHASES_TWO_ISSUES: PhaseProgressItem[] = [
  phase("filing", "done", { note: "4 Belege einsortiert" }),
  phase("fetch", "done", { issue: "11 übertragen, 1 nicht übertragen" }),
  phase("accounts", "done", { issue: "1 von 2 Konten" }),
];

/**
 * The buttons of a result (Simon 2026-12-07): the one next step primary, then
 * „Zurück zur Übersicht" as a real button for whoever wants another sync; the
 * hint under the row.
 */
function NextStep({ main, hint, overview }: { main: ReactNode; hint?: string; overview: string }) {
  return (
    <div style={{ display: "grid", gap: "var(--space-2)" }}>
      <div style={row}>
        {main}
        <Button href={overview}>Zurück zur Übersicht</Button>
      </div>
      {hint ? <p className="lw-ui-hint">{hint}</p> : null}
    </div>
  );
}

const MAIL_HINT =
  "Ihr E-Mail-Programm öffnet sich mit allen Angaben. Das Protokoll wird dabei heruntergeladen — hängen Sie die Datei an.";

/** Next step of the way out `support`: report it, by mail or by copying the facts. */
const REPORT = (
  <>
    <Button variant="primary">E-Mail an den Support</Button>
    <CopyTextButton text={supportFacts("document_not_pdf", "Neue Belege aus DATEV holen")} label="Angaben kopieren" size="md" />
  </>
);

/** A10: success at a glance — the sign and frame of `success`, the way into Ludwig primary. */
function A10View({ ways }: { ways: Ways }) {
  return (
    <ExtensionShell area="sync">
      <BackTo href={ways.overview}>Zurück zur Übersicht</BackTo>
      <Card>
        <ResultHead name="Musterfirma GmbH" />
        <CardSection>
          <div style={stack}>
            <StatusCallout
              layout="sentence"
              tone="success"
              icon={<StateIcon state="done" />}
              kicker={`${word("succeeded")}.`}
              title="12 Belege übertragen, Kontoumsätze von 2 Konten geholt."
              actions={
                <NextStep
                  overview={ways.overview}
                  main={
                    <Button variant="primary" href="#ludwig" target="_blank" icon={<ActionIcon action="external" />}>
                      Belege in Ludwig ansehen
                    </Button>
                  }
                />
              }
            />
            <PhaseProgress phases={PHASES_OK} label="Abgleich Musterfirma GmbH" />
          </div>
        </CardSection>
        <WaysIn
          ways={[
            { key: "detail", label: "Ergebnis im Einzelnen", meta: RESULT_ROWS.length, href: ways.detail },
            { key: "log", label: "Protokoll und Hilfe vom Support", meta: LOG.length, href: ways.log },
          ]}
        />
      </Card>
    </ExtensionShell>
  );
}

/**
 * A11, A12: an error result shows the state and one next step —
 * nothing else at first sight (Simon 2026-12-07). Steps, cause, technical
 * text, the detail and the log sit one view further, „Ablauf und Ursache".
 */
function IssueView({
  back,
  name = "Musterfirma GmbH",
  state,
  sentence,
  main,
  hint,
  ways,
}: {
  back: { href: string; label: string };
  name?: string;
  state: DuoSyncState;
  /** The card's „what" and its next step, as one sentence after the state word. */
  sentence: string;
  main: ReactNode;
  hint?: string;
  ways: Ways;
}) {
  return (
    <ExtensionShell area="sync" mark="dot">
      <BackTo href={back.href}>{back.label}</BackTo>
      <Card>
        <ResultHead name={name} />
        <CardSection>
          <StatusCallout
            layout="sentence"
            tone="warning"
            icon={WARNING_SIGN}
            kicker={`${word(state)}.`}
            title={sentence}
            actions={<NextStep main={main} hint={hint} overview={ways.overview} />}
          />
        </CardSection>
        <WaysIn ways={[{ key: "course", label: "Ablauf und Ursache", meta: "Schritte, Protokoll", href: ways.course }]} />
      </Card>
    </ExtensionShell>
  );
}

const A11View = ({ ways }: { ways: Ways }) => (
  <IssueView
    back={{ href: ways.overview, label: "Zurück zur Übersicht" }}
    state="succeeded_with_issues"
    sentence="Beleg-Datei nicht abrufbar. Schreiben Sie dem Ludwig-Support."
    main={REPORT}
    hint={MAIL_HINT}
    ways={ways}
  />
);

const A11bView = ({ ways }: { ways: Ways }) => (
  <IssueView
    back={{ href: ways.overview, label: "Zurück zur Übersicht" }}
    state="succeeded_with_issues"
    sentence="2 Probleme. Schreiben Sie dem Ludwig-Support."
    main={REPORT}
    hint={MAIL_HINT}
    ways={ways}
  />
);

const A12aView = ({ ways }: { ways: Ways }) => (
  <IssueView
    back={{ href: ways.overview, label: "Zurück zur Übersicht" }}
    state="cancelled"
    sentence="DATEV sieht anders aus als erwartet. Schreiben Sie dem Ludwig-Support."
    main={REPORT}
    hint={MAIL_HINT}
    ways={ways}
  />
);

/** Way out `user`: the card's own button is the next step (Nachtrag 7). */
const A12bView = ({ ways }: { ways: Ways }) => (
  <IssueView
    back={{ href: ways.overview, label: "Zurück zur Übersicht" }}
    state="cancelled"
    sentence="Bei DATEV abgemeldet. Melden Sie sich in DATEV neu an (SmartCard oder SmartLogin) und gleichen Sie erneut ab."
    main={<Button variant="primary">DATEV öffnen</Button>}
    ways={ways}
  />
);

/** Way out `retry`: try again. */
const A12cView = ({ ways }: { ways: Ways }) => (
  <IssueView
    back={{ href: ways.overview, label: "Zurück zur Übersicht" }}
    state="cancelled"
    sentence="Ludwig ist gerade nicht erreichbar. Gleichen Sie in einigen Minuten erneut ab."
    main={<Button variant="primary">Erneut versuchen</Button>}
    hint="Ein neuer Versuch überträgt nichts doppelt."
    ways={ways}
  />
);

function SubHead({ title }: { title: string }) {
  return (
    <CardHead
      title={title}
      sub={
        <>
          <Time value={NOW} size="sm" /> · Abrufzeitraum 13.11.2026 bis 27.11.2026
        </>
      }
    />
  );
}

/** One view further: what ran, where it stopped, the full cards — and from here the detail and the log. */
function CourseView({
  ways,
  name = "Musterfirma GmbH",
  sentence,
  phases,
  problems,
}: {
  ways: Ways;
  name?: string;
  sentence: string;
  phases: PhaseProgressItem[];
  problems: ReactNode;
}) {
  return (
    <ExtensionShell area="sync" mark="dot">
      <BackTo href={ways.result}>Zurück zum Ergebnis</BackTo>
      <Card>
        <SubHead title={`Ablauf und Ursache · ${name}`} />
        <CardSection>
          <div style={stack}>
            <p className="lw-ui-text">{sentence}</p>
            <PhaseProgress phases={phases} label={`Abgleich ${name}`} />
            {problems}
          </div>
        </CardSection>
        <WaysIn
          ways={[
            { key: "detail", label: "Ergebnis im Einzelnen", meta: RESULT_ROWS.length, href: ways.detail },
            { key: "log", label: "Protokoll und Hilfe vom Support", meta: LOG.length, href: ways.log },
          ]}
        />
      </Card>
    </ExtensionShell>
  );
}

const A15View = ({ ways }: { ways: Ways }) => (
  <CourseView
    ways={ways}
    sentence="11 Belege übertragen, 1 Beleg nicht übertragen, Kontoumsätze von 2 Konten geholt."
    phases={PHASES_ONE_ISSUE}
    problems={<NotPdfCard />}
  />
);

const A15bView = ({ ways }: { ways: Ways }) => (
  <CourseView
    ways={ways}
    sentence="11 Belege übertragen, 1 Beleg nicht übertragen, Kontoumsätze von 1 Konto geholt."
    phases={PHASES_TWO_ISSUES}
    problems={
      <>
        <NotPdfCard />
        {ACCOUNT_UNKNOWN}
      </>
    }
  />
);

const A15cView = ({ ways }: { ways: Ways }) => (
  <CourseView
    ways={ways}
    sentence="Stehen geblieben bei „Neue Belege aus DATEV holen“, Beleg 37 von 120."
    phases={phasesCancelled("failed")}
    problems={ELEMENT_MISSING}
  />
);

/** Detail and log are reached from the result (success) or from „Ablauf und Ursache" (error). */
type From = { href: string; label: string };

const DetailView = ({ back }: { back: From }) => (
  <ExtensionShell area="sync" mark="dot">
    <BackTo href={back.href}>{back.label}</BackTo>
    <Card>
      <SubHead title="Ergebnis im Einzelnen · Musterfirma GmbH" />
      <ResultTable />
    </Card>
  </ExtensionShell>
);

/** The same form as B4 in the history (U9): the support block above, the log below. */
const LogView = ({ back }: { back: From }) => (
  <ExtensionShell area="sync" mark="dot">
    <BackTo href={back.href}>{back.label}</BackTo>
    <SupportHelp facts={supportFacts("document_not_pdf", "Neue Belege aus DATEV holen")} />
    <Card>
      <SubHead title="Protokoll · Musterfirma GmbH" />
      {/* Straight in the card: inside a section the 720 px column drops under the 640 px of L1. */}
      <LogList entries={LOG} order="oldest" />
    </Card>
  </ExtensionShell>
);

/** A13: the sentence, the count line, and rows that lead into each client's result. */
const A13View = ({ ways }: { ways: Ways }) => (
  <ExtensionShell area="sync" mark="dot">
    <BackTo href={ways.overview}>Zurück zur Übersicht</BackTo>
    <Card>
      <CardHead title="Ergebnis · Alle Mandanten" sub={<Time value={NOW} size="sm" />} />
      <CardSection>
        <StatusCallout
          layout="sentence"
          tone="warning"
          icon={WARNING_SIGN}
          kicker="Durchgang fertig mit Problemen."
          title="10 Mandanten abgeglichen, davon 1 mit Problemen; 2 übersprungen."
          actions={<Button href={ways.overview}>Zurück zur Übersicht</Button>}
        />
      </CardSection>
    </Card>
    <BatchTable rows={BATCH_DONE} ended rowHref={(r) => (ENDED.includes(r.state) ? ways.client : undefined)} />
  </ExtensionShell>
);

/** A client's result opened from the batch: the same view, the way back names the batch. */
const A13bView = ({ ways }: { ways: Ways }) => (
  <IssueView
    back={{ href: ways.batch, label: "Zurück zum Durchgang" }}
    name="Bäckerei Schneider e.K."
    state="succeeded_with_issues"
    sentence="Beleg-Datei nicht abrufbar. Schreiben Sie dem Ludwig-Support."
    main={REPORT}
    hint={MAIL_HINT}
    ways={ways}
  />
);

/** Click through the views; the hash carries the view, so the browser's back works as well. */
function Flow({ start }: { start: "overview" | "batch" }) {
  const { params, href } = useHash(`view=${start}`, true);
  const ways: Ways = {
    overview: href({ view: "overview" }),
    list: href({ view: "list" }),
    result: href({ view: "result" }),
    course: href({ view: "course" }),
    detail: href({ view: "detail" }),
    log: href({ view: "log" }),
    batch: href({ view: "batch" }),
    client: href({ view: "client" }),
  };
  const toCourse: From = { href: ways.course, label: "Zurück zu Ablauf und Ursache" };
  // A tab link („#abgleich") drops the view: the tab leads to the overview.
  const view = params.get("view") ?? "overview";
  const screens: Record<string, ReactNode> = {
    overview: <A4ProblemsView ways={ways} />,
    list: <A6View ways={ways} />,
    result: <A11View ways={ways} />,
    course: <A15View ways={ways} />,
    detail: <DetailView back={toCourse} />,
    log: <LogView back={toCourse} />,
    batch: <A13View ways={ways} />,
    client: <A13bView ways={ways} />,
  };
  return (
    <div style={{ padding: "var(--space-6)", width: "calc(var(--container-narrow) + 2 * var(--space-8))", maxWidth: "100%" }}>
      {screens[view] ?? screens.overview}
    </div>
  );
}

/* ── The states ────────────────────────────────────────────────────────── */

const page = "page" as const;

const SYNC_STATES: StateSpec[] = [
  { id: "A1", title: "Einrichtung · nicht verbunden", uses: "ExtensionShell, StepRail (bar), Card, Button, Disclosure, Field, Input (Passwort)", missing: "", surface: page, render: () => <A1 /> },
  { id: "A1b", title: "Einrichtung · wartet auf Bestätigung", uses: "ExtensionShell, StepRail, Card, Spinner, Button", missing: "", surface: page, render: () => <A1b /> },
  { id: "A1c", title: "Einrichtung · Prüfung läuft", uses: "ExtensionShell, StepRail, Card, CheckItems (live, wird geprüft), Button", missing: "", surface: page, render: () => <A1c /> },
  { id: "A2", title: "Einrichtung · Verbindung abgelaufen", uses: "ExtensionShell, Callout, Card, Button, Disclosure", missing: "", surface: page, render: () => <A2 /> },
  { id: "A3", title: "Plugin zu alt", uses: "ExtensionShell, ProblemCard, Button", missing: "", surface: page, render: () => <A3 /> },
  { id: "A4", title: "Übersicht · ein Mandant", uses: "ExtensionShell, RadioGroup, Combobox, Button, StatusBadge, Time, TextButton („Ergebnis ansehen“)", missing: "", surface: page, render: () => <A4 /> },
  { id: "A4c", title: "Übersicht · nach einem Abgleich mit Problemen", uses: "wie A4", missing: "", surface: page, render: () => <A4ProblemsView ways={WAYS} /> },
  { id: "A4b", title: "Übersicht · Stichtag fragen", uses: "ExtensionShell, RadioGroup, Combobox, Field, DateField, Button", missing: "", surface: page, render: () => <A4bBody /> },
  { id: "A5", title: "Übersicht · alle", uses: "ExtensionShell, RadioGroup, TextButton (zur Liste), Button, StatusBadge", missing: "", surface: page, render: () => <A5View ways={WAYS} /> },
  { id: "A5b", title: "Übersicht · alle, 2 abgewählt", uses: "wie A5; der Knopf zählt die abgehakten (EA-12)", missing: "", surface: page, render: () => <A5View ways={WAYS} deselected={2} /> },
  { id: "A6", title: "Liste vor dem Durchgang", uses: "ExtensionShell, TextButton (zurück), Card, Table, GroupRow, SelectCell, Time, DateRange", missing: "", surface: page, render: () => <A6View ways={WAYS} /> },
  { id: "A7", title: "Läuft · ein Mandant", uses: "ExtensionShell, Callout, Card, PhaseProgress, Button", missing: "", surface: page, render: () => <A7 /> },
  { id: "A7b", title: "Läuft · erster Belegabruf", uses: "ExtensionShell, StatusCallout (Satz), TextButton, PhaseProgress", missing: "", surface: page, render: () => <A7b /> },
  { id: "A8", title: "Läuft · Durchgang", uses: "ExtensionShell, Progress, PhaseProgress, FilterChips (Zählzeile), Table, GroupRow, Row href, StatusBadge", missing: "", surface: page, render: () => <BatchRunning rows={BATCH_RUNNING} /> },
  { id: "A8b", title: "Läuft · Durchgang wird angehalten", uses: "ExtensionShell, StatusCallout (Satz), Button, Progress, PhaseProgress, FilterChips, Table", missing: "", surface: page, render: () => <BatchRunning rows={BATCH_RUNNING} stopping /> },
  { id: "A8c", title: "Läuft · Durchgang über weniger als alle", uses: "wie A8; der Kopf zählt (EA-13)", missing: "", surface: page, render: () => <BatchRunning rows={BATCH_RUNNING} partial /> },
  { id: "A9", title: "Wartet auf DATEV-Anmeldung", uses: "ExtensionShell, StatusCallout (Satz), Button, PhaseProgress (gehalten)", missing: "", surface: page, render: () => <A9 /> },
  { id: "A10", title: "Ergebnis · Fertig", uses: "ExtensionShell, TextButton (zurück), StatusCallout (Satz, success, StateIcon done), Button, PhaseProgress (Endzustand), Row href", missing: "", surface: page, render: () => <A10View ways={WAYS} /> },
  { id: "A11", title: "Ergebnis · Fertig mit Problemen, melden", uses: "ExtensionShell, TextButton (zurück), StatusCallout (Satz), Button, CopyTextButton, Row href", missing: "", surface: page, render: () => <A11View ways={WAYS} /> },
  { id: "A11b", title: "Ergebnis · zwei Probleme", uses: "wie A11", missing: "", surface: page, render: () => <A11bView ways={WAYS} /> },
  { id: "A12a", title: "Ergebnis · abgebrochen, melden (Lösungsweg support)", uses: "wie A11", missing: "", surface: page, render: () => <A12aView ways={WAYS} /> },
  { id: "A12b", title: "Ergebnis · abgebrochen, Knopf der Karte (Lösungsweg user)", uses: "wie A11, Button „DATEV öffnen“", missing: "", surface: page, render: () => <A12bView ways={WAYS} /> },
  { id: "A12c", title: "Ergebnis · abgebrochen, erneut versuchen (Lösungsweg retry)", uses: "wie A11, Button „Erneut versuchen“", missing: "", surface: page, render: () => <A12cView ways={WAYS} /> },
  { id: "A13", title: "Ergebnis · Durchgang", uses: "ExtensionShell, TextButton (zurück), StatusCallout (Satz), Button, FilterChips (Zählzeile), Table, GroupRow, Row href, StatusBadge", missing: "", surface: page, render: () => <A13View ways={WAYS} /> },
  { id: "A13b", title: "Ergebnis eines Mandanten aus dem Durchgang", uses: "wie A11, zurück zum Durchgang", missing: "", surface: page, render: () => <A13bView ways={WAYS} /> },
  { id: "A14", title: "Stille Prüfung sperrt den Start", uses: "ExtensionShell, RadioGroup, Combobox, ProblemCard, Button, TextButton", missing: "", surface: page, render: () => <A14 /> },
  { id: "A15", title: "Ablauf und Ursache · zu A11", uses: "ExtensionShell, TextButton (zurück), PhaseProgress, ProblemCard (Technisch), Row href", missing: "", surface: page, render: () => <A15View ways={WAYS} /> },
  { id: "A15b", title: "Ablauf und Ursache · zu A11b", uses: "wie A15, zwei ProblemCards", missing: "", surface: page, render: () => <A15bView ways={WAYS} /> },
  { id: "A15c", title: "Ablauf und Ursache · zu A12a", uses: "wie A15, PhaseProgress (gescheitert)", missing: "", surface: page, render: () => <A15cView ways={WAYS} /> },
  { id: "A16", title: "Ergebnis im Einzelnen", uses: "ExtensionShell, TextButton (zurück), Card, Table", missing: "", surface: page, render: () => <DetailView back={{ href: WAYS.course, label: "Zurück zu Ablauf und Ursache" }} /> },
  { id: "A17", title: "Protokoll und Hilfe vom Support (Form von B4)", uses: "ExtensionShell, TextButton (zurück), Hilfe vom Support, Card, LogList", missing: "", surface: page, render: () => <LogView back={{ href: WAYS.course, label: "Zurück zu Ablauf und Ursache" }} /> },
];

/* ── Stories ───────────────────────────────────────────────────────────── */

const meta: Meta = {
  title: "Seiten/DUO-Connect/Abgleich",
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

function one(id: string): Story {
  const spec = SYNC_STATES.find((s) => s.id === id);
  if (!spec) throw new Error(`unknown state ${id}`);
  return { name: `${spec.id} · ${spec.title}`, render: () => <Single spec={spec} /> };
}

/** Every state of the tab „Abgleich", side by side. */
export const Board: Story = {
  render: () => (
    <StateBoard
      title="Abgleich — alle Zustände"
      lead="Nach docs/seiten/duo-connect.md (Einzelansichten: Nachtrag 9), gebaut aus den Bausteinen des Sets. Zum Durchklicken: „Durchklicken · ein Mandant“ und „Durchklicken · Durchgang“."
      states={SYNC_STATES}
    />
  ),
};

/** Click through: overview → result → detail, log and back. */
export const FlowSingleClient: Story = {
  name: "Durchklicken · ein Mandant",
  render: () => <Flow start="overview" />,
};

/** Click through: batch result → a client's result and back. */
export const FlowBatch: Story = {
  name: "Durchklicken · Durchgang",
  render: () => <Flow start="batch" />,
};

export const A01NotConnected = one("A1");
export const A01bAwaitingConfirmation = one("A1b");
export const A01cChecking = one("A1c");
export const A02ConnectionExpired = one("A2");
export const A03PluginTooOld = one("A3");
export const A04ReadySingle = one("A4");
export const A04cAfterIssues = one("A4c");
export const A04bAskCutoff = one("A4b");
export const A05ReadyAll = one("A5");
export const A05bReadyAllDeselected = one("A5b");
export const A06ListBeforeBatch = one("A6");
export const A07RunningSingle = one("A7");
export const A07bFirstFetch = one("A7b");
export const A08RunningBatch = one("A8");
export const A08bBatchStopping = one("A8b");
export const A08cBatchPartial = one("A8c");
export const A09AwaitingDatevLogin = one("A9");
export const A10ResultOk = one("A10");
export const A11ResultIssues = one("A11");
export const A11bResultTwoIssues = one("A11b");
export const A12aCancelledReport = one("A12a");
export const A12bCancelledUserStep = one("A12b");
export const A12cCancelledRetry = one("A12c");
export const A13ResultBatch = one("A13");
export const A13bBatchClientResult = one("A13b");
export const A14PrecheckBlocks = one("A14");
export const A15CourseAndCause = one("A15");
export const A15bCourseTwoIssues = one("A15b");
export const A15cCourseCancelled = one("A15c");
export const A16ResultDetail = one("A16");
export const A17LogAndSupport = one("A17");

/** A8 and A11 at phone width: set the viewport to 375 px; tables turn into row cards (L1). */
export const Narrow: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-8)", padding: "var(--space-2)" }}>
      <BatchRunning rows={BATCH_RUNNING} />
      <A11View ways={WAYS} />
    </div>
  ),
};

function ManyBody() {
  const rows = useMemo(() => MANY_BATCH, []);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-10)", padding: "var(--space-6)", alignItems: "flex-start" }}>
      <div style={{ width: "var(--container-narrow)", maxWidth: "100%" }}>
        <h3 className="lw-ui-section">A6 · Liste vor dem Durchgang mit 140 Mandanten</h3>
        <A6View ways={WAYS} clients={MANY_CLIENTS} />
      </div>
      <div style={{ width: "var(--container-narrow)", maxWidth: "100%" }}>
        <h3 className="lw-ui-section">A8 · Durchgang mit 140 Mandanten</h3>
        <BatchRunning rows={rows} />
      </div>
    </div>
  );
}

/** A6 and A8 with 140 clients: search above the list, the count line, the running client on top. */
export const ManyClients: Story = {
  render: () => <ManyBody />,
};
