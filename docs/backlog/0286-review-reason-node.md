# 0286 · Belegprüfung: der Grund einmal, als Markdown oder als Zeile mit Link

| | |
|---|---|
| Status | fertig |
| Stufe | `entities/source-document/SourceDocumentReview.tsx` (Prop `reasonNote`) |
| Klassen-Test | ja: Ein Grund, den ein Agent schreibt, ist fremder Text. Er läuft durch `TextBody` (0281) |
| Quelle | **Owner-Wunsch 2026-12-09** über ludwig-architekt, Belegprüfung `…/close/documents?view=document`: Der Grund, warum ein Beleg in der Prüfung liegt, steht **einmal**, in der Box über den Antwortoptionen. Begründungen stehen als Markdown über `TextBody`. Bei einer Rückfrage steht nur eine Zeile mit Link, nicht der ganze Fragetext |
| Ersetzt | `reasonNote?: string \| null` |
| Regel (spec-schreiben §3) | 2: erweitern. Nur der Typ und der Träger |
| Spec von / am | Claude, 2026-12-09 |

## Schnittstelle

| Prop | Typ | Pflicht | Bedeutung |
|---|---|---|---|
| `reasonNote` | `ReactNode` | nein | Ludwigs Satz zum Grund (`review_note`). Ein String wie bisher, oder der Knoten des Aufrufers: `TextBody markdown` für die Begründung eines Agenten, eine Zeile mit Link, wenn der Beleg auf eine Rückfrage wartet. Steht im Kasten „Warum Ludwig nicht gebucht hat“, als `<div class="v3docreview__note">` |

Der Kasten erscheint wie bisher, wenn `reviewReason` oder `reasonNote`
gesetzt ist. Ein String rendert wie vorher.

Ob die Seite den Grund ein zweites Mal zeigt (über der Seite, als „Warum
empfohlen“), entscheidet die App. Das Set zeigt ihn nur hier.

## Stories

- `ReasonAsMarkdown`: zwei Absätze und eine Liste über `TextBody markdown`.
- `ReasonIsClarification`: „Wartet auf Ihre Antwort zur Rückfrage zu
  SV-2026-0412. Zur Rückfrage“, der Link als `.v2link`, die Kennung als
  `RecordKey`.
- Alle bestehenden Stories unverändert (String).

## Abnahmekriterien

- [ ] Ein String rendert pixelgleich zu vorher (Abstand zum Kastenrand,
      Schrift, Farbe)
- [ ] Markdown: erster Absatz ohne Abstand oben, letzter Block ohne Abstand
      unten, gleicher Abstand zum Kastenrand wie beim String
- [ ] Link in der Zeile: vom Text unterscheidbar nicht nur durch Farbe,
      Kontrast ≥ 4,5:1 auf dem Kastengrund, Hover, Fokusring
- [ ] Kein `<div>` in einem `<p>` (gültiges HTML)
- [ ] `pnpm typecheck`, `pnpm build`, `check:*` grün

## Selbstmessung (2026-12-09, 1280 px)

- `Filled` (String): Träger `DIV`, `margin-top` 4 px, 11 px bis zum
  Kastenrand unten. Bisher war es ein `<p>` mit derselben Klasse und demselben
  Abstand.
- `ReasonAsMarkdown`: `P` oben 0, `P` unten 11, `UL` oben 0 und unten 0.
  11 px bis zum Kastenrand, wie beim String.
- `ReasonIsClarification`: Link `rgb(43,111,156)` 600, Kennung JetBrains
  Mono 12,5 px, Zeile 20,9 px.

## Abnahme (fremder Agent, 2026-12-09, Runde 1)

Wörtlich, nur die Screenshot-Pfade auf den Repo-Pfad gekürzt.

Gemessen habe ich in Storybook 6107 bei 1280 × 900, jeweils 1,5 s nach dem Laden, in den Stories `filled`, `reason-as-markdown` und `reason-is-clarification`. Geprüft wurde nur der Diff der zwei Dateien. Ich habe keine Datei geändert, nichts gebaut und Storybook nicht neu gestartet.

**Stand der Kriterien**
- **K1 String pixelgleich: erfüllt.** Im Browser habe ich das neue `<div>` durch `<p class="v3docreview__note">` mit demselben Text ersetzt und beide Fassungen gemessen. Alle Werte sind gleich: Kasten 110,86 px hoch, Notiz 37,09 px unter der Kastenoberkante, 62,77 px hoch, 11 px zum unteren Rand, 15 px links, Breite 500 px, 13,5 px / 20,925 px, Inter 400, `rgb(92,92,92)`.
- **K2 Markdown-Abstände: erfüllt.** Erster `P` oben 0, Absätze unten 11 px, die `UL` als letzter Block unten 0. Zum Kastenrand sind es 11 px wie beim String, auch bei 390 px Breite, ohne waagrechtes Scrollen.
- **K3 Link: erfüllt** (Messwerte unter H4/H5). Kontrast 5,03:1 auf `#F4F6F8`. Zur Farbe kommt das Gewicht 600 gegen 400. Hover zeigt eine Unterstreichung, der Fokusring per Tab ist sichtbar.
- **K4 Gültiges HTML: erfüllt.** `p div, p p, p ul, p ol …` findet in keiner der drei Stories etwas.
- **K5 Befehle: teilweise.** `typecheck` (auf dem ganzen Baum) ist grün, ebenso `check:language`, `check:type`, `check:when`, `check:icons`, `check:contrast` und `check:format`. `check:css` und `check:classes` sind rot, aber nicht durch 0286 (siehe H6). `build` habe ich nicht ausgeführt, wie vorgegeben.

### Mängel

**M1: Markdown hat eine andere Textfarbe als der String (Darstellung, „Gleiches sieht gleich aus“)**
- **Messwert:** Als String steht der Grund in `rgb(92,92,92)` (`--color-text-muted`, 6,17:1). Als `TextBody markdown` steht er in `rgb(45,45,45)` (`--color-text`, 12,71:1), auch der `strong` und die Listenpunkte.
- **Folge:** Derselbe Grund im selben Kasten wechselt die Farbe, je nachdem, wie er geliefert wird. Er steht dann dunkler als die eigene fette Überschrift „Warum Ludwig nicht gebucht hat:“ (6,17:1), die Rangfolge kippt. Schriftgröße (13,5 px) und Zeilenhöhe (20,925 px) stimmen dagegen überein.
- **Ursache:** `.v2mk { color: var(--color-text) }` (v3.css:3107) überschreibt `.v2note--soft { color: var(--color-text-muted) }`. `TextBody` ohne `markdown` (`.v3text--plain`) setzt keine Farbe und erbt das Grau. Die beiden Modi von TextBody sehen in diesem Kasten also verschieden aus.
- **Ort:** `src/styles/v3.css` (Regel `.v3docreview__note`) und die Story `ReasonAsMarkdown`.
- **Vorschlag:** `.v3docreview__note .v2mk { color: inherit; }`. Damit gilt K1 weiter. Soll der Grund stattdessen in allen Fällen dunkel stehen, ist das ein Tonentscheid für den Owner. Danach die Farbe in die Selbstmessung der Spec aufnehmen.
- Screenshots: `.playwright-mcp/0286-review-filled.png` und `.playwright-mcp/0286-review-markdown.png`.

**M2 (leicht): Ein Knoten, der nichts rendert, öffnet trotzdem den Kasten (Logik, Zustand „leer“)**
- **Problem:** Die Prüfung `reasonNote ? … : null` und die Bedingung des Kastens `d.reviewReason || reasonNote` gelten für ein React-Element immer als gesetzt. Ruft die App naheliegend `reasonNote={<TextBody markdown text={note} />}` mit `note = null` auf, entsteht ein leeres `div`.
- **Messwert** (Inhalt im Browser geleert): Der Abstand vom letzten Inhalt zum Kastenrand steigt von 11 auf 15 px. Ist auch `reviewReason` null, steht „Warum Ludwig nicht gebucht hat:“ allein im Kasten.
- **Vergleich:** Mit `string | null` war `null` die einzige Form von leer. Die Spec verspricht „wie bisher“, das JSDoc warnt nicht.
- **Ort:** `SourceDocumentReview.tsx`, Prop `reasonNote` und die Zeile mit der Kasten-Bedingung.
- **Vorschlag:** In JSDoc und Spec einen Satz ergänzen: „`null` when Ludwig wrote no note — a node that renders nothing still opens the box.“ Zusätzlich hilft `.v3docreview__note:empty { display: none; }` gegen die 4 px.

### Hinweise

- **H1, die Kennung im gedämpften Satz:** `SV-2026-0412` steht in `rgb(45,45,45)` (12,71:1). Der Satz drumherum hat 6,17:1, der Link 5,03:1. Damit ist die Kennung das schwerste Element der Zeile. Nach der Rollentabelle von 0283 („allein → Text“) ist das regelkonform, die Tabelle kennt aber keinen gedämpften Satz. Vorschlag an den Owner: `tone="muted"` oder `.v3docreview__note .v3key { color: inherit }`.
  - Dazu eine offene Regelfrage: Die Guideline §1 „Schrift“ sagt, in einem Satz, den das Set selbst schreibt, bleibt die Kennung ein Wort des Satzes. Ihre Beispiele sind Knopf und Overline. 0283 H6 sagt dagegen: „im Satz als Nennwert `RecordKey`“. Diese Zeile ist ein App-Satz ohne Titel. Ein klärender Satz in der Guideline würde den Fall entscheiden.
- **H2, Story-Logik:** `ReasonIsClarification` nutzt `ITEMS[3]`. Dadurch steht das Badge „Belegart unbekannt“ neben „Wartet auf Ihre Antwort zur Rückfrage …“, also zwei verschiedene Gründe in einem Kasten. Die Registry hat für „wartet auf Rückfrage“ keinen Prüfgrund. Den Architekten fragen, welchen `review_reason` ein solcher Beleg trägt, und die Fixture danach setzen.
- **H3, welche Kennung:** Eine Rückfrage hat laut 0283 eine eigene Kennung (`R-0042`). Die Zeile nennt aber die Kennung des Sachverhalts. Die Kanzlei findet die Rückfrage in der Liste über die R-Nummer. Der Text ist von der Spec vorgegeben, deshalb nur zur Klärung mit dem Architekten.
- **H4, Link im Einzelnen:**
  - Gegen den Text drumherum hat der Link nur 1,23:1. Das zweite Merkmal ist allein das Gewicht 600 gegen 400, wie es 0283 M2 und die Guideline vorsehen.
  - Bei Hover kommen Unterstreichung und `rgb(26,58,92)` dazu.
  - Die Trefferfläche misst 93,1 × 16,5 px. Sie liegt unter dem Hausmaß von 24 px. Die Ausnahme für Links im Satz aus WCAG 2.5.8 greift, und im 24-px-Kreis um den Link liegt kein anderes Ziel. Alle Links in Fließtext (TextBody-Verweise) sind gleich groß. Ob das Hausmaß auch für solche Links gilt, ist eine Systemfrage, nicht Teil von 0286.
- **H5, Tastatur:**
  - Die Tab-Folge ist Vorschau-iframe → „Zur Rückfrage“ → Optionen und folgt damit der Lesung.
  - `:focus-visible` greift: Ring 2 px `rgb(59,143,196)`, Abstand 2 px, 3,28:1 auf `#F4F6F8`.
  - Der Ring liegt ganz im Kasten, 9,4 px über dem unteren Rand, und wird nicht verdeckt.
  - Screenshots: `.playwright-mcp/0286-clarification-focus.png`, `.playwright-mcp/0286-clarification-hover.png`, `.playwright-mcp/0286-clarification-390.png`.
- **H6, rote Prüfungen nicht durch 0286:**
  - `check:css` meldet „`dist/ludwig.css` ist veraltet“. Grund sind die neuen Regeln der Aufgabe 0284 in `src/styles/v3.css`. 0286 ändert kein CSS.
  - `check:classes` meldet 4 Klassen ohne Regel: `v3clt`, `v3clt__step`, `v2tbl__foot`, `cy-page`. Sie stehen in Dateien, die im Arbeitsbaum unverändert sind, die Prüfung ist also schon in HEAD rot.
  - `typecheck` lief über den ganzen Baum samt 0284 und ist grün.
- **H7, Sprache und Code:**
  - Kommentare, JSDoc, Story-Namen und `href="#clarification"` sind englisch. Deutsch steht nur in sichtbaren Texten, und `check:language` ist grün.
  - Die Nutzertexte verwenden „Sie“, ohne Ausrufezeichen. Der Linktext „Zur Rückfrage“ ist ohne Umgebung verständlich.
  - Die Prop-Tabelle der Spec stimmt Zeichen für Zeichen mit dem Code überein.

**Ergebnis:** K1 bis K4 sind erfüllt, K5 nur teilweise (rote Prüfungen nicht durch 0286). Wegen M1 ist die Änderung noch nicht abnahmefähig. Mit der einen CSS-Zeile aus M1 und dem Doku-Satz aus M2 ist sie es; H1 bis H3 brauchen eine Antwort von Owner oder Architekt, hängen aber nicht an der Abnahme.

## Nachtrag 2026-12-09: Behebung

- M1: `.v3docreview__note .v2mk { color: inherit; }`. Gemessen steht der Grund in allen drei Stories in `rgb(92,92,92)`, Absatz und `strong` eingeschlossen. Der Abstand zum Kastenrand bleibt 11 px.
- M2: Satz im JSDoc: „`null` when Ludwig wrote no note: a node that renders nothing still opens the box.“ Dazu `.v3docreview__note:empty { display: none; }`. Ein geleerter Träger hat gemessen `display: none`.
- H1: Die Story setzt die Kennung mit `tone="muted"`, gemessen `rgb(92,92,92)`. Wie die App die Zeile setzt, gebe ich dem Architekten mit.
- H2: Die Story `ReasonIsClarification` hat `reviewReason: null`, die Rückfrage ist dort der Grund. Welchen Prüfgrund ein solcher Beleg in der App trägt, frage ich beim Architekten nach.
- H3: geht an den Architekten.
- `pnpm build:css`, `typecheck` und `build` sind grün, ebenso `check:css`, `when`, `language`, `type`, `icons` und `contrast`. `check:classes` meldet nur die vier bekannten Klassen.

## Abnahme (fremder Agent, 2026-12-09, Runde 2)

Wörtlich, nur die Screenshot-Pfade auf den Repo-Pfad gekürzt.

Alle vier Punkte sind behoben, und es gibt keinen neuen Mangel. Gemessen in Storybook 6107 bei 1280 × 900, 1,5 s nach dem Laden. Im Arbeitsbaum liegen nur die 0286-Dateien und `dist/ludwig.css`. Ich habe keine Datei geändert.

- **M1 behoben.** Im Markdown-Fall stehen jetzt `.v2mk`, alle `p`, der `strong`, die `ul`, die `li` und die Listenpunkte in `rgb(92,92,92)` (6,17:1 auf `#F4F6F8`). Das ist dieselbe Farbe wie der String und die Kopfzeile „Warum Ludwig nicht gebucht hat:“. Die Abstände sind unverändert: `P` oben 0 und unten 11 px, die `UL` unten 0, 11 px bis zum Kastenrand.
- **K1 gilt weiter.** Der String-Fall (`Filled`) misst wie in der ersten Runde: Kasten 110,86 px, Notiz 37,09 px unter der Oberkante, 11 px zum unteren Rand, 13,5 px / 20,925 px.
- **M2 behoben.** Ich habe die Notiz im Browser geleert, wie es ein `TextBody` mit `text={null}` hinterlässt. Sie hat dann `display: none` (`:empty` greift), der Kasten ist 44,09 px hoch mit 11 px Rand unten. Das ist genau so hoch wie ganz ohne Notiz, die 4 px Überhang sind weg. Das JSDoc nennt jetzt den Fall `null` und die Falle mit dem leeren Knoten.
- **H1 umgesetzt.** Die Kennung ist jetzt `v3key v3key--muted` in `rgb(92,92,92)` (6,17:1), JetBrains Mono 12,5 px, Gewicht 400. Sie steht im Grau ihres Satzes und nicht mehr dunkler als er.
- **H2 umgesetzt.** Im Kasten stehen nur noch die Kopfzeile und die Notiz, ohne Badge, also nicht mehr zwei Gründe nebeneinander.
- **Link geprüft.** Er hat 5,03:1 und Gewicht 600, der Fokusring per Tab ist 2 px `#3B8FC4` mit 3,28:1. Es gibt kein Blockelement in einem `<p>` und keine Fehler in der Konsole.

**Noch offen, ohne die Abnahme aufzuhalten:**
- **H3:** Die Zeile nennt die Kennung des Sachverhalts statt der eigenen Kennung der Rückfrage (`R-…`). Das sollte der Architekt klären.
- **H4:** Der Link misst 93 × 16,5 px und liegt damit unter dem Hausmaß von 24 px. Die Ausnahme für Links im Satz aus WCAG 2.5.8 greift. Ob das Hausmaß auch für Links in Fließtext gilt, ist eine Frage für das ganze System.

Die Screenshots liegen in `.playwright-mcp/`: `0286r2-filled.png`, `0286r2-markdown.png`, `0286r2-clarification-focus.png`.
