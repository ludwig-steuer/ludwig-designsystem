# Spiegel-Vormerkungen — was beim nächsten Lauf fällig ist

Der Spiegel (`src/ludwig/`, `docs/ludwig/`) ist **eingefroren**; die Marke
steht in `src/ludwig/GESPIEGELT_AUS.json`. Was drüben entsteht und hier
gebraucht wird, kommt bis zum nächsten Lauf hierher.

> **Warum diese Datei und nicht `docs/ludwig/README.md`:** `sync-ludwig.sh`
> macht `rm -rf docs/ludwig` und schreibt die README danach neu. Die Liste
> stand dort und war beim Lauf vom 2026-09-08 weg — sie war die ganze Zeit
> flüchtig, was nur niemandem auffiel, weil der Spiegel eingefroren war. Eine
> Notiz gehört nicht in eine generierte Datei.

## Offen

- Beim nächsten Lauf: `readiness.warn` heißt „Unvollständig“ statt „Hinweis“ (Owner-Freigabe 2026-12-18 über ll-ceo, L-397). Die App setzt es mit F1283 in ihrer Registry; der Lauf bringt es mit. Prüfen, dass `src/ludwig/ui/status/status-registry.ts` danach „Unvollständig“ trägt.
- Vor dem nächsten vollen Lauf: L-395 in der App (Prüf-KI, Sätze 0289) — sonst dreht der Lauf die vorgezogenen Zeilen unten zurück.
- Vor dem nächsten vollen Lauf: `FactView` ohne die vier Felder (F1188) und `CaseDetail`/`CaseOverviewVM` ohne `vatWithoutDocumentApproval` (F1184) in der App, beides im Zeigerhub-Commit von ll-ceo — sonst kommen die Felder und die Schemaregel zurück.

## Patch ohne Lauf, 2026-12-18 (App `origin/staging` 1fc334eae, F1271)

Für die Story „Kanzlei“ von 0290 `ObjectBand`:

- in `src/ludwig/ui/status/status-registry.ts` die Konstante
  `TENANT_LIFECYCLE` mit Kommentar, ihr Eintrag im Achsentyp, in der
  Registry, in `STATE_MACHINES` (mit `TENANT_LIFECYCLE_TRANSITIONS`), in
  `AXIS_LABEL` („Kanzlei“) und in `AXIS_SOURCE`, dazu der Import;
- `src/ludwig/core/tenant/tenant-setup.ts` als ganze Datei, ohne Importe.

Der nächste volle Lauf bringt dieselben Stellen ohnehin mit.

## Patch ohne Lauf, 2026-12-18 (App `origin/staging` 0dbda724d, F1202)

Für 0290 (`ObjectBand`) ist die Achse `client_lifecycle` übernommen worden,
ohne vollen Lauf. Grundlage ist der Owner-Entscheid vom 18.12. über ll-dev32:
Das Band zeigt den Lebenszyklus-Zustand von Mandant und Kanzlei. Ohne die
Achse hätten die Stories nur einen erfundenen Zustand. Übernommen sind:

- in `src/ludwig/ui/status/status-registry.ts` die Konstante
  `CLIENT_LIFECYCLE` mit Kommentar, ihr Eintrag im Achsentyp, in der
  Registry, in `STATE_MACHINES` (mit `CLIENT_LIFECYCLE_TRANSITIONS`), in
  `AXIS_LABEL` („Mandant“) und in `AXIS_SOURCE`, dazu der Import;
- `src/ludwig/core/accounting/client-lifecycle.ts` und `assignment.ts` als
  ganze Dateien;
- in `src/ludwig/shared/dates.ts` die Funktion `berlinDay`.

Die Achsen `client_onboarding` und `client_operation` bleiben im Spiegel, bis
der nächste volle Lauf sie entfernt. Er bringt dieselben Zeilen und
überschreibt den Patch ohne Unterschied. `tenant_lifecycle` (F1271) kam
mit dem Patch darüber (1fc334eae).

## Vorgezogen ohne Lauf, 2026-12-15 (Owner-Entscheid 14.12., App F1188 und F1184, über ll-ceo)

Ludwig bewertet einen Sachverhalt steuerlich nicht mehr selbst, das macht
der Booker. Seit F1188 befüllt die App vier Felder von `FactView` nur noch
fest (`false`, `[]`, `false`, `0`). Sie sind hier vorgezogen gestrichen.
ll-ceo streicht sie in der App im selben Commit wie den Zeigerhub, mit
Build-Check. Der F1188-Stand `b51827215` (Zweig `ll-vat-to-booker-1214`)
trägt sie noch. **Ein voller Lauf vorher würde sie zurückbringen.**

- `src/ludwig/modules/accounting-cases/domain/cases/case-detail.ts` und
  `overview-vm.ts`: `vatWithoutDocumentApproval` und der Typ
  `VatWithoutDocumentApproval` sind weg (App F1184, gleicher Zeigerhub). Die
  Freigabe „Vorsteuer ohne Beleg“ gibt es nicht mehr. Die Texte dazu bleiben
  im Spiegel: Die Antwortoptionen in `payment-without-document.ts` sind
  gespeicherte Antwortwerte, die die App unverändert führt (an ll-ceo
  gemeldet: nur das Wort „freigeben“ darin). Das Label von
  `vat_without_document_precedent` in `case.ts` heißt in der App schon
  „Vorsteuernachweis der Serie“ und kommt mit dem nächsten Lauf; ebenso
  `vat/tax-keys.ts`. Keiner der Texte wird außerhalb von `src/ludwig/` gelesen.
- `src/ludwig/modules/fact-records/domain/fact-view.ts`: `entry.provisional`,
  `entry.assumedCount`, `result[].basedOn`, `groups[].facts[].usedForResult`
  und die Schemaregel (`superRefine`) „`basedOn` nur aus
  `usedForResult`-Fakten“ sind weg. `FACT_KEYS` bleibt importiert, weil
  `openPoints[].factKey` es nutzt.

## Vorgezogen ohne Lauf, 2026-12-09 (Owner direkt, 0289)

Zwei Owner-Entscheide vom 2026-12-09 ändern sichtbare Texte, die im Spiegel
stehen. Sie sind hier vorgezogen; die App zieht sie mit L-395 nach, bis dahin
weicht der Spiegel in genau diesen Zeilen ab. **Ein voller Lauf vorher würde
sie zurückdrehen** — er wartet, bis die App sie hat.

- `src/ludwig/ui/status/status-registry.ts`: „Judge“ heißt in jedem Label und
  jeder Beschreibung „Prüf-KI“ (Achsen `review_reason`, `judge`,
  `agent_run_phase`, Zweitprüfungs-Hinweise, `run_gate`-Übergabe,
  `AXIS_LABEL.judge`, Feldbedeutung `review_tab`, Vorsteuer `allowed`).
  Nicht geändert: `JUDGE_STEP_HANDOVER_NOTE` — der Server schreibt die Notiz,
  die Erkennung hängt an ihrem Wortlaut. Dazu die neuen Sätze von
  `judge_flag`, `judge_adjust` und `judge_note` (0289, Owner-Entscheid 2).
- `src/ludwig/core/accounting/pruefpunkte.ts`: Frage, Kurzwort und die vier
  Texte von P-JUDGE.
- `src/ludwig/modules/accounting-cases/domain/review/review-score.ts`:
  `adjust_text_only` und `confirm_with_note` sagen „Hinweis der Prüf-KI“.
- `src/ludwig/modules/agent-runs/domain/run-report.ts`: Zeile „Rückgaben der
  Prüf-KI“.

## Patch ohne Lauf, 2026-12-06 (App `27105f71b`, F1047 Commit A)

Für 0278 (Buchungszustand als Punkt) ist nur eine Stelle von
`src/ludwig/ui/status/status-registry.ts` aus dem lokalen App-Commit
`27105f71b` (Merge `4c13cf6c2` auf `staging`) übernommen worden, kein voller
Lauf: der Typ `StatusDotTone`, das Feld `StatusDescriptor.dot` und die beiden
Achsen `journal_entry` und `journal_entry_datev_stage` ganz, die damit auch
`not_in_datev` und `replaced_in_datev` (F603) bekommen. Grundlage ist der
Owner-Wunsch F1047, denn ohne den Patch lässt sich der Punkt nicht bauen
(Vorbild: Achse `duo_sync` am 2026-11-27). Der nächste volle Lauf bringt
dieselben Zeilen und überschreibt den Patch ohne Unterschied.

**Nachtrag 2026-12-07 (vorgezogen aus F1047 Commit C):**
`journal_entry_datev_stage.exported` hat `kind: "success"` statt `"info"`
(Owner 2026-12-07 über ludwig-architekt). Label, Beschreibung und `dot`
bleiben. Die App zieht dieselbe Zeile mit Commit C nach. Bis dahin weicht der
Spiegel in genau dieser Zeile vom App-Stand `27105f71b` ab.

## Erledigt mit dem Lauf vom 2026-10-29 (App `4fc2a63d`, E14)

Owner-Ausnahme über llcto (2026-10-28: „Du bekommst Bescheid, sobald sie auf
staging liegt, dann ziehst du den Spiegel“; Bescheid 2026-10-29). Gespiegelt
aus dem **lokalen** App-Commit `4fc2a63d` auf `staging`, der `d0d0023d4`
(E14) enthält. Zum Zeitpunkt des Laufs war er noch nicht auf origin/staging.

- **E14, Achse `agent_run_banner`** (0225, Variante B): Die Laufleiste nimmt
  Ton und Wort aller fünf Zustände aus der Registry. Ihre Wertemenge fehlt
  noch, siehe L-375.
- **Ein Monat ist mitgekommen** (seit `d7ac1f39`). Folgen im Set:
  - `region` und `countrySource` sind an `BusinessPartnerDetail` Pflicht; die
    Partner-Fixtures tragen sie jetzt.
  - Die Achse `agent_run_outcome` heißt jetzt `agent_run_step_outcome`; das
    Set nutzte sie nur in 0225.
  - Das Lauf-Modell liegt jetzt in `modules/agent-runs/`;
    `agent-run-end.ts` ist dorthin gezogen.
  - `ReviewReason` trägt jetzt `kind` und `checkCode`, und `code` ist bei
    Grundlast und Präzedenz `null`. `ReviewReasonCell` schlüsselt die
    Summanden deshalb mit `${kind}:${checkCode}` (Befund ll-abnahme: doppelter
    Schlüssel „null“ in der App).
- **Skript:**
  - `sync-ludwig.sh` spiegelt dazu vier reine Dateien aus `core/accounting/`
    (`clarification-handling`, `pruefpunkte`, `reversal-note`,
    `vat-by-rate`). Ohne sie fielen `overview-vm.ts`, `review-score.ts` und
    `invoices/domain/vat-by-rate.ts` aus dem Spiegel, und mit ihnen sechs
    Bausteine des Sets.
  - `mirror-barrels.mjs` lässt jetzt auch Dateien aus, die einen App-Pfad
    außerhalb des Spiegels importieren (`@/ui/navigation/…`, so
    `command-palette`). Vorher galt so ein Pfad als fremdes Paket.
- Nicht gespiegelt, weil das Set sie heute nicht braucht: die Dateien hinter
  `core/errors`, `core/accounting/entry-kind`, `document-number-series`,
  `credit-card-statement` und `shared/account-number-order`. Die Liste
  „ausgelassen“ des Laufs nennt sie.

## Erledigt mit dem Lauf vom 2026-09-29 (App `d7ac1f39`, F316–F326)

Owner-Ausnahme (Simon, 2026-09-29, im Chat: „Ja, jetzt spiegeln"). Gespiegelt
aus dem **lokalen** App-Commit `d7ac1f39` auf `staging` (noch nicht auf
origin/staging).

- **F318 — Eskalation** (L-331): `EXPECTATION_ESCALATION_DAYS` in `case.ts`,
  die Beschreibung in der Status-Registry.
- **F316 — `mirrored`** (L-298): `deriveEntryDatevStage` nimmt `mirrored`;
  `journal-entry-columns.tsx` und `JournalEntryFacts.tsx` rufen es so auf.
  Der Übergang `datevMirrorEntryId` in der App kann fallen.
- **F324** (L-207): `SourceDocumentVM.caseNumber` („SV-…") und
  `hasInvoiceRow` kommen aus dem Spiegel; die Erweiterung in
  `SourceDocument.tsx` ist gestrichen.
- **Mitgekommen:** F321, F322 (`raisedByKind`/`raisedByName` an der Klärung),
  F323, F325, F326, `step0-view.ts`, `line-special-type.ts`,
  `document-classification.ts`.

## Erledigt mit dem Lauf vom 2026-09-27 (App `20d5fce4`, F307)

Owner-Ausnahme (Simon, 2026-09-27, im Chat: „Ja, jetzt spiegeln"). Gespiegelt
aus dem **lokalen** App-Commit `20d5fce4` auf `staging` (noch nicht auf
origin/staging; den Push macht ll-cto/ll-dev).

- **F307 — Ludwig ist die KI** (L-355): Registry-Labels „Ludwig prüft",
  „Bei Ludwig", „Vorschlag von Ludwig", Akteur „Ludwig", Übergangs-Labels ohne
  „Agent". Im Set dazu nachgezogen: `ACTION_ICON.agent`, die Wortlisten in
  `Clarification*`, die Konfidenz-Herkunft „Ludwig · 94 %", und alle Stories
  und Showcase-Fixtures, die „Agent"/„KI" als Handelnden zeigten.
- **Mitgekommen** seit `770cbbf0`: F304 (`batchOwner`/`batchActions` mit
  Übergabeweg, `batch-head.ts`, `batch-defects.ts`), F306
  (`document-process.ts`), F310/F311 (`input_tax_verdict`), F303.
- **Skript:** `sync-ludwig.sh` schreibt jetzt auch `@/ui/status/` auf den
  Spiegel um — `document-process.ts` ist die erste gespiegelte Datei, die die
  Registry so importiert.
- Offen bleibt L-356 (Klartext-`summary` je Maschine, F307 T307.7).

## Erledigt mit dem Lauf vom 2026-09-24 (App `770cbbf0`, F289)

Owner-Ausnahme (Simon, 2026-09-24: „ja bitte spiegeln, dann pushen, dann soll
ll-cto den Zeiger heben"). Gespiegelt aus dem **lokalen** App-Commit
`770cbbf0` auf `staging` — zum Zeitpunkt des Laufs noch nicht auf
origin/staging (ll-dev3 pusht nicht; den Push entscheiden app-d6/Owner).

- **F289 — Belegstatus als eine State-Machine.** Achsen `document_inbox`,
  `document_processing`, `agent_repair` → `document_status` +
  `document_review_reason`; `document_completion` → `document_done_via`. Am
  `SourceDocumentVM`: `status`, `reviewReason`, `doneAt/doneVia/doneReason`;
  `processingStatus` und `inboxStatus` fallen weg. Im Set:
  `SourceDocumentCompletion` zeigt jetzt den einen Status (erledigt: wie und
  wann; sonst `document_status`, in Prüfung mit Grund); die Belegspalten
  `processing`, `inboxState`, `completed` sind **eine** Spalte `status`.
- **`SourceDocumentVM.uploadedAt`** kam mit — die lokale Erweiterung in
  `SourceDocument.tsx` ist entfallen.
- **GLOSSARY** „Document status (Belegstatus)" und Nachbarn kamen mit.

## Erledigt mit dem dritten Lauf vom 2026-09-21 (App `7f82c7fd`)

Owner-Ausnahme (Simon, 2026-09-21, „ok"), einmalig, danach wieder
eingefroren; `acto` hat den Push von `staging` orchestriert. Gespiegelt aus
der Spitze von origin/staging `7f82c7fd`. Angekommen:

- **Achse `case_account_balance`** (F257, App `50413850`) — `StatusBadge`
  kennt sie jetzt; dazu kamen `vat_treatment` und `vat_assessment_status`.
- **`isSettled`** in `bank-transactions/domain/statement-line.ts` und an
  `StatementLineVM` `settled`, `counterpartyIban` und die Detailfelder
  (0193/0194, App `5f41943f`) — die Namen decken sich mit
  `BankTransactionRowData`/`BankTransactionFactsData`; L-340 gestrichen.
- **`docs/ludwig/web-ui.md`** — Schritt 0 ohne „Abnahme beginnen" (App
  `31e60889`).

Nebenbei mitgekommen, was drüben seit `9048bce1` an den gespiegelten Pfaden
entstand (u. a. `reversal-lines.ts`, `vat-treatment.ts`, `admin/domain/mailbox.ts`,
`datev-export/domain/agent-stall.ts`). `pnpm typecheck` und alle Wächter grün.

## Erledigt mit dem zweiten Lauf vom 2026-09-21 (App `9048bce1`, F251)

Owner-Ausnahme (Simon, 2026-09-21, überbracht von `acto`), einmalig, danach
wieder eingefroren. Gespiegelt aus `9048bce1`; die Spitze `ad17bc98` ändert
an den gespiegelten Pfaden nichts (geprüft). Angekommen:
`passThroughBankTransaction` und `recurringRuleLabel` an Ereignis und
`TimelineEventVM` · `resolvedByEvent` an der Erwartung ·
`expectation-labels.ts` mit `EXPECTATION_RESOLUTION_LABEL` /
`expectationResolutionLabel` (L-332) · `datev-truth/domain/mirror-entry-vm.ts`
mit `CaseMirrorEntry` und `toMirrorEntryVM` (L-339) · daneben
`CaseClarificationEntry` (F249), `clients/domain/client-year-hints.ts` (F250),
`case-detail-ds-mapping.ts`. Typcheck und `check:mirror` grün.

Im Set nachgezogen: Regelwort und Zwilling im Strang (Nachtrag 0040),
„wodurch erledigt" in der Erwartungszeile (Nachtrag 0025), Katalog-Stories 15,
17, 27. **`mirror-entry-vm.ts` importiert `MirrorEntryVM` aus
`@ludwig/designsystem`** — die Domäne der App bildet auf die Sicht des Sets
ab; im Spiegel löst sich das auf das Set selbst auf.

## Erledigt mit dem Lauf vom 2026-09-21 (App `c478af21`)

Owner-Ausnahme (Simon, 2026-09-21, überbracht von `ludwig-worker3`),
gelaufen, sobald `c478af21` auf origin/staging lag; danach wieder
eingefroren. Angekommen sind die sieben Felder, die der Katalog 0190 als
Lücken B-01 … B-07 gemeldet hatte: an `TimelineEventVM`/`CaseEvent`
`allocatedAmount`, `note`, `accrualPeriod`, `passThroughOfBankTransactionId` ·
an der Erwartung `resolution` und `resolvedByEventId` · an `JournalEntryVM`
und `CaseEventBooking` `reversesEntryId` · an `CaseHeaderVM` `openAmount`.
Nebenbei `readiness.ts` `hasCase` (F248). Typcheck und `check:mirror` grün,
nichts weggefallen, was das Set benutzt.

Im Set nachgezogen: B-01 (der offene Rest unter dem Betrag im Kopf) und B-07
(der Storno-Satz nennt den aufgehobenen, als Weg). B-02/B-03/B-05 waren schon
mit `0f6fe58` gezogen. **Bewusst nicht gezogen**, bis F251 Etiketten liefert:
`passThroughOfBankTransactionId` (B-04), `recurringRuleId`, `resolution` und
`resolvedByEventId` (B-06) — rohe Ids und ein Wert ohne Wortliste.

## Erledigt mit dem zweiten Lauf vom 2026-09-18 (App `1276540f`)

Owner-Ausnahme (Simon, 2026-09-18, auf den Auftrag von `a1`), gelaufen,
sobald F235 auf origin/staging lag; danach wieder eingefroren. Angekommen:
**F235** — die Achse `statement_expectation` mit `required` / `expected` /
`none` und `core/accounting/statement-expectation.ts`
(`STATEMENT_EXPECTATION_LEVELS`, `StatementExpectationLevel`,
`isStatementExpectationLevel`), neu in der Pfadliste · F246 (Schritt 8):
`batch-review/domain/checkpoint-texts.ts`.

`batch-review/domain/statement-coverage.ts` ist wieder draußen, diesmal zu
Recht: seit F235 holt sie `accounting-cases/server`. Das Set benutzt sie
nicht. Im Set nachgezogen nach dem Nachtrag zu 0180 und 0183:
`statementExpectationOf` gibt die Stufe zurück, `PaymentAccountRowData` trägt
`statementExpectation` und `statementExpectationManual`, die Zelle zeigt „von
Hand“ als Zusatz, der Editor hat Automatisch und die drei Stufen. Typcheck
und Wächter grün.

## Erledigt mit dem Lauf vom 2026-09-18 (App `08f56032`)

Owner-Ausnahme (Simon, 2026-09-18, auf den Nachzug von `a2`), danach wieder
eingefroren. Angekommen sind: die beiden Fragetypen in
`CLARIFICATION_QUESTION_TYPE_LABEL` — `vat_without_document_precedent` (F222)
und `payment_without_document` (F237) · die Registry mit der neuen Achse
`document_filing` (F216, ohne Icon wie jede Nebenachse), `REVIEW_TAB` und
`STAFF_ROLE`; `TRIAGE` ist weg (heute `needs_review`/`likely_correct`/
`client_batch`), `platform_admin` heißt `platform_staff` · 14 neue
Domänen-Dateien, darunter `payment-without-document.ts`, `review-score.ts`,
`auth/domain/permissions.ts` und sieben aus `batch-review/domain` ·
`acceptance-triage.ts` ist drüben gelöscht.

Der Filter hat vier Dateien ausgesondert, alle holen Server- oder
Application-Code: `batch-review/domain/bank-reconciliation.ts`,
`collection-family.ts`, `document-request-row.ts` und
`datev-truth/domain/sync-history.ts`. Typcheck, die sieben Wächter und der
Storybook-Build unmittelbar nach dem Lauf grün; im Set hing kein alter
Registry-Wert.

## Erledigt mit dem Lauf vom 2026-09-11 (App `c48d8042`)

Owner-Ausnahme für das F210-Fenster (Simon, über `ludwig-manager`,
2026-09-11), danach wieder eingefroren; der Spiegel steht auf `c48d8042`.
DS-Commit `6e92c0d`. Angekommen sind: die **englischen Achsen-Schlüssel** der
Registry (T210.1) · `CASE_LIST_TABS` englisch (`active`, `payments`,
`waiting_for_documents`, `needs_clarification`, `to_close`, `all`) · englische
Reiter- und Filter-Schlüssel (`CASE_TABS`, die Beleg-Reiter, `BatchListFilter`,
`LogView`, `CaseExportStatus`) · `batch-review/domain` statt `stapelabnahme` ·
`RULE_SETTING_HELP` (L-293) · `recurringRuleId` an `CaseEvent` und
`TimelineEventVM` · `core/accounting/payment-account-kind.ts`, **neu in der
Pfadliste** von `sync-ludwig.sh` (L-312).

**Ein Behelf ist dabei gefallen:** die festen Erklärsätze in
`RecurringRuleFacts` — die Sätze kommen jetzt aus `RULE_SETTING_HELP`.

## Erledigt mit dem Lauf vom 2026-09-10 (App `d76b7030`)

Owner-Freigabe (Simon, 2026-09-10), danach wieder eingefroren. **Der erste
Lauf aus einem Commit statt aus dem Arbeitsbaum** — `sync-ludwig.sh` nimmt
jetzt `git archive` und kennt `LUDWIG_REF`; der Befund von `ludwig-manager`
ist damit erledigt, und die Stand-Notiz gehoert dem Inhalt, nicht dem Stand,
auf dem die App gerade steht. Der Arbeitsbaum drueben war beim Lauf dirty, der
Spiegel ist es nicht.

Angekommen sind:

| Datei | Was sie bringt |
|---|---|
| `source-docs/domain/doc-defects.ts` | `docDefects()` — die Maengel eines Belegs aus fuenf Quellen als **eine** Zone (L-269) |
| `source-docs/domain/doc-signal.ts` | `docSignal()` — welches Banner gewinnt (L-267) |
| `source-docs/domain/doc-processing.ts` | Fortschritt am **Beleg**, nicht an der Rechnungszeile (L-82) |
| `source-document-vm.ts` | `paymentAccount` am VM (L-266, halb) |
| `datev-export/domain/document-group.ts` | F184: die Belegruppen heissen englisch |
| `datev-export/domain/booking-cycle.ts` | `BookingCycleKind` zurueck in `domain/` — sechs Dateien der Stapelabnahme kommen mit (L-274) |
| `source-docs/domain/tabs.ts` | `pipeline` bildet auf `verlauf` ab (L-270) |
| `payment-account-options.ts` | ohne den Mandantennamen (L-275) |

Typcheck unmittelbar nach dem Lauf gruen. Zwei Dateien hat der Filter
ausgesondert, beide zu Recht: `datev-truth/domain/sync-history.ts` und
`stapelabnahme/domain/document-request-row.ts` holen Server-Code.

## Erledigt mit dem zweiten Lauf vom 2026-09-09 (App `9bbe16c4`)

Owner-Freigabe (Simon), danach wieder eingefroren. Angekommen ist **F177**: die
Achse `zyklus_stapel` trennt jetzt „eröffnet" von „freigegeben" — `prepared`
heißt nicht mehr zugleich „die Belege trudeln noch ein" und „der Agent darf
ran", und die Kante `prepared → agent` trägt `trigger: "released_to_agent"`
mit `by: "user"` statt `agent_run_started`/`agent`.

**Der Lauf hat aber auch etwas gekostet, und das ist der Bericht wert.** Er
brach zuerst den Typcheck des ganzen Spiegels: `BookingCycleKind` ist drüben
von `domain/` in eine `server-only`-Datei mit DB-Zugriff gewandert, und drei
`stapelabnahme`-Dateien holen ihn von dort. Der Filter hat die Server-Datei
richtig aussortiert — und die drei Abhängigen stehen lassen, weil er nur die
Datei selbst prüfte, nicht ihre Nachbarn.

`scripts/mirror-filter.mjs` hat deshalb eine **zweite Runde** bekommen: wer
einen Namen holt, den der Spiegel nach der ersten Runde nicht mehr führt, kann
selbst nicht bleiben — und wer *ihn* dann holt, auch nicht. Damit fallen sechs
Dateien (`checklist`, `gating`, `steps`, `deckungsluecke`, `rail`,
`bereitschaft`), von denen das Set heute keine benutzt. Befund **L-274**.

## Erledigt mit dem Lauf vom 2026-09-09 (App `ab7863d8`)

Owner-Freigabe (Simon), einmalig, danach wieder eingefroren. **Anlass war
L-222:** in der App am 2026-09-08 behoben (`a38169f4`), im Spiegel nicht — und
`service` ist unter den gefüllten Werten von `typicalNature` der häufigste. Die
Partner-Welle hätte den behobenen Fehler nachgebaut, und `"service"` wäre nicht
einmal durch den Typcheck gekommen.

Angekommen sind alle neun Vormerkungen:

| Was | Wer wartete |
|---|---|
| `TYPICAL_NATURE` mit allen sechs Werten (L-222) | die Partner-Welle |
| `rule-draft.ts` — `RuleDraft`, `RuleSaveFields`, `toDraft()`, `toSaveFields()` | 0135, das seinen Entwurfstyp bis dahin selbst führte |
| Die vier Wortlisten der Wiederkehr-Regel (L-242, L-256) | 0132–0135, die sie als `RecurringRuleLabels` von außen bekamen |
| Achse `regel_modus` (L-243) | 0132 und 0134 |
| `PreviewPosting.accounts` getrennt (L-255) | 0134 |
| `matchesDocuments()` (L-249) | 0134 |
| `MATCH_CRITERIA` einmal statt zweimal (L-253), Prioritäts-Konstante (L-254) | die Wiederkehr-Familie |
| `CaseFilter.withoutRecurringRule` | die Zahl „75 ohne Regel", die auf eine Liste mit 75 führen soll |
| `CaseHeaderVM.disposition` (L-220), `overview-vm.ts` | der Sachverhalts-Kopf |
| `flow_error` in der Achse `bridge_datev` (L-221) | die DATEV-Seite |

Der Typcheck war unmittelbar nach dem Lauf grün: der Spiegel hat nichts
weggenommen, was das Set benutzt. Was er **überflüssig** macht, fällt in einem
eigenen Zug — siehe unten.

## Was der Lauf vom 2026-09-09 überflüssig macht

Ein Spiegellauf bringt nicht nur Fehlendes, er entwertet auch Behelfe. Diese
hier sind seit dem Lauf doppelt und gehören abgeräumt:

| Behelf | Wo | Ersatz aus dem Spiegel |
|---|---|---|
| `RecurringRuleLabels` + `ruleLabel()` | `entities/recurring-rule/recurring-rule.ts`, Prop an fünf Formen | `RULE_DIRECTION_LABEL`, `RULE_INTERVAL_LABEL`, `RULE_DOCUMENT_NUMBER_STRATEGY_LABEL`, `RULE_PROFILE_SOURCE_LABEL` |
| `RecurringRuleDraft` | ebenda, Entwurfstyp von 0135 | `RuleDraft` aus `rule-draft.ts` |

Beides ist eine **Prop weniger an fünf Formen**, nicht nur eine Datei weniger.

## Erledigt mit dem Lauf vom 2026-09-08 (App `6ba47fb2`)

Owner-Freigabe (Simon), einmalig, danach wieder eingefroren. Angekommen sind:
`SourceDocumentDetail` als Vereinigung über `kind` · `completedVia` als Achse ·
`splitPageRange`, `parentSourceDocId`, `classOverriddenAt` und die drei
`datevRef*` · `CaseFilter.disposition` · `collective-accounts.ts` ·
`account-entry.ts` (`AccountEntryOrigin`, `accountEntryOrigin`, `markOfOrigin`) ·
`bank-transaction-vm.ts` samt `bankMatchStage` · der Achsenwert `not_run`.

**Vier Handkopien sind dabei gefallen:** die lokale `SourceDocumentDetail`-Union
(276 Zeilen, jetzt ein Re-Export), `detail` und `completedVia` in
`SourceDocumentVM`, die vier Provenance-Felder ebenda, und die zwei
handgeschriebenen „Kaskade nicht gelaufen"-Texte, die jetzt `bankMatchStage()`
und die Achse tragen.
