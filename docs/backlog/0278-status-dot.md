# 0278 · Buchungszustand als Punkt (`StatusBadge variant="dot"`), Ereignisliste des Sachverhalts in einer Linie

| | |
|---|---|
| Status | spec — Bau wartet auf App-Commit A (F1047 T1047.1) |
| Stufe | `patterns/`: `StatusBadge` (neue Variante), `StatusInfoDialog` (Punkt in der Legende), `Timeline` (Unterzeile an der Titelkante, `rightPlacement`) · `entities/accounting-case/`: `CaseTimeline` · Umstellung in `entities/journal-entry/`, `entities/account/`, `entities/clarification/`, `entities/source-document/` · `tokens.css`, `v3.css`, `design-guidelines.md` |
| Klassen-Test | Der Punkt: ja, jede App mit Zustandsachsen kann ihn zeigen, deshalb eine Variante des Patterns `StatusBadge`. Welche Achse einen Punkt hat, entscheidet die Registry der App, nicht das Set. Die Linie: nein, sie betrifft nur den Strang des Sachverhalts. |
| Quelle | DS-Anfrage von ludwig-architekt, 06.12.2026: Owner-Wunsch F1047 (`ludwig/app` `docs/backlog/F1047-entry-state-dot.md`, Abschnitte „Owner-Entscheide“ und „Schnitt“; committet ihn ll-ceo). Owner-Entscheide vom 06.12.2026 am Sachverhalt SV-2026-0104, Reiter „Ereignisse“ |
| Ersetzt | in diesen Zeilen das Wort-Badge des Buchungszustands: `CaseTimeline`, Zustandsspalte von `journalEntryColumns`, Zustandsspalte und Textzeile von `AccountEntries`, Buchungstabelle in `ClarificationCard`, Buchungen in `SourceDocumentMilestones` · in `CaseTimeline` außerdem `rightEnd()`, `.v2ct__amt` und `.v2ct__state` |
| Blockiert | F1047 Commit C in `ludwig/app` (Zeigerhub, Lader, App-Zeilen T1047.2–T1047.4) |
| Setzt voraus | F1047 Commit A in `ludwig/app` (Registry: `StatusDotTone`, `StatusDescriptor.dot`), danach ein Patch-Spiegel dieser Stelle ins Set (siehe „Voraussetzung“) |
| Spec von / am | Claude (designsystem), 2026-12-06 |

## Ziel

Die Sachbearbeiterin soll in jeder Liste auf einen Blick sehen, wie weit eine
Buchung ist: Vorschlag, freigegeben, in DATEV bestätigt, fehlt in DATEV oder
nicht mehr gültig. Heute steht der Zustand als Wort-Badge in jeder Zeile. Die
Badges sind bis zu 148 px breit, und in der schmalen Ereignisliste des
Sachverhalts belegen Betrag und Badges zwei reservierte Spalten mit 236 px.
Künftig steht in Listen und Zeilen ein Punkt in Farbe und Form. Das Wort
trägt der Tooltip, die Legende am Kopf und die Einzelansicht. Die
Ereignisliste steht linksbündig in einer Linie: Punkt, Symbol, Titel,
dahinter der Betrag.

## Owner-Entscheide (übernommen, hier nicht neu entschieden)

Owner 2026-12-06, übermittelt von ludwig-architekt (F1047):

1. **Punkt statt Wort in Listen und Zeilen** (Größen S und XS). Karte, Detail
   und Editor (M, L, XL) behalten das Badge mit Wort. Auf dem Punkt nennt der
   Tooltip das Wort und die Erklärung; `aria-label` ist das Wort.
2. **Farben:** Blau = Vorschlag. Grün = freigegeben, auch übergeben, aber noch
   nicht wiedergefunden. Dunkelgrün = in DATEV wiedergefunden, ein eigener Ton
   mit neuem Token. Rot = fehlt in DATEV. Grau = zurückgezogen, storniert oder
   in DATEV ersetzt.
3. **Ereignisliste in einer Linie:** Punkt, Symbol, Titel, dahinter der
   Betrag. Es gibt keine rechte Spalte mehr. Die Unterzeile beginnt an
   derselben Kante wie der Titel.

Dazu kommen drei benannte Ausnahmen (A7, V7, „Zahlen rechts“). Ihr Wortlaut
steht unten unter „Guideline“.

## Einordnung

- **Wiederverwenden:** `StatusBadge` ist die einzige erlaubte
  Zustandsanzeige (R1). Es liest Wort, Erklärung und Ton aus der Registry und
  baut den Tooltip. Das alles braucht der Punkt auch. `Badge.dot` passt
  nicht, denn es setzt einen Punkt **vor** das Wort. `.v2dot` (in
  `Confidence`) ist ebenfalls Punkt plus Wort. `StateIcon` passt nicht: Es
  hat Lucide-Symbole und eine eigene Zustandsliste statt einer
  Registry-Achse.
- **Erweitert, weil:** §3 Regel 2. `StatusBadge` deckt den Fall zu vier
  Fünfteln. Was fehlt, ist eine Designentscheidung, die wiederkommt (sechs
  Stellen im Set, drei in der App) und sich in der `@when`-Zeile in einem
  Halbsatz sagen lässt: „als Punkt in Listen und Zeilen, wo die Achse einen
  `dot` führt“. Eine eigene Komponente `StatusDot` würde Tooltip, Achsenwort
  und Registry-Zugriff verdoppeln. Das wäre eine zweite Quelle.
- **Timeline erweitert, weil:** Unterzeile und Platz des rechten Endes sind
  Markup des Patterns, nicht des Sachverhalts. Die Unterzeile beginnt künftig
  in **jedem** Strang an der Titelkante. Gleiches sieht gleich aus, auch in
  `SourceDocumentAside`. Nur das Rechtsbündige wird mit
  `rightPlacement="inline"` abschaltbar, denn die Ausnahme zu V3 gilt nur für
  den Sachverhalt.
- **Zuschnitt:** Keine neue Datei. Der Punkt ist eine Variante in
  `StatusBadge.tsx`. Die Legende in `StatusInfoDialog` zeigt ihn mit. Die
  Linie entsteht aus `Timeline` (Markup) und `CaseTimeline` (Belegung der
  Slots).
- **Setzt auf:** Registry `resolveStatus` und `StatusDescriptor.dot` aus
  `@/ludwig/ui/status/status-registry`, sobald gespiegelt. Den Ton liest der
  Punkt **nur** aus `dot`, nie aus `kind`. Sonst würde `exported`
  (`kind: info`) blau wie ein Vorschlag.

## Schnittstelle

### Registry (App, Commit A — Namen bestätigt)

| Name | Typ | Bedeutung |
|---|---|---|
| `StatusDotTone` | `"info" \| "success" \| "success_strong" \| "danger" \| "neutral"` | Ton des Punkts |
| `StatusDescriptor.dot` | `StatusDotTone \| undefined` | Ton des Punkts für diesen Wert. Fehlt er, zeigt die Achse keinen Punkt. |

Belegung nach F1047 T1047.1: `journal_entry` proposed→`info`,
accepted→`success`, posted→`success_strong`, reversed→`neutral`.
`journal_entry_datev_stage` proposed→`info`, accepted→`success`,
exported→`success`, in_datev→`success_strong`, not_in_datev→`danger`,
replaced_in_datev→`neutral`, reversed→`neutral`.

### `StatusBadge` (Pattern)

| Prop | Typ | Pflicht | Bedeutung | Nachweis (Story) |
|---|---|---|---|---|
| `variant` | `"badge" \| "dot"` | nein, Default `"badge"` | `"dot"`: Punkt statt Wort, wenn der Wert in der Registry einen `dot` hat. Hat er keinen, steht das Wort-Badge wie bei `"badge"`. Der Punkt erscheint also nur, wo die Registry ihn führt. | `Dot` |

Alle anderen Props bleiben. Bei `variant="dot"` gilt:
- `note` wird wie bisher an den Tooltip gehängt.
- `info` zeigt wie bisher das (i) daneben. In Zeilen steht es auf `false`, die
  Legende sitzt am Kopf.
- `showIcon`, `chevron` und `stage` wirken nicht. Ein Punkt trägt kein Symbol
  und öffnet kein Menü.

**Markup des Punkts:** `<span role="img" aria-label="{Wort}" title="{Achse}:
{Wort} · {Erklärung} · {note}" class="v3sdot v3sdot--{tone}">`. Der Tooltip
ist derselbe wie beim Badge. Das Element ist nicht fokussierbar. Es bleibt
eine Server-Komponente, es kommt kein Client-JS dazu.

**Form je Ton** (DS-Entscheid, siehe „Offene Fragen“ 1). Die Farbe kommt nur
aus Tokens, die Form aus CSS. Es gibt keinen Verlauf und kein Zeichen als
Glyphe.

| Ton | Farbe (Token) | Form | Lesart | Kontrast auf Weiß · `bg-soft` · `accent-50` |
|---|---|---|---|---|
| `info` | `--color-accent-700` (wie `.v2dot--info`) | Ring, hohl | noch nicht fest | 5,45 · 5,03 · 5,04 |
| `success` | `--color-success` | Punkt, gefüllt | fest | 5,07 · 4,68 · 4,69 |
| `success_strong` | `--color-success-strong` (neu) | Punkt im Ring | fest und in DATEV bestätigt | 8,02 · 7,40 · 7,42 |
| `danger` | `--color-danger` | Raute, gefüllt | aus der Reihe, handeln | 6,06 · 5,60 · 5,61 |
| `neutral` | `--color-text-subtle` | Ring mit Schrägstrich (wie `CircleSlash` für „übersprungen“) | gilt nicht mehr | 4,88 · 4,51 · 4,52 |

Maße: Kasten 16 × 16 (`--space-4`), damit der Tooltip ohne Zielen
erreichbar ist. Die Marke darin ist 8 px groß, der Punkt im Ring 10 px, die
Raute hat 7 px Seitenlänge. Linien sind 1,5 px stark wie bei Lucide. Der
Kasten bleibt `flex: none`, damit er in einer schmalen Zeile nicht schrumpft
(Befund `StateIcon` 2026-11-28).

### Token

`--color-success-strong: #265A40;` in `tokens.css` direkt unter
`--color-success`. Der Kommentar nennt den Kontrast (8,02:1 auf Weiß, 7,40:1
auf `bg-soft`, 1,58:1 gegen `--color-success`) und die Ausnahme: „nur Punkt
des Buchungszustands, A7-Ausnahme Owner 2026-12-06 (F1047, 0278)“. Das Token
hat genau einen Verwender, `.v3sdot--success_strong`.

### `StatusInfoDialog` (Legende)

Wenn ein Wert einer Achse einen `dot` führt, steht die Marke in der Legende
vor seinem Badge. So lernt man am Kopf der Spalte, was der Punkt heißt. Der
Dialog bekommt dafür keine neue Prop. Nachweis: Story `Dot` (i) offen.

### `Timeline` (Pattern)

| Prop / Feld | Typ | Pflicht | Bedeutung | Nachweis (Story) |
|---|---|---|---|---|
| `rightPlacement` | `"edge" \| "inline"` | nein, Default `"edge"` | Wo `item.right` steht. `"edge"` heißt wie heute am rechten Rand. `"inline"` heißt direkt hinter dem Titel, mit derselben Lücke wie zwischen Symbol und Titel. Bei Platzmangel bricht es um und beginnt dann an der Titelkante. | `RightPlacement` |

Neues Markup je Eintrag für alle Stränge: Symbol und Zustandssymbol bilden die
Vorspalte. Titel, Unterzeile (`v2tl__who`) und „Einzelheiten“ stehen in der
Textspalte und beginnen an derselben x-Kante. Ohne Symbol fällt die
Vorspalte weg, und alles beginnt am Rand wie heute.

### `CaseTimeline` (Entität)

| Feld / Prop | Typ | Pflicht | Bedeutung | Nachweis (Story) |
|---|---|---|---|---|
| `CaseTimelineEvent.bookingStage` | `string \| null` | nein | Wert der Achse `journal_entry_datev_stage` der Buchung am Ereignis. Die App liefert ihn mit Commit C (`deriveEntryDatevStage`). | `BookingState` |
| `CaseTimelineEvent.bookingState` | bleibt | nein | Ersatz, wenn `bookingStage` fehlt: Punkt aus der Achse `journal_entry`. | `BookingState` |

Die Belegung der Linie: **Marke · Symbol · Titel · Betrag · Wörter**.
- **Marke:** ein Kasten, der in jedem Eintrag des Strangs steht, auch leer.
  So stehen alle Symbole und Titel auf derselben Kante. Darin steht der Punkt
  aus `bookingStage`, sonst aus `bookingState`. Ohne Buchung bleibt er leer,
  das gilt auch für Klärungen und Erwartungen.
- **Betrag:** `Amount` wie heute, mit Anteil (B-02) und Vorzeichen bei
  `payment_out`. Er steht direkt hinter dem Titel (`rightPlacement="inline"`).
- **Wörter hinter dem Betrag**, nur wo sie etwas sagen, was der Punkt nicht
  sagt:
  - „DATEV“ als Quelle, wenn `source === "datev"`. Das bleibt ein Wort, denn
    die Quelle ist kein Zustand (V7).
  - Das Wort des Ereignisses (`event_booking`) ohne Buchung immer. Mit
    Buchung nur, wenn das Ereignis **nicht** in `proposed`, `accepted` oder
    `posted` steht, also bei `blocked`, `superseded` und ähnlichen.
    `stateNote` hängt als `note` an diesem Wort.
  - Klärung: `clarification` und gegebenenfalls „Blockierend“. Erwartung:
    `expectation_maturity`.
- `rightEnd()`, `.v2ct__amt` und `.v2ct__state` fallen weg.

**Kann nicht (bewusst):** Der Punkt ist kein Knopf und kein Filter. Er leitet
keinen Ton aus `kind` ab und zeigt keinen Ton für Achsen ohne `dot`.
`CaseTimeline` berechnet `bookingStage` nicht selbst. Die Ableitung liegt in
`deriveEntryDatevStage` in der App.

## Umstellung je Stelle (Größenregel aus Entscheid 1)

| Stelle | Form der Buchung dort | danach |
|---|---|---|
| `CaseTimeline.tsx` (Ereigniszeile) | S, Zeile im Strang | Punkt |
| `journal-entry-columns.tsx` Spalte `state` | S, Tabellenzeile | `source="ludwig"`: Punkt. Die Spaltenbreite folgt dem Kopf „Weg nach DATEV“ mit (i), gemessen und mit Kommentar. `source="datev"` (`mirror_match`, ohne `dot`): unverändert Wort. |
| `AccountEntries.tsx` Spalte `status` | S, Tabellenzeile | Punkt für `journal_entry` und `exported`. „Mandantenstapel“ (`journal_entry_origin`) bleibt Wort, denn Herkunft ist kein Zustand und hat keinen `dot`. Die Breite bleibt, solange das Wort vorkommt. |
| `AccountEntries.tsx` Textzeile (`exported` ohne Zustandsspalte) | XS, inline | Punkt |
| `ClarificationCard.tsx` Buchungstabelle, Spalte „Stand“ | S, Tabellenzeile | Punkt |
| `SourceDocumentMilestones.tsx` Buchungen am Meilenstein | XS, Zeile in der Liste | Punkt |
| `JournalEntryGrid.tsx` Kopf | L: eine Buchung mit ihren Zeilen (`@when`: „Showing an entry“) | bleibt Wort |
| `BookingReview.tsx` Kopf je Buchung | L: Buchung voll mit `JournalEntryCard` | bleibt Wort |
| `JournalEntryEditor.tsx` | XL | bleibt Wort |
| `JournalEntryFacts.tsx` | L | bleibt Wort |

Jede Tabelle mit Punktspalte hat am Kopf die Legende (`StatusInfoButton` oder
`StatusLegendButton`). Das ist heute schon so, die Legende zeigt dann die
Punkte mit. Für den Strang ist die Legende Sache der Karte des Aufrufers. Die
Story `InUse` zeigt sie im Kartenkopf (`StatusLegendButton`, Achse
`journal_entry_datev_stage`).

## Guideline: drei benannte Ausnahmen (Wortlaut, beim Bau einzutragen)

1. **§3, hinter „Eine zweite Farbe für dieselbe Stufe … ist ein Verstoß.“:**
   „**Benannte Ausnahme (Owner 2026-12-06, F1047, 0278):** Der Ausgang
   ‚erledigt‘ hat für den Punkt des Buchungszustands eine zweite Stufe,
   `--color-success-strong`. Sie bedeutet ‚in DATEV bestätigt‘ (`StatusDotTone`
   `success_strong`) und unterscheidet sich zusätzlich durch die Form (Punkt
   im Ring). Sie gilt nur für `StatusBadge variant="dot"`. Überall sonst hat
   ‚erledigt‘ eine Farbe.“ Dazu eine Zeile in der Tabelle der Farbrollen.
2. **§4 V7, Spalte Regel:** „**Benannte Ausnahme (Owner 2026-12-06, F1047,
   0278):** In Listen und Zeilen (S, XS) steht der Zustand einer Buchung als
   Punkt ohne Wort. Farbe ist dabei nie allein, jeder Ton hat seine Form. Das
   Wort tragen Tooltip und `aria-label`, die Legende am Kopf und die
   Einzelansicht (M, L, XL).“
3. **§4 V3, Spalte Regel:** „**Benannte Ausnahme (Owner 2026-12-06, F1047,
   0278):** In der Ereignisliste des Sachverhalts (`CaseTimeline`) steht der
   Betrag direkt hinter dem Titel, nicht rechts. Die Liste ist eine schmale
   Spalte neben dem Detail, und Beträge vergleicht man in der Tabelle der
   Buchungen.“

Dazu: `docs/ui-repraesentationen.md` Buchungssatz XS/S mit Zustand als Punkt;
`docs/ton-und-sprache.md` Token-Index um `--color-success-strong`.

## Verhalten

- **Tastatur:** Der Punkt ist nicht fokussierbar. Eine Tabelle mit 300
  Zeilen bekäme sonst 300 Tab-Stopps. Das Wort ist trotzdem ohne Maus
  erreichbar: über die Legende am Kopf (fokussierbares (i)) und in der
  Einzelansicht. Vorlesehilfen lesen `aria-label`.
- **Hover:** Nur der native `title`-Tooltip, keine Hover-Fläche. Der Punkt
  klickt nicht, also gibt es keinen Hover-Stil.
- **Zustände:** Einen Punkt ohne Wert gibt es nicht. Ist `status` leer, gilt
  der Ersatz der Achse, also Wort oder nichts, wie heute bei
  `WithoutValue`. Ein unbekannter Wert hat keinen `dot` und zeigt deshalb das
  Wort (L-02). Laden und Fehler trägt die Tabelle oder der Strang. Der Strang
  zeigt beim Laden keine Marken, und das Layout springt nicht, weil der
  Markenkasten fest ist.
- **Ausgewählt, gedimmt:** Der Punkt behält Farbe und Form auf `accent-50`
  und in gedimmten Einträgen. Die Kontraste oben gelten.
- **Bewegung:** keine.
- **Schmal (L1):** Der Punkt ist auch in Zeilenkarten unter 640 px ein Punkt.
  Im Strang bei 390 px brechen Betrag und Wörter an der Titelkante um, es gibt
  keine waagrechte Scrollleiste.

## Stories

| Story | Beweist |
|---|---|
| `StatusBadge/Dot` (neu) | alle Werte von `journal_entry` und `journal_entry_datev_stage` als Punkt, je mit dem Wort darunter als Beschriftung der Story. Ersatz: `mirror_match` und ein unbekannter Wert als Wort. Ein Exemplar mit `info` und geöffneter Legende mit Punkten. Gründe Weiß, `bg-soft`, `accent-50`. |
| `Timeline/RightPlacement` (neu) | `"edge"` und `"inline"` nebeneinander, mit Unterzeile an der Titelkante |
| `Timeline/IconsAndDimmed` (geändert) | Unterzeile beginnt an der Titelkante, nicht am Symbol |
| `CaseTimeline/BookingState` (geändert) | alle sieben Werte von `bookingStage`, einer nur mit `bookingState`, einer ohne Buchung mit „Buchung fehlt“, einer `blocked` mit Vorschlag (Punkt und Wort) |
| `CaseTimeline/Filled`, `InUse` (geändert) | eine Linie in der 470-px-Spalte. `InUse` hat die Legende im Kartenkopf. |
| `CaseTimeline/Edge` (geändert) | langer Titel, großer negativer Betrag (−123.456,78 €), Anteil, „DATEV“-Quelle mit Wort. Der Umbruch beginnt an der Titelkante. |
| bestehende Stories von `journalEntryColumns`, `AccountEntries`, `ClarificationCard`, `SourceDocumentMilestones` | Punkt in der Zeile. Die Fixtures tragen mindestens Vorschlag, freigegeben, in DATEV und fehlt in DATEV. |

Nicht angelegt: Für den Punkt gibt es keine eigene Story „lädt“ oder
„Fehler“. Ein Zustandszeichen lädt nicht, das tun Tabelle und Strang in ihren
bestehenden Stories `Loading` und `Empty`. `Timeline` hat schon 14 Stories,
mehr als die Obergrenze 10. Das ist Bestand, und `RightPlacement` kommt dazu,
weil eine Enum-Prop ihren Nachweis braucht. Ein Zuschnitt der Timeline-Stories
gehört in eine eigene Aufgabe.

## Ausbau

| Was fehlt | Welche Prop es trägt | Woran man merkt, dass es Zeit ist |
|---|---|---|
| Ereigniszustand ohne Buchung („Buchung fehlt“, „Benötigt Antwort“) als Punkt | `dot` an `EVENT_BOOKING` in der Registry, dazu ein Ton für Warnung in `StatusDotTone` | Der Owner will auch das als Punkt (offene Frage 2) |
| Weitere Achsen als Punkt (Belegzustand in Listen) | `dot` an der Achse. Das Set braucht nichts Neues. | Owner-Entscheid je Achse |
| `bookingState` aus `CaseTimelineEvent` streichen | — | Kein Aufrufer setzt mehr nur `bookingState` (nach F1047 Commit C greppen) |

## Offene Fragen

1. **Form je Ton statt fünf gleicher Punkte?** Ein Punkt nur in Farbe
   verletzt WCAG 1.4.1 (Stufe A): Wer Rot und Grün nicht unterscheiden kann,
   übersieht ausgerechnet „fehlt in DATEV“. Grün und Dunkelgrün sind bei 8 px
   auch für alle anderen kaum zu trennen (1,58:1). Deshalb bekommt jeder Ton
   seine Form: Ring, Punkt, Punkt im Ring, Raute, Ring mit Strich. Das bleibt
   ein Punkt ohne Wort, Farbe ist aber nicht allein. **Ohne Antwort:** so
   gebaut.
2. **Ereigniszustand ohne Buchung als Punkt?** „Buchung fehlt“ und „Benötigt
   Antwort“ (Warnung) haben keinen `dot`. **Ohne Antwort:** Sie bleiben Wörter
   hinter dem Betrag. Ein Punkt in Warnfarbe wäre ein sechster Ton und damit
   ein Owner-Entscheid.

## Voraussetzung: Spiegel

Das Set kompiliert gegen `src/ludwig/`, einen eingefrorenen Spiegel vom
29.10.2026. Dort fehlen `StatusDotTone`, `StatusDescriptor.dot` und zwei
Werte der Achse `journal_entry_datev_stage` (`not_in_datev`,
`replaced_in_datev`). Nach App-Commit A wird **nur diese Stelle** von
`status-registry.ts` per Patch gespiegelt, wie `duo_sync` am 27.11.2026: der
Typ, das Feld und die Achsen `journal_entry` und `journal_entry_datev_stage`
ganz. Der Patch wird in `docs/spiegel-vormerkungen.md` vermerkt. Annahme: Der
Patch gehört zum Owner-Wunsch F1047, denn ohne ihn lässt sich der Punkt nicht
bauen. Ein voller Spiegellauf ist es nicht.

## Abnahmekriterien

Fest (gilt immer):

- [ ] `pnpm typecheck`, `pnpm build` und `pnpm check:type` grün
- [ ] Datei nach der Familie benannt, Story daneben, Titel in der richtigen Gruppe
- [ ] Code englisch; `@when`/`@instead` an jedem Export
- [ ] Kein Hex, kein px in TSX, keine lokale Label-Map; Status nur über Registry
- [ ] Alle Stories oben vorhanden; ausgeschlossene Zustände begründet
- [ ] Prüfliste `design-guidelines.md` §9 durchgegangen
- [ ] Im Browser angesehen (Storybook), nicht nur gebaut

Variabel (aus dieser Spec):

- [ ] `StatusBadge variant="dot"` zeigt je Ton Farbe **und** Form wie in der Tabelle „Form je Ton“ (Story `StatusBadge/Dot`)
- [ ] Punkt: `role="img"`, `aria-label` = Wort der Registry, `title` = derselbe Text wie beim Badge mit gleicher Achse und gleichem Wert, nicht fokussierbar (kein `tabindex`), Kasten im Browser 16 × 16 gemessen (Story `Dot`)
- [ ] Ein Wert ohne `dot` (`mirror_match`, unbekannter Wert) zeigt bei `variant="dot"` das Wort-Badge (Story `Dot`)
- [ ] Der Ton kommt nur aus `dot`: `exported` ist ein grüner Punkt, kein blauer (Story `Dot`, `grep -n "kind" src/ui/v3/patterns/StatusBadge.tsx` zeigt keinen Weg von `kind` zum Punkt)
- [ ] Kontrast jeder Marke ≥ 3:1 auf Weiß, `bg-soft` und `accent-50`, im Browser an den berechneten Farben gemessen (Story `Dot`)
- [ ] `--color-success-strong` steht in `tokens.css` mit Kontrastkommentar und Ausnahme-Hinweis; `grep -rn "success-strong" src` findet nur Token und `.v3sdot--success_strong`
- [ ] Die Legende (`StatusInfoDialog`) zeigt bei Achsen mit `dot` die Marke vor dem Wort (Story `Dot`, (i) offen)
- [ ] `Timeline`: Die Unterzeile beginnt in jedem Strang mit Symbol auf derselben x-Kante wie der Titel, gemessen (Stories `Timeline/IconsAndDimmed`, `CaseTimeline/Filled`)
- [ ] `Timeline rightPlacement="inline"` setzt `right` direkt hinter den Titel; `"edge"` ist unverändert (Story `RightPlacement`)
- [ ] `CaseTimeline`: `grep -n "rightEnd\|v2ct__amt\|v2ct__state" src` findet nichts
- [ ] `CaseTimeline`: Symbole und Titel aller Einträge, mit und ohne Punkt, stehen auf je derselben x-Kante, gemessen (Story `BookingState`)
- [ ] `CaseTimeline`: Punkt aus `bookingStage`, sonst aus `bookingState`; das Wort des Ereignisses nur nach der Regel oben; „DATEV“ bleibt Wort (Story `BookingState`)
- [ ] `CaseTimeline` bei 1280 px in der 470-px-Spalte und bei 390 px: keine waagrechte Scrollleiste, Umbruch an der Titelkante (Story `Edge`)
- [ ] Jede Zeile der Tabelle „Umstellung je Stelle“ zeigt Punkt oder Wort wie angegeben (die genannten Stories; `grep -rn 'variant="dot"' src/ui/v3` trifft genau die Punkt-Stellen)
- [ ] Spalte `state` von `journalEntryColumns` (`source="ludwig"`): Breite folgt dem Kopf, gemessen, Wert mit Kommentar; `source="datev"` unverändert
- [ ] `design-guidelines.md`: die drei Ausnahmen im Wortlaut oben, je mit „Owner 2026-12-06“ (`grep -c "Owner 2026-12-06" docs/design-guidelines.md` ≥ 3); Zeile in der Tabelle der Farbrollen
- [ ] `docs/spiegel-vormerkungen.md` nennt den Patch (App-Hash von Commit A)
- [ ] Ersetzt das Wort-Badge an den Punkt-Stellen ohne Funktionsverlust: Tooltip mit Erklärung und `note` bleibt, Legende am Kopf bleibt

## Abnahme

| Kriterium | Nachweis (Story-ID · Befehl · Screenshot) | Ergebnis |
|---|---|---|
| … | … | ✓ / ✗ |

Abgenommen von / am: … · Offene Punkte: …
