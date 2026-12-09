# 0282 · Rückfragen-Vertrag v1 in Zeile und Karte: Nummer, Bedeutung je Option, „Keine Empfehlung“

| | |
|---|---|
| Status | fertig: gebaut 2026-12-09, fremd abgenommen 2026-12-09 in zwei Runden (erst M1–M4, dann 0 M) |
| Stufe | `entities/clarification`: `ClarificationVM` und `ClarificationRow` (`Clarification.tsx`), `ClarificationDetailVM` und `ClarificationCard` (`ClarificationCard.tsx`) |
| Klassen-Test | ja: eine Rückfrage mit Nummer, Optionen mit Folgen und einer begründeten Nicht-Empfehlung gibt es in jeder Prüf-App |
| Quelle | Owner-Entscheid 2026-12-09 „Rückfragen-Vertrag v1“ (App `docs/reference/clarification-contract.md`, Version 1). Bestellung über ludwig-architekt, App-Spec F1095 „An designsystem“ (App `d1956e375`) |
| Ersetzt | nichts. Drei Felder kommen dazu, bestehende Aufrufer ändern sich nicht |
| Regel (spec-schreiben §3) | 2: erweitern. Die Bedeutung nutzt den vorhandenen Hinweis unter der Option (`ChoiceOption.hint` → `RadioOption.hint`, „One sentence under the option — what it would mean“). „Keine Empfehlung“ steht im vorhandenen Empfehlungskasten. Neu ist nur die Nummer vor dem Titel |
| Spec von / am | Claude, 2026-12-09 |

## Ziel

Seit Vertrag v1 hat jede Rückfrage eine Nummer (`R-0042`). Jede Option sagt,
was nach ihrer Wahl geschieht. Wer keine Option empfiehlt, sagt, warum.
Zeile und Karte zeigen das. Mit der Nummer kann die Kanzlei eine Rückfrage
benennen („R-0042“), wie heute einen Beleg (D-) oder einen Sachverhalt (SV-).
Mit der Bedeutung unter der Option wählt sie die Folge, nicht nur den
Wortlaut. „Keine Empfehlung“ mit Grund sagt ihr, dass das Fehlen einer
Empfehlung kein Versehen ist.

## Einordnung

- **Nummer:** ein Feld `number?: string` an `ClarificationVM`. Die Karte nimmt
  `ClarificationVM & ClarificationDetailVM` und hat das Feld damit auch.
  Ein zweites Feld an `ClarificationDetailVM` wäre eine zweite Quelle. Die
  Bestellung nennt beide Typen; gemeint ist dasselbe Feld.
- **Gesetzt wie Schlüssel im Set:** `SV-…` steht in Zeilen als Klartext
  (`ClarificationRow` `caseNumber`, `SourceDocument` `caseNumber`), nicht in
  Mono. Mono bleibt Konten und BU vorbehalten. `R-…` folgt dem: Klartext,
  gedämpft, ohne Umbruch. Die Nummer steht vor dem Titel.
  So bilden die Nummern in der Liste eine Spalte, die man überfliegt, und der
  Titel behält seine Kürzung.
- **Bedeutung:** `answerOptionMeanings?: Readonly<Record<string, string>>`
  an `ClarificationDetailVM`. Der Schlüssel ist die Kennung der Option, wie
  bei `recommendedOption`: bei Auswahl der Text der Option, bei `yes_no`
  `"yes"`/`"no"`. Die Karte gibt sie als `hint` an `ChoicePrompt`, das sie
  über `RadioGroup` unter den Knopf setzt. Kein neues CSS.
- **Keine Empfehlung:** `noRecommendation?: string` an
  `ClarificationDetailVM`. Steht dort, wo die Empfehlung stünde, im selben
  Kasten (`Callout tone="soft"`) und in derselben Form wie „**Empfehlung: X**
  · Satz“: „**Keine Empfehlung** · Satz“. In der Schrittform steht er unter
  den Optionen, in der Kartenform über „Grundlage“. Die Bestellung schreibt
  „darunter den Satz“. Die Form der Empfehlung ist im Set aber eine Zeile mit
  Mittelpunkt, und dieselbe Sache sieht gleich aus. Auf schmaler Breite bricht
  der Satz ohnehin darunter um.

## Schnittstelle

| Prop | Typ | Pflicht | Bedeutung | Story |
|---|---|---|---|---|
| `ClarificationVM.number` | `string` | nein | Schlüssel der Rückfrage, `R-` + Ziffern. Vor dem Titel in Zeile, Karte und Schrittform. Ohne ihn bleibt alles wie heute | `ContractV1`, `Clarification` `WithNumber` |
| `ClarificationDetailVM.answerOptionMeanings` | `Readonly<Record<string, string>>` | nein | Je Option, was nach der Wahl geschieht. Schlüssel wie `recommendedOption`. Eine Option ohne Eintrag zeigt keinen | `ContractV1` |
| `ClarificationDetailVM.noRecommendation` | `string \| null` | nein | Warum keine Option empfohlen ist. Nie zusammen mit `recommendedOption` oder `recommendation`. Kommt beides, gilt die Empfehlung | `NoRecommendation` |

## Verhalten

- Die Nummer ist kein Link. Die Zeile und die Karte öffnen die Rückfrage
  schon über den Titel. Im Kopf (`h2`/`h3`) gehört sie zum Namen der
  Überschrift („R-0042 Zahlungszuordnung: …“).
- Die Bedeutung steht nur, wo Optionen stehen, also beim Antworten. Im
  Lesemodus nennt der Kasten die Empfehlung, wie heute.
- Mit Empfehlung (Option oder Satz) erscheint „Keine Empfehlung“ nicht.

## Stories

- `ClarificationCard` **`ContractV1`** („Vertrag v1“): das Beispiel aus dem
  Vertrag in der Schrittform. Nummer `R-0042`, zwei Optionen mit Bedeutung,
  Kontext mit Tabelle (`---:`), Empfehlung, Verweise (`STORY_REFS`).
- `ClarificationCard` **`NoRecommendation`** („Ohne Empfehlung“): dieselbe
  Frage ohne Empfehlung, mit Grund. Darunter dieselbe Frage beantwortet im
  Lesemodus.
- `Clarification` **`WithNumber`**: die Liste mit Nummern vor den Titeln.

## Abnahmekriterien

- [ ] `R-0042` steht vor dem Titel in Zeile, Karte und Schrittform. Klartext,
      gedämpft (≥ 4,5:1 gemessen), Tabellenziffern, kein Umbruch. Der Titel
      kürzt in der Zeile weiter mit Auslassung
- [ ] Ohne `number` sind Zeile und Karte pixelgleich zu vorher (`Filled`,
      `Step`)
- [ ] Jede Option mit Eintrag in `answerOptionMeanings` zeigt ihn unter dem
      Knopf, eine ohne Eintrag zeigt keinen. Bei `yes_no` mit Schlüssel `yes`/`no`
- [ ] `noRecommendation` steht im Empfehlungskasten an dessen Ort, in
      Schritt- und Kartenform. Mit `recommendedOption` erscheint er nicht
- [ ] Tastatur: Fokusreihenfolge unverändert, die Bedeutung ist Teil des
      zugänglichen Namens der Option
- [ ] Mobil 390 px: Nummer, Bedeutungen, Empfehlung lesbar, kein waagrechtes
      Scrollen
- [ ] `pnpm typecheck`, `pnpm build`, `check:type`, `check:css`,
      `check:when`, `check:language`, `check:classes` grün

## Abnahme

Fremde Abnahme am 2026-12-09. Gemessen im laufenden Storybook (Port 6107) mit
Playwright bei 1280 × 900 und 390 × 844 px: `getBoundingClientRect`,
`getComputedStyle`, Kontrast nach WCAG aus den berechneten Farben,
zugängliche Namen aus `Accessibility.getFullAXTree`, Tastatur mit einem `Tab`
je Schritt. Story-IDs ohne das Präfix `v3-entitäten-klärung-`.

Für „vorher“ läuft ein zweites Storybook auf Port 6108. Es wurde aus
`git archive HEAD` in den Scratchpad gebaut, mit verlinktem `node_modules`.
Nach dem Vergleich wurden in diese Kopie die Arbeitsdateien von 0282 gelegt,
dazu Probe-Stories (`Probe0282.stories.tsx`) für Fälle, die keine Story trägt.
Das Repo blieb unberührt. Screenshots, Probe und Vertragsbeispiel liegen unter
`/private/tmp/claude-501/s/320970995712/scratchpad/abn0282/`.

| Kriterium | Nachweis (Story-ID · Befehl · Messwert) | Ergebnis |
|---|---|---|
| `R-0042` vor dem Titel in Zeile, Karte und Schrittform. Klartext, gedämpft ≥ 4,5:1, Tabellenziffern, kein Umbruch. Titel kürzt weiter | **Zeile** `clarificationrow--with-number`: `span.v3clnum` x 33, 52,46 × 20,92 px, Titel ab x 97,46 (12 px Abstand), gleiche y wie die Nummer. **Schrittform** `clarificationcard--contract-v-1`: im `h2` vor dem Titel, 16 px. **Karte** `--no-recommendation` (Lesemodus): im `h3`, 13,5 px. Überall Inter, Gewicht 400, `lining-nums tabular-nums`, `nowrap`, eine Zeile. Farbe `rgb(92,92,92)`: 6,69:1 auf Weiß, 6,19:1 auf `accent-50` (aktive Zeile). Kürzung bei 390 px: alle fünf Titel `scrollWidth > clientWidth` mit `text-overflow: ellipsis`, Breite 59 bis 201 px, die Nummer bleibt 52,46 px | ✓ |
| Ohne `number` pixelgleich zu vorher (`Filled`, `Step`) | HEAD (6108) gegen Arbeitsstand (6107), ganzseitige PNG byteweise verglichen, dazu `innerHTML` ohne React-IDs. `clarificationrow--filled`: PNG gleich (59 773 Byte), DOM gleich. Zeilenhöhen 68,84 / 69,84 px, Titel x 33, y 100,66 · 170,5 · 240,34 · 310,19 · 380,03 in beiden Ständen. `clarificationcard--step`: PNG gleich (116 032 Byte), DOM gleich, `h2` 41/37, 774 × 21,59 px in beiden. Zusätzlich gleich bei 1280 und 390 px: `clarificationcard--filled`, `--with-recommendation`, `--step-yes-no`, `--step-with-refs`. `dist/ludwig.css` ändert sich nur um die Regel `.v3clnum` | ✓ |
| Bedeutung unter dem Knopf, ohne Eintrag keine, `yes_no` mit `yes`/`no` | `contract-v-1`: zwei `.v2radioline__hint`, x 76 wie der Optionstext, y 331 unter dem Text bei 309 (Option 2: 448 unter 426). 12,5 px, `#717171`: 4,88:1 auf Weiß, 4,52:1 auf der gewählten Zeile (`accent-50`), 4,51:1 im Hover (`bg-soft`). Probe `yes-no-and-partial`: `yes`/`no` ergibt „Ja“ → MEANING-YES und „Nein“ → MEANING-NO. Schlüssel `Ja`/`Nein` ergeben keine Bedeutung. Ein Eintrag für nur eine Option ergibt genau einen Hinweis. Ein leerer String ergibt keinen | ✓ |
| `noRecommendation` im Empfehlungskasten an dessen Ort, Schritt- und Kartenform; mit `recommendedOption` nicht | `no-recommendation`, Schrittform: `v2note v2note--soft` „**Keine Empfehlung** · Beide Posten …“ direkt unter den Optionen. Probe `none-with-facts`: in der Schrittform enden die Optionen bei 365, der Kasten steht bei 381, die Links bei 440. In der Karte (Antwortmodus) steht der Kasten bei 673, „Grundlage“ bei 729. Im Lesemodus steht der Kasten bei 1463, „Grundlage“ bei 1519. Probe `both-recommendation-and-none`: In acht Formen erscheint „Keine Empfehlung“ nie. Geprüft wurden Option mit Satz, nur Satz und Option ohne Satz, jeweils in Schrittform, Karte und Lesemodus. Die Empfehlung gewinnt | ✓ |
| Tastatur: Fokusreihenfolge unverändert, Bedeutung im zugänglichen Namen | Probe `contract-plain` (ohne Nummer und Bedeutungen) gegen `contract-full`. Die Folge ist gleich: `T-0261` → Radio → „Speichern und weiter“ → „Anmerkung schreiben“ → „Beim Mandanten klären“ → „Anderweitig geklärt“ → „Zurückstellen“. Nummer und Bedeutung sind nicht fokussierbar. Der Fokusring umfasst die ganze Option mit Bedeutung: `2px solid rgb(59,143,196)`, Offset −2 px. AX-Name Radio 1: „Mit der Rechnung aus SV-2026-0074 ausgleichen empfohlen Die Zahlung gleicht den Posten in SV-2026-0074 aus; SV-2026-0098 bleibt offen.“ Radio 2 entsprechend. Überschrift: „R-0042 Zahlungszuordnung: Kontor Brandt 402,22 €“ | ✓ (siehe H6) |
| Mobil 390 px: Nummer, Bedeutungen, Empfehlung lesbar, kein waagrechtes Scrollen | `with-number`, `contract-v-1` und `no-recommendation`: Dokument `scrollWidth` 390 = `clientWidth`, kein Element ragt rechts hinaus. Die Nummer bleibt einzeilig (52 bzw. 62 px). Jede Bedeutung hat zwei Zeilen zwischen x 75 und 336. Der Kasten bricht in drei Zeilen um. Die Kontexttabelle aus 0281 scrollt in ihrer Hülle um 19 px (327/308), siehe H4 | ✓ |
| `pnpm typecheck`, `pnpm build`, `check:type`, `check:css`, `check:when`, `check:language`, `check:classes` grün | `typecheck` Exit 0 · `check:type` „ok“ · `check:css` „dist/ludwig.css matches“ · `check:when` „in Ordnung“ · `check:language` „0 German comment lines“ · `check:classes` Exit 1 nur mit den vier bekannten Altklassen (`v3clt__step`, `v3clt`, `v2tbl__foot`, `cy-page`). `pnpm build` läuft separat und ist hier nicht belegt | ✓ (Build offen) |
| Zusatz: Story-Beispiel = Vertrag | Das JSON-Beispiel aus `docs/reference/clarification-contract.md` (App `d1956e375`) wurde maschinell gegen `CONTRACT_V1` verglichen. Gleich sind `question`, `context` (mit Leerzeile und `---:`), beide `label`, beide `meaning` und `recommendation`. `recommendedOption` ist das `label` zu `recommended_value: "sv_2026_0074"`, so wie F1095 die Bedeutungen über `o.label` schlüsselt. Nummer `R-0042` aus der Bestellung (das Vertragsbeispiel hat keine, Ludwig vergibt sie). Den Titel nennt der Vertrag nicht. Er ist nach S16 gebildet („Thema: Partner Betrag“), der Partner „Kontor Brandt“ ist erfunden | ✓ |
| Zusatz: Begründung „`number` nur an `ClarificationVM`“ | Trägt. Die Karte nimmt `ClarificationVM & ClarificationDetailVM` (`ClarificationCard.tsx:830`), `ThreadItem` erbt das Feld ebenso. F1095 baut in `toClarificationEntry` genau diese Schnittmenge. Ein zweites Feld wäre eine zweite Quelle | ✓ |
| Zusatz: Begründung „Keine Empfehlung · Satz“ in einer Zeile | Trägt. Jeder Kasten der Karte hat die Form „fetter Kopf · Satz“: „**Empfehlung: X** · Satz“, „**Zurückgestellt bis …** · Grund“. Bei 390 px bricht der Satz ohnehin darunter um (drei Zeilen). Einzige Unschärfe: In der Schrittform heißt der Nachbar „**Warum empfohlen:** Satz“ mit Doppelpunkt. Das ist dieselbe Form mit anderem Trenner und kein Mangel | ✓ |

Abgenommen von / am: fremde Abnahme, 2026-12-09 · Offene Punkte: Alle sieben
Kriterien sind erfüllt, `pnpm build` ist hier nicht belegt. Offen sind vier
Mängel. M1 betrifft die Zeile, M2 und M3 die Stories, M4 die Spec. Dazu kommen
acht Hinweise.

**M1 · In der echten Liste stehen die Titel an zwei Kanten.** F1091 vergibt
die Nummer nur an Fragen: „nur Fragen bekommen eine Nummer, Notizen nicht“
(Trigger und Nachtrag, `where q.type = 'question'`). Jede Liste mit einer Notiz
mischt also Zeilen mit und ohne Nummer. Probe `long-title-row` (1280): Der
Titel einer Frage steht bei x 97,46, der Titel der Notiz bei x 33, 64,46 px
weiter links. Bei 390 px ist es genauso. Die Begründung der Spec, die Nummern
bildeten „in der Liste eine Spalte, die man überfliegt“, gilt damit nur für
Listen ohne Notiz. Vorbild ist 0278 (`CaseTimeline`, `lead()`): Der Kasten der
Marke steht in jedem Eintrag, leer ohne Buchung, „otherwise the … titles … would
start at two edges“. Abhilfe: `ClarificationList` prüft, ob eine Zeile eine
Nummer hat. Wenn ja, bekommen die Zeilen ohne Nummer einen leeren Platz in
derselben Breite (`aria-hidden`). Eine einzelne `ClarificationRow` bleibt wie
heute.

**M2 · `WithNumber` nummeriert eine Notiz.** Die Story setzt `R-0042` auch an
„Mit dem Mandanten telefoniert — Rechnung kommt bis Monatsende“ (`type:
"comment"`, Badge „Notiz“). Das widerspricht F1091 und verdeckt M1. CLAUDE.md
§4.3 verlangt realistische Daten. Abhilfe: Nur Fragen bekommen eine Nummer,
die Notiz bleibt ohne. Dann zeigt die Story auch die Lösung von M1.

**M3 · Der Lesemodus in `NoRecommendation` ist nicht vorzeigbar.** Erstens
steht die Karte direkt in `<Card>` ohne Polster. Der Inhalt beginnt bei x 17
an der Kante bei 16, und der Kasten „Keine Empfehlung“ stößt an den Rand. Die
anderen Lesemodus-Stories legen die Karte in `<div style={{ maxWidth: 760 }}>`.
Zweitens zeigt die beantwortete Frage ihre Antwort nicht. Die Story setzt
`answer`, die Karte liest den Antworttext aber nur aus `history[].text`. Im
Verlauf steht deshalb „Beantwortet von System · 09.12.2026, 10:02“ ohne Inhalt.
Abhilfe: dieselbe Hülle wie in den anderen Lesemodus-Stories, dazu `history`
mit dem Antworttext und `answeredBy` (siehe auch H7).

**M4 · Prop-Tabelle und Code weichen ab.** Die Spec nennt für
`ClarificationDetailVM.noRecommendation` den Typ `string`. Der Code hat
`noRecommendation?: string | null` (`ClarificationCard.tsx:261`). CLAUDE.md
§4.5 verlangt Übereinstimmung „Zeichen für Zeichen“. Der Code ist das Bessere,
er passt zu `recommendation?: string | null` und zur nullbaren Spalte. Abhilfe:
die Prop-Tabelle auf `string | null` setzen.

**H1 · Tabellenziffern nur in der Zeile.** In Inter macht `tnum` auch den
Bindestrich breit: 6,21 → 8,76 px (+41 %), „R-“ 14,90 → 17,45 px,
„R-0042“ 48,89 → 52,46 px. Daher wirkt die Nummer gesperrt („R - 0042“,
Screenshots `zoom-*-tnum.png` / `zoom-*-normal.png`). Zwei Stellen sind
abzuwägen.
- **Zeile:** Hier lohnt sich `tnum`. Mit `tnum` beginnen alle Titel bei
  97,46 px. Mit normalen Ziffern springen sie schon in der Story zwischen
  90,88 und 94,17 px. Zwischen `R-0111` (39,89 px) und `R-0800` (48,80 px)
  liegen 8,91 px.
- **Kopf (`h2`, `h3`):** Hier steht keine Spalte. Die gesperrte Nummer steht
  30 px über „T-0261“ in normalen Ziffern. Genau diesen Fall hat 0281 für
  `D-48213` gelöst („tabular figures are for columns“).

Vorschlag: `tnum` nur in `.v2cl__head > .v3clnum`, im Kopf normale Ziffern.
Das erfordert einen Nachtrag zum ersten Kriterium.

**H2 · Dieselbe Frage zeigt an anderen Stellen keine Nummer.** Die folgenden
Stellen zeigen nur `title`. `ClarificationThread` (`ClarificationThread.tsx`
Z. 30–31) trägt das Feld über `ThreadItem` und verwirft es still.
`ClarificationCell` (`Clarification.tsx` Z. 139) ist die XS-Form, ihr Vorbild
`CaseCell` führt mit der Kennung. Dazu kommen `toTodoItem` (Z. 447, die
Abarbeitungsliste im Prüflauf), `deferredBy` in der Karte („Endet mit der
Antwort auf „…““, nur Titel) und `CaseTimeline` (eigener Typ). Die Fixtures
in `src/showcase/` setzen keine Nummer. Die Spec beschränkt sich bewusst auf
Zeile, Karte und Schrittform. Sobald F1095 Nummern liefert, nennt der Case
eine Frage aber in der Liste „R-0042“ und im Verlauf darunter nicht. Vorschlag:
Folge-Spec, mindestens für Thread und Cell.

**H3 · Die Begründung „wie SV- in Zeilen“ stimmt nur halb.** Im Set steht
`SV-` in mindestens fünf Formen:
- `CaseCell` `.v2case__no`: Mono, `fs-ui-xs`, gedämpft, `nowrap`, „identifier
  leads“. Das ist dieselbe Gestalt wie hier, Kennung vor einem Namen, der
  kürzt.
- `case-columns` „Nummer“: `MonoCell`.
- `AccountEntries`: `v2mono`.
- `ClarificationRow` `caseNumber`: `v2main`, fett und nicht gedämpft.
- `SourceDocument`: Klartext. `MirrorEntry`: `v2sub`.

`D-`/`T-` stehen in keiner Zeile des Sets, nur als Verweise im Text (0281).
`R-` ist damit eine sechste Form. Die Wahl „kein Mono“ folgt der Richtlinie
(`--font-mono` nur für Konten, BU, DATEV-Codes). Damit weicht `CaseCell` ab,
nicht 0282. Vorschlag: eine Form für Kennungen als Owner-Entscheid und ein
Befund in `docs/ui-repraesentationen.md`.

**H4 · Mobil, drei Kleinigkeiten an den Bedeutungen.** Erstens setzt
`.v2clc__reply .v2radioline { align-items: center }` (`v3.css` Z. 5992,
< 640 px) den Knopf in die Mitte einer vierzeiligen Option, neben Zeile 2/3
statt an die erste Zeile. Die Regel ist für einzeilige Optionen gemacht.
Zweitens brechen Schlüssel in der Bedeutung am Bindestrich um („SV-2026-“ /
„0074“). Drittens scrollt die Kontexttabelle (0281) in ihrer Hülle um 19 px,
und „402,22 EUR“ bricht in zwei Zeilen um und wird angeschnitten. Die ersten
beiden gehören zu `RadioGroup`, das dritte zu `TextBody`/`Markdown`.

**H5 · Die Nummer kostet die Zeile auf dem Handy 64 px.** Bei 390 px bleiben
dem Titel 59 bis 201 px („Kredit…“ hat 59 px). Vorschlag: Unter 640 px wandert
die Nummer in die Metazeile, oder der Titel bekommt Vorrang. Das ist eine
Designfrage, kein Fehler.

**H6 · Der zugängliche Name ist lang und ohne Pause.** Er lautet „… ausgleichen
empfohlen Die Zahlung gleicht …“, rund 130 Zeichen. Das Kriterium ist erfüllt.
Üblicher wäre, die Bedeutung per `aria-describedby` als Beschreibung zu
führen, dann bleibt der Name die Option. Das ist eine Frage an `RadioGroup` für
alle Hinweise, nicht an 0282.

**H7 · Die Karte zeigt `ClarificationVM.answer` nicht.** Ohne `history` baut
die Karte den Verlauf aus `raisedAt` und `answeredAt`. Ein vorhandenes `answer`
nimmt sie nicht als Text des Schritts „Beantwortet“. Das ist alt, nicht 0282,
fällt aber in M3 auf.

**H8 · Doku-Nachtrag fehlt.** `docs/entitaeten/clarification.md` Z. 7 sagt
weiter „Anzeigename … — keine Kennung“. Die Datenpunkt-Tabelle kennt
`short_ref`, `answer_option_details` und `no_recommendation` nicht. Nach
CLAUDE.md §3 gehört das mit Datum in die Doku. Ebenfalls dokumentieren: Ohne
Optionen zeigt die Karte „Keine Empfehlung“ trotzdem (Probe
`free-text-with-no-recommendation`), obwohl der Vertrag das ausschließt. Die
Karte zeigt, was sie bekommt, wie bei `recommendation`. Ein Satz im JSDoc
genügt.

## Nachtrag 2026-12-09 — nach der Abnahme (M1–M4, H1, H8)

- **M1 + H1:** Die Nummer ist kein Fall für Tabellenziffern. In Inter macht
  `tnum` den Bindestrich 41 % breiter, und „R-0042“ wirkt gesperrt, wie
  `D-48213` in 0281. Die Kante der Titel hält jetzt ein Platz: In der Zeile
  ist die Nummer mindestens `4em` breit, und `R-0042` braucht höchstens 3,9em.
  Eine Zeile ohne Nummer in einer nummerierten Liste behält den Platz leer,
  denn eine Notiz hat keine Nummer (F1091). Vorbild ist 0278. Nur CSS
  (`.v2cl:has(.v3clnum)`), ohne Prop. Im Kopf steht die Nummer mit normalen
  Ziffern. Kriterium 1 lautet damit: „… Klartext, gedämpft, normale Ziffern,
  kein Umbruch; in der Liste beginnen alle Titel an einer Kante, auch die
  einer Zeile ohne Nummer.“ Fünfstellige Nummern (`R-10000`) überschreiten
  den Platz und schieben ihren Titel um den Überhang. Das ist eine bekannte
  Grenze; in Sicht ist so etwas nicht.
- **M2:** `WithNumber` nummeriert die Notiz nicht mehr.
- **M3:** Der Lesemodus in `NoRecommendation` steht mit Kopf und Polster wie
  `Filled`. Die Antwort steht im Verlauf (`history[].text`).
- **M4:** Die Tabelle nennt `string | null`.
- **H8:** Das JSDoc von `noRecommendation` sagt: nur mit Optionen, und die
  Karte prüft den Vertrag kein zweites Mal. Das Entitätsprofil nennt Nummer,
  Bedeutung je Option und „Keine Empfehlung“.
- **Bleiben Hinweis:**
  - H2: Nummer in `ClarificationThread`, `ClarificationCell`,
    `toTodoItem`, `deferredBy` und `CaseTimeline`, als Folge-Spec, sobald die
    App sie dort braucht.
  - H3: eine Form für Kennungen im ganzen Set, als Frage an den Owner.
  - H4 bis H7.

- [ ] Ohne Tabellenziffern beginnen in `clarificationrow--with-number` alle fünf Titel an einer Kante, die Notiz ohne Nummer eingeschlossen
- [ ] `clarificationrow--filled` (ohne Nummer) unverändert zum Stand vor 0282
- [ ] `NoRecommendation`: Lesemodus mit Polster, Antwort im Verlauf sichtbar
- [ ] Befehle grün wie oben

### Abnahme des Nachtrags (2026-12-09)

Fremde Abnahme, gleiche Bedingungen wie oben: Storybook auf 6107, Playwright
bei 1280 und 390 px. Für den Stand vor 0282 lief das Storybook aus
`git archive HEAD` erneut auf Port 6108 (Scratchpad `abn0282/head`), zuerst
unverändert als Vergleich. Danach bekam die Kopie die heutigen Arbeitsdateien
und Probe-Stories (`Probe0282b.stories.tsx`) für die Listenformen mit
Nummern. Das Repo blieb unberührt. Screenshots liegen unter
`/private/tmp/claude-501/s/320970995712/scratchpad/abn0282/n2/`.

| Kriterium | Nachweis | Ergebnis |
|---|---|---|
| Ohne Tabellenziffern beginnen in `clarificationrow--with-number` alle fünf Titel an einer Kante, auch die Notiz | **1280:** Titel von R-0038 bis R-0041 und der Notiz bei x 99. Die Nummern stehen in `min-width` 54 px (4em bei 13,5 px), die Notiz hat `::before` mit `content: ""` und `min-width` 54 px. Der Abstand ist 12 px. Gemessen: `font-variant-numeric: normal`. Zeilenhöhen 68,84 / 69,84 px wie vorher. **390:** dieselbe Kante x 99, alle fünf Titel gekürzt (`scrollWidth > clientWidth`), Seitenbreite 390. Breiteste vierstellige Nummer mit normalen Ziffern: `R-4444` 49,78 px = 3,69em, unter 4em. Die Spec sagt „höchstens 3,9em“, das stimmt also mit Reserve. `R-10000` hat 54,46 px (4,03em) und `R-44444` 58,51 px. Der Überhang von 0,5 bis 4,5 px ist so benannt. Die Notiz trägt keine Nummer mehr (M2 erledigt) | ✓ |
| `clarificationrow--filled` unverändert zum Stand vor 0282 | HEAD (6108) gegen Arbeitsstand (6107): PNG byteweise gleich, DOM gleich, bei 1280 und 390 px. Ebenso gleich: alle übrigen Row-Stories (`states`, `comment`, `in-stack`, `with-card`, `preview`, `in-frame`, `long-question`, `empty`, `by-state`, `in-batch-review-drawer`) und die Karten `filled`, `step`, `with-recommendation`, `step-yes-no`, `step-with-refs`. Ausnahme: `with-card` bei 1280 zeigte einmal ein anderes PNG. DOM und Geometrie waren gleich, und im Wiederholungslauf wich 6108 von sich selbst ab. Das ist ein Flackern beim Rendern, kein Unterschied. In keiner dieser Stories steht ein `::before`-Platz (0 von 5, 4, 1, 4, 2, 5, 2, 7 Köpfen) | ✓ |
| `NoRecommendation`: Lesemodus mit Polster, Antwort im Verlauf | Karte mit Kopf „Rückfrage · beantwortet“, wie `Filled`. Der Artikel hat 17 px Abstand links, rechts und unten (16 px Polster + 1 px Rand), bei 1280 und 390. Der Kasten „Keine Empfehlung“ steht innen (x 33 bei der Karte x 16). Im Verlauf: „Beantwortet von Petra Lindner · 09.12.2026, 10:02“ und darunter „Mit der Rechnung aus SV-2026-0098 ausgleichen“. Seitenbreite bei 390 = 390. Nummer im `h2` und `h3` mit normalen Ziffern (58,06 bzw. 48,99 px, ohne `min-width`). M3 erledigt | ✓ |
| Befehle grün wie oben | `typecheck` Exit 0 · `check:type` „ok“ · `check:css` „dist/ludwig.css matches“ · `check:when` „in Ordnung“ · `check:language` „0 German comment lines“ · `check:classes` nur die vier Altklassen. `pnpm build` läuft separat und ist hier nicht belegt | ✓ (Build offen) |
| Zusatz: M4 | Die Prop-Tabelle nennt `string \| null`, wie der Code | ✓ |
| Zusatz: H8 | Das JSDoc von `noRecommendation` sagt „Only with options … does not check the contract a second time“. `docs/entitaeten/clarification.md` hat jetzt Anzeigename mit Kennung „R-0042“, nur für Fragen, und drei neue Datenpunkte | ✓ |
| Zusatz: `:has()` in den anderen Listenformen | Die Probe-Stories hatten Fragen mit Nummer und eine Notiz ohne, jeweils dieselbe Liste auch ganz ohne Nummer. **Gruppiert** (`groupBy="state"`, `showCase`, aktive Zeile, 521 px): alle fünf Titel bei x 99, auch die aktive Zeile und die Notiz in ihrer eigenen Gruppe. Ohne Nummern stehen alle bei x 33 ohne Platz. **Schublade** (wie `InBatchReviewDrawer`, mit aufgeklappter Lesekarte der beantworteten Frage): alle bei x 756, ohne Nummern bei x 690. **Aufgeklappt** (`renderDetail`, wie `WithCard`): alle bei x 113. **390 px:** die Kante hält (99 / 116 / 113), alle Titel kürzen. Wo keine Zeile eine Nummer hat, bleibt der Platz aus. Siehe aber H9 | ✓ |

Abgenommen von / am: fremde Abnahme, 2026-12-09 · Offene Punkte: Alle vier
Kriterien des Nachtrags sind erfüllt. M1 bis M4 sind behoben, `pnpm build` ist
hier nicht belegt. Kein neuer Mangel. Dazu kommen zwei neue Hinweise. H2 bis H7
bleiben wie im Nachtrag benannt.

**H9 · `:has(.v3clnum)` greift weiter, als der Kommentar sagt.** Der Selektor
fragt nach irgendeiner Nummer in der Liste, nicht nach einer Nummer in einem
Zeilenkopf. Eine Karte in `renderDetail`, die ihren Titel zeigt, steht auch
zugeklappt im DOM. Trägt diese Karte eine Nummer, bekommt jede Zeile ohne
Nummer den leeren Platz. In der Probe `plain-rows-numbered-detail` hat keine
Zeile eine Nummer, aber die Detailkarten. Dort rücken alle fünf Titel vom
Kopfanfang x 47 (gemessen in `with-card`) auf x 113, mit 66 px Leere davor. Heute ist das nicht zu erreichen: Die Detailkarte
bekommt dieselben Daten wie ihre Zeile (`InBatchReviewDrawer`: `{ ...c }`), und
die App klappt mit `showTitle={false}` auf. Vorschlag: enger fassen auf
`.v2cl:has(.v2cl__head > .v3clnum)`. Das kostet nichts und passt dann zum Kommentar
„a row without key in a numbered list“.

**H10 · Zwei Datenpunkte mit Rang 1 im Entitätsprofil.** Die neue Zeile
„Nummer“ trägt Rang 1, ebenso „Überschrift“. Die drei Zeilen zu Vertrag v1
tragen alle Rang 11, wie „Empfehlung“. Wenn der Rang eine Reihenfolge ist,
fehlt die Entscheidung, was vorgeht. Vorschlag: Nummer 1, Überschrift 1 mit
dem Satz „gemeinsam, Kennung vor Titel“, oder die Nummer auf 0.

### Nach der Abnahme des Nachtrags (2026-12-09, Bauender)

- **H9:** Der Selektor heißt `.v2cl:has(.v2cl__head > .v3clnum)`. Er greift
  nur bei einer Nummer in einer Zeile, nicht bei einer Nummer in einer
  zugeklappten Detailkarte.
- **H10:** Das Entitätsprofil ordnet gleiche Ränge: Die Nummer kommt nach der
  Überschrift, denn sie benennt nur. Die Bedeutung kommt nach der Empfehlung,
  „Keine Empfehlung“ steht an deren Stelle.

