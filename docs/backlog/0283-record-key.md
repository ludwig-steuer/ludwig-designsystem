# 0283 · RecordKey: eine Form für alle Kennungen

| | |
|---|---|
| Status | fertig: gebaut 2026-12-09, fremd abgenommen 2026-12-09 in zwei Runden (erst M1–M5, dann M6, behoben und gemessen) |
| Stufe | `primitives/Cells` (neu `RecordKey`, neben `MonoCell`) · `primitives/Markdown` (`linkRefs`) · `patterns/Timeline`, `patterns/TodoList` (`recordKey`) · Stellen in `entities/accounting-case` (`CaseCell`, `CaseTimeline`), `entities/clarification` (Zeile, Zelle, Karte, Verlauf, `toTodoItem`), `entities/source-document`, `entities/datev-mirror-entry`, `entities/journal-entry` (`JournalEntryFacts`), `entities/document-number`, `entities/account` (`AccountEntries`) |
| Klassen-Test | ja: Datensätze mit eigener Kennung, die man vorliest und sucht, hat jede Fach-App |
| Quelle | **Owner-Entscheid 2026-12-09** über ludwig-architekt: „Kennungen werden im ganzen Set einheitlich … SV-…, D-…, T-…, R-… und weitere … gleiche Schrift, gleiche Ziffern, gleiche Ausrichtung, gleicher Umgang mit dem Platz in Zeilen.“ Anlass: Abnahme 0282, H3 (mindestens fünf Formen für `SV-`) |
| Ersetzt | `.v2case__no` (CaseCell), `.v3clnum` (0282), `.v3text__ref` (0281) und die Klartext-, Fett- und `v2sub`-Formen von `caseNumber` in fünf Bausteinen |
| Regel (spec-schreiben §3) | 2+3: Die Form gibt es schon: Mono wie `MonoCell` („A key made of digits or codes“) und `CaseCell`. Neu ist **ein** Baustein, der sie für Kennungen festhält, mit einer eigenen Klasse. `.v2mono` trägt an 43 Stellen auch Regelcodes und eigene Umbruchregeln, deshalb wird es nicht umgebogen |
| Spec von / am | Claude, 2026-12-09 |

## Ziel

Eine Kennung (`SV-2026-0074`, `SV-2026-0686/E3`, `D-48213`, `T-0261`,
`R-0042`) ist das, was die Kanzlei am Telefon vorliest, in die Suche tippt
und mit dem Text einer Rückfrage vergleicht. Heute sieht dieselbe
`SV-`-Nummer an jeder Stelle anders aus: Mono und klein in der Zelle, fett in
der Rückfragen-Zeile, Fließschrift im Beleg, als Unterzeile im Spiegel, als
Link im Agententext. Ab jetzt sieht sie überall gleich aus. Wer sie einmal
gesehen hat, erkennt sie an jeder Stelle wieder.

## Die Form

Eine Kennung ist **Mono** (`--font-mono`), eine Stufe kleiner als die
Umgebung (`--fs-ui-sm`), Gewicht 400, Tabellenziffern, nie umgebrochen und
links. Die Farbe richtet sich nach der Rolle:

| Rolle | Farbe | Beispiel |
|---|---|---|
| allein, als Wert | Text | Spalte „Sachverhalt“ im Kontenblatt, Fakt „Sachverhalt“ |
| vor einem Namen oder Titel | gedämpft (`tone="muted"`): Sie benennt, der Titel sagt | `CaseCell`, `R-0042` vor der Rückfrage |
| als Link | Linkfarbe des Links, in dem sie steht | Verweis im Agententext, Fallnummer mit `href` |

Warum Mono: Die Guideline setzt schon Konto, BU und DATEV-Code in Mono, weil
man sie Zeichen für Zeichen liest und vergleicht (L5, §1 „Schrift“). Für
eine Kennung gilt dasselbe. Mono gibt gleich langen Kennungen dieselbe
Breite: Sie stehen ohne Hilfsmittel in einer Spalte. In Mono wirkt der
Bindestrich auch nicht gesperrt, wie er es mit `tnum` in Inter tat (0281 H4,
0282 H1). `CaseCell` zeigt die Form seit 0095. Neu ist nur `--fs-ui-sm`
statt `--fs-ui-xs`: So hat sie dieselbe Stufe wie `MonoCell`.

**Platz in Zeilen.** Eine Kennung schrumpft nicht (`flex: none`) und bricht
nicht um. Steht sie in einer Liste vor dem Titel, beginnen alle Titel an
einer Kante. Eine Zeile ohne Kennung hält den Platz leer (0282 M1, die
Rückfragen-Liste: `6ch` für `R-0042`). In einer Tabellenspalte trägt die
Spalte die längste Kennung.

**Wo sie nicht gilt.** In einem Satz, den das Set selbst schreibt (Knopf
„Zum Sachverhalt SV-…“, Overline „Sachverhalt · SV-…“), bleibt die Kennung
ein Wort dieses Satzes. Nennt der Satz einen Datensatz mit seinem Titel
(„Endet mit der Antwort auf R-0041 „…““), steht die Kennung als `RecordKey`
vor dem Titel, wie überall, wo sie einen Titel benennt. Konto, BU und
DATEV-Code bleiben bei `MonoCell`. Belegnummer, Rechnungsnummer und
Belegfeld 1 sind fremde Nummern und keine Kennungen Ludwigs.

## Schnittstelle

`RecordKey` in `primitives/Cells.tsx`:

| Prop | Typ | Pflicht | Bedeutung | Story |
|---|---|---|---|---|
| `value` | `string \| null` | ja | Die Kennung. `null`/leer zeigt den Gedankenstrich, wie `MonoCell`; mit `lead` den leeren Platz (nachgetragen mit 0284, 2026-12-09) | `Cells` `RecordKeyRoles` |
| `href` | `string` | nein | Macht sie zum Link (`v2link`), in der Farbe des Links | `RecordKeyRoles` |
| `tone` | `"neutral" \| "muted"` | nein, `neutral` | `muted` vor einem Namen oder Titel | `RecordKeyRoles` |
| `title` | `string` | nein | Hover, z. B. der Name, wenn die Zeile ihn nicht zeigt | — |
| `lead` | `boolean` | nein, `false` | Nachgetragen mit 0284 (2026-12-09): vor einem Namen in einer Liste, im Link des Namens. Gedämpft, 8 px vor dem Namen. Ohne Wert ein leerer Platz von sechs Zeichen, der nur Raum nimmt, wo die Liste eine Kennung trägt. `href` und `tone` gelten dann nicht | `Cells` `RecordKeyLead` |

Neue Felder:
- `TimelineItem.recordKey?: string` und `TodoItem.recordKey?: string`
  stehen vor dem Titel, gedämpft.
- `deferredBy.number?: string` steht vor dem Titel der Gegenfrage.

Die CSS-Klasse `.v3key` (+ `.v3key--muted`) ist die eine Quelle der Form.
`linkRefs` (0281) setzt sie an jeden Verweis im Text.

## Umstellung

| Stelle | heute | danach |
|---|---|---|
| `CaseCell` | `<code class="v2case__no">` Mono xs gedämpft | `RecordKey tone="muted"`, im Layout `number` in seinem Link |
| `ClarificationRow` `caseNumber` | fett (`v2main`) oder Link | `RecordKey` (mit `href`, wenn die Zeile einen hat) |
| `ClarificationRow`/Karte/Schritt `number` | `.v3clnum` Inter gedämpft | `RecordKey tone="muted"` |
| `ClarificationCell` | ohne Nummer | `RecordKey tone="muted"` vor dem Titel |
| `ClarificationThread` | ohne Nummer | `RecordKey tone="muted"` vor dem Titel |
| `deferredBy` (Karte) | „Endet mit der Antwort auf „Titel““ | „… auf R-0041 „Titel““ |
| `toTodoItem`, `CaseTimeline` | ohne Nummer | `recordKey` an Eintrag |
| `SourceDocument` `caseNumber` | Fließschrift, Link | `RecordKey` mit `href` |
| `MirrorEntry` `caseNumber` | `v2sub` | `RecordKey tone="muted"` |
| `JournalEntryFacts` Sachverhalt ohne `caseHref` | `<span>` | `RecordKey` |
| `DocumentNumberRegister` Sachverhalt | `<span>` | `RecordKey` |
| `AccountEntries` Sachverhalt | `v3cell-link v2mono` / `MonoCell` | `RecordKey` (mit `href`) |
| `ClarificationCard` Beleg-Kasten, Sachverhalt | `v2mono` / „Nr · Titel“ als Text | `RecordKey` |
| `linkRefs` (TextBody, Markdown, LongText) | `v2link v3text__ref` Inter | `v2link v3key` |
| `case-columns` Spalte Sachverhalt | `MonoCell` | `RecordKey` |
| `BankTransactionRow` Aufteilung | `<span>` | `RecordKey` |
| `bank-transaction-columns` Zustand je Fall | `.v2btxrow__statefor` xs subtil | `RecordKey tone="muted"` |
| `CaseCard` Kopf | `sub` als Text | `RecordKey tone="muted"` |

## Stories

- `v3/Primitives/Tabelle/Zellen` **`RecordKeyRoles`**: alle drei Rollen nebeneinander
  und je eine Kennung jeder Art (SV-, SV-…/E3, D-, T-, R-), dazu der leere
  Wert.
- Die betroffenen Stories zeigen die neue Form. Neu ist nichts weiter, nur
  `ClarificationCell` und `ClarificationThread` bekommen in einer vorhandenen
  Story eine Nummer.

## Guideline

`docs/design-guidelines.md`: Die Zeile „Schrift“ (§1) und L5 bekommen den
Satz „Kennungen (SV-, D-, T-, R- …) in `--font-mono` über `RecordKey`
(Owner 2026-12-09, 0283)“. Dazu kommt der Umfang aus „Wo sie nicht gilt“.

## Abnahmekriterien

- [ ] Jede Stelle der Tabelle „Umstellung“ zeigt die Kennung mit `.v3key`:
      gemessen Schrift Mono, 12,5 px, Gewicht 400, `nowrap`, Farbe nach Rolle.
      Gedämpft ≥ 4,5:1, Link ≥ 4,5:1
- [ ] `grep` findet keine `caseNumber`-, `number`- oder Verweis-Ausgabe einer
      Kennung mehr ohne `RecordKey`/`.v3key` in `src/ui/v3` (außer Sätzen
      nach „Wo sie nicht gilt“)
- [ ] `.v2case__no`, `.v3clnum`, `.v3text__ref` und `.v2btxrow__statefor` sind aus dem CSS entfernt.
      `check:classes` zeigt keinen neuen Rest
- [ ] Zeilenhöhen unverändert: `CaseCell` in Belegliste und Kontenblatt,
      `ClarificationRow` `Filled`/`WithNumber`, `MirrorEntry`. Die Titelkante
      in `WithNumber` hält, die Notiz eingeschlossen
- [ ] Verweise im Text (`TextBody` `Refs`, `RefsInMarkdown`, `Measure`)
      brechen nicht um und stehen auf der Grundlinie des Satzes
- [ ] Mobil 390 px: kein waagrechtes Scrollen in den betroffenen Stories
- [ ] Guideline nachgezogen, mit Owner-Datum
- [ ] `pnpm typecheck`, `pnpm build`, `check:type`, `check:css`,
      `check:when`, `check:language`, `check:classes` grün

## Abnahme

**2026-12-09, fremder Abnehmer (Claude).** Geprüft wurde der Arbeitsbaum auf
`44d195a` (nicht committet). Storybook 6107 (Stand) lief gegen eine HEAD-Kopie
auf 6108 (`git archive 44d195a`). Gemessen wurde mit Playwright bei 1280 und
390 px. Screenshots liegen unter
`/private/tmp/claude-501/s/320970995712/scratchpad/abn0283/`.

**Ergebnis: nicht abgenommen.** Die Form selbst ist richtig gebaut und überall
gleich gemessen. Es fehlen drei Stellen (M1). Der Verweis im Fließtext ist von
einer Code-Spanne nur durch die Farbe zu unterscheiden (M2). Spiegel bei 390 px
(M3), die Stories zu den neuen Feldern (M4) und die Linkfarbe in der
Sachverhalt-Spalte (M5) sind offen.

### Kriterien

- ✓ **Form an jeder Stelle der Tabelle.** Gemessen in 30 Stories, alle `.v3key`
  gleich: JetBrains Mono, 12,5 px, 400, `nowrap`, eine Zeile.
  - Text `#2D2D2D`: 13,77:1 auf Weiß, 12,71:1 auf Hover `bg-soft` (Fallliste),
    12,75:1 auf aktiver Zeile `accent-50` (`ClarificationRow` `ByState`).
  - Gedämpft `#5C5C5C`: 6,69:1 auf Weiß, 6,45:1 auf `surface-head` (`CaseCard`),
    6,17:1 auf `bg-soft` (Spiegel, Verlauf), 6,19:1 auf `accent-50` (Verlauf
    „aktuell“).
  - Link `#2B6F9C`: 5,45:1 auf Weiß, 5,03:1 auf `bg-soft` (TextBody, Kontenblatt
    beim Hover). Hover unterstreicht. Fokusring 2 px `#3B8FC4`, Abstand 2 px.
  - Im Kopf `h2` (16 px/600) und `h3` (13,5 px/600) bleibt die Kennung bei 400
    (`NoRecommendation`).
  - `deferredBy`, `toTodoItem` und `CaseTimeline` zeigt keine Story, sie sind
    nicht messbar (→ M4).
- ✗ **grep ohne Rest.** Drei Ausgaben einer Kennung laufen nicht über
  `RecordKey` (→ M1).
- ✓ **Alte Klassen entfernt.** `.v2case__no`, `.v3clnum`, `.v3text__ref` und
  `.v2btxrow__statefor` haben 0 Treffer in `src`, `scripts` und `dist`.
  `check:classes` zeigt nur die vier bekannten Klassen. `.v2rrrow__caseno`
  bleibt aber als wörtliche Kopie des alten `.v2case__no` stehen (→ M1).
- ✓ **Zeilenhöhen unverändert gegen HEAD.**
  - Belegliste (`SourceDocumentColumns` `DocumentList`): 47,1 px.
  - Kontenblatt (`AccountEntries` `InDrawerWithAll` 52,2 px, `Variants`
    35,9/52,2 px).
  - `ClarificationRow` `Filled` und `WithNumber`: 68,8 px, auch bei 390 px.
  - `MirrorEntry` `WithCase` 77 px, `AtCase` 70,4 px. `CaseCard` und `CaseList`
    sind gleich.
  - Titelkante in `WithNumber`: alle fünf Titel bei x = 90 px, die Notiz
    eingeschlossen (`::before` 45 px = 6ch). In HEAD lag sie bei 99 px.
  - Höhen außerhalb dieser Liste → H2.
- ✓ **Verweise im Text.** Jeder `a.v3key` steht auf einer Zeile (`getClientRects`
  = 1), mit `vertical-align: baseline`. Grundlinie gegen den Satz davor:
  Δ 0 px, gemessen mit einer Marke vor und in der Kennung. Die Absatzhöhen sind
  gleich wie in HEAD, die Zeile springt also nicht: `Refs` 83,7 px, `Measure`
  167,4/251,1/410,1 px, `RefsInMarkdown` 252,7 px. Die Kennung hat eine
  Zeilenhöhe von 19,4 px in einer Satzzeile von 20,9 px.
- ✗ **Mobil 390 px.**
  - `MirrorEntry` `WithCase`: 469/390 px, in HEAD 435/390 px → M3.
  - Wie HEAD und nicht von 0283 verursacht: `ClarificationThread` `Thread`
    446/390 px, `ClarificationRow` `InFrame` 702/390 px, `AccountEntries`
    `InDrawerWithAll` 976/390 px → H10.
  - Die übrigen 28 betroffenen Stories: 390/390 px.
- ✓ **Guideline nachgezogen**, mit Owner 2026-12-09: §1 „Schrift“, §2a „Zahl,
  Mono“, L5 und §10 Prüfliste. Zu Umfang und Wortlaut → H6, H8.
- ✓ **Prüfskripte grün** (`pnpm build` hat der Abnehmer nicht gestartet, er
  läuft getrennt):
  - `typecheck`: Exit 0.
  - `check:type`: ok. `check:css`: ok, `dist` stimmt mit `src` überein.
  - `check:when`, `check:language`: ok.
  - `check:classes`: die vier bekannten Klassen.

### Vier Linsen

- **Sprache:** Kein Wort und kein Label geändert. Die Kennungen selbst sind
  unverändert.
- **Bedienung:**
  - Eine Link-Kennung hat Fokusring und Hover.
  - Trefferhöhe 17 px, in HEAD 16,5 px. Sie steht inline in Zeilen ab 35 px, die
    Abstandsausnahme von 2.5.8 greift wie bisher.
  - Im Fließtext ist der Link nur an der Farbe zu erkennen (M2).
- **Logik:**
  - `.v3key` ist die eine Quelle der Form.
  - Es fehlen drei Stellen (M1) und die Stories zu vier Feldern (M4).
  - Die Platzregel gilt nur in einer von vier Listen (H5).
- **Darstellung:**
  - Die Form ist überall gleich gemessen.
  - Die Rolle „als Link“ zeigt zwei Farben (M5).
  - Verweis und Code-Spanne im Text sind fast gleich (M2).

**Vier-Wochen-Test:** Die Kennung ist an jeder Stelle als dieselbe Sache
wiederzuerkennen. Ob man sie im Agententext anklicken kann, sieht man nur an der
Farbe (M2).

### Mängel

- **M1 Drei Stellen ohne `RecordKey`.**
  - `entities/journal-entry/journal-entry-columns.tsx:406`: Die Spalte
    „Sachverhalt“ ohne `caseHref` setzt `<span className="v2mono">`.
  - `entities/recurring-rule/recurring-rule-columns.tsx:410`: `<code
    className="v2rrrow__caseno">`. Die Regel `v3.css:4826` ist eine Kopie des
    entfernten `.v2case__no` (Mono xs 11,5 px gedämpft).
  - `entities/accounting-case/CaseDrawer.tsx:105`: `<code>{reference}</code>` im
    Drawer-Kopf mit `.v2cdr__meta code` (`v3.css:4346`). Gemessen in
    `CaseDrawer` `Filled`: „2026-0412“ in Mono 11,5 px, `#5C5C5C`,
    `white-space: normal`. Damit bleibt die alte Form, und die Kennung bricht am
    Bindestrich um.
  - Abhilfe: `RecordKey`, im Drawer-Kopf und in der Regelzeile
    `tone="muted"`. Danach beide CSS-Regeln streichen.
- **M2 Im Fließtext unterscheidet nur die Farbe den Verweis von einer
  Code-Spanne.**
  - Gemessen in `TextBody` `RefsInMarkdown` und `Measure` am Satz „Im Code steht
    SV-2026-0686/E3 als Wert, nicht als Verweis“.
  - Code-Spanne: Mono 12,42 px, 400, `#2D2D2D`. Verweis: Mono 12,5 px, 400,
    `#2B6F9C`. Unterstrichen ist der Verweis erst beim Hover.
  - Linkfarbe gegen Textfarbe: 2,53:1, also unter den 3:1, die WCAG G183 für
    Links ohne zweites Merkmal verlangt. Vor 0283 war der Verweis Inter 600,
    das Gewicht war das zweite Merkmal. „Farbe niemals allein“ ist damit im Text
    verletzt.
  - Vorschlag: Ein Verweis aus `linkRefs` wird im Fließtext dauerhaft
    unterstrichen. Zellen und Zeilen bleiben, wie sie sind. Das ändert die
    Linkform, deshalb entscheidet der Owner.
- **M3 Spiegel bei 390 px.** Die Kennung bricht jetzt nicht mehr um, richtig so.
  In HEAD stand sie auf zwei Zeilen („2026-“/„0142“). Der Kopf `.v3mir__head`
  umbricht aber nicht: Der Status „mit Ludwig gematcht“ endet bei 442 px
  (HEAD 408 px), die Seite ist 469 px breit. Abhilfe nach L1: Unter 640 px
  steht die Statusgruppe auf einer eigenen Zeile.
- **M4 Neue Felder ohne Story.** Diese Felder erscheinen in keiner Story:
  - `TimelineItem.recordKey`.
  - `TodoItem.recordKey` (über `toTodoItem`).
  - `CaseTimelineClarification.number`.
  - `deferredBy.number`. `ClarificationCard.stories.tsx:500` setzt
    `deferredBy` ohne `number`.

  `ClarificationRow` `InFrame` gibt `ALL` ohne Nummern an `TodoList` und
  `CaseTimeline`. Die Spec hat nur Zelle und Verlauf verlangt. Die Hausregel
  (CLAUDE.md §4.3) verlangt mehr, und ohne Story ist Kriterium 1 an diesen
  Stellen nicht prüfbar.

  Abhilfe: In `InFrame` dieselbe Nummerierung wie in `WithNumber` setzen. Das
  deckt `TodoList` und `CaseTimeline`. In `ClarificationCard` `Deferred` dazu
  `deferredBy.number: "R-0041"`.
- **M5 Gleiche Rolle, zwei Farben in der Spalte „Sachverhalt“.**
  - Belegliste und Buchungsliste: `CaseCell` `layout="number"`. Die Kennung
    trägt dort den Link in `#2D2D2D`, die Farbe von `.v2case__link`. In HEAD war
    sie gedämpft.
  - Kontenblatt (`AccountEntries`), Belegzeile und `ClarificationRow`: dieselbe
    Rolle in `#2B6F9C`.
  - Die Spec-Zeile „in seinem Link“ deckt das wörtlich. Das Ergebnis
    widerspricht aber „Gleiches sieht gleich aus“ in zwei Nachbartabellen.
  - Abhilfe: Im Layout `number` setzt `CaseCell` `RecordKey href` statt
    `v2case__link`.

### Hinweise

- **H1 Überstand von `CaseCell` inline: kein Mangel von 0283.** In `Layouts` ragt
  der Inhalt bei 200 px jetzt 59 px über die Spalte, in HEAD 54 px. In
  `NarrowColumn` sind es 127 px (HEAD 122 px), in `InUse` bei 260 px 67/52 px
  (HEAD 62/46 px).
  - Ursache: Die Mindestsumme ist Kennung 68 + Name 8ch 70 + Chip 106 + Lücken
    16 = 260 px. Das ist mehr als die Spur.
  - Der Chip überdruckt die Nachbarspalte schon in HEAD (Screenshot
    `casecell-layouts-head.png`).
  - 0283 legt 6 px drauf, weil die Stufe von xs auf sm wechselt (62 → 68 px).
    Die Regel „schrumpft nicht“ ist richtig.
  - Abhilfe gehört in eine eigene Aufgabe für `CaseCell`: unter einer Spurbreite
    der Chip auf eine eigene Zeile oder `stacked`.
- **H2 Höhen außerhalb der Kriterienliste.** Das ist der Preis der einen Stufe
  und vertretbar:
  - `BankTransactionRow` mit zwei oder mehr Fällen: +3,1 px (105,8 → 108,9,
    `Expanded` 106,8 → 109,9). Die Kennung steht über dem Chip, ihre Zeile
    wächst von 17,8 auf 19,4 px.
  - `CaseCell` `stacked`: +1,6 px (101,8 → 103,4), genutzt in
    `SourceDocumentMilestones` und `BankTransactionFacts`.
  - `ClarificationRow` mit Fallspalte (`ByState`): −1,6 px (92,6 → 91).
- **H3 Begründung und Alternative.** Mono trägt, die Alternative (Fließschrift
  mit normalen Ziffern) ist nicht besser. Gemessen bei 12,5 px:

  | Kennung | Mono | Inter |
  |---|---|---|
  | SV-2026-0074 | 90 px | 87,9 px |
  | SV-2026-1111 | 90 px | 78,3 px (−11 %) |
  | SV-2026-0686/E3 | 112,5 px | 108,8 px (117,5 px bei 13,5 px) |

  - Mono kostet bei gleicher Stufe kaum Breite: 1–4 % gegen Inter 12,5 px, und
    schmaler als Inter 13,5 px. Gleich lange Kennungen bekommen gleiche Breite.
    0/O und 1/l/I sind sicher zu trennen. Das ist das Argument, das die Spec
    zusätzlich nennen sollte.
  - Das Bindestrich-Argument (0281 H4) spricht nur gegen Inter mit `tnum`. Gegen
    Inter mit normalen Ziffern, wie in 0282, spricht es nicht. Es trägt also
    nichts zu Mono bei.
  - Fließschrift wäre nur im Agententext lesefreundlicher. Gerade dort soll die
    Kennung aber als Zeichenkette auffallen, und zwei Formen brächen den
    Owner-Entscheid.
  - Also Mono behalten und M2 lösen.
- **H4 Kennung ohne Link in fremdem Text bleibt Inter.**
  - In `ContractV1` stehen die Optionen „Mit der Rechnung aus SV-2026-0074
    ausgleichen“ und ihre Bedeutung in Inter 13,5 px. Dieselbe Kennung steht
    darüber in der Tabelle als Mono-Link: zwei Formen in einer Karte.
  - `linkRefs` lässt außerdem eine Kennung, deren Ziel `safeHref` verwirft, als
    reinen Text stehen.
  - Vorschlag: `linkRefs` setzt für Kennungen ohne Link `<span
    class="v3key">`, Optionen laufen über `linkRefs` ohne Link. Der Umfang
    „Verweis“ der Spec deckt das nicht, deshalb entscheidet der Owner.
- **H5 Die Platzregel gilt nur in `ClarificationRow`.**
  - In `ClarificationThread` bilden die Kennungen bei 1280 px keine Spalte. Sie
    folgen Chips verschiedener Breite, die Titel beginnen zwischen 345 und
    468 px.
  - Bei 390 px beginnt die Notiz an der Kante der Kennung (54 statt 103 px).
  - `Timeline` und `TodoList` setzen die Kennung ohne Platzhalter in den Titel.
    Ein Eintrag ohne Kennung verschiebt dort die Titelkante.
  - Der Guideline-Satz „hält eine Zeile ohne Kennung den Platz“ stimmt also nur
    für eine von vier Listen. Entweder einen Platzhalter in `TodoList` und im
    Verlauf vorsehen, oder den Satz auf gleichartige Spaltenlisten begrenzen.
- **H6 `deferredBy` widerspricht „Wo sie nicht gilt“.** „Endet mit der Antwort auf
  R-0041 „…““ ist ein Satz, den das Set schreibt. Er bekommt `RecordKey`, „Zum
  Sachverhalt SV-…“ dagegen nicht. Die Spec sollte die Grenze schärfen: Im Satz
  als Nennwert gilt `RecordKey`, im Knopf- und Overline-Text bleibt die Kennung
  ein Wort. In der Guideline fehlt außerdem der Satz zu den fremden Nummern
  (Belegnummer, Rechnungsnummer, Belegfeld 1 bleiben bei `MonoCell`).
- **H7 `MonoCell` `@when` ist zu eng.** Es nennt nur „account number, tax key or
  DATEV code“. `MonoCell` trägt aber auch:
  - Belegfeld 1 (`JournalEntryFacts.tsx:117`), das laut Spec ausdrücklich bei
    `MonoCell` bleibt.
  - `externalDocumentNumber` (`MirrorEntry.tsx:217`, `OpenItemRow.tsx:110`).
  - USt-IdNr., Dateinamen und `exportRef`.

  Das `@when` sollte die fremden Nummern nennen.
- **H8 Kleinigkeiten.**
  - Der Kontrastkommentar am `.v3key`-Block nennt „13,3:1“, gemessen sind
    13,77:1. Die Linkfarbe (5,45:1) fehlt im Kommentar.
  - „Eine Stufe kleiner“ heißt im Code fest `--fs-ui-sm`. In einer 12,5-px-Umgebung
    (Kartenkopf-`sub`) ist die Kennung gleich groß. Guideline besser „immer
    `--fs-ui-sm`“.
  - `6ch` fasst R-0001 bis R-9999. Eine fünfte Ziffer verschiebt den Titel um
    1ch.
- **H9 Für 0284 mitnehmen.** `BankTransactionDrawer.tsx:109` setzt
  `<code>{reference}</code>`, etwa „2026-08-26/1210/0093117“, in Mono 11,5 px
  gedämpft, mit Umbruch. Das ist dieselbe nachgeschlagene Kennung wie in
  `CaseDrawer`. `CasePicker.tsx:24` setzt die Kennung in den Text-`hint`
  („SV-… · Status · Betrag“, Inter), weil der Combobox-`hint` nur eine
  Zeichenkette nimmt.
- **H10 Waagrechtes Scrollen bei 390 px, schon in HEAD.**
  `ClarificationThread` `Thread` 446 px (Titel `nowrap` ohne Begrenzung),
  `ClarificationRow` `InFrame` 702 px, `AccountEntries` `InDrawerWithAll`
  976 px. Das ist ein Befund für den Backlog, kein Mangel von 0283.

## Nachtrag 2026-12-09 — nach der Abnahme (M1–M5, H6–H8)

- **M1:** Drei weitere Stellen sind umgestellt: `journal-entry-columns`
  (Sachverhalt ohne `caseHref`), `recurring-rule-columns` (`.v2rrrow__caseno`,
  eine Kopie von `.v2case__no`, entfernt) und der Kopf von `CaseDrawer`
  (`<code>{reference}</code>`, `.v2cdr__meta code` entfernt).
  `BankTransactionDrawer` hatte dieselbe Form, auch umgestellt (H9). Dort
  setzt 0284 die Kurzreferenz ein.
- **M2:** Im Fließtext (`.v3text`, `.v2mk`) hat eine Kennung als Link wieder
  das Linkgewicht 600. So hatten es die Verweise vor 0283, und so haben es
  alle Links im Text. Die Farbe ist damit nicht mehr das einzige Merkmal.
  Eine neue Linkform ist das nicht. In Zellen und Zeilen bleibt der Link der
  Kennung 400, wie jeder Zellen-Link (`.v3cell-link`). Dort steht kein Text
  daneben.
- **M3:** Unter 640 px bricht der Kopf von `MirrorEntry` um. Die Gruppe
  aus Betrag und Status kommt in eine eigene Zeile.
- **M4:** Stories zeigen die neuen Felder:
  - `ClarificationRow` `InFrame`: `TodoList` über `toTodoItem` und
    `CaseTimeline` mit `number`.
  - `ClarificationCard` `Deferred`: `deferredBy.number`.
- **M5:** Im Layout `number` von `CaseCell` ist die Kennung selbst der Link
  (`RecordKey href`). Sie hat damit dieselbe Linkfarbe wie überall.
- **H6:** „Wo sie nicht gilt“ und die Guideline unterscheiden jetzt zwei
  Fälle: eine Kennung, die einen Titel benennt (`RecordKey`), und eine
  Kennung als Wort eines Knopfs oder einer Overline. Die Guideline nennt auch
  die fremden Nummern.
- **H7:** Das `@when` von `MonoCell` nennt fremde Nummern.
- **H8:** Der Kontrastkommentar nennt jetzt die gemessenen Werte. Die Stufe
  heißt im Kommentar fest `--fs-ui-sm`.
- **Bleiben Hinweis:**
  - H1: `CaseCell` inline läuft schon in HEAD über die Spalte, als eigene
    Aufgabe.
  - H2: Höhen ±3 px.
  - H4: Eine Kennung ohne Link in fremdem Text bleibt Fließschrift.
  - H5: Die Platzregel gilt nur in `ClarificationRow`.
  - H10: Thread, `InFrame` und `AccountEntries` scrollen schon in HEAD bei
    390 px.

- [ ] Die drei Stellen aus M1 und `BankTransactionDrawer` zeigen `.v3key`. `grep` findet keine Kennungsausgabe ohne `RecordKey` mehr
- [ ] Verweise in `TextBody` `Refs`/`RefsInMarkdown`: Gewicht 600, in Zellen weiterhin 400
- [ ] `MirrorEntry` `WithCase` bei 390 px ohne waagrechtes Scrollen
- [ ] `InFrame` und `Deferred` zeigen die Nummern in `TodoList`, `CaseTimeline` und `deferredBy`
- [ ] `CaseCell` `Layouts`, Layout `number`: Kennung in Linkfarbe
- [ ] Befehle grün

### Abnahme des Nachtrags (2026-12-09)

**Fremder Abnehmer (Claude).** Geprüft wurde der Arbeitsbaum auf `44d195a`.
Storybook 6107 lief gegen die HEAD-Kopie auf 6108. Gemessen wurde mit
Playwright bei 1280, 820 und 390 px. Die Screenshots `n-*.png` liegen unter
`/private/tmp/claude-501/s/320970995712/scratchpad/abn0283/`.

**Ergebnis:** Alle sechs Kriterien des Nachtrags sind erfüllt, M1–M5 sind
erledigt. Neu ist **M6**: Die Trefferfläche im Layout `number` ist zu klein
und schmaler als vorher. Nach M6 ist der Nachtrag abnahmefähig. H11 wird
empfohlen.

#### Kriterien

- ✓ **M1-Stellen zeigen `.v3key`, `grep` ohne Rest.**
  - Kopf von `CaseDrawer` `Filled`/`Sparse` („2026-0412“, „2026-0501“) und
    `BankTransactionDrawer` `Filled` („2026-08-26/1210/0093117“): Mono 12,5 px,
    400, `nowrap`, gedämpft, 6,45:1 auf `surface-head`.
  - Regelzeile ohne `href` (`RecurringRuleOverview`): Mono 12,5 px. Die Zeile
    ist dort ein Zeilen-Link, die Kennung nimmt also seine Farbe `#2B6F9C` an
    (5,45:1). Das folgt der Rolle „in einem Link“.
  - `journal-entry-columns` ohne `caseHref`: Keine Story rendert diesen Zweig.
    Die Spiegel-Fixtures haben keine Fallnummer. Geprüft ist er nur im Code.
  - Der volle `grep` über `caseIdentifier(`, `caseNumber`, `.number`, `<code`
    und `{reference}` in `src/ui/v3` und `src/showcase` findet nur noch
    zulässige Stellen:
    - Sätze: Drawer-Titel „Sachverhalt …“, Fehlertexte, Overline, Knopf
      „Zum Sachverhalt …“, Feldlabel „Buchung SV-…“.
    - Ein `title`-Tooltip (`BookedMark`).
    - Fremde Nummern: Beleg-Nr. in den Quellen.
    - Der Text-`hint` von `CasePicker`, schon als H9 benannt.
  - `.v2rrrow__caseno` und `.v2cdr__meta code`: 0 Treffer in `src`, `scripts`
    und `dist`.
- ✓ **Gewicht 600 im Text, 400 in Zellen.**
  - 600 gemessen in `Refs` (4 Verweise), `RefsInMarkdown` (4), `Measure` (28),
    `ContractV1` und `StepWithRefs`, auch in Markdown-Tabellen.
  - 400 gemessen in `AccountEntries`, Belegzeile, `CaseCell` `number`,
    `ClarificationRow` und Drawer-Kopf.
  - Kontrast: 5,45:1 auf Weiß, 5,03:1 auf `bg-soft`.
  - Grundlinie gegen den Text direkt danach: Δ 0 px bei allen 32 Verweisen.
  - Absatzhöhe in `RefsInMarkdown` gleich wie HEAD: 252,7 px bei 1280 px,
    378,2 px bei 390 px.
  - `Refs` und `Measure` sind bei 390 px eine Zeile kürzer, weil Mono 600
    schmaler läuft als das frühere Inter 600 („SV-2026-0686/E3“: 112,5 statt
    121,1 px).
  - Die Code-Spanne (400, Textfarbe) unterscheidet sich jetzt durch Gewicht
    **und** Farbe vom Verweis.
- ✓ **`MirrorEntry` `WithCase` bei 390 px:** 390/390 px, in HEAD 435 px.
  Betrag und Status stehen rechtsbündig in einer eigenen Zeile (x 106–374 px).
  Bei 820 und 1280 px gleich wie HEAD (77 und 70,4 px).
- ✓ **Nummern in `InFrame` und `Deferred`.**
  - `TodoList`: 4 Kennungen, R-0038 auf der aktiven Zeile `accent-50` mit
    6,19:1. Grundlinie −0,23 px.
  - `CaseTimeline`: 4 Kennungen, Grundlinie 0 px.
  - Liste: 4 Kennungen. Die Notiz bleibt ohne Nummer.
  - `Deferred`: „R-0035“ gedämpft vor dem Titel, 6,17:1 auf `bg-soft`.
- ✓ **`CaseCell` Layout `number`:** `a.v2link.v3key` in `#2B6F9C`, 5,45:1,
  Gewicht 400. Dieselbe Farbe gilt jetzt in Beleg- und Buchungsliste wie im
  Kontenblatt.
- ✓ **Befehle grün:** `typecheck` Exit 0. `check:type`, `check:css`,
  `check:when` und `check:language` ok. `check:classes` zeigt die vier
  bekannten Klassen. `pnpm build` hat der Abnehmer nicht gestartet.

#### Zusätzlich gemessen

- **Zone 1 der beiden Drawer:** Höhe gleich wie HEAD.
  - `CaseDrawer`: 111,4 px (`Filled`) und 80,7 px (`Sparse`) bei 1280 px,
    142,2 px bei 390 px.
  - `BankTransactionDrawer`: 77,3 px bei 1280 px, 108,1 px bei 390 px. Das
    gilt in `Filled`, `Unassigned` und `WithoutCounterparty`.
  - Die Kennung braucht im Drawer-Kopf 68 px (HEAD 62) und 173 px (HEAD 159).
    Bei 390 px kommt keine Zeile hinzu.
- **Fokusring im Layout `number`:** 2 px `#3B8FC4`, Abstand 2 px. Er wird nicht
  beschnitten: Der erste beschneidende Vorfahr ist `.v2card` bzw.
  `.v2tbl__scroll`, die Zellpolsterung reicht.

#### Abwägung zu M2

Die Regel trägt. Im Fließtext steht neben dem Link Text, also braucht der Link
ein zweites Merkmal. 600 ist das Gewicht jedes Textlinks im Set: Der fertige
Markdown-Link „Vertrag SV-2026-0001“ ist Inter 600. In der Zelle steht kein
Text daneben. Dort trägt der Link 400 wie `.v3cell-link`, und fettes Mono wäre
in dichten Tabellen zu schwer. Dass Markdown-Tabellen im Text 600 bekommen, ist
folgerichtig: Die anderen Links dort sind ebenfalls 600. Einen Haken hat die
Umsetzung, siehe H11.

#### Mängel

- **M6 Trefferfläche im Layout `number`.**

  | Stelle | jetzt | HEAD |
  |---|---|---|
  | Belegliste (`SourceDocumentColumns` `DocumentList`) | 67,5 × 19,4 px | 110 × 20,9 px |
  | Buchungsliste „SV-118“ (`JournalEntryList` `InBatch`) | 45 × 19,4 px | 104 × 20,9 px |
  | `CaseCell` `Layouts` | 67,5 × 19,4 px | 86,1 × 20,9 px |

  - Vorher dehnte sich `.v2case__link` über die ganze Zelle, jetzt ist nur die
    Kennung klickbar.
  - WCAG 2.5.8 bleibt über die Abstandsausnahme erfüllt: Das nächste Ziel liegt
    35–109 px von der Mitte entfernt.
  - Die Hausregel „≥ 24 × 24 px, gemessen“ ist nicht erfüllt, schon in HEAD
    nicht (20,9 px).
  - Abhilfe wie `.bse__mode` (0251): Im Layout `number` bekommt der Link
    `display: inline-flex; align-items: center; min-height: 24px`. Die Zeile
    (47 px) hat Platz dafür. Ob alle Zellen-Links (17 px, wie `.v3cell-link`)
    dieselbe Regel bekommen, ist eine eigene Frage.

#### Hinweise

- **H11 Die Kennung in 600 ist ein künstlicher Fettschnitt.**
  - `fonts.css:20` meldet JetBrains Mono nur mit `font-weight: 400 500` an,
    gespiegelt aus `localFont` der App. Die Datei
    `jetbrains-mono-latin.woff2` trägt aber die `wght`-Achse von 400 bis 800
    (gelesen mit fontTools).
  - Chrome rechnet 600 deshalb aus 500 hoch. Bei 25 px gerendert hat 600
    39 % mehr dunkle Pixel als 500, bei gleicher Breite (225 px). Siehe
    `n-mono-weights.png`.
  - Bei 12,5 px ist das lesbar, aber dicker und weicher als ein echter Schnitt.
    Auf anderen Plattformen sieht es anders aus.
  - Abhilfe: den Bereich in `fonts.css` **und** in `localFont` der App auf
    `400 800` setzen. Davon profitieren auch `.bse__rest` (600) und
    `.s3cp__code` (700). Das hängt an der App, also gebündelt nach der
    Integrationsregel.
- **H12 `InFrame` bei 390 px: 759/390 px (HEAD 702).**
  - Die Ursache liegt in der Story, nicht im Baustein: Das Raster um die drei
    Karten hat eine `auto`-Spalte, die sich nach der längsten Zeile richtet.
  - Die Kennungen machen die `TodoList`-Titel um 53 px länger.
  - Probehalber `gridTemplateColumns: "minmax(0, 1fr)"` gesetzt: alle drei
    Karten 358 px, Seite 390/390 px.
  - Ändert H10 für diese Story. Die Abhilfe ist eine Zeile in der Story.
- **H13 Doku-Reste.**
  - In „Wo sie nicht gilt“ steht der Satz „Sie ist dort kein eigener Wert.“
    jetzt hinter dem `deferredBy`-Satz und liest sich, als gelte er dafür. Er
    gehört hinter den Satz zu Knopf und Overline.
  - Die Guideline §1 sagt weiter „eine Stufe kleiner“. H8 hat nur den Kommentar
    geändert.
  - Das `@instead` von `RecordKey` nennt nur „stays a word of it“, nicht den
    Fall mit Titel.
- **Bleibt Hinweis:** H1, H2, H4, H5 und H10 wie im Nachtrag. Dazu kommt
  `CaseCell` `number` mit Status, nur in der Story `Layouts`: Der Chip folgt
  jetzt direkt der Kennung statt am Zellrand zu stehen. Beleg- und
  Buchungsliste setzen `showState={false}`.

### Nach der Abnahme des Nachtrags (2026-12-09, Bauender)

- **M6:** Im Layout `number` nimmt der Link der Kennung die Zellbreite und ist
  mindestens 24 px hoch (`.v2case__one--number > a.v3key`). Der Abnehmer hat
  den Nachtrag mit M6 als abnahmefähig erklärt. Der Link wächst wie
  `.v2purp__info` in den Innenabstand der Zeile, damit sie ihre Höhe behält.
  Gemessen:
  - Belegliste 110 × 24 px, Zeile 62 px, gleich ohne die Regel.
  - Buchungsliste 104 × 24 px, Zeilen 46,6 / 47,6 / 62,2 px, gleich ohne
    die Regel.
  - Story `Layouts` 86 × 24 px, der Chip bleibt am Zellrand.
  - Fokusring 2 px mit 2 px Abstand.
- **H12:** `InFrame` hat ein Raster mit `minmax(0, 1fr)`.
- **H13:** Der Satz in „Wo sie nicht gilt“ ist umgestellt. Die Guideline
  nennt `--fs-ui-sm`. Das `@instead` von `RecordKey` nennt die Ausnahme von
  der Ausnahme.
- **H11** (JetBrains Mono nur 400–500 angemeldet, 600 wird künstlich
  errechnet) gehört der App (`localFont`) und `fonts.css`. Er geht als Befund
  an ludwig-architekt, gebündelt nach der Integrationsregel.

