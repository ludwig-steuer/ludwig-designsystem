# 0278 · Buchungszustand als Punkt (`StatusBadge variant="dot"`), Ereignisliste des Sachverhalts in einer Linie

| | |
|---|---|
| Status | fertig — 2026-12-06, fremd abgenommen in drei Runden (zuletzt 5 ✓, 0 ✗), gebaut gegen App-Commit A `27105f71b` (Patch-Spiegel) |
| Stufe | `patterns/`: `StatusBadge` (neue Variante, dazu `StatusDotLegend`, Nachtrag 1), `StatusInfoDialog` (Punkt in der Legende), `Timeline` (Unterzeile an der Titelkante, `rightPlacement`) · `entities/accounting-case/`: `CaseTimeline` · Umstellung in `entities/journal-entry/`, `entities/account/`, `entities/clarification/`, `entities/source-document/` · `tokens.css`, `v3.css`, `design-guidelines.md` |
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
`StatusLegendButton`), und die Legende zeigt die Punkte mit. Bei
`journalEntryColumns` und `AccountEntries` war das schon so. Die
Buchungstabelle in `ClarificationCard` bekommt beim Bau ihr (i) am Kopf
„Stand“. Den Strang regelt Nachtrag 1: `CaseTimeline` bringt seine Legende
selbst mit, unter dem Strang.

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

## Nachtrag 1 (2026-12-06, Owner im Chat): Legende unter der Liste

Owner 2026-12-06: „Wir brauchen dazu noch eine Legende-Komponente, die unten
rangebaut werden soll, damit ein User das nachschauen kann; reicht mit etwas
Abstand; wiederverwendbar für andere Orte.“ Damit muss niemand etwas öffnen,
um nachzusehen, was ein Punkt bedeutet. Das ist der Weg für den
Vier-Wochen-Test.

**`StatusDotLegend`** (Pattern, in der Familie `StatusBadge.tsx`, kein
Client-JS):

| Prop | Typ | Pflicht | Bedeutung | Nachweis (Story) |
|---|---|---|---|---|
| `parts` | `readonly StatusLegendPart[]` (wie `StatusLegendButton`) | ja | die Achsen, deren Punkte die Liste zeigt | `StatusBadge/DotLegend` |
| `title` | `string` | nein, Default: Name der ersten Achse (`AXIS_LABEL`) | Leitwort vor den Einträgen | `DotLegend` |

- Eine Zeile unter der Liste, mit `--space-4` Abstand nach oben (`.v3sdotlegend`,
  R4), Schrift `--fs-ui-sm`, Farbe `--color-text-muted`. Sie bricht zwischen den
  Einträgen um, nie innerhalb eines Eintrags.
- Ein Eintrag je Ton, in der Reihenfolge info · success · success_strong ·
  danger · neutral. Werte mit demselben Punkt teilen sich den Eintrag
  („Freigegeben, Exportiert“). Werte ohne `dot` fehlen, denn ihre Zeile zeigt
  das Wort. Hat keine Achse einen Punkt, rendert die Legende nichts.
- Die Wörter kommen nur aus der Registry. Die Punkte sind `aria-hidden`, denn
  das Wort steht daneben.
- **`CaseTimeline` hängt sie selbst unter den Strang**, sobald ein Eintrag
  einen Punkt hat. Sie nimmt die Achsen, aus denen die Punkte kommen:
  `journal_entry_datev_stage`, und `journal_entry` nur, wenn ein Eintrag nur
  `bookingState` hat. Beim Laden zeigt sie keine Legende. Die App braucht
  deshalb im Kopf der StrandCard keinen `StatusLegendButton`; die Story
  `InUse` zeigt keinen mehr.
- Tabellen mit Punktspalte bekommen sie vom Aufrufer unter die Tabelle
  gesetzt. Im Set selbst ist sie heute nur im Strang eingebaut (offene
  Frage 3).

**Befund beim Bau, gleich behoben:** Bricht ein langer Titel um, stand der
Punkt mittig zwischen den beiden Zeilen. Jetzt ist die Vorspalte eine
Textzeile hoch und sitzt auf der ersten Zeile des Titels. Gemessen:
Mitte des Punkts gleich Mitte der ersten Titelzeile (Story `BookingState`,
letzter Eintrag).

Zusätzliche Story: `StatusBadge/DotLegend` (eine Achse · zwei Achsen
zusammengeführt · Achse ohne Punkte · 320-px-Spalte). Damit hat
`StatusBadge` 9 Stories, unter der Obergrenze.

Offene Frage 3: **Legende auch unter Tabellen mit Punktspalte im Set**
(`AccountEntryList`; bei `journalEntryColumns` setzt sie der Aufrufer)?
**Ohne Antwort:** nur im Strang eingebaut, an Tabellen setzt sie der
Aufrufer.

Kriterien zu Nachtrag 1:

- [ ] `StatusDotLegend` verhält sich wie in der Tabelle oben: ein Eintrag je Ton in der festen Reihenfolge, zusammengeführte Wörter, nichts bei einer Achse ohne Punkte (Story `DotLegend`)
- [ ] Abstand über der Legende im Strang = `--space-4` (16 px), Legende bündig mit der Kante der Punkte, gemessen (Story `CaseTimeline/BookingState`)
- [ ] In der 320-px-Spalte bricht die Legende zwischen Einträgen um, kein Eintrag wird in sich geteilt, keine waagrechte Scrollleiste (Story `DotLegend`)
- [ ] `CaseTimeline` zeigt die Legende nur, wenn ein Eintrag einen Punkt hat, und nicht beim Laden (Stories `BookingState`, `Loading`, `Empty`)
- [ ] Bei umgebrochenem Titel steht der Punkt auf der ersten Titelzeile (Story `BookingState`, letzter Eintrag, gemessen)
- [ ] `StatusDotLegend` ist im Barrel exportiert und trägt `@when`/`@instead`

## Nachtrag 2 (2026-12-06, nach der ersten fremden Abnahme)

Die erste Abnahme (Tabelle unten) fand 3 ✗, drei Mängel der Spec und zwei
Bedienungsfunde. Behoben wurde Folgendes. Die Kriterien oben bleiben, wie sie
sind; hier stehen die Verweise, die sie tragen.

**Bedienung: Punkte ohne Weg zur Bedeutung.** Wo ein Punkt keinen
Spaltenkopf mit (i) hat, war das Wort nur im Tooltip. Mit Tastatur und
Touch war es nicht zu erreichen, denn der Punkt ist nicht fokussierbar.
Jetzt steht dort `StatusDotLegend` (Nachtrag 1):

- `AccountEntryList` ohne Zustandsspalte (Punkt in der Textzeile): unter der
  Tabelle, nur „Exportiert“, sobald eine Zeile `exported` ist.
- `SourceDocumentMilestones`: unter den Buchungen des Meilensteins, nur die
  Stufen, die die Liste zeigt.

Offene Frage 3 wird damit enger: Fest eingebaut ist die Legende überall, wo
ein Punkt keinen Kopf hat. Offen bleibt sie nur für Tabellen, die am Kopf
schon das (i) tragen. **Ohne Antwort:** dort keine.

**Linksbündig: umgebrochene Titel im klickbaren Strang.** `.v2link` ist ein
`<button>` und zentrierte deshalb umgebrochenen Text. Das stammt aus der
Zeit vor 0278. Es traf aber genau den Strang im Einsatz, also ist
`text-align: start` jetzt Teil von `.v2link`. Mehrzeilige Links beginnen
links (V3), ebenso einzeilige, deren Knopf breiter ist als ihr Text (Nachtrag
2, Wiederabnahme: `.v2exp__label` in `Expectation/Interactive`, „Notiz
hinzufügen“ in `NoteFeed`). Sie stehen jetzt an der Textkante des Inhalts
darüber; alle anderen bleiben, wo sie waren.

**Kompakte Zustandsspalte:** Auf Ludwigs Seite ist sie in beiden Varianten
136 px breit. Bei 120 px brach „Weg nach DATEV“ in `JournalEntryList/Compact`
um. Die DATEV-Seite behält ihre Wörter und Breiten.

**Kleineres:**

- Kommentar in `v3.css` ohne die alten Klassennamen, damit der `grep` des
  Kriteriums leer bleibt.
- Token-Kommentar mit dem Abstand 1,58 zu `--color-success`.
- `stateNote` geht in den Tooltip des Punkts, wenn der Punkt das Wort des
  Ereignisses ersetzt.
- Legende im Strang mit dem Titel „Buchung“, wenn sie beide Achsen
  zusammenführt.
- Datum in `InUse/EntryDetail` als `TT.MM.JJJJ`.

**Verweise, die die Kriterien jetzt tragen:**

| Kriterium oben | trägt jetzt |
|---|---|
| Unterzeile an der Titelkante (`Filled`) | `Filled`: letzter Eintrag mit `accrualPeriod`, Unterzeile „Periode 08/2026“ |
| DATEV bleibt Wort (`BookingState`) | `BookingState`, Eintrag `s11` aus DATEV mit `in_datev` |
| Punkt auf der ersten Titelzeile (`BookingState`, Nachtrag 1) | `BookingState`, Eintrag `s10`: Titel bricht bei 470 px um |
| `Dot` mit geöffneter Legende | `StatusInfoDialog/Entry` (offen, `journal_entry`, mit Punkten). Ein offener Dialog in `Dot` würde das Raster verdecken. Das (i) in `Dot` öffnet denselben Dialog. |
| `InUse` in der 470-px-Spalte, Legende im Kartenkopf | `InUse` steht in der schmalen Liste von `MasterDetail` (`detailWide`, wie die Seite des Sachverhalts), 398 px bei 1280. Das ist schmaler als 470, also der härtere Fall. Die Legende steht unter dem Strang (Nachtrag 1), nicht im Kopf. |
| `Edge` großer Betrag | `e-big` ohne Anteil, zeigt −123.456,78 €. Der Anteil wird an `e-datev` gezeigt. |

**Fixture-Regel, genauer gefasst:** „Fehlt in DATEV“ (`not_in_datev`) gibt
es nur auf `journal_entry_datev_stage`. Die Zustandsspalte von
`AccountEntries` und die Karte `ClarificationCard` zeigen `journal_entry`;
dort kommt der Wert nicht vor. Die Regel gilt also je Achse: `Stages` trägt
`not_in_datev` (die Stufe ist gesetzt, weil das gespiegelte
`deriveEntryDatevStage` aus der Zeit vor F603 stammt), und
`ClarificationCard` trägt Vorschlag, Freigegeben und Gebucht.
`SourceDocumentMilestones` trägt Vorschlag, Freigegeben, Exportiert und In
DATEV bestätigt; `not_in_datev` folgt dort mit dem nächsten Spiegel.

Kriterien zu Nachtrag 2:

- [ ] `AccountEntryList` ohne Zustandsspalte zeigt unter der Tabelle die Legende mit genau „Exportiert“ (Story `AccountEntries/Filled`)
- [ ] `SourceDocumentMilestones` zeigt unter den Buchungen die Legende mit genau den gezeigten Stufen (Story `Mixed`)
- [ ] Im klickbaren Strang beginnen umgebrochene Titel an der Titelkante, gemessen bei 390 px (Story `CaseTimeline/InUse`)
- [ ] Kopf „Weg nach DATEV“ samt (i) in einer Zeile, auch kompakt (Story `JournalEntryList/Compact`)
- [ ] Legende im Strang mit beiden Achsen heißt „Buchung“, mit einer Achse „Weg nach DATEV“ (Stories `BookingState`, `Filled`)
- [ ] Die Fixtures tragen die Werte wie oben je Achse beschrieben (Stories `JournalEntryRow/Stages`, `ClarificationCard/InBatchReview`, `SourceDocumentMilestones/Mixed`)

## Nachtrag 3 (2026-12-07, Owner über ludwig-architekt)

- **Offene Frage 1 geschlossen:** Die Formen je Ton bleiben, wie gebaut:
  `info` Ring, `success` Punkt, `success_strong` Punkt im Ring, `danger`
  Raute, `neutral` Ring mit Strich. Vermerkt in `design-guidelines.md`, V7.
- **„Exportiert“ auch als Wort-Badge grün:** `journal_entry_datev_stage.exported`
  bekommt `kind: "success"` statt `"info"`. Label, Beschreibung und `dot`
  bleiben. Im Set ist das vorgezogen als Patch-Spiegel (siehe
  `spiegel-vormerkungen.md`); die App zieht mit F1047 Commit C nach. Der Satz
  unter „Einordnung“ („sonst würde `exported` blau“) beschreibt den Stand
  vom 2026-12-06. Die Regel „Ton nur aus `dot`“ bleibt, denn `kind` und `dot`
  sind zwei Entscheide, auch wo sie übereinstimmen. Im Erklärdialog steht
  jetzt ein grünes Badge neben dem grünen Punkt.
- Offene Fragen 2 und 3 bleiben offen, ihre Defaults gelten.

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

Gemessen im laufenden Storybook (Port 6107) mit Playwright, `getBoundingClientRect` und Text-Ranges, Kontrast aus den berechneten Farben gegen den tatsächlichen Grund. Story-IDs kurz ohne Präfix `v3-patterns-prüfen-` bzw. `v3-entitäten-`. Screenshots unter `.playwright-mcp/0278-*.png`.

| Kriterium | Nachweis (Story-ID · Befehl · Screenshot) | Ergebnis |
|---|---|---|
| **Story-Deckung** (spec-schreiben §6) | `variant` → `statusbadge--dot`; `StatusDotLegend.parts`/`title` → `statusbadge--dot-legend` (Titel „Buchung“ im zweiten Exemplar); `rightPlacement` → `timeline--right-placement`; `bookingStage` → `sachverhalt-casetimeline--booking-state`; „im Einsatz“ → `casetimeline--in-use`. Zahlen: StatusBadge 9, Timeline 15 (Überschreitung in der Spec begründet), CaseTimeline 11 (Bestand, kein Export dazugekommen, in der Spec nicht erwähnt). Lädt/Fehler für den Punkt begründet ausgeschlossen. | ✓ |
| `pnpm typecheck`, `pnpm build`, `pnpm check:type` grün | `typecheck` Exit 0; `check:type` Exit 0 („0 older findings“). `build` laut Auftrag nicht erneut ausgeführt (leert `storybook-static`), vom Bauer als grün gemeldet, nicht nachgeprüft. Dazu: `check:css` 0, `check:contrast` 0 (90 Angaben nachgerechnet), `check:when` 0, `check:language` 0; `check:classes` Exit 1 mit 4 Funden (`v3clt`, `v3clt__step`, `v2tbl__foot`, `cy-page`) nur in `ClarificationThread.tsx`, `Table.tsx`, `ClientYearPage.tsx`, die `git diff` nicht berührt | ✓ |
| Datei nach der Familie, Story daneben, Titel in der Gruppe | `StatusDotLegend` in `StatusBadge.tsx`, `LegendDot` in `StatusInfoDialog.tsx`; Stories in `StatusBadge.stories.tsx`, `Timeline.stories.tsx` (`v3/Patterns/Prüfen/…`), `CaseTimeline.stories.tsx` (`v3/Entitäten/Sachverhalt/…`) | ✓ |
| Code englisch; `@when`/`@instead` an jedem Export | `pnpm check:language` und `pnpm check:when` grün; `StatusDotLegend` und `LegendDot` tragen beide Zeilen. Deutsch nur im gespiegelten Registry-Patch (App-Datenmodell) | ✓ |
| Kein Hex, kein px in TSX, keine lokale Label-Map; Status nur über Registry | Kein Hex in TSX. Neue px nur im bestehenden Idiom: Spaltenbreite `"136px"` (`journal-entry-columns.tsx:376`, wie 120px/140px), Story-Rahmen `gap: 4`, `width: 128` (`StatusBadge.stories.tsx:79`), `maxWidth: 470`. Wörter nur aus `resolveStatus`/`axisLegend`/`AXIS_LABEL`; `DOT_ORDER` und `BOOKING_WORDS` sind Wert-, keine Label-Listen | ✓ |
| Alle Stories oben vorhanden; ausgeschlossene Zustände begründet | Neue Stories da (`Dot`, `DotLegend`, `RightPlacement`, `BookingState` mit allen sieben `bookingStage`-Werten, nur `bookingState`, ohne Buchung, `blocked` + Vorschlag). **Fehlt:** (1) Fixtures der bestehenden Stories tragen nicht „Vorschlag, freigegeben, in DATEV, fehlt in DATEV“: `journalentryrow--stages` ohne `not_in_datev`; `beleg-sourcedocumentmilestones--*` nur `accepted`, `proposed`; `klärung-clarificationcard--in-batch-review` nur `proposed`, `posted` (kein „Freigegeben“). (2) `casetimeline--in-use` steht nicht in der 470-px-Spalte: Strang 766 px bei 1280, 894 px bei 1400. (3) `Dot` zeigt die Legende nicht geöffnet, nur das (i) dazu (per Klick geprüft, s. unten). (4) `Edge` zeigt −98.765,43 € (Anteil), −123.456,78 € steht nur im Tooltip „Anteil an 123.456,78 €“ | ✗ |
| Prüfliste `design-guidelines.md` §9 | Vom Abnehmer durchgegangen: Stufen und Importe abwärts, V3/V7-Ausnahmen benannt, Farbe nur als Stufe, Kontrast gemessen, Punkt ohne Hover und ohne Tab-Stopp, (i) 24 × 24, Schrift `--fs-ui-sm` (12,5 px) aus der Skala. Befunde außerhalb der Kriterien in den letzten drei Zeilen | ✓ |
| Im Browser angesehen | Sammeldurchlauf über 75 Stories (StatusBadge, Timeline, CaseTimeline, JournalEntryRow, JournalEntryList, AccountEntries, ClarificationCard, SourceDocumentMilestones, StatusInfoDialog/-Button) bei 1280 px: 74 mit Inhalt, `statusinfobutton--entry` nur ein (i) ohne Text (gewollt); kein `console.error`, keine Fehleranzeige | ✓ |
| `variant="dot"`: Farbe **und** Form je Ton | `statusbadge--dot`, Pseudo-Elemente: `info` Ring 8 px, 1,5 px, hohl, `#2B6F9C`; `success` Punkt 8 px gefüllt `#3F7A5A` (auch `exported`); `success_strong` Ring 10 px + Punkt 4 px `#265A40`; `danger` Raute 7 px, 45° `#A8403C`; `neutral` Ring 8 px + Strich 1,5 × 10 px, 45° `#717171`. Screenshot `0278-dot-legend-dialog.png` | ✓ |
| Punkt: `role`, `aria-label`, `title`, nicht fokussierbar, 16 × 16 | Alle 34 Punkte in `statusbadge--dot`: `role="img"`, `aria-label` = Wort, kein `tabindex` (`tabIndex` −1), Kasten 16 × 16; ebenso in allen Strang-, Tabellen- und Meilenstein-Stories. `title` zeichengleich mit dem Badge (`statusbadge--all-axes`, `--with-info-dialog`), z. B. „Weg nach DATEV: Exportiert · An DATEV übergeben, …“ | ✓ |
| Wert ohne `dot` zeigt das Wort | `statusbadge--dot`, letzte Zeile: `mirror_match` → „mit Ludwig gematcht“, `unknown_value` → „unknown_value“, beide ohne `.v3sdot` | ✓ |
| Ton nur aus `dot`, `exported` grün | `exported` → `.v3sdot--success`, `rgb(63,122,90)`; `grep -n "kind" StatusBadge.tsx` trifft nur JSDoc (62), Kommentar (77) und `<Badge tone={desc.kind}>` (101) im Wort-Zweig | ✓ |
| Kontrast jeder Marke ≥ 3:1 auf Weiß, `bg-soft`, `accent-50` | `statusbadge--dot`, berechnete Farbe gegen ermittelten Grund: info 5,45 · 5,03 · 5,04; success 5,07 · 4,68 · 4,69; success_strong 8,02 · 7,40 · 7,42; danger 6,06 · 5,60 · 5,61; neutral 4,88 · 4,51 · 4,52 (= Tabelle der Spec) | ✓ |
| `--color-success-strong` mit Kommentar, `grep` nur Token und Klasse | `tokens.css:64–68` nennt 8,02:1 / 7,40:1 und A7-Ausnahme Owner 2026-12-06 (F1047, 0278); `grep -rn "success-strong" src` → `tokens.css:68`, `v3.css:2455`. Abweichung von „Token“: der Kommentar nennt 1,58:1 gegen `--color-success` nicht | ✓ |
| Legende (`StatusInfoDialog`) zeigt die Marke vor dem Wort | `statusbadge--dot`, (i) geklickt: 7 Zeilen „Weg nach DATEV“, Punkt `aria-hidden`, rechts davon das Badge, Mitte gleich (z. B. 202,5 = 202,5). Ebenso `StatusLegendButton` in `konto-accountentries--variants`: Punkte bei Vorschlag, Freigegeben, Gebucht, Zurückgezogen, Exportiert, keiner bei „Mandantenstapel“ | ✓ |
| `Timeline`: Unterzeile an der Titelkante | `timeline--icons-and-dimmed`: Titel/Unterzeile x = 151/151, 128/128, 151/151. `casetimeline--filled` hat keine Unterzeile; ersatzweise `casetimeline--share-note-period`: 62/62 in allen vier Einträgen (s. Spec-Mangel unten) | ✓ |
| `rightPlacement="inline"` hinter dem Titel, `"edge"` unverändert | `timeline--right-placement`: inline Lücke Titel→Betrag 8 px = Lücke Vorspalte→Titel 8 px; bei Platzmangel bricht der Betrag an x = 540 = Titelkante um. edge: rechte Kante 494 = Spaltenrand | ✓ |
| `grep -n "rightEnd\|v2ct__amt\|v2ct__state" src` findet nichts | Ein Treffer: `src/styles/v3.css:2930`, Kommentar „0040 (`.v2ct__amt` 96 px, `.v2ct__state` 140 px) are gone with it“. Funktion und Klassen sind weg, die Prüfung wie formuliert schlägt aber an | ✗ |
| Symbole und Titel aller Einträge auf je einer Kante | `casetimeline--booking-state`, 10 Einträge mit und ohne Punkt: Marke x = 16, Symbol 40, Titel 62 bei 1280 (Spalte 470) und 390; ebenso `filled`, `edge`, `entry-kinds`, `focus`, `same-day` | ✓ |
| Punkt aus `bookingStage`, sonst `bookingState`; Wortregel; „DATEV“ bleibt Wort | `booking-state`: s1–s7 Punkt der Achse „Weg nach DATEV“, s8 nur `bookingState` → `title` „Buchung: Vorschlag“; ohne Wort bei proposed/accepted/posted; „Buchung fehlt“ bei s7 (open + reversed) und s9 (ohne Buchung); s10 blocked → Punkt + „Benötigt Antwort“. „DATEV“ als Wort in `casetimeline--edge` („2.380,00 € · DATEV“), `booking-state` hat keine DATEV-Quelle | ✓ |
| `CaseTimeline` 470 px und 390 px: keine Scrollleiste, Umbruch an der Titelkante | `casetimeline--edge`: bei 1280 Dokument 1280/1280, Strang 470/470; bei 390 Dokument 390/390, Strang 358/358. Umgebrochene Beträge und Wörter beginnen bei x = 62 = Titelkante, Titel mit 2–3 Zeilen beginnen bei 62 | ✓ |
| Jede Stelle der Umstellung: Punkt oder Wort wie angegeben | `grep -rn 'variant="dot"' src/ui/v3` trifft CaseTimeline (2), journal-entry-columns, AccountEntries (3), ClarificationCard, SourceDocumentMilestones, sonst nur JSDoc/Stories; kein Treffer in Grid, BookingReview, Editor, Facts. Browser: `journalentryrow--stages` Punkte, `journalentrylist--mirror` Wörter; `accountentries--in-drawer-with-all` Punkte + „Mandantenstapel“ als Wort; `accountentries--filled` Punkt in der Textzeile; `clarificationcard--in-batch-review` (Buchungen geöffnet) Punkte + (i) am Kopf „Stand“; `sourcedocumentmilestones--done`/`--mixed` Punkte | ✓ |
| Spalte `state`: Breite folgt dem Kopf, `datev` unverändert | Standard: Kopf „Weg nach DATEV“ + (i) 937 → 1069,9 = 132,9 px in 136 px, einzeilig, mit Kommentar (`journalentryrow--columns`, `--stages`, `journalentrylist--in-batch`, 700 und 1400 px). `datev`: 140 px, Wörter (`journalentrylist--mirror`). **Aber** `variant="compact"` bleibt 120 px: Kopf bricht zweizeilig („Weg nach“/„DATEV“, `journalentrylist--compact`); der Kommentar „no consumer to measure it in yet“ stimmt nicht, die Story ist der Verbraucher | ✗ |
| `design-guidelines.md`: drei Ausnahmen, Count ≥ 3, Farbrolle | `grep -c "Owner 2026-12-06"` = 4; §3 nach „warning-strong“, V3 und V7 in der Spalte Regel, Zeile „In DATEV bestätigt“ in der Farbrollen-Tabelle. Inhalt wie oben, kleine Abweichungen: „…“ statt ‚…‘, „; überall“ statt „. Überall“, Klammerzusätze mit Code | ✓ |
| `spiegel-vormerkungen.md` nennt den Patch | Abschnitt „Patch ohne Lauf, 2026-12-06 (App `27105f71b`)“; Abschnitte `StatusDotTone`, `StatusDescriptor`, `JOURNAL_ENTRY_STATUS`, `JOURNAL_ENTRY_DATEV_STAGE` und F603-Kommentar per `diff` zeichengleich mit `git -C ../app show 27105f71b:apps/web/src/ui/status/status-registry.ts`; Merge `4c13cf6c2` liegt auf `staging` | ✓ |
| Ohne Funktionsverlust: Tooltip, `note`, Legende am Kopf | `title` des Punkts = `title` des Badges (s. oben), `note` geht in denselben Text. Legende am Kopf bleibt bei `journalEntryColumns` und `AccountEntries`, neu bei `ClarificationCard`. Restrisiko: `stateNote` hängt im Strang nur noch am Ereigniswort und entfällt, wenn das Wort wegen proposed/accepted/posted nicht steht (heute nur `no_booking_required_reason`, also unkritisch) | ✓ |
| N1 `StatusDotLegend`: ein Eintrag je Ton, feste Reihenfolge, zusammengeführt, nichts ohne Punkte | `statusbadge--dot-legend`: info · success („Freigegeben, Exportiert“) · success_strong · danger · neutral („In DATEV ersetzt, Storniert“); zwei Achsen: „In DATEV bestätigt, Gebucht“, „…, Zurückgezogen“, „Vorschlag“ nur einmal; `mirror_match` rendert nichts (3 Elemente statt 4); Punkte `aria-hidden`; 12,5 px, `#5C5C5C`, `margin-top` 16 px | ✓ |
| N2 Abstand 16 px, bündig mit den Punkten | `casetimeline--booking-state`: Legende oben − Strang unten = 16,0 px; Legende x = 16 = Marke x 16 (1280 und 390). `in-use`: 16 px, 37 = 37 | ✓ |
| N3 320-px-Spalte: Umbruch zwischen Einträgen, keine Scrollleiste | `statusbadge--dot-legend`, 4. Exemplar: vier Zeilen, jeder Eintrag eine Textzeile (18,75 px hoch, ein Client-Rect), `scrollWidth` 320 = `clientWidth` 320 | ✓ |
| N4 Legende nur mit Punkt, nicht beim Laden | Mit Punkten: `booking-state`, `filled`, `edge`, `in-use`, `interactive`. Ohne: `loading` (Skeleton, keine Legende), `empty`, sowie ohne jeden Punkt `entry-kinds`, `share-note-period`, `focus`, `same-day` | ✓ |
| N5 Punkt auf der ersten Titelzeile | Punktmitte − Mitte erste Titelzeile ≤ 0,3 px in allen Einträgen; zweizeilige Titel `edge` (1280: 140,2/140,0, 223,4/223,2), dreizeilig `edge` bei 390 (169,1/168,9), `booking-state` s5 bei 390 (378,6/378,4). Der genannte letzte Eintrag von `booking-state` bricht nur Betrag und Wort um, nicht den Titel (707,3/707,1) | ✓ |
| N6 Barrel-Export und `@when`/`@instead` | `src/ui/v3/index.ts:837` exportiert `StatusDotLegend`; JSDoc mit beiden Zeilen; `check:when` grün | ✓ |
| Mangel der Spec: genannte Story trägt den Fall nicht | „Unterzeile an der Titelkante“ nennt `CaseTimeline/Filled`, die keine Unterzeile hat; „DATEV bleibt Wort“ nennt `BookingState`, die keine DATEV-Quelle hat; N5 nennt den letzten Eintrag von `BookingState`, dessen Titel bei 470 und 390 px nicht umbricht. Ersatzweise in `share-note-period` bzw. `edge` gemessen | ✗ |
| Mangel der Spec: Fixture-Regel teils unerfüllbar | „Fixtures tragen … fehlt in DATEV“ gilt auch für `AccountEntries`-Zustandsspalte und `ClarificationCard`, die die Achse `journal_entry` zeigen; dort gibt es „fehlt in DATEV“ nicht | ✗ |
| Mangel der Spec: Punkt-Stellen ohne Legende | `SourceDocumentMilestones` und die Textzeile von `AccountEntries` (`accountentries--filled`) haben weder (i) noch `StatusDotLegend`: das Wort steht nur im `title`-Tooltip, für Tastatur (Punkt nicht fokussierbar) und Touch (L1) nicht sichtbar. „Verhalten · Tastatur“ und offene Frage 3 decken nur Tabellen und Strang | ✗ |
| Zusatzbefund (nicht aus diesem Bau): Titel zentriert im klickbaren Strang | `casetimeline--in-use` bei 390 px: umgebrochene Titel stehen in `button.v2link` mit `text-align: center` (Browser-Vorgabe, `.v2link` setzt nichts), erste Zeile bei x = 86,9 / 90,5 / 93,1 statt 83, zweite bei ≈ 198. Verletzt V3 und „eine Kante“ genau im Einsatzfall mit `onSelect`; ohne `onSelect` (`booking-state`, `edge`) alles bei 62 | ✗ |

Abgenommen von / am: Abnahme-Agent (fremd), 2026-12-06 · Offene Punkte: (1) Story-Fixtures ergänzen (`not_in_datev` in `JournalEntryRow/Stages`; „in DATEV“ und „fehlt in DATEV“ in `SourceDocumentMilestones`; „Freigegeben“ in `ClarificationCard`), `CaseTimeline/InUse` in eine 470-px-Spalte setzen. (2) Kommentar in `v3.css:2930` so fassen, dass `grep` nichts findet. (3) `journalEntryColumns` compact: Breite nach dem Kopf messen (`JournalEntryList/Compact`) oder die Ausnahme benennen, Kommentar „no consumer“ korrigieren. (4) Kleinigkeiten: 1,58:1 gegen `--color-success` im Token-Kommentar; `Dot` mit geöffneter Legende; `Edge` mit sichtbarem −123.456,78 €. (5) Spec-Mängel oben klären (Story-Verweise, Fixture-Regel für `journal_entry`, Legende an Punkt-Stellen ohne Kopf). (6) Zusatzbefund `.v2link` `text-align` als eigene Aufgabe. `pnpm build` nicht nachgeprüft.

### Wiederabnahme 2026-12-06

Geprüft gegen Nachtrag 2, gleiche Messweise wie oben (Storybook 6107, Playwright, `getBoundingClientRect`, Text-Ranges). Screenshots `.playwright-mcp/0278-r2-*.png`. Die alte Tabelle bleibt stehen; hier je Zeile der neue Stand.

| Kriterium | Nachweis (Story-ID · Befehl · Screenshot) | Ergebnis |
|---|---|---|
| Alt ✗ „Alle Stories oben vorhanden“ (4 Teilpunkte) | (1) Fixtures je Achse, s. Kriterium 6 unten. (2) `casetimeline--in-use` in der schmalen Liste von `MasterDetail`: Strang 398 px bei 1280, 316 px bei 390. (3) `statusinfodialog--entry`: Dialog offen, Titel „Buchung“; nach Klick auf „Liste“ Vorschlag (info), Freigegeben (success), Gebucht (success_strong), Zurückgezogen (neutral), Punkt `aria-hidden` vor dem Badge (`0278-r2-statusinfodialog-entry.png`). Hinweis: Standardansicht ist „Diagramm“ ohne Punkte, die Punkte stehen einen Klick weiter (`useState("diagram")`, kein Prop). (4) `casetimeline--edge`: `e-big` zeigt „−123.456,78 €“ ohne Anteil-Tooltip, `e-datev` „793,33 €“ mit `title` „Anteil an 2.380,00 €“ | ✓ |
| Alt ✗ `grep -n "rightEnd\|v2ct__amt\|v2ct__state" src` | `grep -rn` ohne Treffer (Exit 1); der Kommentar in `v3.css` heißt jetzt „(96 px amount, 140 px state)“ | ✓ |
| Alt ✗ Spalte `state` kompakt 120 px | `journal-entry-columns.tsx:376` `source === "ludwig" ? "136px" : variant === "compact" ? "120px" : "140px"`; Kommentar „no consumer“ entfernt. Messung s. Kriterium 4 unten | ✓ |
| Alt ✗ Mangel der Spec: Story-Verweise | `casetimeline--filled`: letzter Eintrag „Abgrenzung Wartungsvertrag 08/2026“, Unterzeile „Periode 08/2026“ bei x = 62 = Titel 62. `casetimeline--booking-state`: `s11` mit Punkt `success_strong`, Betrag „2.380,00 €“ und Wort „DATEV“; `s10` Titel zweizeilig bei 470 px (62/62), Punktmitte 707,3 zu Mitte erste Titelzeile 707,1. Marke 16, Symbol 40, Titel 62 in allen 11 Einträgen | ✓ |
| Alt ✗ Mangel der Spec: Fixture-Regel | Nachtrag 2 fasst die Regel je Achse; die Fixtures tragen sie (Kriterium 6) | ✓ |
| Alt ✗ Mangel der Spec: Punkt-Stellen ohne Legende | `AccountEntryList` und `SourceDocumentMilestones` tragen jetzt `StatusDotLegend` (Kriterien 1 und 2). Lage s. letzte Befundzeile | ✓ |
| Alt ✗ Zusatzbefund `.v2link` zentriert | `casetimeline--in-use` bei 390: alle Titelzeilen, auch die zweiten Zeilen umgebrochener Titel, beginnen bei x = 83 (vorher 86,9/90,5/93,1 und ≈ 198); umgebrochene Beträge und Wörter bei 83; Dokument 390/390. Legende x 37 = Marke 37, Abstand 16 | ✓ |
| N2-1 `AccountEntryList` ohne Zustandsspalte: Legende mit genau „Exportiert“ | `konto-accountentries--filled`: eine Legende „Weg nach DATEV“ mit genau einem Eintrag `success` = „Exportiert“, 720/720 ohne Scroll (`0278-r2-accountentries-filled.png`). Ebenso `variants`, `in-use`, `load-more` (Liste ohne Zustandsspalte). Keine Legende in `in-drawer-with-all` und `balance` (Zustandsspalte mit (i)), `in-expander`, `edges` (kein `exported`), `empty`, `loading`, `error` | ✓ |
| N2-2 `SourceDocumentMilestones`: Legende mit genau den gezeigten Stufen | `beleg-sourcedocumentmilestones--mixed`: Punkte Vorschlag, Freigegeben, Exportiert, In DATEV bestätigt → Legende info = „Vorschlag“ · success = „Freigegeben, Exportiert“ · success_strong = „In DATEV bestätigt“. `done`, `filing-failed`, `many-entries`: nur „Freigegeben“. Keine in `loading`, `empty`, `error`, `not-started`. Legende 315/315 im 380-px-Rahmen, x 60 = Kante der Buchungen | ✓ |
| N2-3 Umgebrochene Titel an der Titelkante bei 390 px (`InUse`) | s. Zeile „Alt ✗ Zusatzbefund“: 83 = 83 in allen Zeilen | ✓ |
| N2-4 Kopf „Weg nach DATEV“ samt (i) einzeilig, auch kompakt | `journalentrylist--compact` bei 1400: Kopfzelle 136 px, Text einzeilig bis 565,9, (i) 569,9–593,9 (24 × 24), Zelle endet 597, (i)-Mitte 1,5 px über Textmitte. Bei 700 gestapelter Kopf, einzeilig (`0278-r2-compact-700.png`). Standard 136 px in `in-batch` und `journalentryrow--stages` ebenso einzeilig | ✓ |
| N2-5 Legende im Strang: zwei Achsen „Buchung“, eine Achse „Weg nach DATEV“ | `casetimeline--booking-state`: Titel „Buchung“, Einträge info · success · success_strong · danger · neutral, zusammengeführt („Freigegeben, Exportiert“; „In DATEV bestätigt, Gebucht“; „In DATEV ersetzt, Storniert, Zurückgezogen“); Abstand 16, x 16. `filled`, `edge`, `in-use`: „Weg nach DATEV“ | ✓ |
| N2-6 Fixtures je Achse | `journalentryrow--stages`: 6 Punkte, darunter `danger` „In DATEV nicht wiedergefunden“ (`not_in_datev`). `klärung-clarificationcard--in-batch-review`, „Buchungen“ geöffnet: Vorschlag (info), Gebucht (success_strong), Freigegeben (success), (i) „Buchung: Zustände erklären“. `sourcedocumentmilestones--mixed`: Vorschlag, Freigegeben, Exportiert, In DATEV bestätigt | ✓ |
| Nachtrag 2 „Kleineres“: Kommentar und Token | `tokens.css:65–68` nennt jetzt „Step to the light green: 1.58 (luminance ratio, no text contrast)“; `grep -rn "success-strong" src` → `tokens.css:69`, `v3.css:2458` | ✓ |
| Nachtrag 2 „Kleineres“: `stateNote` im Tooltip des Punkts | Im Code: `CaseTimeline.tsx:345–347` `dotNote = showEventWord ? null : ev.stateNote` geht als `note` an den Punkt. Keine Story trägt den Fall (einziges `stateNote` ist `k7`, `no_booking_required`, dort bleibt das Wort); nur am Code geprüft | ✓ |
| Nachtrag 2 „Kleineres“: Datum in `InUse/EntryDetail` als TT.MM.JJJJ | Ereignis: „Beleg eingegangen · 28.07.2026“, Rückfrage mit `formatTime`. **Aber** die Erwartung zeigt weiter ISO: erster Eintrag von `casetimeline--in-use` („Beleg fehlt: Bürobedarf Meier GmbH“) geklickt → Unterzeile „fällig am 2026-09-15“ (`CaseTimeline.stories.tsx:387`, `` `fällig am ${x.dueDate}` ``) | ✗ |
| Folgen von `.v2link` `text-align: start` (Stichprobe) | 103 Stories aus 26 Story-Dateien mit `.v2link` bei 1280 (Liste aus `grep -l "TextButton\|v2link"`, je bis zu 4 Stories), dazu `faktensatz-factrecordview--in-use` (Portal): 133 `.v2link`, je Textzeile `left` gemessen mit und ohne `text-align: center`. 127 unverändert (Breite = Inhalt, `inline-flex`). 6 verschoben: `erwartung-expectation--interactive` 3 × `.v2exp__label` (Block 306 px, Text 35–44 px nach links) und `notefeed--interactive`/`--in-use`/`--edge` TextButton „Notiz hinzufügen“/„Notiz an den Fall“ (Block 328–420 px, 110–154 px nach links). Beide stehen jetzt an der Textkante des Inhalts darüber (V3), vorher mittig: Verbesserung, nichts gebrochen (`0278-r2-notefeed-inuse.png`) | ✓ |
| Satz in Nachtrag 2: „Einzeilige Links ändern sich dadurch nicht“ | Stimmt nicht: die 6 einzeiligen Links der Zeile darüber verschieben sich um 35–154 px, weil ihr Button breiter ist als der Text. Die Wirkung ist gewollt, der Satz und die Spec müssen sie aber nennen (`Expectation`, `NoteFeed`, jeder gestreckte `TextButton`), CLAUDE.md §3 und §4.5 | ✗ |
| Lage der neuen Legenden in `AccountEntryList` und `SourceDocumentMilestones` | Abstand **24 px statt 16**: `margin-top: var(--space-4)` plus `gap: var(--space-2)` des Grid-Elternteils (`.v2ae`, `.v3ms__entries`). `accountentries--filled`: Tabelle endet 262,9, Legende beginnt 286,9; `sourcedocumentmilestones--mixed`: letzte Buchung 455,5, Legende 479,5. Im Strang 16 px; Nachtrag 1 sagt „mit `--space-4` Abstand nach oben“. Hinweise ohne eigenes ✗: Legende an der Außenkante der Tabelle (x 16 bzw. 203,9 = Kante von „Mehr laden“), 18 px links der Spaltentexte (34 bzw. 221,9); in `in-use` und `load-more` steht sie zwischen Tabelle und „Mehr laden“ (8 px darüber, `0278-r2-accountentries-inuse.png`); in den Meilensteinen ist sie ein fünftes `<li>` der Liste von vier Buchungen (wie „weitere Buchungen“), Screenreader zählen 5 Einträge | ✗ |
| Spalte 136 px kompakt: nichts verdrängt | `journalentrylist--compact` Dokument 1400/1400 und 700/700; `in-batch`, `stages` Scrollbereich 1366/1366; DATEV-Seite `journalentrylist--mirror` „DATEV-Abgleich“ 140 px mit Wörtern, unverändert; kompakt + DATEV 120 px nur im Code (keine Story) | ✓ |
| Wächter | `typecheck` 0, `check:type` 0, `check:css` 0, `check:contrast` 0, `check:when` 0, `check:language` 0; `check:classes` 1 mit denselben 4 Funden (`v3clt`, `v3clt__step`, `v2tbl__foot`, `cy-page`) in Dateien, die `git diff` nicht berührt. `pnpm build` laut Auftrag nicht ausgeführt. Im Sammeldurchlauf kein `console.error` außer `NoStoryMatchError` für eine falsch gebildete ID der eigenen Liste (`reverse-charge13b`) | ✓ |

Abgenommen von / am: Abnahme-Agent (fremd), 2026-12-06 · 18 ✓, 3 ✗ · Offene Punkte: (1) `CaseTimeline.stories.tsx:387` Fälligkeit der Erwartung mit `formatTime(x.dueDate, "date")`. (2) Satz „Einzeilige Links ändern sich dadurch nicht“ in Nachtrag 2 berichtigen und die betroffenen Stellen nennen (`Expectation`, `NoteFeed`, gestreckte `TextButton`). (3) Abstand der Legende unter Tabelle und Meilensteinen auf 16 px bringen (Grid-`gap` gegenrechnen) oder die 24 px als Ausnahme benennen. Hinweise ohne ✗: Lage der Legende (Außenkante, vor „Mehr laden“, `<li>` in der Liste); `stateNote` am Punkt ohne Story; `StatusInfoDialog/Entry` öffnet im Diagramm, die Punkte erst unter „Liste“. `pnpm build` nicht nachgeprüft.

### Wiederabnahme 2, 2026-12-06

Geprüft werden nur die drei ✗ der Wiederabnahme und die Folgeänderung an den Meilensteinen. Gemessen wie oben.

| Kriterium | Nachweis (Story-ID · Befehl) | Ergebnis |
|---|---|---|
| Datum in `InUse/EntryDetail` | `CaseTimeline.stories.tsx:387` `formatTime(x.dueDate, "date")`. In `casetimeline--in-use` „Beleg fehlt: Bürobedarf Meier GmbH“ geklickt → „fällig am 15.09.2026“; Ereignis → „Beleg eingegangen · 28.07.2026“; kein ISO-Datum mehr im Dokument | ✓ |
| Satz zu `.v2link` in Nachtrag 2 | Er nennt jetzt einzeilige Links, deren Knopf breiter ist als ihr Text: `.v2exp__label` in `Expectation/Interactive` und „Notiz hinzufügen“ in `NoteFeed`. Das sind genau die beiden Stellen, die sich in der Stichprobe (133 `.v2link`) verschoben haben | ✓ |
| Abstand über der Legende = 16 px | `konto-accountentries--filled`, `--variants`, `--load-more`, `--in-use`: `margin-top` 8 + Grid-`gap` 8 = 16,0 zur letzten Zeile; „Mehr laden“ 8 px darunter. `beleg-sourcedocumentmilestones--mixed`, `--done`, `--many-entries`, `--filing-failed`: `margin-top` 12 + `gap` 4 = 16,0 zur letzten Buchung. Strang `casetimeline--booking-state`, `--filled`, `--edge`, `--in-use`: 16,0, Legende x = Marke x (16/16, 37/37) | ✓ |
| Meilensteine: Legende hinter dem `<ul>` | Legende ist Geschwister nach `ul.v3ms__entries` in `div.v3ms__facts`, kein `li` enthält sie. Zahl der `li`: `mixed` 4 = 4 Buchungen, `done` und `filing-failed` je 1, `many-entries` 4 = 3 Buchungen + „weitere Buchungen“. Nichts verrutscht: Buchungen und Legende bei x = 60, die letzte Buchung in `mixed` endet weiter bei 455,5, die Legende beginnt bei 471,5 statt 479,5; Breite 315/315, Dokument 1280/1280. Keine Legende in `loading`, `empty`, `error`, `not-started` | ✓ |
| Wächter | `pnpm typecheck` Exit 0, `pnpm check:css` Exit 0 („dist/ludwig.css matches src/styles“). `pnpm build` laut Auftrag nicht ausgeführt | ✓ |

Abgenommen von / am: Abnahme-Agent (fremd), 2026-12-06 · 5 ✓, 0 ✗ · Offene Punkte: keine aus dieser Runde. Die Hinweise der Wiederabnahme ohne ✗ bleiben: Legende an der Außenkante der Tabelle vor „Mehr laden“, `stateNote` am Punkt ohne Story, `StatusInfoDialog/Entry` öffnet im Diagramm. `pnpm build` nicht nachgeprüft.
