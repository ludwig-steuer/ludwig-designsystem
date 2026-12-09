# 0280 · Regeln eingeklappt, Lesebreite für Judge und Rückfrage

| | |
|---|---|
| Status | fertig: gebaut 2026-12-09, fremd abgenommen 2026-12-09 in drei Runden (erst M1/M2, dann M3/M4, zuletzt 0 M) |
| Stufe | `patterns/Provenance` (`ProvenanceSource.group`, `ProvenanceSources`) · `entities/journal-entry/AiBookingNotes` (`aiSourcesToProvenance`) · `primitives/FieldList` (nur CSS, `values="prose"`) · `entities/clarification/ClarificationCard` (nur CSS). Seit dem Nachtrag unten nicht mehr in `BookingReview` selbst |
| Klassen-Test | Teil 1 nein, Entität Buchungssatz. Teil 2 ja: Sätze in einer Liste lesen sich auch in einer Versicherungs-App mit Lesebreite besser |
| Quelle | Owner-Wunsch 2026-12-09 aus der Abnahme auf Staging, über ludwig-architekt. Ansichten: `…/close/bookings?tab=needs_review` und `…/close/questions` (Beispiel-Mandant und -Stapel nennt ludwig-architekt; keine Echtdaten im Repo) |
| Ersetzt | nichts in der App. Die App hebt den Zeiger, ohne ihren Code zu ändern |
| Regel (spec-schreiben §3) | 2: erweitern. `Disclosure` mit `count` trägt die eingeklappte Zeile (dieselbe Form wie „Grundlage“ in 0241). `--content-measure` ist der vorhandene Token für Fließtext (`lw-ui-text`, 68ch). Kein neuer Token, keine neue Klasse. Eine neue Prop seit dem Nachtrag: das optionale Feld `ProvenanceSource.group` |
| Spec von / am | Claude, 2026-12-09 |

## Ziel

In der Prüfung eines Satzes stehen unter „Quellen“ heute sieben bis acht
Regelcodes, jeder in einer eigenen Zeile („Regel booking_type.supplier_invoice@3“
…). Für die Sachbearbeiterin sagen sie nichts, und sie schieben den Beleg aus
dem Blick. Ab jetzt stehen die Regeln eingeklappt in einer Zeile „Regeln“ mit
ihrer Zahl. Der Beleg und die übrigen Quellen bleiben offen sichtbar.
Außerdem laufen die Einschätzung des Judge und der Text einer Rückfrage auf
breiten Bildschirmen nicht mehr über die ganze Breite. Sie brechen bei der
Lesebreite für Fließtext um. Der Abschnitt und die Karte bleiben dabei so
breit wie heute.

## Einordnung

- **Wiederverwenden:** `Disclosure` (`@when` „a long list under a summary“)
  trägt die eingeklappte Zeile mit Zahl. `ProvenanceSources` zeichnet beide
  Listen. Seit dem Nachtrag faltet es selbst, über das Feld `group`. `--content-measure` ist dasselbe Maß, das
  `lw-ui-text` und damit die „Begründung“ direkt darüber schon haben.
- **Eine Lesebreite für beide Stellen:** der Token `--content-measure`, keine
  neue Klasse. Die beiden Texte haben verschiedene Klassen und eigene Regeln,
  aber denselben Wert.
- **Judge als Systemfall:** Die Einschätzung ist ein Wert von
  `FieldList values="prose"` (über `ProvenanceRows`). Wenn jeder Wert dort ein
  Satz ist, bekommt jeder Wert die Lesebreite, nicht nur der des Judge. Das
  betrifft auch `ProvenanceNote`, die Box „KI-Buchungshinweise“ und
  `FactRecordView`. Dort sind die Werte ebenfalls Sätze, und in schmalen
  Spalten (Drawer, Seitenspalte) greift das Maß nicht.
- **Rückfrage:** Das hebt den Nachtrag 0242 vom 2026-11-03 teilweise auf.
  In der Schrittform behalten Frage und Kontext eine gemeinsame Kante, jetzt
  aber beide bei `--content-measure` statt ohne Maß. Die Abnahme damals hatte schon gewarnt:
  „Wird die Fragenspalte breiter, werden die Zeilen … gemeinsam länger.“

## Schnittstelle

Keine neue Prop an `BookingReview`. Neu seit dem Nachtrag: `ProvenanceSource.group` (Tabelle dort).

### Teil 1 · `BookingReview`, Abschnitt „Quellen“

| Was | Verhalten |
|---|---|
| Quellen ohne `art: "rule"` | stehen wie heute in ihrer Reihenfolge, offen |
| Quellen mit `art: "rule"` | stehen nach den übrigen in **einer** `Disclosure`: `summary="Regeln"`, `count` = Anzahl, `tone="quiet"`, eingeklappt. Aufgeklappt zeigt sie die Regeln als `ProvenanceSources` wie heute |
| nur Regeln | Überschrift „Quellen“, darunter nur die eingeklappte Zeile |
| keine Regeln | keine eingeklappte Zeile, alles wie heute |

Auch eine einzelne Regel wird eingeklappt. Dieselbe Sache hat überall
dieselbe Form, und eine Regel sagt dem Leser so wenig wie acht.

### Teil 2 · Lesebreite

| Stelle | Regel |
|---|---|
| `FieldList values="prose"`, Wertzelle | `max-width: var(--content-measure)`. Die Liste bleibt so breit wie heute |
| `ClarificationCard`, Frage unter dem Schritt-Titel (`.v2clc__head > .lw-ui-text`) | die lokale Regel `max-width: none` entfällt, es gilt das `--content-measure` von `lw-ui-text` |
| `ClarificationCard`, `.v2clc__question` (Kartenform) und `.v2clc__prose` (Kontext und Text) | `max-width: var(--content-measure)` |
| Karte, Antwortbereich, Hinweise (`Callout`), „Grundlage“, Verlauf | unverändert volle Breite |

Seit dem Nachtrag vom 2026-12-09 faltet `ProvenanceSources` selbst (Feld
`group`). Die Regeln eines Buchungssatzes stehen damit auch im Drawer und in
der Box „KI-Buchungshinweise“ eingeklappt. Die erste Fassung hatte die Box
bewusst ausgenommen, dazu der Nachtrag unten.

## Verhalten

- Die eingeklappte Zeile ist ein natives `<details>`: Tab erreicht sie, Enter
  oder Leertaste klappt sie auf, der Fokusring ist sichtbar. Die Trefferfläche
  ist mindestens 24 px hoch.
- Hover auf der Zeile wie an jeder `Disclosure`.
- `BookingReview` bleibt Server-fähig: kein Zustand, keine neue Client-Insel.
- Die Zustände von `BookingReview` ändern sich nicht. Fehlen Quellen, steht
  der Abschnitt wie heute nicht da.

## Stories

| Story | Beweist |
|---|---|
| `v3/Entitäten/Buchungssatz/BookingReview` `CaseEditable`, `InUse` | Beleg und Vorbuchungen offen, darunter „Regeln 7“ eingeklappt. Aufgeklappt stehen sieben Regelcodes. Judge-Satz bei 1920 px mit Lesebreite |
| `…/BookingReview` `ListCompact` | dasselbe in der kompakten Form der Liste (weiße Kästen), die Ansicht des Owners |
| `…/BookingReview` `InFoldout` | Quellen ohne Regeln: keine eingeklappte Zeile |
| `v3/Entitäten/Buchungssatz/AiBookingNotes` `Box`, `SourceKinds`, `Sources` | dieselbe Faltung in der Box „KI-Buchungshinweise“, Zeile „Quellen“ |
| `v3/Entitäten/Buchungssatz/JournalEntryFacts` `Filled` | dieselbe Faltung im Drawer (über `ProvenanceNote`) |
| `v3/Patterns/Prüfen/Provenance` `SourceGroups` | `group` am Muster: offene Quellen plus Gruppe, nur eine Gruppe, zwei Gruppen |
| `v3/Entitäten/Klärung/ClarificationCard` Schrittform (`Step`, `StepFreeText`) | Frage und Kontext mit gemeinsamer Kante bei `--content-measure`, Antwortbereich volle Breite |

## Abnahmekriterien

Fest:

- [ ] `pnpm typecheck`, `pnpm build`, `pnpm check:type` grün; `check:css` ok (`dist/ludwig.css` neu gebaut)
- [ ] Code englisch, kein Hex, kein px, keine neue Klasse, kein neuer Token
- [ ] Im Browser gemessen (Storybook), nicht nur gebaut

Variabel:

- [ ] Teil 1: In `CaseEditable` stehen unter „Quellen“ zuerst „Rechnung RE-4471“ und „Vorbuchungen …“ offen, danach eine Zeile „Regeln“ mit der Zahl 7, eingeklappt. Kein Regelcode ist sichtbar, bis die Zeile aufgeklappt ist
- [ ] Teil 1: Tastatur: Tab erreicht „Regeln“, Enter klappt auf und zu, der Fokusring ist sichtbar. Trefferfläche ≥ 24 px, gemessen
- [ ] Teil 1: `InFoldout` (Quellen ohne Regeln) unverändert, ohne „Regeln“
- [ ] Teil 2: Die Einschätzung des Judge bricht bei 1920 px Fensterbreite höchstens bei `--content-measure` um, gemessen als berechnete `max-width` und rechte Zeilenkante. Der Abschnitt bleibt so breit wie die übrigen Abschnitte
- [ ] Teil 2: In der Schrittform von `ClarificationCard` haben Frage und Kontext dieselbe rechte Kante bei `--content-measure`. Antwortbereich und Karte sind breiter als der Text
- [ ] Teil 2: Beide Stellen nutzen denselben Wert (`--content-measure`, berechnet in px bei gleicher Schriftgröße gleich)
- [ ] Teil 2: Stichprobe `ProvenanceNote` oder `FactRecordView`: Werte brechen bei der Lesebreite um, die Label-Spalte ist unverändert

## Abnahme

Gemessen im laufenden Storybook (Port 6107) mit Playwright bei 1920 × 1200 px
(Gegenprobe 1280 px): `getBoundingClientRect`, `getComputedStyle`, Text-Ranges
nur über Textknoten, Kontrast aus den berechneten Farben gegen den
tatsächlichen Grund. Story-IDs ohne Präfix `v3-entitäten-buchungssatz-`,
`v3-entitäten-klärung-`, `v3-patterns-prüfen-`, `v3-entitäten-faktensatz-`.
Screenshots unter `/private/tmp/claude-501/s/320970995712/scratchpad/abn0280/`
(Kopie in `.playwright-mcp/abn0280/`, nicht im Repo). Wo die Story den Fall
nicht trägt, ist der Fall im Browser per DOM nachgestellt und so benannt.

| Kriterium | Nachweis (Story-ID · Befehl · Screenshot) | Ergebnis |
|---|---|---|
| `pnpm typecheck`, `pnpm build`, `pnpm check:type` grün; `check:css` ok | `typecheck` Exit 0; `check:type` Exit 0 („0 older findings“); `check:css` Exit 0 („dist/ludwig.css matches src/styles“). In `dist/ludwig.css` stehen `.v2clc__prose,.v2clc__question{max-width:var(--content-measure)}` und die neue `.v2fields--prose`-Regel, die alte `.v2clc__head>.lw-ui-text{max-width:none}` fehlt. `check:classes` Exit 1 mit genau den vier bekannten Altklassen (`v3clt__step`, `v3clt`, `v2tbl__foot`, `cy-page`), keine neue. `check:language` 0. `pnpm build` laut Auftrag nicht wiederholt | ✓ |
| Code englisch, kein Hex, kein px, keine neue Klasse, kein neuer Token | `git diff`: `Sources` (nicht exportiert) und Kommentare englisch, Deutsch nur in „Quellen“, „Regeln“; Story-Kommentar englisch, zitiert das UI-Wort „Regeln“ wie im Haus üblich. Kein Hex, kein px in TSX und CSS-Diff. Klassen nur vorhandene (`v2disc*` über `Disclosure`, `lw-ui-group v3bkr__label`), Token nur `--content-measure` (68ch). Kein `"use client"`, keine Hooks: `BookingReview` bleibt Server-fähig | ✓ |
| Im Browser gemessen | Alle Zeilen unten. Keine `console.error` in den besuchten Stories | ✓ |
| Teil 1: „Quellen“ in `CaseEditable`: Beleg und Vorbuchungen offen, danach „Regeln 7“ eingeklappt, kein Regelcode sichtbar | `bookingreview--case-editable`: Kinder des Abschnitts in Reihenfolge `h3` „Quellen“ · `ul.v3prov__sources` (Beleg „Rechnung RE-4471“, Bisherige Buchungen „Vorbuchungen Bürobedarf Meier GmbH“) · `details.v2disc.v2disc--quiet` mit `open=false`, Label „Regeln“, `.v2disc__count` „7“. `innerText` des Abschnitts endet auf „Regeln 7“; alle 7 Regel-`li` haben `checkVisibility()` = false. Ebenso `bookingreview--in-use` (728 px). Screenshots `01-case-editable-1920-closed.png`, `05-in-use-1920.png` | ✓ |
| Teil 1: Tab erreicht „Regeln“, Enter auf und zu, Fokusring sichtbar, Trefferfläche ≥ 24 px | `case-editable`: Fokus auf „Speichern & freigeben“ (letzter Stopp davor), dann ein einzelnes `Tab` → `SUMMARY` „Regeln7“, `:focus-visible` true, Ring `2px solid rgb(59,143,196)`, Offset −2 px, 3,28:1 gegen `rgb(244,246,248)`. `Enter` → `open` true, 7 Regeln sichtbar („Regel · booking_type.supplier_invoice@3“ …); zweites `Enter` → `open` false, Fokus bleibt auf `SUMMARY`. Trefferfläche 874 × 36,9 px (bei 1280 px ebenso), Text und „7“ `rgb(92,92,92)` 6,17:1. Hover: `:hover` true, Grund `--color-bg-soft` wie an jeder `Disclosure` (siehe H3). Screenshots `03-case-editable-regeln-focus.png`, `04-case-editable-regeln-open.png` | ✓ |
| Teil 1: `InFoldout` ohne Regeln unverändert | `bookingreview--in-foldout`: Abschnitt = `h3` „Begründung“ · Text · `h3` „Quellen“ · `ul` mit 2 Quellen; 0 `details` im Abschnitt, „Regeln“ kommt auf der Seite nicht vor. Dieselbe DOM-Folge wie vor dem Bau (Fragment `h3` + `ProvenanceSources`). Screenshot `06-in-foldout-1920.png` | ✓ |
| Teil 2: Judge bricht bei 1920 px höchstens bei `--content-measure` um; Abschnitt so breit wie die übrigen | `case-editable`: Wertzelle „Einschätzung“ `max-width` 579,129 px (68ch bei 13,5 px Inter 400), Box 117,9 → 697,0; Story-Satz einzeilig, rechte Textkante 556,4. Mit einem langen Judge-Satz per DOM: 4 Zeilen, rechte Textkante 679,1 ≤ 697,0. Alle vier Abschnitte 874 px breit, FieldList 874 px (bei 1280 px ebenso). `in-use`: Abschnitte je 728 px, Wertzelle 579,1 px. Screenshot `02-case-editable-judge-long-text-injected.png` | ✓ |
| Teil 2: `ClarificationCard` Schrittform: Frage und Kontext dieselbe rechte Kante bei `--content-measure`; Antwortbereich und Karte breiter | `clarificationcard--step`: Frage (`.v2clc__head > .lw-ui-text`) und Kontext (`.v2clc__prose`) je `max-width` 579,129 px, Box 41 → 620,125, Kante gleich; Textkanten 588,3 (2 Zeilen) und 609,4 (5 Zeilen) ≤ 620,13. Antwortbereich, Fieldset, „Grundlage“ je 774 px, Hauptspalte 824, Karte 1180. Die Regel `.v2clc__head > .lw-ui-text { max-width: none }` ist in keinem Stylesheet mehr. `--step-free-text`: dieselben Boxen 41 → 620,125, Textkanten 571,6 und 570,4, Antwortbereich und Textfeld 774 px. Screenshots `08-clarification-step-1920.png`, `09-clarification-step-free-text-1920.png` | ✓ |
| Teil 2: beide Stellen derselbe Wert | Judge-Wert, Frage und Kontext der Schrittform und die „Begründung“ (`lw-ui-text`) je 579,129 px bei 13,5 px Inter 400; Token `--content-measure: 68ch`. Abweichung nur bei anderem Gewicht, siehe M1 | ✓ |
| Teil 2: Stichprobe `ProvenanceNote`/`FactRecordView`: Werte bei der Lesebreite, Label-Spalte unverändert | `provenance--rows` (Spalte 932 px): jede Wertzelle 579,1 px, „Begründung“ links Textkante 664,4 statt 929,7 ohne Maß (Gegenprobe per eingefügtem `max-width: none`), rechts 1620,4 statt 1885,7. Label-Spalte 78,5 px und Listenbreite 932 px mit und ohne Maß gleich. `factrecordview--with-assumptions` (600-px-Rahmen): Wert 424,6 px < Maß, Label 117,4 px, Höhen aller sechs Zeilen mit und ohne Maß gleich. Screenshot `10-provenance-rows-1920.png` | ✓ |
| Aufrufer von `FieldList values="prose"` durchgesehen | `grep` im Set: `ProvenanceRows` (→ `ProvenanceNote` in `JournalEntryFacts`, `AiBookingNotesBody`, `BookingReview`, Showcase `InputTaxTab`) und `FactRecordView` „Ergebnis“. In keinem Wert steht etwas rechtsbündiges, das an den Listenrand gehört; `.v3prov__line` ist `inline-flex` ohne Rechtskante. In der App (`../app`) kein direkter Aufrufer und keine der geänderten Klassen. Nichts Unerwünschtes gefunden | ✓ |

Abgenommen von / am: fremde Abnahme, 2026-12-09 · Offene Punkte: Alle Kriterien
erfüllt. Offen sind zwei Mängel außerhalb der Kriterienliste, beide ohne
Codeänderung an `BookingReview` lösbar, dazu fünf Hinweise.

**M1 · Die „gemeinsame Kante“ gilt nur in der Schrittform.** Der neue
Nachtrag in 0242 und der CSS-Kommentar sagen: „Frage, Kontext und Text
(`.v2clc__question`, `.v2clc__prose`) stehen jetzt alle bei
`--content-measure`. Die gemeinsame Kante bleibt so erhalten.“ `ch` hängt aber
am Schriftgewicht. In der Kartenform (`clarificationcard--filled`, 1920 px)
hat die fette Frage (600) `max-width` 605,592 px und die rechte Kante 638,6.
Kontext und Text (400) haben 579,129 px und 612,1. Das sind 26,5 px
Unterschied. In `Filled` ist die Frage einzeilig, deshalb sieht man es dort
nicht. Bei einer zweizeiligen Frage läuft ihre Zeile 26 px über den Kontext
hinaus. Vor dem Bau hatten beide kein Maß und dieselbe Kante. Abhilfe:
entweder den Satz auf die Schrittform beschränken (dort ist die Frage
`lw-ui-text` 400, Kante gleich), oder der Kartenfrage dieselbe Pixelbreite
geben.

**M2 · Dieselben Regelquellen stehen an zwei Stellen weiter offen, eine davon
unbenannt.** `JournalEntryFacts` (im Buchungssatz-Drawer) zeigt die
`AiSource[]` desselben Satzes über `ProvenanceNote` → `ProvenanceRows`, Zeile
„Quellen“, und dort alle Regelcodes offen. `JournalEntryEditor` mit
`aiReview` zeigt sie über `AiBookingNotes` ebenfalls offen. Die Spec begründet
die Faltung mit „Dieselbe Sache hat überall dieselbe Form“, benennt als
bewusste Ausnahme aber nur `AiBookingNotes`, ohne Owner. `JournalEntryFacts`
nennt sie gar nicht. Nach CLAUDE.md §3 ist eine unbenannte Ausnahme ein
Verstoß. Abhilfe: Owner fragen (§7), ob die Faltung nach `ProvenanceSources`
wandert, wie es die Spec schon als Weg nennt. Bis dahin beide Stellen mit
Owner und Datum als Ausnahme benennen.

**H1 · Der Judge-Satz der Story ist zu kurz für den Beweis.** In
`CaseEditable` und `InUse` ist er einzeilig (Kante 556,4 bei Maß 697,0). Das
Umbrechen ist nur mit eingefügtem Text gezeigt. Ein realistisch langer
Judge-Satz, wie auf Staging, würde die Story selbst zum Nachweis machen.

**H2 · Die Ansicht des Owners hat keine Story mit Regeln.**
`…/close/bookings?tab=needs_review` ist in der App `ProposalFoldout` →
`BookingReview lines="compact"` (weiße Kästen). Die Regeln stehen nur in den
`full`-Stories. Per DOM in `in-foldout` nachgestellt: Die Zeile sitzt wie
„13 von 13 Prüfungen bestanden“, Chevron bei x = 88, Höhe 37,6 px, Hover
sichtbar auf Weiß (Screenshot `07-in-foldout-boxes-rules-injected.png`).
Vorschlag: Regeln in `ListCompact` aufnehmen. `InFoldout` bleibt der Fall ohne
Regeln.

**H3 · Der Hover ist auf grauem Grund unsichtbar.** In `CaseEditable` und
`InUse` liegt die Zeile auf dem Seitengrund `rgb(244,246,248)`, und der Hover
von `Disclosure` ist dasselbe `--color-bg-soft`. Die Prüfungs-Aufklapper
darunter haben das schon vorher. Das ist ein Befund an `Disclosure` auf
`bg-soft`, nicht an 0280.

**H4 · Die Doku von `FieldList` nennt das Maß nicht.** Die Systementscheidung
„jeder `prose`-Wert bei `--content-measure`“ steht nur im CSS-Kommentar und
hier. Die Prop-Tabelle in `0006-fieldlist-bare.md` (Zeile `values`) und der
JSDoc von `values` in `FieldList.tsx` sagen nur „links, normales Gewicht,
eine Label-Spalte“. Vorschlag: datierter Nachtrag in 0006 und ein Halbsatz im
JSDoc.

**H5 · Gefaltet wird nach der Art, nicht nach der Lesbarkeit.** Andere
Fixtures tragen lesbare Regelnamen („Wiederkehr: Miete Musterstraße“,
„Präzedenz: dieselbe Buchung im Juni“). Die stehen jetzt ebenfalls einen
Klick weg. Das ist so bestellt („auch eine einzelne Regel“). Die Regelcodes
selbst sind Rohwerte (`booking_type.supplier_invoice@3`). Ein Klartext-Label
aus der App wäre ein Kandidat für `befunde-app.md`. Klein: Im Aufklapper
steht vor jedem Code noch einmal „Regel“, siebenmal unter „Regeln“.

## Nachtrag 2026-12-09 — Faltung im Muster, nach der Abnahme (M1, M2, H1, H2, H4)

**M2 gelöst, ohne Ausnahme:** Die Faltung sitzt jetzt im Muster, nicht mehr
in `BookingReview`. `ProvenanceSource` bekommt das optionale Feld
`group?: string`. `ProvenanceSources` zeigt Quellen ohne `group` offen in
ihrer Reihenfolge. Danach kommt je Wort eine `Disclosure` mit `summary`
= Wort, `count` = Anzahl, `tone="quiet"`, eingeklappt, und darin die Quellen
wie bisher. Ohne `group` ist alles wie vorher, mit derselben DOM-Folge wie
vor 0280. `aiSourcesToProvenance` setzt `group: "Regeln"` für `art: "rule"`.
So stehen die Regeln eines Buchungssatzes überall eingeklappt, wo seine
Quellen stehen: `BookingReview`, `JournalEntryFacts` (Drawer, über
`ProvenanceNote`) und `AiBookingNotes` (Editor `aiReview`). Damit entfällt
der Absatz über die ausgenommene Box oben (berichtigt).

Bewusst offen bleiben die Quellen **eines Fakts** (`FactTable`,
`FactRecordView`, die Fakten der `ClarificationCard`). Sie bauen ihre
`ProvenanceSource` selbst und setzen kein `group`. Ein Fakt hat meist eine
oder zwei Quellen, und dort ist die Regel die Antwort auf „woher kommt der
Wert“. Wer dort falten will, setzt `group`.

| Prop / Feld | Typ | Pflicht | Bedeutung | Nachweis (Story) |
|---|---|---|---|---|
| `ProvenanceSource.group` | `string` | nein | Wort einer eingeklappten Gruppe; gleiche Wörter stehen zusammen in einer Zeile mit Zahl, nach den offenen Quellen | `Provenance` `SourceGroups` (M4 der Nachabnahme, Spalte am 2026-12-09 ergänzt) |

**M1:** Der Satz von der gemeinsamen Kante gilt nur für die Schrittform. In
der Kartenform ist die Frage fett, `ch` richtet sich nach dem Gewicht, ihre
Kante liegt etwa 26 px weiter rechts. Das ist so gewollt: eine fette Zeile,
keine Prosa. CSS-Kommentar und 0242-Nachtrag sind berichtigt.

**H1/H2:** Der Judge-Satz der Stories hat jetzt drei Sätze und bricht um.
`ListCompact` (die Ansicht des Owners, weiße Kästen) trägt die Quellen mit
sieben Regeln. **H4:** JSDoc von `values` und 0006 nennen das Maß. **H3**
(Hover auf `bg-soft`) ist ein Befund an `Disclosure`, nicht an 0280; er geht
auf die Liste. **H5** geht als Hinweis an ludwig-architekt: Die Regelcodes
sind Rohwerte, ein Klartext-Label käme aus der App.

Nebenbei: `OriginalFrame` (0279) bekommt `@when`/`@instead`, `check:when` ist
grün.

- [ ] `ProvenanceSources` ohne `group` unverändert (Stichprobe `provenance--rows`, `factrecordview`, `bookingreview--in-foldout`)
- [ ] `bookingreview--case-editable`, `--in-use`, `--list-compact`: Beleg und Vorbuchungen offen, „Regeln 7“ eingeklappt, Tastatur wie oben
- [ ] `aibookingnotes--box` (erste Box aufgeklappt): Beleg offen, „Regeln 1“ eingeklappt in der Zeile „Quellen“, Trefferfläche ≥ 24 px
- [ ] Judge-Satz in `case-editable` bricht um, rechte Kante ≤ Maß
- [ ] `typecheck`, `check:type`, `check:css`, `check:when`, `check:language` grün, `build` grün

### Abnahme des Nachtrags (2026-12-09)

Gemessen wie oben: Storybook 6107, Playwright, 1920 × 1200 px, Text-Ranges
nur über Textknoten. Tastaturschritte als einzelne Tastendrücke. Gelesen:
`git diff` (`Provenance.tsx`, `AiBookingNotes.tsx`,
`BookingReview.stories.tsx`, `FieldList.tsx`, `OriginalFrame.tsx`, `v3.css`,
0006, 0242). `BookingReview.tsx` hat keinen Diff mehr. Screenshots
`r2-*.png` unter `/private/tmp/claude-501/s/320970995712/scratchpad/abn0280/`
(Kopie in `.playwright-mcp/abn0280/`).

| Kriterium | Nachweis (Story-ID · Befehl · Screenshot) | Ergebnis |
|---|---|---|
| `ProvenanceSources` ohne `group` unverändert | Code: ohne Gruppe `return <SourceList sources={sources} />`, also dasselbe `ul.v3prov__sources` wie vorher. `provenance--rows`: alle Messwerte gleich wie in der ersten Abnahme. „Quellen“ hat links 6 Zeilen, Textkante 606,1, rechts 1540,7, Label 78,5 px, Liste 932 px, 0 `details`. `factrecordview--with-assumptions`: 9 Quellenlisten, kein `v2disc--quiet`. Label 117,4, Wert 424,6 und die Zeilenhöhen 39/39/39/74/39/57 sind gleich. `bookingreview--in-foldout`: `h3` · `ul` mit 2 Quellen, 0 `details`, kein „Regeln“. Fakt-Quellen (`FactRecordView`, `ClarificationCard` `factSource`) setzen kein `group`, ein zufälliges Feld gleichen Namens gibt es nicht | ✓ |
| `case-editable`, `in-use`, `list-compact`: Beleg und Vorbuchungen offen, „Regeln 7“ eingeklappt, Tastatur | Alle drei Stories zeigen im Abschnitt dieselbe Folge: `h3` „Quellen“ · `ul` (Beleg „Rechnung RE-4471“, „Vorbuchungen Bürobedarf Meier GmbH“) · `details.v2disc--quiet` „Regeln 7“, `open=false`, alle 7 Regeln unsichtbar. Abschnitte 874 / 728 / 1140 px. Tastatur `case-editable`: von „Speichern & freigeben“ ein `Tab` auf `SUMMARY`, Fokus sichtbar (`2px solid rgb(59,143,196)`), `Enter` öffnet (7 Codes sichtbar), `Enter` schließt, Fokus bleibt. Dasselbe in `list-compact`, von der letzten Kontoverknüpfung aus. Treffer 874 × 36,9 bzw. 1106 × 36,9 px. In `list-compact` (weißer Kasten) ist der Hover sichtbar (`rgb(244,246,248)` auf Weiß). Screenshots `r2-01-case-editable-focus-judge.png`, `r2-02-list-compact-regeln-open.png` | ✓ |
| `aibookingnotes--box`, erste Box auf: Beleg offen, „Regeln 1“ eingeklappt in „Quellen“, Treffer ≥ 24 px | Erste Box per Klick auf den Kopf geöffnet. Wertzelle „Quellen“ = `ul` („Beleg RE-2026-0042 „Miete August 2026““) · `details` „Regeln 1“, `open=false`. Die Regel stand in den Daten zuerst und steht jetzt hinter dem Beleg. Treffer 499,2 × 36,9 px. `Tab` vom Kopf-Knopf auf `SUMMARY`, Fokus sichtbar, `Enter` zeigt „Regel · Wiederkehr: Miete Musterstraße“, die Box bleibt offen. Zweite Box ohne Regel: nur `ul`. Gegenprobe Editor-Weg (`journalentryeditor--s-24-confirmed-with-rationale`): „Beleg RE-2026-0042 · Regeln 1“, eingeklappt. Screenshot `r2-03-aibookingnotes-box-regeln-open.png` | ✓ |
| Judge-Satz in `case-editable` bricht um, rechte Kante ≤ Maß | Drei Sätze, 4 Zeilen, `max-width` 579,129 px, Wertzelle 117,9 → 697,0, rechte Textkante 664,9 ≤ 697,0. Ebenso `in-use` (664,9 ≤ 697,0, 4 Zeilen) und `list-compact` (701,9 ≤ 734,0, 4 Zeilen) | ✓ |
| `typecheck`, `check:type`, `check:css`, `check:when`, `check:language` grün, `build` grün | `typecheck` Exit 0. `check:type` 0 („0 older findings“). `check:css` 0 („matches src/styles“). `check:when` 0 („in Ordnung“, `OriginalFrame` trägt jetzt beide Zeilen). `check:language` 0. Zusätzlich `check:classes`: nur die vier bekannten Altklassen. `build` laut Auftrag nicht von mir ausgeführt, nicht nachgeprüft | ✓ (ohne `build`) |
| M1/H4 der ersten Abnahme berichtigt | 0242-Nachtrag und CSS-Kommentar beschränken die gemeinsame Kante auf die Schrittform und nennen die ~26 px der Kartenform (gemessen 26,5). JSDoc von `values` in `FieldList.tsx` und der datierte Nachtrag in 0006 nennen `--content-measure`. Der Code ist unverändert und deckt sich mit den Sätzen | ✓ |
| Lösung über `group` gegen die Regeln des Sets | Server-Component: `Provenance.tsx` ohne `"use client"`, `ProvenanceSources` ohne Hook, nur `Map` und `Disclosure` (natives `details`). Zweite Quelle: Das Wort „Regeln“ steht nur noch in `aiSourcesToProvenance`, das Literal in `BookingReview` ist weg. Neues Wort: nein. „Regeln“ ist das Wort der Spec, der Feldname `group` mit Anzeigewort folgt `Combobox`, `FilterBar`, `MultiSelectFilter` (`group: "Bank"`). Prop auf Vorrat: nein, ein Aufrufer nutzt es, und der Mehrgruppen-Weg ist dieselbe Schleife. Ohne `group` siehe Zeile 1. Konsole: keine Fehler und Warnungen in allen besuchten Stories. Befunde zur Doku: M3, M4 | ✓ |

Abgenommen von / am: fremde Abnahme, 2026-12-09 · Offene Punkte: Die fünf
Kriterien des Nachtrags sind erfüllt, `build` habe ich nicht nachgeprüft. M2
der ersten Abnahme ist gelöst: Die Faltung sitzt im Muster und gilt in
Prüfung, Box und Editor, für den Drawer siehe H7. M1, H1, H2 und H4 sind
erledigt. Offen sind zwei Mängel an der Spec selbst, beide nur Text, dazu vier
Hinweise.

**M3 · Drei Sätze oben widersprechen dem Nachtrag.** Der Kopf sagt in der
Zeile „Regel (spec-schreiben §3)“: „Kein neuer Token, keine neue Klasse,
keine neue Prop“. `## Schnittstelle` sagt: „Keine neue Prop.“ Die Einordnung
sagt: „`ProvenanceSources` bleibt, wie es ist“. Seit dem Nachtrag gibt es
`ProvenanceSource.group`, und `ProvenanceSources` faltet selbst. Die
Story-Tabelle oben nennt auch weder `ListCompact` noch `aibookingnotes--box`.
Das alles steht vor „## Abnahme“ und darf berichtigt werden (CLAUDE.md §4.5:
die Sätze neben der Schnittstelle stimmen mit dem Code).

**M4 · Das neue Feld hat keine Story in der Prop-Tabelle.** Die Tabelle im
Nachtrag hat die Spalten Prop, Typ, Pflicht, Bedeutung, aber keine Story
(spec-schreiben §5: „Jede Prop bekommt in der Tabelle die Story, die sie
beweist“). Bewiesen ist `group` heute nur über Entitäts-Stories
(`bookingreview--case-editable`, `--list-compact`, `aibookingnotes--box`).
Das Muster `v3/Patterns/Prüfen/Provenance` zeigt `group` nirgends, obwohl der
Nachtrag genau dort den Weg nennt („Wer dort falten will, setzt `group`“).
Mindestens die Story-Spalte füllen. Besser zusätzlich eine
`Provenance`-Story mit `group`: offen plus Gruppe, nur Gruppe, zwei Gruppen.

**H6 · Die Faltung in der Zeilenform (`ProvenanceRows`, Zeile „Quellen“).**
Stehen nur Regeln da, wie bei einem Satz, der nur Regeln zitiert, beginnt
die Wertzelle mit der Linie der `Disclosure`. „Regeln“ steht dann 9 px unter
dem Label „Quellen“ (Textoberkante 167,9 gegen 158,9). Nachgestellt in
`aibookingnotes--box` durch Ausblenden des `ul`, Screenshot
`r2-04-aibookingnotes-only-rules-simulated.png`. Auch mit offenen Quellen
steht der Chevron 8 px rechts der offenen Quellen (232 gegen 224), ebenso die
Regeln darin. Das ist das Polster von `Disclosure`, wie in `BookingReview`
(24 gegen 16). In der schmalen Wertspalte fällt es mehr auf.

**H7 · Für den Drawer-Weg fehlt eine Story mit Regeln.** Den Weg
`JournalEntryFacts` → `ProvenanceNote` → `ProvenanceRows` habe ich nur im
Code geprüft. Keine Story von `JournalEntryFacts` oder `JournalEntryDrawer`
hat eine Quelle mit `art: "rule"`. Dort steht die Faltung zudem in einer
`Disclosure` (der Herleitung). Vorschlag: eine Regel in die `SOURCES` von
`JournalEntryFacts.stories.tsx`.

**H8 · Story-Texte von `AiBookingNotes`.** `SourceKinds` („Die sieben
Quellenarten“) zeigt die Art „Regel“ jetzt erst nach einem Klick auf
„Regeln 1“, am Ende statt in der Reihe. In `Sources` ist „Präzedenz:
dieselbe Buchung im Juni“ eingeklappt. Das ist folgerichtig, nur die
Beschreibungen der Stories sagen es nicht.

**H9 · Hover auf grauem Grund, nun auch in der Box.** Der Grund der Box
„KI-Buchungshinweise“ ist `rgb(244,246,248)`, der Hover der neuen Zeile
dasselbe `--color-bg-soft`. Das ist derselbe Befund an `Disclosure` wie H3
und steht schon auf der Liste.

### Abnahme der Nachbesserung (2026-12-09, dritte Runde)

Geprüft wurde nur das Delta nach der Nachabnahme (M3, M4, H6, H7, H8).
Gemessen wie oben: Storybook 6107, Playwright, 1920 × 1200 px.
Tastaturschritte als einzelne Tastendrücke. Screenshots `r3-*.png` unter
`/private/tmp/claude-501/s/320970995712/scratchpad/abn0280/` (Kopie in
`.playwright-mcp/abn0280/`).

| Kriterium | Nachweis (Story-ID · Befehl · Screenshot) | Ergebnis |
|---|---|---|
| (a) Die Spec widerspricht sich nicht mehr | Kopfzeile „Regel (spec-schreiben §3)“: „Kein neuer Token, keine neue Klasse. Eine neue Prop seit dem Nachtrag: das optionale Feld `ProvenanceSource.group`“. Einordnung: „Seit dem Nachtrag faltet es selbst, über das Feld `group`“. `## Schnittstelle`: „Keine neue Prop an `BookingReview`. Neu seit dem Nachtrag: `ProvenanceSource.group`“. Die Story-Tabelle nennt `ListCompact`, `AiBookingNotes` `Box`/`SourceKinds`/`Sources`, `JournalEntryFacts` `Filled` und `Provenance` `SourceGroups`. Die Prop-Tabelle im Nachtrag hat die Spalte „Nachweis (Story)“, datiert. Die Protokolle der beiden ersten Abnahmen stehen unverändert. Rest siehe H10 | ✓ |
| (b) `source-groups`: drei Fälle; Mitte ohne Linie, „Regeln“ auf der Zeile von „Quellen“, Treffer ≥ 24 px, Tab und Enter | `v3-patterns-prüfen-provenance--source-groups`. Links `ul` (3 offene Quellen) · „Regeln 3“ mit Linie 1 px. Mitte nur „Regeln 3“: `border-top` 0, `margin-top` −8 px, Textoberkante von „Regeln“ 23,0 = „Quellen“ 23,0. Rechts `ul` · „Regeln 3“ · „Gesetze 2“, je eine Zeile in der Reihenfolge des ersten Auftretens. Alle Gruppen geschlossen, Inhalt verborgen. Treffer je 548,8 × 36,9 px. `Tab` von der linken Gruppe auf die mittlere, Fokus sichtbar (`2px solid rgb(59,143,196)`, Offset −2 px), `Enter` öffnet (3 Codes sichtbar), `Enter` schließt, Fokus bleibt. Screenshots `r3-01-source-groups-focus-middle.png`, `r3-02-source-groups-middle-open.png` | ✓ |
| (c) Die neue Regel trifft nichts Unbeabsichtigtes | Sammellauf über alle 1521 Stories aus `index.json`, je ein iframe bei 1440 px, auch mit Portalen (Drawer), Selektor `.v2fields__row > span:last-child > .v2disc:first-child`. Genau **ein** Treffer: `provenance--source-groups`, Zeile „Quellen“, „Regeln 3“, die gewollte mittlere Spalte. Keine Fehler. Statisch: `.v2fields__row` rendert außer `FieldList` nur `Hotkeys` (Tastenwerte). `RawValue`/`RawRecord` setzen ihre `Disclosure` in `dl`/`dd`, nicht in `FieldList`. `TechnicalFields` und `ProvenanceNote` stehen nirgends als Wert einer Zeile. Gegenprobe in der Zeilenform mit Nachbarzeile (`aibookingnotes--box`, offene Quelle per DOM entfernt): „Regeln“ 158,9 = „Quellen“ 158,9. Die Zeile ragt 3 px in die Zeile darüber (148,9 gegen 151,9), deren Text endet bei 144,4, also keine Überdeckung. Screenshot `r3-03-aibookingnotes-only-rules-simulated.png`. Grenzen siehe H11 | ✓ |
| (d) Drawer: `journalentryfacts--filled` zeigt „Regeln 2“ eingeklappt | Zeile „Quellen“ in der offenen Herleitung (`ProvenanceNote`): `ul` (Beleg, Bisherige Buchungen) · „Regeln 2“, `open=false`, 2 Regeln verborgen, Treffer 579,1 × 36,9 px. `Tab` erreicht die Zeile, `Enter` öffnet die innere Gruppe, die äußere Herleitung bleibt offen. Screenshot `r3-04-journalentryfacts-regeln-open.png` | ✓ |
| (e) `typecheck`, `check:css`, `check:classes`, `check:when`, `check:language` | `typecheck` Exit 0. `check:css` 0 („matches src/styles“). `check:classes` nur die vier Altklassen (`v3clt__step`, `v3clt`, `v2tbl__foot`, `cy-page`). `check:when` 0 („in Ordnung“). `check:language` 0. Dazu `check:type` 0. `build` nicht von mir geprüft | ✓ |
| H8 | `SourceKinds` nennt die Faltung im JSDoc. Die Beschreibung von `Sources` nicht, siehe H10 | ✓ |

Abgenommen von / am: fremde Abnahme, 2026-12-09 · Offene Punkte: Alle fünf
Prüfpunkte erfüllt, keine Mängel. M3, M4, H6, H7 und H8 der Nachabnahme sind
erledigt. Es bleiben zwei kleine Hinweise. `pnpm build` habe ich nicht
nachgeprüft. Aus meiner Sicht kann 0280 auf „fertig“, sobald `build` grün
ist.

**H10 · Zwei Textreste.** Erstens: Die neue CSS-Regel für H6 steht nur im
CSS-Kommentar. Im Nachtrag fehlt ein Satz, dass eine Gruppe am Anfang einer
Wertzelle ohne Linie auf der Zeile des Labels steht. Zweitens: Die Einordnung
sagt allgemein „Frage und Kontext behalten eine gemeinsame Kante“, die
Einschränkung auf die Schrittform steht nur im Nachtrag. Ein Widerspruch ist
das nicht. Dazu kommt das JSDoc der Story `Sources` (`AiBookingNotes`), das die
eingeklappte „Präzedenz“-Regel nicht nennt.

**H11 · Reichweite und Überstand der Regel.** Der Selektor gilt für jede
`FieldList`, nicht nur für `values="prose"`. Heute trifft er nur die gewollte
Stelle. Er greift aber auch, wenn später ein Aufrufer eine andere
`Disclosure` als Wert setzt, und das ist so gewollt. Der Sammellauf sieht nur
den Anfangszustand jeder Story. Inhalte hinter einem Klick, etwa die
geschlossene KI-Box oder ein geschlossener Drawer, prüft er nicht. Die
Zusammenfassung ragt durch `margin-top` −8 px 3 px über ihre Zeile hinaus.
Steht die Liste ganz oben in einem Behälter mit `overflow: hidden`, würde der
obere Rand von Fokusring und Hover abgeschnitten. Gemessen habe ich das an
keiner Stelle.

## Nachtrag 2026-12-09 — Textreste nach der dritten Runde (H10)

H6 ist in `v3.css` gelöst: Eröffnet eine Gruppe die Wertzelle einer
`FieldList` (nur Regeln), steht keine Linie über ihr, und ihr Wort steht auf
der Zeile des Labels
(`.v2fields__row > span:last-child > .v2disc:first-child`). Die Einordnung
nennt die gemeinsame Kante jetzt mit „in der Schrittform“. Das JSDoc der
Story `Sources` nennt die eingeklappte Regel. H11 (die Regel gilt für jede
`FieldList`, und `overflow: hidden` würde den oberen Rand des Fokusrings
abschneiden) bleibt Hinweis. Heute trifft sie nur die gewollte Stelle, so
gemessen über alle Stories in der dritten Runde.
