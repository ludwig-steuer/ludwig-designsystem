# 0289 · Buchungsprüfung: Befund zuerst, Buchung der Zeile, Entscheidung direkt darunter

| | |
|---|---|
| Status | fertig |
| Stufe | `entities/journal-entry/BookingReview` (Umbau) · `entities/journal-entry/JournalEntryReviewList` (Spalte „Sachverhalt“: Kennung darunter) · Showcase `Seiten/Stapelabnahme/Schritt 3` (neu) |
| Klassen-Test | nein: Buchungssätze mit Urteil der Prüf-KI, Prüfungen und Sachverhalt gibt es nur hier |
| Quelle | **Owner direkt 2026-12-09**, Screenshot des Aufklappers in Schritt 3 („Buchungen nach Art“, ein Webhoster, zwei Sätze, „Hinweis vom Judge“, heute „Hinweis der Prüf-KI“). Das Konzept wurde in der Sitzung vorgelegt, der Owner hat es mit „ok“ freigegeben, die vier offenen Fragen wie vorgeschlagen. Nachschub vom selben Tag: Sachverhaltsnummer sichtbar, Technisches hinter „Technisch“; „Judge“ heißt im UI „Prüf-KI“ |
| Ersetzt | in `ludwig/app`: `ProposalFoldout` (Reihenfolge, `hinweis` unten), `FoldoutActions` (Leiste unter allen Sätzen, eigene Wörter), P-JUDGE als Prüfung im Aufklapper |
| Blockiert | nichts. Die App kann den Zeiger heben, ohne Code zu ändern; die neuen Felder sind optional |
| Spec von / am | Claude, 2026-12-09 |

## Ziel

Die Sachbearbeiterin klappt eine Zeile auf, weil der Prüfgrund sie hinschickt.
Heute findet sie dort jeden Satz des Sachverhalts gleich laut untereinander,
jeweils mit Begründung, Quellen, Regeln, allen Prüfungen und der Prüf-KI (bis 2026-12-09 „Judge“). Die
Prüf-KI findet sie zweimal (als Prüfung „P-JUDGE“ und als eigenen Block), und die
Knöpfe stehen erst unter allem, bei zwei Sätzen geschätzt rund 1.500 px unter
der Zeile. Was sie mit dem Urteil tun soll, sagt ihr niemand.

Ab jetzt liest sie in der Reihenfolge der Arbeit: **was beanstandet wird**
(der Befund, oben, als Satz), **woran** (die Buchung der Zeile), **was sonst
dazugehört** (die weiteren Buchungen des Sachverhalts, zugeklappt), dann
**entscheidet sie** (die Leiste). Begründung, Prüfungen und Technisches bleiben
zu, bis sie etwas Relevantes tragen.

## Einordnung

- **Wiederverwenden:** `StatusCallout layout="sentence"` (@when „a state as one
  sentence opened by its word“) für den Befund · `Disclosure` für jede
  zugeklappte Zeile · `CheckItems` für die Befund-Prüfungen und die
  zugeklappten · `checkSummary` für die Zahl in der Zeile „Prüfungen“ ·
  `ProvenanceSources` für Quellen und Regeln · `TechnicalFields` für
  „Technisch“ · `RecordKey` für die Kennungen · `JournalEntryCard` für die
  Zeilen · `JournalEntryCell` für die Kurzform einer weiteren Buchung ·
  `TextBody` für den Text der Prüf-KI und die Begründung · `StatusBadge`, `resolveStatus`
  für Wort und Satz des Urteils.
- **Erweitert, weil (Regel 2):** `BookingReview` deckt den Fall heute zu vier
  Fünfteln: dieselben Daten, falsche Reihenfolge und Dichte. Neu sind zwei
  Props an der Komponente (`reason`, `actions`) und zwei optionale Felder je
  Satz (`entryKey`, `technical`). Keine neue Komponente, keine neue Klasse
  außer den Elementklassen unter `.v3bkr`.
- **Zuschnitt:** eine Datei, wie bisher. Befund, Satz und weitere Sätze teilen
  dieselben Daten und treten nie getrennt auf.
- **Setzt auf:** siehe „Wiederverwenden“.

## Der Aufbau

```
[Befund]                                  nur wenn die Zeile einen Prüfgrund hat oder ein Satz einen Befund
Buchung SV-2026-0686/E1 · Satzart · Sicherheit · (Status)      Beleg/Evidenz rechts wie bisher
   Zeilen des Satzes
   › Begründung · 2 Quellen · 4 Regeln                         zu; offen bei „Geraten“ oder „Beanstandet“
   › Prüf-KI: Bestätigt                                        zu; nur wenn sie bestätigt und etwas schreibt
   › 13 von 13 Prüfungen bestanden                             zu; Gelbes und Rotes steht im Befund
   › 10 Prüfungen nicht prüfbar                                zu
   › Technisch                                                 zu; nur mit `technical`
   (Handlungen dieses Satzes, wenn `entry.actions`)
Weitere Buchungen des Sachverhalts · Satzarten: Aufwand mit Zahlung
   › Zahlung SV-2026-0686/E2 · 73190 an 1200 · 33,37 € · Sicher   zu; offen, wenn der Satz einen Befund hat
[Entscheidung]                                                `actions` des Sachverhalts
```

**Befund.** `StatusCallout layout="sentence"`. Das Wort, das den Satz eröffnet,
ist der Prüfgrund der Zeile (`reason.label`), derselbe wie in der Spalte
„Prüfgrund“. Der Satz danach ist die Beschreibung desselben Registry-Eintrags
(Achse `review_reason`). Ohne `reason` leitet die Komponente den Grund aus den
Befunden ab, in der Reihenfolge der Achse: rote Prüfung „Prüfung rot“,
„Beanstandet“, „Korrigiert“, gelbe Prüfung „Prüfung gelb“, „Hinweis der
Prüf-KI“ — ein Wort für eine Sache, dasselbe wie in der Zeile. Darunter, in
Textfarbe:

- je Satz mit Urteil `confirm_with_note`, `adjust` oder `flag` der ganze Text
  der Prüf-KI (kein „mehr“ unter 700 Zeichen). Vor dem Text steht eine
  Beischrift, wenn der Kasten sonst nicht sagt, worauf er sich bezieht: der
  Satz (`Buchung SV-…/E2 · Zahlung`), sobald der Sachverhalt mehr als einen
  Satz hat; das Urteil („Prüf-KI:“ + `StatusBadge`), wenn das eröffnende Wort
  kein Grund der Prüf-KI ist;
- je Satz die gelben und roten Prüfungen als `CheckItems`, mit derselben
  Beischrift für den Satz;
- `reason.detail`, wenn keines von beiden da ist (etwa „Ludwig: 62 %“).

Stufe des Rahmens nach A7: rote Prüfung → `danger`; `reason.kind` `warning`
oder Urteil `flag` → `warning`; sonst `neutral`. Das Zeichen folgt der Stufe
(`StateIcon`): Hinweis bekommt kein Warndreieck.

**Buchung der Zeile.** Immer `entries[0]`. Die App stellt den Satz mit dem
Befund nach vorn; ohne Befund gilt ihre Reihenfolge. Im Kopf das Wort
„Buchung“, die Kennung (`RecordKey`, Text), Satzart und Sicherheit wie bisher.
„Buchung 1 von 2“ entfällt: Die weiteren Sätze haben ihren eigenen Abschnitt.

**Zugeklappte Zeilen je Satz** in dieser Reihenfolge, jede eine `Disclosure`
mit Wort und Zahl:

| Zeile | steht, wenn | offen, wenn | Inhalt |
|---|---|---|---|
| Begründung | `rationale` oder `sources` | Sicherheit „Geraten“ (`confidence === "red"`, Prüfgrund „Ludwig unsicher“) oder `verdict === "flag"` | Text · „Quellen“ (Überschrift, Liste offen) · „Regeln“ (Überschrift wie „Quellen“, die Liste darunter aufklappbar) |
| Prüf-KI: Bestätigt | `verdict === "confirm"` mit Text | nie | der Text; gezeichnet wie eine bestandene Gruppe (Zeichen, Satz) |
| Prüfungen | grüne oder nicht prüfbare `checks` | nie | `CheckItems` — es faltet Bestandenes und nicht Prüfbares selbst in je eine Zeile. Keine Falte darum: sie hieße zwei Klicks bis zur einzelnen Prüfung (beim Bau entschieden, 2026-12-09) |
| Technisch | `technical` nicht leer | nie | `TechnicalFields` |

**Weitere Buchungen des Sachverhalts.** Ab dem zweiten Satz. Überschrift wie
die anderen Gruppenköpfe, daneben `caseKind` als „Satzarten: …“ (fällt oben
weg). Je Satz eine `Disclosure`: Satzart, Kennung, die Konten in Kurzform
(`JournalEntryCell`, ohne Namen, ohne Links, weil ein Link in einer
`summary` die Zeile nicht mehr aufklappt), Betrag, Sicherheit. Offen, wenn
der Satz einen Befund hat; in `lines="full"` immer offen (die Fall-Ansicht
bearbeitet jeden Satz). Aufgeklappt zeigt er dasselbe wie die Buchung der
Zeile, ohne Kopf.

**Entscheidung.** `actions` steht als letzte Zeile unter allem, über die
volle Breite. Was die Knöpfe sind, entscheidet die App (Ausschluss unten).
Die Showcase-Stories zeigen die freigegebene Leiste: **Übernehmen** (primär,
immer an erster Stelle, auch bei „Beanstandet“) · **Mit Hinweis übernehmen** ·
**Zurück an Ludwig** · **Bearbeiten** · **Mehr** (Klärung an Mandant,
Zurückstellen, Ablehnen). Tasten zeigt ein Knopf nur, wo die App sie bindet;
im Aufklapper der Liste bindet sie heute keine.

**Kennung in der Zeile.** In der Spalte „Sachverhalt“ steht unter dem Namen
die Sachverhaltsnummer (`ProposalRow.caseNumber`, `RecordKey tone="muted"`).
Ohne Nummer steht nichts, auch kein Strich.

## Schnittstelle

`BookingReview`:

| Prop | Typ | Pflicht | Bedeutung | Nachweis (Story) |
|---|---|---|---|---|
| `entries` | `readonly BookingReviewEntry[]` | ja | `entries[0]` ist die Buchung der Zeile, der Rest steht unter „Weitere Buchungen des Sachverhalts“ | `ListCompact`, `ExpenseWithPayment` |
| `reason` | `ReviewReasonView \| null` | nein | **neu.** Der stärkste Prüfgrund der Zeile; eröffnet den Befund mit demselben Wort | `ListCompact`, Showcase |
| `actions` | `ReactNode` | nein | **neu.** Die Entscheidung über den Sachverhalt, letzte Zeile | `ListCompact`, Showcase |
| `caseKind` | `{ label; description? } \| null` | nein | steht jetzt neben „Weitere Buchungen des Sachverhalts“ | `ExpenseWithPayment` |
| `lines` | `"compact" \| "full"` | nein | wie bisher; `full` öffnet die weiteren Sätze | `ListFull`, `CaseEditable` |
| `show` | `Partial<Record<BookingReviewBlock, boolean>>` | nein | wie bisher; `judge: false` nimmt das Urteil aus dem Befund | `JudgeHidden` |
| `accountHref`, `taxKeyHref`, `refs` | wie bisher | nein | wie bisher | `WithRefs` |

`BookingReviewEntry`, neu:

| Feld | Typ | Bedeutung | Nachweis |
|---|---|---|---|
| `entryKey` | `string \| null` | Die Kennung des Satzes, `SV-2026-0686/E1`; im Kopf bzw. in der Kurzform | `ExpenseWithPayment` |
| `technical` | `readonly TechnicalField[]` | Felder hinter „Technisch“: Regelcodes, Buchungsmodul mit Version, Prüfcodes, ID | `ListCompact` |

Bisherige Felder bleiben. Geänderte Bedeutung: `checks` **ohne** die Prüfung
der Prüf-KI (P-JUDGE). Das Urteil kommt über `verdict` und `judgeReasoning`.
`kindLabel` ist nur die Satzart; „Buchungsmodul booker-v4 4.0.0“ gehört in
`technical`.

`ProposalRow`, neu: `caseNumber?: string | null` — die Sachverhaltsnummer,
formatiert (`SV-2026-0686`, `formatCaseNumber`). Nachweis: Showcase.

`aiSourcesToProvenance` bleibt unverändert: `JournalEntryFacts` und
`AiBookingNotes` falten die Regeln weiter in eine Zeile (0280). `BookingReview`
trennt die Quellen selbst nach `art === "rule"`, gibt jeder Liste ihre
Überschrift und legt die Regel-Liste in eine eigene `Disclosure`.

Typen aus `src/ludwig/`: Satzart, Konfidenz, Urteil über die Registry.
`ReviewReasonView` aus `ReviewReasonCell`. GLOSSARY: Sachverhalt
(`accounting_case`), Buchungssatz (`journal_entry`), Satzart.

**Was die Komponente bewusst nicht kann:**
- Sie wählt den Leitsatz nicht aus. Die App ordnet `entries`.
- Sie baut keine Knöpfe und bindet keine Tasten. `actions` ist ein Slot.
- Sie filtert P-JUDGE nicht aus `checks`. Die App liefert ohne (Befund).
- Sie zeigt bei `adjust` kein Vorher/Nachher. Dafür fehlen die Daten
  (Ausbau, B3 `DiffView`).
- Der Formular-Baustein „Wie von der Prüf-KI vorgeschlagen“ für „Zurück an Ludwig“
  gehört der App (`AKTION_TEXT.agent.chips`).

## Verhalten

- Server-tauglich wie bisher: keine Hooks; jede Faltung ist natives
  `<details>`. Tastatur: Tab erreicht jede `summary`, Leertaste/Enter klappt.
- Auf/zu folgt nur den Daten (Tabelle oben), nie einem gespeicherten Zustand.
  Was der Nutzer aufklappt, bleibt offen, bis er es schließt.
- Unter 640 px eine Spalte; Befund, Satz, weitere Sätze und Leiste
  untereinander. Evidenz (`aside`) unter dem Satz wie bisher.
- Zustände: **gefüllt** — alle Stories. **Leer** (`entries` leer) — rendert
  nichts; die Zeile sagt „kein Satz“, die App hat dafür den Reiter „Ohne
  Vorschlag“. **Leer nach Filter, lädt, Fehler** — entfallen: der Aufklapper
  bekommt seine Daten mit der Zeile und lädt nichts nach; Laden und Fehler
  trägt die Liste (`JournalEntryReviewList` `loading`, `error`).

## Stories

`v3/Entitäten/Buchungssatz/BookingReview` (umgebaut, höchstens 10):

| Story | Beweist |
|---|---|
| `ListCompact` | Befund mit Hinweis der Prüf-KI und roter Prüfung, Begründung zu, Prüfungen zu, Technisch, Leiste |
| `JudgeHidden` | `show.judge = false`: der Befund ohne Urteil der Prüf-KI, nur die rote Prüfung (nachgetragen 2026-12-09 nach der Abnahme, Story-Deckung `show`) |
| `WithRefs` | Schlüssel im Text der Prüf-KI und in der Begründung als Links |
| `ListFull` | `lines="full"` mit Grid |
| `CaseEditable` | `lines="full"` mit Editor; die Zahlung unter „Weitere Buchungen“ offen |
| `RoutineCase` | kein Prüfgrund, Prüf-KI bestätigt mit Satz: kein Befund, „Prüf-KI: Bestätigt“ zu, alles zu |
| `ExpenseWithPayment` | zwei Sätze, `caseKind`, Kennungen, Zahlung zu; darunter § 13b mit Prüfgrund ohne Befund (`reason.detail`) |
| `InUse` | wie bisher, mit Evidenz rechts |
| `InFoldout` | im `ExpandableRow` mit Leiste |

Showcase `Seiten/Stapelabnahme/Schritt 3` (neu, `src/showcase/batch-review/Step3Review.stories.tsx`;
je Story die Liste mit aufgeklappter erster Zeile und zwei Routinezeilen,
Prüfgrund und Score aus `reviewScore()` des Spiegels, Daten erfunden; Breite
1280 und 390 über den Viewport):

| Story | Konstellation |
|---|---|
| `Routine` | ein Satz, Prüf-KI bestätigt, nichts zu prüfen |
| `JudgeNote` | Aufwand mit Zahlung, Hinweis zur Rechnungsabgrenzung (der Fall des Owners) |
| `FlaggedPayment` | Rücklastschrift: der zweite Satz ist beanstandet und steht vorn; Begründung offen |
| `Adjusted` | von der Prüf-KI korrigiert (Buchungstext) |
| `RedCheck` | rote Prüfung „Betrag weicht ab“, Prüf-KI bestätigt |
| `WithoutJudge` | nicht gegengeprüft |
| `Unsure` | Ludwig unsicher, Begründung offen |
| `SeveralFindings` | Befunde an zwei Sätzen |
| `Released` | schon übernommen, Lesemodus mit „Freigabe zurückziehen“ |
| `ReverseCharge` | § 13b mit vier Zeilen, lange Namen |

## Ausbau

| Was fehlt | Welche Prop es trägt | Woran man merkt, dass es Zeit ist |
|---|---|---|
| Vorher/Nachher bei `adjust` | `BookingReviewEntry.judgeChanges?` → `DiffView` (B3) | die App liefert die geänderten Felder der Prüf-KI |
| Kriterium der Prüf-KI als Wort („Leistungszeitraum“) | `ReviewReasonView.detail` oder eigenes Feld | die Prüf-KI liefert Kriterien in Klartext |
| Tasten im Aufklapper der Liste | keine Prop: die App bindet A/N/R/E an die fokussierte Zeile | die Liste bekommt einen Tastaturweg je Zeile |

## Abnahmekriterien

Fest (gilt immer):

- [ ] `pnpm typecheck` und `pnpm build` grün, `pnpm check:type` grün
- [ ] Datei nach der Familie benannt, Story daneben, Titel in der richtigen Gruppe
- [ ] Code englisch; `@when`/`@instead` an jedem Export
- [ ] Kein Hex, kein px, keine lokale Label-Map; Status nur über Registry
- [ ] Alle Stories oben vorhanden; ausgeschlossene Zustände begründet
- [ ] Prüfliste `design-guidelines.md` §9 durchgegangen
- [ ] Im Browser angesehen (Storybook), nicht nur gebaut

Variabel (aus dieser Spec):

- [ ] V1 Befund steht als erstes im Aufklapper, eröffnet mit `reason.label`, Satz aus der Registry `review_reason` (`ListCompact`, Showcase `JudgeNote`)
- [ ] V2 Der Text der Prüf-KI steht einmal im ganzen Aufklapper, in Textfarbe, ohne „mehr“ (Showcase `JudgeNote`: Text genau einmal im DOM)
- [ ] V3 Stufe des Rahmens nach A7; ein Hinweis trägt kein Warndreieck (`JudgeNote` neutral, `FlaggedPayment` warning, `RedCheck` danger)
- [ ] V4 Ohne Prüfgrund und ohne Befund kein Kasten (`RoutineCase`, Showcase `Routine`)
- [ ] V5 Begründung zu; offen bei „Geraten“ oder „Beanstandet“ (`Unsure`, `FlaggedPayment`)
- [ ] V6 Unter der Buchung nur bestandene und nicht prüfbare Prüfungen, je eine zugeklappte Zeile; Gelbes und Rotes nur im Befund (`ListCompact`)
- [ ] V7 „Regeln“ hat eine Überschrift wie „Quellen“, die Liste ist aufklappbar; Regelcodes nur unter „Technisch“ (`ListCompact`)
- [ ] V8 Zweiter Satz unter „Weitere Buchungen des Sachverhalts“, zu, mit Kennung, Konten, Betrag, Sicherheit; offen mit Befund (`ExpenseWithPayment`, `FlaggedPayment`, `SeveralFindings`)
- [ ] V9 `lines="full"`: weitere Sätze offen (`CaseEditable`)
- [ ] V10 Die Leiste steht direkt unter dem letzten Satz: zwischen der Unterkante des letzten Buchungsblocks und der Leiste liegt nur `--space-4`, nichts dazwischen; im Showcase `JudgeNote` bei 1280 px höchstens 760 px unter der Zeilenoberkante, gemessen (kalibriert 2026-12-09 vor der Abnahme: die 520 px waren geschätzt, gemessen sind 733 px — Befund mit ganzem Text der Prüf-KI, drei Zeilen, vier Faltzeilen und der zugeklappte zweite Satz; gestrichen wird davon nichts, weil jede Zeile eine Frage der Sachbearbeiterin beantwortet)
- [ ] V11 Kennung `SV-…` unter dem Namen in der Spalte „Sachverhalt“, Kennung `…/E1` im Kopf der Buchung (Showcase)
- [ ] V12 Jede `summary` per Tab erreichbar, Fokusring sichtbar, Trefferfläche ≥ 24 px hoch, gemessen
- [ ] V13 390 px: eine Spalte, kein Querlauf (Showcase bei 390)
- [ ] V14 `JournalEntryFacts` und `AiBookingNotes` falten die Regeln wie vorher (ihre Stories unverändert)
- [ ] V15 „Judge“ steht in keinem sichtbaren Text des Sets: Achse `judge` heißt „Prüf-KI“, `judge_note` „Hinweis der Prüf-KI“, P-JUDGE fragt „Was sagt die Prüf-KI zu diesem Satz?“ (Showcase `JudgeNote`; Suche nach `Judge` in Strings von `src/` findet nur Bezeichner und den Notiz-Schlüssel `JUDGE_STEP_HANDOVER_NOTE`)

## Owner-Entscheide (2026-12-09, „ok“ auf das Konzept)

1. Überschrift „Weitere Buchungen des Sachverhalts“.
2. Der Satz zum Urteil steht sichtbar im Befund (Registry-Beschreibung).
   Wortlaut neu für die App-Registry, siehe Befunde.
3. Knopfwörter: „Mit Hinweis übernehmen“ (statt „Hinweis + übernehmen“ /
   „Mit Hinweis freigeben“), „Zurück an Ludwig“ (ohne „mit Notiz“),
   „Ablehnen“ unter „Mehr“.
4. „Übernehmen“ bleibt immer der Primärknopf an erster Stelle.
5. Sachverhaltsnummer klein unter dem Namen (Owner: „kann auch klein drunter
   stehen“), Kennung je Satz im Kopf, Technisches je Satz hinter „Technisch“.
   **Benannte Ausnahme** zu 0284 („Kennung vor dem Namen“): in der Spalte
   „Sachverhalt“ der Prüfliste steht sie darunter, weil die Spalte bei
   1280 px rund 180 px misst und `SV-2026-0686` vor dem Namen die Hälfte
   davon nähme.
6. „Judge“ ist ein englischer Technikbegriff und kommt im UI nicht vor; es
   heißt immer **„Prüf-KI“** (die Prüf-KI · der Prüf-KI · Hinweis der Prüf-KI ·
   Urteil der Prüf-KI). Nachschub des Owners vom selben Tag; gilt für das
   ganze Set und die App (Guideline §13 A15, L-395).

## Befunde an die App

Eingetragen in `docs/befunde-app.md`:

- P-JUDGE nicht in `checks` des Aufklappers (heute doppelt).
- Leitsatz: der Satz mit dem Befund steht in der Zeile und als `entries[0]`.
- `ProposalRow.caseNumber` und `BookingReviewEntry.entryKey` liefern.
- `kindLabel` ohne Buchungsmodul; Modul, Version, Regelcodes, Prüfcodes,
  Satz-ID in `technical`; Regelquellen mit Klartextnamen als `label`.
- `reason` (= `reviewReasons[0]`) und `actions` an `BookingReview` geben;
  `FoldoutActions` und `hinweis` in den Slot; Leiste wie die Einzelsicht
  (Wörter, Reihenfolge), „Details anzeigen“ entfällt („Öffnen“ in der Zeile),
  „Beleg anzeigen“ an die Leiste rechts.
- Registry `review_reason`, neue Beschreibungen: `judge_note` „Richtig
  gebucht. Ein Punkt ist zu prüfen; zählt er für diesen Mandanten nicht,
  übernehmen Sie die Buchung.“ · `judge_flag` „Die Prüf-KI hält die Buchung für
  falsch. Geben Sie sie an Ludwig zurück oder korrigieren Sie sie selbst.“ ·
  `judge_adjust` „Die Prüf-KI hat Buchungstext, Belegfeld oder Kostenstelle
  geändert; fachlich ist die Buchung in Ordnung.“ Dazu: `judge_adjust` heißt
  „Korrigiert“, die Achse `judge` sagt „Angepasst“ — ein Wort wählen.
- „Zurück an Ludwig“: erster Baustein „Wie von der Prüf-KI vorgeschlagen“, wenn der
  Satz ein Urteil mit Text hat.
- **„Judge“ → „Prüf-KI“ in jedem sichtbaren Text der App** (L-395): Registry,
  Prüfpunkte, Prüfgrund-Wörter, Laufbericht, Formular-Bausteine, GLOSSARY.
  Im Spiegel vorgezogen (`docs/spiegel-vormerkungen.md`, 2026-12-09).

## Abnahme

**Schlanke Abnahme (Schnittstelle) + V1–V15 im Browser.** Geprüft gegen diese
Spec und den Arbeitsbaum (Diff gegen HEAD `21a9686`), Storybook auf 6107,
Playwright-Chromium, 1280 px, V13 bei 390 px. Story-IDs gekürzt: `bkr--…` =
`v3-entitäten-buchungssatz-bookingreview--…`, `s3--…` =
`seiten-stapelabnahme-schritt-3--…`. Screenshots unter `.playwright-mcp/0289-*.png`.

| Kriterium | Nachweis (Story-ID · Befehl · Screenshot) | Ergebnis |
|---|---|---|
| F1 `pnpm typecheck` und `pnpm build` grün, `pnpm check:type` grün | `pnpm typecheck` Exit 0 · `pnpm check:type` Exit 0 („0 older findings“). `pnpm build` hier nicht ausgeführt: Auftrag, der Bau läuft im Worktree | ✓ (ohne `build`, siehe offene Punkte) |
| Schlank: Wächter über den Exit-Code, Selbsttests | `check:language` 0 · `check:css` 0 („dist/ludwig.css matches src/styles“) · `check:when` 0 · `check:icons` 0 · `check:contrast` 0 · `check:domain-paths` 0 · `check:format` 0 · `check:classes` **1**: `v3clt`, `v3clt__step`, `v2tbl__foot`, `cy-page`, alle schon auf HEAD ohne Regel, Dateien nicht im Diff, keine `v3bkr`-Klasse. `--test` der neun Wächter mit Selbsttest: alle Exit 0 | ✓ für 0289 |
| F2 Datei nach der Familie benannt, Story daneben, Titel in der richtigen Gruppe | `entities/journal-entry/BookingReview.tsx`, Story daneben, Titel `v3/Entitäten/Buchungssatz/BookingReview`; Showcase `src/showcase/batch-review/Step3Review.stories.tsx`, Titel `Seiten/Stapelabnahme/Schritt 3` neben `Schritt 0` | ✓ |
| F3 Code englisch; `@when`/`@instead` an jedem Export | `check:language` 0, `check:when` 0; `BookingReview` trägt beides, neue JSDoc englisch. Aber `Step3Review.stories.tsx:94` `const KIND = { Aufwand: "expense", Zahlung: "payment", Erlös: "revenue" }`: deutsche Schlüssel im Showcase, gelesen über `e.kindLabel as keyof typeof KIND` (:126), ein Rückweg vom sichtbaren Wort zum Code (Owner 2026-09-10: auch nicht in Showcase und Fixtures) | ✗ |
| F4 Kein Hex, kein px, keine lokale Label-Map; Status nur über Registry | `BookingReview.tsx`: Wörter über `resolveStatus`, `AXIS_LABEL`, `StatusBadge`; `DERIVED_REASON`/`VERDICT_REASON` bilden Codes auf Codes ab, keine Labels. CSS-Block `v3bkr*` nur Tokens | ✓ |
| F5 Alle Stories oben vorhanden; ausgeschlossene Zustände begründet | `index.json`: 8 Stories `bkr--…`, 10 Stories `s3--…`, Namen wie in der Spec; leer, lädt und Fehler unter „Verhalten“ begründet. `s3--released` zeigt „Freigabe zurücknehmen“ (`Step3Review.stories.tsx:205`), die Spec „Freigabe zurückziehen“; die App sagt am freigegebenen Fall „Freigabe zurückziehen“ (`docs/ludwig/web-ui.md:957`, `withdrawCaseReleaseAction`), „zurücknehmen“ ist das Wort des Stapels (`batch-process.ts:253`) | ✗ |
| Schlank: jede Prop gegen die Schnittstelle, Story-Deckung | Typ, Pflicht und Vorgabe von `entries`, `reason`, `actions`, `caseKind`, `lines` (`compact`), `show`, `accountHref`/`taxKeyHref`/`refs`, `entryKey`, `technical`, `ProposalRow.caseNumber` wie in den Tabellen; Nachweise vorhanden außer bei `show`: die Spec nennt `RoutineCase` mit `judge: false`, die Story setzt kein `show`, und keine Story zeigt einen Befund ohne Urteil. Die Zeile der Spec ist in sich schief: `RoutineCase` hat keinen Befund, aus dem das Urteil fallen könnte | ✗ |
| F6 Prüfliste `design-guidelines.md` §9 durchgegangen | Hover: jede `summary` wechselt auf `rgb(244,246,248)`, `cursor: pointer` · Fokusring 2 px `rgb(59,143,196)`, ≈ 3,5:1 auf Weiß · Trefferfläche ≥ 26,8 px · Schrift aus der Skala · `h3` „Buchung“ und „Weitere Buchungen des Sachverhalts“, `h4` „Quellen“ unter dem `h2` der Karte · Kennung unter dem Namen als benannte Ausnahme A16. **Gerissen:** „`min-width: 0` bzw. `minmax(0, …)`“: `.v3bkr__folds { display: grid; min-width: 0 }` (`v3.css:5702`) hat eine `auto`-Spur, siehe V13 | ✗ |
| F7 Im Browser angesehen (Storybook), nicht nur gebaut | 37 Stories bei 1280 px geladen (8 `bkr`, 10 `s3`, 8 `journalentryfacts`, 7 `aibookingnotes`, 4 `journalentryreviewlist`): jede rendert, keine Fehler- oder Warnmeldung in der Konsole, kein Querlauf. `0289-judge-note-1280.png` | ✓ |
| V1 Befund zuerst, eröffnet mit `reason.label`, Satz aus `review_reason` | `.v3bkr__finding` ist das erste Kind von `.v3bkr`. `bkr--list-compact`: „Belegnummer.“ (= `reason.label`) + Beschreibung von `check_red`; `s3--judge-note`: „Hinweis der Prüf-KI.“ + „Richtig gebucht. Ein Punkt ist zu prüfen; …“, wörtlich aus der Registry | ✓ |
| V2 Text der Prüf-KI einmal, in Textfarbe, ohne „mehr“ | `s3--judge-note`: „Rechnungsabgrenzungsposten auf 0980“ 1× im HTML, 1× im sichtbaren Text, nur im Befund; Farbe des `.v3text` `rgb(45,45,45)` = `--color-text`; kein Knopf „mehr“ (rund 370 Zeichen, `max={700}`) | ✓ |
| V3 Rahmen nach A7, Hinweis ohne Warndreieck | `s3--judge-note`: `v2callout` ohne Ton, Zeichen `lucide-info` „Hinweis“; `s3--flagged-payment`: `v2callout--warning`, `lucide-triangle-alert`; `s3--red-check`: `v2callout--danger`, `lucide-circle-x` | ✓ |
| V4 Ohne Prüfgrund und Befund kein Kasten | `bkr--routine-case` und `s3--routine`: Kinder von `.v3bkr` nur `item` und `decide`, kein `.v3bkr__finding` | ✓ |
| V5 Begründung zu; offen bei „Geraten“ oder „Beanstandet“ | Offen in `s3--unsure` (Geraten), `s3--flagged-payment` und `s3--several-findings` (Leitsatz beanstandet); in den übrigen 15 Stories zu | ✓ |
| V6 Unter der Buchung nur Bestandenes und nicht Prüfbares, je eine Zeile zu | `bkr--list-compact`: „3 von 3 Prüfungen bestanden“ und „1 Prüfung nicht prüfbar“, beide zu; P-BELEG (rot) nur im Befund. Zur Zahl siehe offene Punkte | ✓ |
| V7 „Regeln“ wie „Quellen“, aufklappbar; Codes nur unter „Technisch“ | `bkr--list-compact`, `s3--unsure`, alles offen: „Regeln“-`summary` 12,5 px / 700 / `rgb(92,92,92)` wie `h4` „Quellen“, an derselben Kante, zu; Liste im Klartext („Regel Eingangsrechnung erkannt“); `booking_type.supplier_invoice@3` und `tax_key.vat_rate_from_document@1` nur in `.v3tech`, in keinem `title` | ✓ |
| V8 Zweiter Satz unter „Weitere Buchungen“, zu, mit Kennung, Konten, Betrag, Sicherheit; offen mit Befund | `bkr--expense-with-payment`: „Zahlung SV-2026-0686/E2 70044 an 1800 · 1.475,60 € Sicherheit: Sicher Freigegeben“ unter „Weitere Buchungen des Sachverhalts · Satzarten: Aufwand mit Zahlung“, zu; `s3--flagged-payment`: E1 ohne Befund zu; `s3--several-findings`: E1 mit Befund offen | ✓ |
| V9 `lines="full"`: weitere Sätze offen | `bkr--case-editable`: Zahlung E2 offen | ✓ |
| V10 Leiste direkt unter dem letzten Satz; `JudgeNote` ≤ 760 px | Alle 10 `s3--…`: Unterkante des letzten Blocks bis Leiste 16 px = `--space-4`, Leiste so breit wie `.v3bkr` (1182 px), nichts dazwischen. `s3--judge-note` bei 1280: Leiste 733 px unter der Zeilenoberkante | ✓ |
| V11 `SV-…` unter dem Namen, `…/E1` im Kopf | Alle 10 `s3--…`: `RecordKey` gedämpft (`rgb(92,92,92)`) direkt unter dem Namen (0 px Abstand, gleiche linke Kante); Kopf „Buchung SV-2026-0686/E1“ | ✓ |
| V12 Jede `summary` per Tab, Fokusring, ≥ 24 px | Tab-Lauf in `s3--judge-note`, `s3--several-findings`, `s3--unsure`, `bkr--list-compact`: jede sichtbare `summary` erreicht, `:focus-visible` mit 2-px-Ring, im Bild; verschachtelte erst bei offenem Elternteil (natives `details`). Alles offen in allen 18 Stories: kleinste `summary` 26,8 px („Regeln“) | ✓ |
| V13 390 px: eine Spalte, kein Querlauf | Alle 10 `s3--…` bei 390: Seite 390 px breit, Teile untereinander (63–355). Nach Klick auf „Technisch“ (`s3--unsure`, `s3--judge-note`): Technik-Tabelle 88–589, Begründungstext bis 589, Faltzeilen bis 597 px; die Karte endet bei 374 und schneidet ab (`overflow: clip`), nichts scrollt. Ursache: `.v3bkr__folds` (`v3.css:5702`) ohne `grid-template-columns: minmax(0, 1fr)`; `.v3tech__code { white-space: nowrap }` (`v3.css:656`) setzt die Spur auf rund 500 px, und jede Faltzeile der Spur wird so breit. Bei 700 und 1280 px kein Überlauf. `0289-390-unsure-technisch.png` | ✗ |
| V14 `JournalEntryFacts` und `AiBookingNotes` falten Regeln wie vorher | `git diff HEAD`: beide Story-Dateien unverändert; `aiSourcesToProvenance` unverändert, in `AiBookingNotes.tsx` nur das Wort „Prüf-KI“. `journalentryfacts--filled`, `--edges`, `--in-use`: eine Zeile „Regeln 2“. Die `aibookingnotes`-Stories haben keine Regelquellen | ✓ |
| V15 „Judge“ in keinem sichtbaren Text | `grep Judge` in `src/**/*.ts(x)` außerhalb von Kommentaren: nur Bezeichner und `JUDGE_STEP_HANDOVER_NOTE`. Im Browser alle 18 Stories, alles offen: kein „Judge“ in Text, `title`, `aria-label`; `AXIS_LABEL.judge` „Prüf-KI“, `judge_note` „Hinweis der Prüf-KI“, P-JUDGE „Was sagt die Prüf-KI zu diesem Satz?“ (`s3--judge-note`). Hinweis in den offenen Punkten | ✓ |

Abgenommen von / am: Abnahme-Agent, 2026-12-09, schlanke Abnahme
(Schnittstelle) + V1–V15 im Browser. Ergebnis: fünf Zeilen ✗ (F3, F5,
Story-Deckung `show`, F6 und V13 mit derselben Ursache). Status bleibt `Abnahme`.

Offene Punkte (müssen vor `fertig`):

1. **V13 / §9:** `.v3bkr__folds` braucht `grid-template-columns: minmax(0, 1fr)`,
   die Tabelle hinter „Technisch“ einen eigenen Querscroll. Danach bei 390 px
   mit offenem „Technisch“ nachmessen: Begründungstext bricht in der Karte um,
   die Tabelle scrollt in sich.
2. **F5:** `s3--released`: „Freigabe zurückziehen“ statt „Freigabe zurücknehmen“
   (`Step3Review.stories.tsx:205`), wie Spec und App am freigegebenen Fall.
3. **Story-Deckung `show`:** eine Story, in der `show={{ judge: false }}` das
   Urteil aus einem Befund nimmt (etwa `ListCompact` mit Urteil), oder die
   Nachweis-Spalte der Spec per datiertem Nachtrag richten. Das ist ein Mangel
   der Spec: `RoutineCase` kann es nicht zeigen.
4. **F3:** Im Showcase trägt die Fixture den Code der Satzart (`"expense"` …),
   nicht das deutsche Wort als Schlüssel; ohne `as`.

Zur Kenntnis (kein Kriterium dieser Spec):

5. **Zahl „x von y bestanden“:** `CheckItems` bekommt nur Bestandenes und nicht
   Prüfbares (`BookingReview.tsx:250`, `:325`) und zählt `y` daraus.
   `s3--red-check` sagt „7 von 7 Prüfungen bestanden“ unter „Betrag weicht ab“
   (8 Prüfungen gelaufen, 7 bestanden), `bkr--list-compact` „3 von 3“ neben
   einer roten. Die Einordnung nennt `checkSummary` für die Zahl.
6. **Urteil doppelt bei zwei Befunden:** `s3--several-findings` zeigt unter
   „Beanstandet.“ noch „Prüf-KI: Beanstandet“ an E2. Der Code zeigt das Urteil,
   sobald mehr als ein Satz eines hat (`BookingReview.tsx:376`), die Spec nur,
   wenn das eröffnende Wort kein Grund der Prüf-KI ist. Für E1 hilft es, für E2
   wiederholt es das Wort.
7. **„Judge“ in Story-Beschreibungen:** zwei in 0289 neu geschriebene
   Beschreibungen sagen noch „Judge“ (`BookingReview.stories.tsx:127`,
   `:317–318`). `check:language` zählt Story-Beschreibungen als Nutzertext
   (0098 M10); ohne Docs-Seiten werden sie heute nicht gerendert. Die
   Sidebar-Namen „Judge Note“ und „Without Judge“ kommen aus den Exportnamen,
   die die Spec vorgibt.
8. **Registry:** `agent_run_phase.final_review` sagt „Die zweite Prüf-KI … Seine
   Rückgaben“, richtig „Ihre“ (`status-registry.ts:1559`).
9. **`pnpm build`** lief nicht in dieser Abnahme. Das Ergebnis aus dem Worktree
   steht beim Auftraggeber.
10. **`check:classes` Exit 1** liegt vor 0289 (vier Klassen ohne Regel, siehe
    Zeile „Wächter“). Gehört nicht zu dieser Spec, gehört aber auf die Liste.

### Runde 2 (2026-12-09)

Nachprüfung nur der fünf ✗ und der behobenen offenen Punkte aus Runde 1,
gegen den Arbeitsbaum. Storybook 6107, Playwright-Chromium, 390 und 1280 px,
in allen 19 Stories (`bkr` jetzt 9, `s3` 10) jede Faltzeile offen.

| Kriterium | Nachweis (Story-ID · Befehl · Screenshot) | Ergebnis |
|---|---|---|
| V13 390 px: eine Spalte, kein Querlauf | `.v3bkr__folds` hat jetzt `grid-template-columns: minmax(0, 1fr)` (`v3.css:5707`), `.v3tech__code` bricht unter 640 px um (`v3.css:660`). `s3--unsure` mit „Technisch“ offen: Faltzeilen 80–338, Technik-Tabelle 88–330, Karte 16–374, Karte sw 356 = cw 356, Seite 390. Alle 19 Stories mit allem offen: Seite 390, kein `.v2card`/`.v3bkr` mit sw > cw, rechte Kante höchstens 374. `0289-r2-390-unsure-technisch.png` | ✓ |
| F6 §9 `minmax(0, …)` im Rasterkind | wie V13; bei 1280 bleibt `.v3tech__code` `nowrap`, alle 19 Stories ohne Überlauf (sw = cw) | ✓ |
| F5 Alle Stories oben vorhanden | `s3--released`: Knopf „Freigabe zurückziehen“ (`Step3Review.stories.tsx:208`). `index.json`: 9 Stories `bkr--…` wie die Story-Tabelle der Spec (mit `JudgeHidden`), 10 `s3--…` | ✓ |
| Schlank: Story-Deckung `show` | `bkr--judge-hidden` (`show={{ evidence: false, judge: false }}`, Urteil `adjust` mit Text in den Daten), alles offen: Befund „Belegnummer.“ mit `v2callout--danger` und Zeichen „Fehler“ (rote Prüfung, A7), 0× „Prüf-KI“, der Text der Prüf-KI steht nicht im HTML; Faltzeilen „Begründung · 2 Quellen · 7 Regeln“, „Regeln 7“, „3 von 3 Prüfungen bestanden“, „1 Prüfung nicht prüfbar“. Spec nennt die Story in Schnittstelle und Story-Tabelle | ✓ |
| F3 Code englisch | `Step3Review.stories.tsx:95–97` `KIND_LABEL = { expense: "Aufwand", … }` und `kindOf()`, kein `as` auf ein deutsches Wort; `check:language` Exit 0 („0 German comment lines“) | ✓ |
| Offener Punkt 6: Urteil doppelt | `s3--several-findings`: Kopf „Beanstandet.“; E2 (Zahlung, `flag`) ohne Plakette, E1 (Aufwand, `confirm_with_note`) mit „Prüf-KI: Bestätigt mit Hinweis“, weil das Wort oben es nicht sagt. `s3--adjusted`: „Korrigiert.“ ohne Plakette. Stelle `said()` in `BookingReview.tsx:376`, `:397` | ✓ |
| Offene Punkte 7 und 8: „Judge“ und „Seine“ | `grep Judge BookingReview.stories.tsx`: nur der Exportname `JudgeHidden`; `status-registry.ts:1559` „Ihre Rückgaben“. Browser: 0× „judge“ (auch klein) im Text aller 19 Stories bei 390 und 1280 | ✓ |
| Befehle | `pnpm typecheck` 0 · `check:type` 0 · `check:language` 0 · `check:when` 0 · `check:icons` 0 · `check:format` 0 · `check:classes` 0 (Punkt 10 aus Runde 1 erledigt) · `--test` von check-language, check-when, check-type 0. `check:css` Exit 1 („dist/ludwig.css ist veraltet“): laut Auftraggeber erwartet, da das Bündel im Worktree aus den gestagten Quellen gebaut wird, nicht als ✗ gewertet. Konsole: keine Fehler- oder Warnmeldung | ✓ |

Abgenommen von / am: Abnahme-Agent, 2026-12-09, Runde 2. Alle Zeilen aus
Runde 1, die ✗ waren, sind jetzt ✓. Status auf `fertig`.

Offene Punkte nach Runde 2 (keine ✗ dieser Spec):

- **„x von y bestanden“** zählt die Prüfungen im Befund nicht mit
  (`s3--red-check` „7 von 7“, `BookingReview.tsx` `CheckItems items={passed}`).
  Vom Auftraggeber vertagt: `CheckItems` braucht eine neue Prop, eigene Spec.
- **`pnpm build`** und **`check:css`** gelten für den Worktree des Commits.
  Die Ergebnisse dort stehen beim Auftraggeber.
