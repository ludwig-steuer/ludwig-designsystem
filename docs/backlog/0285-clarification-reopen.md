# 0285 · Rückfrage wieder öffnen, „Wieder geöffnet“ im Verlauf, Umschalter Offen · Erledigt

| | |
|---|---|
| Status | fertig: gebaut 2026-12-09, fremd abgenommen in drei Runden (M1–M6, N1–N3, R1). R1 vom Bauenden behoben und gemessen |
| Stufe | `entities/clarification/ClarificationCard` (`onReopen`, Ereignis `reopened`), `ClarificationThread` (Wort), `primitives/Nav` `Segmented` (nur `@when`), `v3.css` (Trefferfläche der Auswege) |
| Klassen-Test | ja: Eine erledigte Frage wieder aufmachen, weil die Antwort falsch war, gibt es in jeder App mit Rückfragen |
| Quelle | Owner-Wunsch 2026-12-09 über ludwig-architekt (App-Spec F1101). **Owner-Entscheid:** Wieder öffnen geht immer, die Wirkung der alten Antwort wird nicht zurückgenommen |
| Ersetzt | nichts |
| Regel (spec-schreiben §3) | 2: erweitern. Die Bestätigung nutzt das vorhandene Muster der Karte (der Antwortbereich tauscht in der Karte, wie „Beim Mandanten klären“). Ein Dialog wäre falsch: Wieder öffnen ist umkehrbar (I-Regel „Bestätigungsdialog nur bei Unumkehrbarem“) |
| Spec von / am | Claude, 2026-12-09 |

## Ziel

Eine beantwortete Rückfrage kann falsch beantwortet sein. Heute steht sie
dann fest. Ab jetzt öffnet „Wieder öffnen“ sie erneut. Vorher sagt die Karte
in einem Satz, was das bedeutet: Die Wirkung der alten Antwort bleibt, und
Ludwig richtet sich im nächsten Durchgang nach der neuen. Im Verlauf bleibt
die frühere Antwort lesbar, mit „Wieder geöffnet“ dazwischen.

## Schnittstelle

| Prop | Typ | Pflicht | Bedeutung | Story |
|---|---|---|---|---|
| `ClarificationCard.onReopen` | `() => Promise<void>` | nein | Gesetzt, `mode="read"`, `state === "answered"`, keine Notiz: „Wieder öffnen“ steht dort, wo sonst die Auswege stehen. In der Karte als eigene Zeile „Neu zu entscheiden? Wieder öffnen“ (Icon `retry`), in der Schrittform in der Zeile der Wege | `Reopen`, `ReopenConfirm`, `ReopenError`, `ReopenPending`, `StepReopen` |
| `ClarificationEventKind` | + `"reopened"` | — | Wort „Wieder geöffnet“ im Verlauf von Karte und `ClarificationThread` | `ReopenedHistory` |

## Verhalten

- Ein Klick auf „Wieder öffnen“ tauscht diese Zeile in der Karte gegen eine
  Bestätigung (`role="group"`, Name „Frage wieder öffnen“). Diese Bestätigung ist ein `Callout` mit dem Satz
  des Owners:
  „Die Frage ist danach wieder offen. Was die bisherige Antwort schon
  bewirkt hat, bleibt bestehen; Ludwig richtet sich im nächsten Durchgang
  nach der neuen Antwort.“
  Darunter stehen `ActionButton` „Wieder öffnen“ (primary, sm, beim Lauf
  „Wird geöffnet …“) und `TextButton` „Abbrechen“.
- `Esc` und „Abbrechen“ kehren ohne Folge zurück. Der Fokus geht auf „Wieder
  öffnen“ in der Auswegzeile, wie bei „Doch selbst beantworten“.
- Mit der Bestätigung geht der Fokus auf ihren Primärknopf.
- Während `pending` sind der Weg und beide Knöpfe gesperrt. Während der
  eigene Lauf geht, sind „Abbrechen“ und `Esc` gesperrt: Eine abgeschickte
  Anfrage hält ein Abbrechen nicht mehr auf.
- **Ablehnung** (Owner-Entscheid, über ludwig-architekt: einmalige Wirkung,
  exportiert oder gesperrt, Booker-Lauf offen): Der Text kommt aus der App
  über `error`. Er steht als `Callout` (danger) in der Bestätigung über den
  Knöpfen, die Bestätigung bleibt offen, „Abbrechen“ führt zurück. Einen
  eigenen Sperrzustand braucht die Karte nicht. Wirft `onReopen`, zeigt
  `ActionButton` den Text am Knopf.
- **Ende:** Die Bestätigung schließt von selbst, sobald der Aufrufer die
  Frage nicht mehr als `answered` neu lädt. Der Fokus geht dann auf den
  Titel der Frage (`h3`/`h2` mit `tabIndex=-1`). Ihr Verlauf zeigt
  `answered → reopened`.
- **Trefferfläche:** Die Textknöpfe der Auswegzeilen waren 18,75 px hoch,
  bei allen Auswegen. Jetzt sind sie 24 px wie in `.v2ask__links`, und zwar
  alle, auch die alten. Die Zeilen werden dadurch um gut 5 px höher.
- **Verlauf in der Schrittform:** ist schon da. `shownHistory` blendet dort
  nur „gestellt“ aus, `HistoryBlock` steht, sobald mehr da ist. Nichts zu
  bauen, nur die Story.

## Umschalter Offen · Erledigt (F1101, nichts zu bauen)

`Segmented` mit `href`-Optionen im Slot `actions` von `RecordPager`:
`Offen n · Erledigt m`, `active` aus der URL. Offen und Erledigt sind
getrennte Mengen ohne Überschneidung, und jede hat ihre eigene Form
(antworten, lesen). Damit ist der Wechsel eine Sicht, kein Filter. Ein Link
„5 erledigt“ allein (Muster 0224) zeigte nicht, in welcher Menge man steht.
`Segmented` bekommt dafür ein zweites `@when`: „the two disjoint parts of one
queue (open · done) with their counts“.

## Stories

- `Reopen`: Karte, beantwortet, Lesemodus, mit „Wieder öffnen“. Der ganze
  Kreis lässt sich durchspielen: bestätigen, die Frage ist offen, erneut
  beantworten.
- `ReopenConfirm`: Bestätigung offen (per `play`).
- `ReopenError`: `onReopen` wirft, der Fehler steht am Knopf.
- `ReopenPending`: `pending` sperrt den Weg.
- `StepReopen`: Schrittform, beantwortet, derselbe Kreis.
- `ReopenedHistory`: Verlauf mit `raised → answered (Text) → reopened →
  answered (Text)`, in Karte und Schrittform.

## Abnahmekriterien

- [ ] „Wieder öffnen“ steht nur bei `answered` + `onReopen`, in beiden
      Varianten im Lesemodus, an der Stelle der Auswege
- [ ] Die Bestätigung steht in der Karte, kein Dialog. Der Satz ist
      wörtlich, die Knöpfe heißen „Wieder öffnen“ (primary sm) und
      „Abbrechen“. `Esc` bricht ab, und der Fokus wandert wie beschrieben
- [ ] `pending` sperrt beide Knöpfe, ein Fehler steht am Ort, die
      Bestätigung bleibt
- [ ] „Wieder geöffnet“ im Verlauf von Karte, Schrittform und Thread
- [ ] Ablehnung über `error`: Der Text steht in der Bestätigung, sie bleibt
      offen. Während des Laufs sind „Abbrechen“ und `Esc` gesperrt
- [ ] Trefferflächen ≥ 24 × 24 px, auch an den alten Auswegen. Kontrast
      gemessen, mobil 390 px ohne waagrechtes Scrollen
- [ ] `pnpm typecheck`, `pnpm build`, `check:*` grün

## Selbstmessung (Bauender, 2026-12-09)

- Weg „Wieder öffnen“: 86 × 24 px. „Abbrechen“: 72 × 24 px. Primärknopf:
  118 × 30 px.
- Klick: Der Fokus steht auf dem Primärknopf. `Esc` schließt, der Fokus geht
  zurück auf den Weg. Nach dem Lauf: Fokus auf `.v2clc__title`, Abzeichen
  „Offen“, Verlauf „Gefragt · Beantwortet · Wieder geöffnet“, die Antwort
  steht offen.
- Lauf: „Wird geöffnet …“ gesperrt, „Abbrechen“ gesperrt, `Esc` ohne Folge.
  Fehler mit `role="alert"`.
- Schrittform: Weg in `.v2ask__links` (24 px). Danach Fokus auf `.v2clc__q`,
  Verlauf „Beantwortet · Wieder geöffnet“.
- Thread: „Wieder geöffnet · Tom Krause · …“ zwischen den Antworten.
- 390 px: `ReopenConfirm`, `StepReopen` und `ReopenedHistory` ohne
  waagrechtes Scrollen.

## Abnahme

Fremde Abnahme, 2026-12-09. Gemessen in Storybook :6107 (Chromium über
Playwright, 1280 × 900, dazu 390 px und 640 px = 200 % Zoom). Vergleich
mit HEAD `e1afcd2` auf :6108 aus einer Scratch-Kopie. Den Ablehnungs- und
den Pager-Fall gibt es in keiner Story. Ich habe sie mit Probe-Stories
**nur in der Scratch-Kopie** gemessen (Stand dieses Diffs). Kopie und
Instanz sind entfernt. Screenshots liegen in
`/private/tmp/claude-501/s/320970995712/scratchpad/abn0285/`.

**Urteil: nicht abgenommen.** M1 bis M3 brechen den Kreis bzw. die
Tastaturbedienung. M4 bis M6 sind klein, gehören aber in dieselbe Runde.

### Kriterien

| # | Kriterium | Befund | Messwert |
|---|---|---|---|
| 1 | „Wieder öffnen“ nur bei `answered` + `onReopen`, beide Varianten, Lesemodus, an der Stelle der Auswege | erfüllt | Bedingung `mode === "read" && !isComment && c.state === "answered" && onReopen`. `reopen`: Zeile „Neu zu entscheiden? Wieder öffnen“, Weg 86,23 × 24, Icon 14 px, 8 px bis zum Text. `step-reopen`: in `.v2ask__links` unter „Ihre Antwort“, 86,23 × 24. `reopened-history` ohne `onReopen`: 0 Wege |
| 2 | Bestätigung in der Karte, kein Dialog, Satz wörtlich, Knöpfe, `Esc`, Fokus | **teilweise** (M1, M2, M3, M6) | `[role=dialog]` 0, `role="group"` „Frage wieder öffnen“. Satz zeichengleich mit der Owner-Vorgabe. Primär sm 117,98 × 30,20, „Abbrechen“ 72,11 × 24. Tab: Grundlage → Weitere Quellen → Weg (3 Schritte). Enter: Fokus auf dem Primärknopf, Ring 2 px `rgb(59,143,196)`, Abstand 2 px. Tab: „Abbrechen“. `Esc`: zu, Fokus zurück auf dem Weg (`:focus-visible`). Mausklick „Abbrechen“: Fokus auf dem Weg. Nach Erfolg: Fokus auf `h3.v2clc__title`, Abzeichen „Offen · Blockierend“ |
| 3 | `pending` sperrt beide Knöpfe, Fehler am Ort, Bestätigung bleibt | erfüllt (Fokus siehe M3) | `reopen-pending`: Weg `disabled`, `rgb(113,113,113)` 4,88:1, `not-allowed`, ein erzwungener Klick öffnet nichts. Code: Primär `disabled={pending}`, „Abbrechen“ `disabled={pending \|\| reopenRunning}`. `reopen-error`: im Lauf „Wird geöffnet …“ (152,52 × 30,20, `aria-busy`) und „Abbrechen“ gesperrt. Nach 800 ms `.v2act__err` mit `role="alert"`, 6,06:1, Bestätigung offen |
| 4 | „Wieder geöffnet“ in Karte, Schrittform und Thread | erfüllt | Karte: „Wieder geöffnet von S. Vogt · 09.12.2026, 09:40“ zwischen den beiden Antworten. Schritt: ebenso, ohne „Gefragt“. Thread: „Wieder geöffnet · Tom Krause · 09.12.2026, 09:40“ |
| 5 | Ablehnung über `error`: Text in der Bestätigung, sie bleibt offen; im Lauf „Abbrechen“ und `Esc` gesperrt | **teilweise** (M3, M4, M5) | Probe: Callout danger zwischen Satz und Knöpfen, 4,99:1. Die Bestätigung bleibt offen, „Abbrechen“ führt zurück. Im Lauf beide Knöpfe gesperrt, `Esc` ohne Folge. Der Text wird nicht angesagt, keine Story |
| 6 | Trefferflächen ≥ 24 × 24 auch an alten Auswegen, Kontrast, 390 px | erfüllt | Alte Auswege (`answering`, `deferred`, `deferred-with-undo`): 18,75 → 24,00 px. Zeilenabstand 12 px, Icon–Text 8 px und Icon-Mitte = Knopf-Mitte (0 px) wie vorher. Ring am alten Ausweg 8 px frei nach oben und unten, keine Überlappung. Karten +5,25 px je Auswegzeile. Kontraste siehe unten. 390 und 640 px: `scrollWidth = clientWidth` in `reopen`, `reopen-confirm`, `reopen-error`, `step-reopen`, `reopened-history` |
| 7 | `typecheck`, `build`, `check:*` grün | erfüllt, `build` nicht von mir | `typecheck` 0, `check:css` 0, `check:when` 0, `check:language` 0, `check:type` 0, `check:classes` 1 mit genau den vier bekannten Klassen (`v3clt__step`, `v3clt`, `v2tbl__foot`, `cy-page`). `build` läuft separat |

Kontraste auf Weiß, gemessen über die aufgelösten Tokens:

| Was | Wert |
|---|---|
| Satz-Callout (soft) | 6,17:1 |
| Fehler-Callout | 4,99:1 |
| Fehler am Knopf | 6,06:1 |
| Primärknopf, Text | 11,64:1 |
| Weg / „Abbrechen“ | 5,45:1 |
| Weg gesperrt | 4,88:1 |
| Einleitung der Zeile | 6,69:1 |
| Fokusring | 3,55:1 |

Hover: „Abbrechen“ wird unterstrichen. Der Primärknopf wechselt von
`rgb(26,58,92)` auf `rgb(34,74,115)`. Callout und Titel haben keinen Hover.

### Mängel

- **M1 Nach dem Kreis öffnet sich die Bestätigung von selbst wieder.**
  `reopenFor` wird nach einem erfolgreichen Lauf nie geleert. Ist die
  Frage wieder `answered`, gilt `reopening` erneut: Die Bestätigung steht
  offen, und der Fokus springt auf den Primärknopf.
  - Gemessen in `reopen`: Wieder öffnen → bestätigen → „Antwort speichern“
    → nach 900 ms `[role=group]` vorhanden, `activeElement` =
    „Wieder öffnen“ (primary). In `step-reopen` mit „Speichern und weiter“
    genauso.
  - Ein Enter öffnet die eben beantwortete Frage wieder. Der Kreis der
    Story `Reopen` endet also nicht. Das verletzt „Kontrolle bleibt beim
    Nutzer“.
  - Screenshots: `19-loop-confirm-reappears.png`,
    `20-step-loop-confirm-reappears.png`.
  - Abhilfe: `reopenFor` leeren, sobald die Frage `answered` verlässt,
    z. B. im bestehenden Effekt. Nicht im Erfolgszweig von `onReopen`
    leeren: Bei einer Ablehnung über `error` muss die Bestätigung offen
    bleiben.
- **M2 Die Bestätigung überlebt das Blättern und holt den Fokus vom Pager.**
  - Probe: zwei beantwortete Fragen unter derselben Karte, in Karte und
    Schrittform. Bestätigung auf R-0044 offen → blättern auf R-0045:
    zu, Fokus bleibt auf dem Pager. Zurückblättern: Bestätigung wieder
    offen, `activeElement` = Primärknopf.
  - Das widerspricht 0222 M6 („paging away must neither keep the mode for
    the way back …“) und der Pager-Regel (llcto 2026-10-26: ein Fokus auf
    dem Pager bleibt dort). Es widerspricht auch dem eigenen Kommentar
    „Per question like the note mode“: Der Notizmodus wird in `onNew`
    zurückgesetzt, dieser nicht.
  - F1101 ist genau dieser Fall (RecordPager, Offen · Erledigt).
  - Abhilfe: `useFocusOnNewRecord(…, () => { setAskingFor(null); setReopenFor(null); })`.
- **M3 Nach dem eigenen Lauf liegt der Fokus auf `body`, danach wirkt
  `Esc` nicht mehr.**
  - `reopen-error`: `activeElement` im Lauf und nach der Fehlermeldung =
    `BODY`. `Esc` danach: Die Bestätigung bleibt offen. In der Probe mit
    Ablehnung über `error` genauso.
  - Ursache: `Button` sperrt mit `disabled`, solange `loading` gilt. Der
    fokussierte Knopf verliert dabei den Fokus.
  - Die Spec sperrt `Esc` nur während des Laufs. Die Selbstmessung „`Esc`
    ohne Folge“ stimmt nur, weil der Fokus nicht mehr in der Gruppe ist.
    Ein Tab landet zwar auf „Abbrechen“ (Startpunkt bleibt), aber
    Vorlesehilfe und `Esc` haben keinen Ort.
  - Abhilfe: Nach dem Lauf, wenn die Bestätigung noch offen ist, den Fokus
    in die Bestätigung zurückholen (Primärknopf, sobald er frei ist).
    Grundsätzlich sollte `Button` bei `loading` mit `aria-disabled` statt
    `disabled` sperren. Das betrifft jedes `ActionButton` und gehört in
    einen eigenen Backlog-Punkt.
- **M4 Die Ablehnung über `error` wird nicht angesagt.**
  - Probe: `.v2note--danger` ohne `role`, kein Vorfahr mit
    `aria-live`/`role=alert|status`. Zusammen mit M3 hört eine Nutzerin
    der Vorlesehilfe nach „Wieder öffnen“ gar nichts.
  - Das verletzt die Bedienung-Linse (Statuswechsel per Live-Region) und
    WCAG 4.1.3. Der Fehler am Knopf (`role="alert"`, 0266) zeigt, wie es
    im Haus gemacht wird.
  - Abhilfe: den Callout in der Bestätigung in eine `role="alert"`-Hülle
    setzen oder in eine stehende Live-Region.
- **M5 Für den Ablehnungsweg des Owners gibt es keine Story.**
  - `ReopenError` zeigt nur den geworfenen Fehler am Knopf. Der
    danger-Callout in der Bestätigung ist in Storybook nirgends zu sehen.
  - Kriterium 5 war nur mit einer Probe prüfbar. CLAUDE.md §4.3 und
    Prüfliste §9 verlangen alle Zustände in der Story.
  - Abhilfe: Story `ReopenRejected` mit gesetztem `error` und einem
    realistischen Text nach T-Regel (Was · Ursache · nächster Schritt),
    z. B. für „schon an DATEV übergeben“.
- **M6 Sichtbarer Fokusring am Kartentitel nach dem Wieder öffnen per
  Tastatur.**
  - `h3.v2clc__title`: `:focus-visible` wahr, 2 px `rgb(59,143,196)`,
    Abstand 2 px, als Kasten 1214 × 20,9 px um die ganze Titelzeile
    (`05-reopened-focus-title.png`). Per Maus kein Ring.
  - In der Schrittform hat `.v2clc__q` dafür eine Hausregel
    (`v3.css` „a target, not a control — no ring around it“,
    `outline: none`). Derselbe Mechanismus sieht in einer Komponente also
    zweimal verschieden aus. Ein Ring an einer Überschrift wirkt außerdem
    wie ein Bedienelement.
  - Abhilfe: `.v2clc__title:focus` in die bestehende Regel
    `.v2clc__q:focus, .v3docreview__q:focus` aufnehmen.

### Hinweise

- **H1 Ohne Titel geht der Fokus verloren.** Mit `showTitle={false}`
  (Zeile, die aufklappt) liegt der Fokus nach erfolgreichem Wieder öffnen
  auf `body` (Probe). Der Kommentar nennt das. Heute reicht keine Zeile
  `onReopen` durch. Sobald eine es tut, braucht es ein Ziel.
- **H2 Ein alter `error` steht wieder da.** Nach „Abbrechen“ und erneutem
  Öffnen steht die alte Ablehnung sofort wieder in der Bestätigung (Probe).
  Ebenso stünde ein `error` aus einer anderen Handlung darin. Die Karte
  kann `error` nicht leeren. Das JSDoc von `onReopen` sollte dem Aufrufer
  sagen, dass er `error` beim nächsten Versuch leert.
- **H3 Der Fehler trennt „Abbrechen“ vom Primärknopf.** Der Fehler am Knopf
  steht zwischen den beiden. Bei 1280 px steht „Abbrechen“ hinter 607 px
  Fehlertext, bei 390 px in einer eigenen Zeile darunter. Das ist lesbar,
  aber „Abbrechen“ wirkt wie ein Teil des Fehlers. Das „Was“ ist nicht fett,
  weil `ActionButton` nur einen String annimmt. Beides gehört zu
  `ActionButton` und gilt nicht nur hier.
- **H4 Fehlertext der Story.** „Die Frage wurde nicht wieder geöffnet“
  wäre genauer als „Die Frage wurde nicht geöffnet“. Sonst erfüllt er T:
  Was · Ursache · nächster Schritt, „Sie“, kein Ausrufezeichen.
- **H5 Der Erfolg wird nicht angesagt.** Die Vorlesehilfe liest den Titel,
  nicht „Offen“ oder „Wieder geöffnet“. Das folgt dem Grundsatz von
  `ActionButton` (Erfolg zeigt sich im Ergebnis). Ein Satz in einer
  Live-Region wäre trotzdem zu erwägen.
- **H6 Laufknopf schlecht lesbar.** „Wird geöffnet …“ steht bei
  `opacity: .5` mit 2,79:1. Gesperrtes ist nach WCAG ausgenommen, das Haus
  verlangt aber „lesbar gesperrt“ (0065). Das ist ein Befund an `Button`,
  nicht an dieser Spec.
- **H7 Zwei Quellen.** „Wieder geöffnet“ steht in zwei lokalen Maps, in
  `EVENT_LABEL` der Karte und in `STEP` des Threads. Bei „Zurückgestellt“
  war das schon so. `RESOLVED_WORD` zeigt den Weg: eine exportierte
  Konstante. Auch die 24-px-Trefferfläche steht jetzt doppelt notiert:
  `24px` in `.v2ask__links .v2link`, `var(--space-6)` an den Auswegen.
- **H8 Eigenentscheide.**
  - „Neu zu entscheiden?“ passt in die Reihe der Einleitungen und wirft
    der alten Antwort nichts vor.
  - Das Icon `retry` („Einen Lauf oder Schritt wiederholen“) ist richtig.
    `undo` würde der Owner-Vorgabe widersprechen, dass die Wirkung nicht
    zurückgenommen wird. Es ist dasselbe Zeichen wie bei den Schleifen im
    Prozessbild.
  - „Wird geöffnet …“ folgt der Passivform von „Wird geprüft …“ und
    „Wird angelegt …“.
  - Schrittform: Die Zone „Ihre Antwort“ enthält im Lesemodus nur den Weg,
    die Antwort selbst steht oben im Verlauf. Das ist auffindbar, aber die
    Überschrift verspricht die Antwort. Zu erwägen: darunter die letzte
    Antwort zeigen.
- **H9 Dasselbe Wort an Weg und Primärknopf ist richtig.** „Wieder öffnen“
  folgt dem Muster „Beim Mandanten klären“ (Weg = Primärknopf). Der Weg
  verschwindet, sobald die Bestätigung offen ist (gemessen), es stehen also
  nie zwei gleiche Knöpfe zugleich da. Das Objekt fehlt im Knopf
  (Owner-Vorgabe), die Gruppe „Frage wieder öffnen“ liefert es für die
  Vorlesehilfe.
- **H10 `tabIndex={-1}` am Titel ist bei der Maus unauffällig.** Ein Klick
  fokussiert das `h3`, ohne Ring. Doppelklick markiert das Wort, Ziehen
  markiert Text wie in HEAD. Tab führt danach zu „Grundlage“. Keine
  Nebenwirkung gefunden.
- **H11 Offene Owner-Frage.** Nur `answered` lässt sich wieder öffnen, eine
  „anderweitig geklärte“ Frage nicht. Wenn „geht immer“ auch für
  irrtümlich geklärte Fragen gelten soll, ist das eine Frage an den Owner.

### Vier Linsen

- **Sprache:**
  - Satz wörtlich.
  - Knöpfe nach Owner-Vorgabe, „Sie“, kein Ausrufezeichen.
  - „Wieder öffnen“ und „Wieder geöffnet“ passen zum Wortschatz (Beleg
    „Wieder öffnen“, Prozessbild „× wieder geöffnet“).
  - Kleinigkeit siehe H4.
- **Bedienung:**
  - Weg, Enter, `Esc` und Abbrechen tragen.
  - Nach einem Lauf (M3) und beim Ansagen (M4) bricht es.
  - Trefferflächen und Kontraste erfüllt.
- **Logik:**
  - Bestätigung in der Karte statt Dialog, richtig nach I-Regel.
  - Der Zustand `reopenFor` hält zu lange (M1, M2).
- **Darstellung:**
  - Gleichförmig mit den anderen Auswegen. Die Höhe der alten Zeilen ist
    gemessen und gewollt, ohne Überlappung.
  - Ring am Titel uneinheitlich (M6).

**Vier-Wochen-Test:** bestanden. „Neu zu entscheiden? Wieder öffnen“ ist
ein Wort an der Stelle der Auswege, ohne Hotkey, Farbe oder Icon zu finden.

## Nachtrag 2026-12-09 — nach der Abnahme (M1–M6, H2, H4, H7, H11)

- **M1:** `reopenFor` wird geleert, sobald die Frage `answered` verlässt. Das
  geschieht im Fokus-Effekt, nicht im Erfolgszweig, damit eine Ablehnung die
  Bestätigung offen lässt. Gemessen in `reopen` per Tastatur: wieder
  öffnen, Enter, neu antworten. Die Bestätigung bleibt zu, der Weg „Neu zu
  entscheiden? Wieder öffnen“ steht wieder da, Verlauf „Gefragt · Beantwortet
  · Wieder geöffnet · Beantwortet“.
- **M2:** Der `onNew`-Rückruf von `useFocusOnNewRecord` leert auch
  `reopenFor`. Neue Story `StepDoneQueue` („Schritt: Erledigt blättern“).
  Sie zeigt die Zusammensetzung von F1101: `RecordPager` mit `Segmented`
  Offen · Erledigt in `actions`, die erledigten Fragen im Lesemodus mit
  „Wieder öffnen“. Gemessen: Bestätigung offen, vor- und zurückgeblättert,
  danach zu.
- **M3:** Nach dem eigenen Lauf holt ein Effekt den Fokus auf die
  Bestätigung (`tabIndex=-1`, ohne Ring), wenn er verloren ging. Gemessen
  in `reopen-refused` und `reopen-error`: Fokus auf `.v2clc__answer`, `Esc`
  schließt, der Fokus geht zurück auf den Weg.
- **M4:** Der Fehler-Callout steht in einer `role="alert"`-Hülle.
- **M5:** Neue Story `ReopenRefused` („Wieder öffnen · abgelehnt“): Die App
  lehnt über `error` ab, die Bestätigung bleibt offen.
- **M6:** `.v2clc__title:focus` gehört jetzt zur Regel ohne Ring, wie
  `.v2clc__q`. Gemessen: `outline: none` nach dem Wieder öffnen.
- **H2:** Das JSDoc von `onReopen` sagt, dass der Aufrufer `error` beim
  nächsten Aufruf leert. Die Story macht es vor.
- **H4:** In der Story heißt es „nicht wieder geöffnet“.
- **H7:** `REOPENED_WORD` in `Clarification.tsx` (wie `RESOLVED_WORD`) ist
  die eine Quelle für Karte und Thread. Die 24 px stehen als `24px` wie bei
  `.v2ask__links`.
- **H11:** Ist keine Frage an den Owner. Die Achse `clarification` kennt nur
  `open`, `deferred` und `answered`. Eine anderweitig geklärte Frage ist
  `answered` und bekommt den Weg, „geht immer“ gilt also schon.
- **Bleiben Hinweis:**
  - H1: ohne Titel kein Fokusziel.
  - H3 und H6: `ActionButton`/`Button`, eigener Punkt.
  - H5: Der Erfolg wird nicht angesagt. Der Fokus auf dem Titel liest die
    Frage vor.
  - H8: „Ihre Antwort“ über dem Weg in der Schrittform. Das geht als Frage
    an ludwig-architekt, weil F1101 genau diese Ansicht zeigt.
  - Neu, schon vorher so: Nach dem Speichern einer Antwort in der Karte
    fällt der Fokus auf `body`, weil der Antwortbereich verschwindet. Das
    gilt für jedes Antworten in der Karte, nicht nur nach dem Wieder
    öffnen.

- [ ] M1–M6 gemessen wie oben
- [ ] `StepDoneQueue` bei 1280 und 390 px; die Pager-Regel gilt: Der Fokus
      bleibt auf dem Pager, solange der Pfeil steht
- [ ] Befehle grün

### Abnahme des Nachtrags (2026-12-09)

Fremde Abnahme, gemessen in Storybook :6107 (1280 × 900, 390 px, 640 px).
Probe-Stories brauchte ich nicht mehr. Screenshots (`n01`–`n07`) liegen in
`/private/tmp/claude-501/s/320970995712/scratchpad/abn0285/`.

**Urteil: nicht abgenommen.** M1 bis M6 sind behoben und gemessen. Die neue
Zusammensetzung von F1101 in `StepDoneQueue` hat drei Mängel (N1 bis N3).
Alle drei sind klein.

#### Kriterien des Nachtrags

| # | Kriterium | Befund | Messwert |
|---|---|---|---|
| 1 | M1–M6 gemessen wie beschrieben | erfüllt | siehe die Zeilen M1–M6 unten |
| 2 | `StepDoneQueue` bei 1280 und 390 px; der Fokus bleibt auf dem Pager, solange der Pfeil steht | **teilweise** (N1, N2) | 1280 und 390 px mit den Story-Zahlen ohne Querlauf. Mit realistischen Zahlen bei 390 px Querlauf (N2). Die Pfeil-Regel lässt sich in der Story nicht zeigen: Bei zwei Datensätzen landet jeder Schritt am Rand. Nachweis über Code und `StepPaging` |
| 3 | Befehle grün | erfüllt, `build` nicht von mir | `typecheck` 0, `check:css` 0, `check:when` 0, `check:language` 0, `check:type` 0. `check:classes` 1 mit genau den vier bekannten Klassen |

| Alter Mangel | Befund | Messwert |
|---|---|---|
| M1 | behoben | Kreis per Tastatur. Karte (`reopen`): 3 Tab bis zum Weg, Enter, Enter, Fokus auf `h3.v2clc__title`, 5 Tab bis „Antwort speichern“, Enter. Nach 1,0 s und 2,5 s keine Bestätigung offen, der Weg „Neu zu entscheiden? Wieder öffnen“ steht wieder, Verlauf „Gefragt · Beantwortet · Wieder geöffnet · Beantwortet“. Ein zweites Wieder öffnen geht. Schritt (`step-reopen`): ebenso mit „Speichern und weiter“, Verlauf „Beantwortet · Wieder geöffnet · Beantwortet“. Von selbst öffnet sich nichts |
| M2 | behoben | `step-done-queue`: Bestätigung auf R-0044 offen, mit „Nächster Datensatz“ (Enter) blättern: R-0045, Bestätigung zu. Bestätigung auf R-0045 offen, mit „Vorheriger Datensatz“ zurück: R-0044, zu. Erneut vor: zu. Am Rand wird der Pfeil zum `aria-disabled`-Span, der Fokus geht verloren und landet auf `h2.v2clc__q`, regelgerecht. Den mittleren Datensatz prüfe ich im Code, siehe unten |
| M3 | behoben | `reopen-refused` und `reopen-error`: Im Lauf liegt der Fokus auf `BODY` (gewollt, `Esc` gesperrt). Nach dem Lauf liegt er auf `div.v2clc__answer`, `role="group"`, Name „Frage wieder öffnen“, `tabindex="-1"`, `outline: none` (trotz `:focus-visible`). Tab führt auf den Primärknopf, mit Ring. Shift+Tab vom Primärknopf führt auf „Weitere Quellen“, die Gruppe ist kein Tab-Halt. Erneuter Lauf: Fokus wieder auf der Gruppe. `Esc` schließt, der Fokus geht auf den Weg, mit Ring |
| M4 | behoben | Vor dem Lauf gibt es 0 `[role=alert]` in der Gruppe. Ein MutationObserver sieht den Alert erst nach dem Lauf, eingefügt mit Inhalt (nicht leer, dann gefüllt). Beim zweiten Versuch wird er entfernt und neu eingefügt, also erneut angesagt. Barrierebaum: `group "Frage wieder öffnen"` → Text · `alert "Die Frage wurde nicht wieder geöffnet: Ludwig bucht den Sachverhalt gerade. …"` · `button "Wieder öffnen"` · `button "Abbrechen"`. Eine echte Vorlesehilfe habe ich nicht laufen lassen (H-N2) |
| M5 | behoben | `reopen-refused` zeigt den danger-Callout in der Bestätigung, die Bestätigung bleibt offen |
| M6 | behoben | Nach dem Wieder öffnen per Tastatur hat `h3.v2clc__title` `outline: none`, `.v2clc__q` ebenso |
| H2, H4, H7 | erledigt | JSDoc nennt das Leeren von `error`. Story-Text „nicht wieder geöffnet“. `REOPENED_WORD` ist in Karte und Thread die eine Quelle, 24 px als `24px` |
| H11 | richtig gestellt | `CLARIFICATION_STATUS` kennt `open`, `deferred`, `answered`, und `answered` heißt „Beantwortet oder anderweitig geklärt“. Die Frage an den Owner entfällt |

**M2 am mittleren Datensatz.** In der Story geht das nicht, darum zweifach
geprüft:
- Code: `primitives/focus.ts` ist unverändert (0 Diff-Zeilen). `onNew`
  leert `askingFor` und `reopenFor` vor der Fokusentscheidung. Steht der
  Fokus auf dem Pfeil, also außerhalb von `articleRef`, bleibt er dort.
  Der Reopen-Effekt bewegt nach dem Blättern nichts, weil
  `wasReopenFor.current` die alte ID trägt und nicht `c.id`.
- `StepPaging` (drei Fragen, gleicher `onNew`-Pfad): Q1 Notizmodus mit Text
  → Enter auf „Nächster Datensatz“ → Q2. Notiz zu, Fokus bleibt auf dem
  Pfeil. → Q3 (Rand): Fokus auf `h2`. Enter auf „Vorheriger Datensatz“ →
  Q2: Fokus bleibt auf dem Pfeil. → Q1 (Rand): `h2`, Notiz zu.

**Regressionen.**
- `StepPaging` verhält sich wie in 0222 M6 (siehe oben). `StepAskClient`
  blättert nicht, der geänderte `onNew` berührt es nicht.
- `.v2clc__answer[tabindex="-1"]:focus` trifft nur die Bestätigung. Die
  beiden anderen `.v2clc__answer` (Antwort, Notiz) haben kein `tabindex`,
  und sonst nutzt niemand die Klasse. `dist/ludwig.css` trägt die Regel
  einmal.

**F1101 in `step-done-queue`.**
- 1280 px: `Segmented` steht im Slot `actions` 24 px hinter dem
  Vorwärtspfeil (0224: abgesetzt durch Raum). Die Pager-Leiste wird
  36,75 px hoch statt 28.
- Trefferflächen: Pfeile 28 × 28, „Offen 3“ 69,66 × 30,75, „Erledigt 2“
  82,79 × 30,75.
- Tab-Reihenfolge: Pfeil → Offen → Erledigt → Grundlage → Wieder öffnen.
- Die Story setzt die Segmente als Knöpfe mit `aria-pressed`
  (Erledigt=`true`), nicht als `href` mit `aria-current`. Im Code setzt die
  `href`-Variante `aria-current="true"`/`"false"`.

#### Mängel

- **N1 `StepDoneQueue` zeigt F1101 nicht so, wie die Spec es beschreibt.**
  - Laut Spec („Umschalter Offen · Erledigt“) sind es `href`-Optionen,
    `active` kommt aus der URL. Die Story nutzt `onPick`-Knöpfe mit
    `aria-pressed`. `aria-current` und die URL sind so nicht prüfbar.
  - „Offen“ schaltet nur die Pille um. Nach dem Klick bleiben R-0045,
    „Frage 2 von 2“ und sogar die offene Bestätigung stehen
    (`n06-done-queue-offen-picked.png`). Eine Sicht zeigt also nicht ihre
    Menge.
  - Nur zwei Datensätze: Die Pager-Regel des Nachtrags lässt sich so nicht
    vorführen. `StepPaging` hat genau dafür eine dritte Frage.
  - `onReopen={async () => {}}`: „Wieder öffnen“ in der Bestätigung tut
    nichts, die Bestätigung bleibt offen.
  - Abhilfe:
    - `href`-Optionen mit Hash-Zustand nach dem Muster `useHash`
      (`showcase/account`).
    - Unter „Offen“ die offenen Fragen im Antwortmodus zeigen.
    - Drei erledigte Fragen.
    - `onReopen`, das die Frage in den offenen Teil verschiebt, wie
      `Reopenable`.
- **N2 Bei 390 px läuft die Pager-Leiste mit realistischen Zahlen über.**
  - `.v2pager` ist `inline-flex`, `flex-shrink: 0`, ohne Umbruch. Mit
    Story-Zahlen passt es: Segment rechts bei 355, Rahmen bei 374.
  - Mit „Frage 1 von 24“, Offen 24, Erledigt 86 ragt es 5 px über die
    Kartenkante (379 gegen 374).
  - Mit „Frage 12 von 117“, Offen 117, Erledigt 245 ist `scrollWidth`
    411 bei 390. Mit Erledigt 1.204 ist es 423, „Erledigt 1.2…“ ist
    abgeschnitten (`n07-done-queue-390-large-counts.png`).
  - Das verletzt L1: unter 640 px kein Querlauf, nichts fällt weg.
  - Abhilfe: unter 640 px darf `.v2pager` umbrechen, `actions` in eine
    eigene Zeile, `margin-left: 0`. Das ist eine Regel nur für schmale
    Breiten, am Desktop ändert sich nichts. Sie gilt für jeden
    `actions`-Inhalt (auch 0224).
- **N3 `Segmented` erfüllt in dieser Lage Kontrast und Hover nicht.**
  - Die Zählzahl hat `opacity: .6`: inaktiv 2,61:1, aktiv 3,61:1. Das ist
    Text unter 4,5:1.
  - Das inaktive Segment antwortet nicht auf Hover: `background`, `color`
    und `text-decoration` bleiben gleich (`.v2seg__btn:hover` fehlt im Set).
  - Die Spur (`--color-bg-soft`) liegt auf dem App-Grund `--color-bg-soft`,
    also 1,00:1. Die aktive Pille hebt sich mit 1,08:1 ab. „Offen 3“ wirkt
    wie Text, nicht wie ein Bedienelement.
  - Das steckte schon im Primitive. 0285 empfiehlt es aber per `@when` und
    Story als Lösung für F1101, und dort steht es auf `bg-soft`.
  - Die Abhilfe ist ein Systementscheid über vier Orte (LogBrowser,
    StatusInfoDialog, PeriodField, Pager). Für 0285 genügt: eigenen
    Backlog-Punkt für `Segmented` anlegen (Zählzahl als Farbe mit
    ≥ 4,5:1 statt `opacity`, Hover, Spur auf `bg-soft` sichtbar), hier
    verlinken, und F1101 wartet darauf.

#### Hinweise

- **H-N1 Fokus nach dem Speichern.** Nach dem Speichern einer Antwort in der
  Karte fällt der Fokus auf `body` (gemessen, Nachtrag nennt es). Das gilt
  für jedes Antworten in der Karte und gehört in einen eigenen Punkt.
- **H-N2 Echte Vorlesehilfe fehlt.** Alert und Fokus auf die Gruppe kommen
  im selben Takt. Ob VoiceOver oder NVDA beides vollständig sprechen
  (Gruppenname, dann Alert), ist nicht mit einer echten Vorlesehilfe
  geprüft. Der Barrierebaum stimmt.
- **H-N3 `aria-current` der `href`-Variante.** Sie setzt `"true"`. Für
  Sichten unter eigener URL wäre `"page"` genauer. Beides ist gültig.
- **H-N4 Wort des Ablehnungstexts.** „Öffnen Sie die Frage nach dem Lauf
  erneut“ passt (Was · Ursache · nächster Schritt, „Sie“).
  „wieder öffnen“ statt „erneut öffnen“ hielte das Wort des Knopfs.

### Nach der Abnahme des Nachtrags (2026-12-09, Bauender) — N1–N3

- **H8 entschieden** (ludwig-architekt, 2026-12-09): a), so lassen. Der
  Verlauf steht in der Schrittform direkt darüber. Eine doppelte Antwort
  wäre schlechter, eine andere Überschrift wäre ein neues Wort. Sieht der
  Owner es auf Staging anders, kommt es als eigene Änderung.
- **N1:** `StepDoneQueue` neu gebaut:
  - Teil und Platz stehen im Hash (`#part=done&i=1`), weil das iframe bei
    `?` neu lädt. `Segmented` hat `href`-Optionen, der Pager
    `prevHref`/`nextHref`.
  - „Offen“ blättert die offenen Fragen (`mode="answer"`), „Erledigt“
    drei beantwortete (`mode="read"`) mit wirksamem „Wieder öffnen“.
  - Eine wieder geöffnete Frage verlässt den Teil „Erledigt“, die nächste
    rückt nach, und die Zahlen ändern sich.
  - Gemessen:
    - Vom mittleren Datensatz geblättert, bleibt der Fokus auf dem Pfeil,
      und die Bestätigung schließt.
    - Nach dem Wieder öffnen: „Frage 2 von 2“, Offen 3, Erledigt 2.
    - „Offen“ setzt `aria-current="true"` am Segment.
- **N2:** Unter 640 px bricht `.v2pager` um, `actions` stehen in einer
  eigenen Zeile. Am Desktop bleibt alles gleich. Gemessen bei 390 px mit
  „Frage 12 von 117“, Offen 117 und Erledigt 1.204: Seite 390 breit, Leiste
  bis 374 px, nichts abgeschnitten.
- **N3**, an `Segmented` selbst, damit an allen Orten (Systementscheid
  2026-12-09, Kontrast und Hover sind Hausregeln, kein neues Wort, kein
  neuer Token):
  - Die Zählzahl ist nicht mehr bei Deckkraft .6, sondern in der Farbe des
    Labels und abgesetzt durch Gewicht 400. Inaktiv `#5C5C5C` auf der
    Spur, aktiv `#1A3A5C` auf Weiß.
  - Das inaktive Segment wechselt beim Hover auf Textfarbe, wie `.v2tab`.
  - Die Spur hat einen Rand `--color-border` und bleibt so auch auf grauem
    App-Grund sichtbar. Innenabstand 2 px plus 1 px Rand, die Höhe bleibt
    36,8 px.

- [ ] `StepDoneQueue`: Hash, Links, Teile, Wieder öffnen und Pager-Regel
      wie beschrieben
- [ ] 390 px mit realistischen Zahlen ohne Überlauf, am Desktop
      unverändert
- [ ] `Segmented`: Zählzahl ≥ 4,5:1, Hover am inaktiven Segment, Spur auf
      grauem Grund sichtbar. Keine Regression an den anderen Orten
      (`LogBrowser`, `StatusInfoDialog`, `PeriodField`, `AccountDrawer`,
      `InvoiceLineList`)
- [ ] Befehle grün

### Abnahme der dritten Runde (2026-12-09)

Fremde Abnahme, gemessen in Storybook :6107 (Arbeitsbaum) gegen :6108
(HEAD `e1afcd2`, Scratch-Worktree), bei 1280 × 900, 640 und 390 px.
Screenshots `r01`–`r09` liegen in
`/private/tmp/claude-501/s/320970995712/scratchpad/abn0285/`.

**Urteil: nicht abgenommen.** N1 bis N3 sind behoben und gemessen. N3 bringt
aber eine Regression im Telefon-Menü der AppShell (R1). Die Abhilfe ist
eine Regel in `app-chrome.css`.

#### Kriterien der dritten Runde

| # | Kriterium | Befund | Messwert |
|---|---|---|---|
| 1 | `StepDoneQueue`: Hash, Links, Teile, Wieder öffnen, Pager-Regel | erfüllt | siehe „N1“ unten |
| 2 | 390 px mit realistischen Zahlen ohne Überlauf, am Desktop unverändert | erfüllt | siehe „N2“ unten |
| 3 | `Segmented`: Zählzahl ≥ 4,5:1, Hover, Spur auf grauem Grund, keine Regression an den anderen Orten | **teilweise** (R1) | An den fünf genannten Orten und am Showcase erfüllt. An der AppShell `Phone` nicht, siehe R1 |
| 4 | Befehle grün | erfüllt, `build` nicht von mir | `typecheck` 0, `check:css` 0, `check:when` 0, `check:language` 0, `check:type` 0, `check:contrast` 0. `check:classes` 1 mit genau den vier bekannten Klassen. `dist/ludwig.css` trägt Rand und Hover |

**N1 `step-done-queue` (1280 px, alles per Tastatur).**
- Start `#part=done&i=0`, „Frage 1 von 3“. Die Segmente sind Links:
  „Offen 2“ mit `aria-current="false"`, „Erledigt 3“ mit `"true"`. Die
  Pfeile sind ein `aria-disabled`-Span und `A` auf `#part=done&i=1`.
- Pager-Regel am mittleren Datensatz: Bestätigung offen, Enter auf
  „Nächster Datensatz“, dann `i=1`. Die Bestätigung schließt, der Fokus
  bleibt auf dem Pfeil. Weiter zum Rand (`i=2` bzw. `i=0`): Der Fokus geht
  auf `h2.v2clc__q`, die Bestätigung ist zu.
- Wieder öffnen an R-0045 (Mitte): Danach R-0046, „Frage 2 von 2“,
  Offen 3, Erledigt 2, Fokus auf `h2`.
- Wechsel auf „Offen“: `#part=open&i=0`, `aria-current` wechselt, Modus
  `answer`. Reihenfolge R-0047, R-0048, R-0045, also die wieder geöffnete
  am Ende. Der Fokus bleibt auf dem Segment-Link.
- R-0045 beantwortet (`i=2`): Offen 2, Erledigt 3, „Frage 2 von 2“
  (R-0048), Fokus auf `h2`. Alle beantwortet: Offen 0, Erledigt 5, Leertext
  „Alle 5 Fragen sind beantwortet.“

**N2 Pager unter 640 px.**
- `step-done-queue` mit „Frage 12 von 117“, Offen 117, Erledigt 1.204 (per
  DOM eingesetzt):
  - 390 px: `scrollWidth` 390, die Leiste reicht von 16 bis 374 und ist
    72,75 px hoch (zwei Zeilen). `Segmented` steht in Zeile 2 von 16 bis 221,
    Segmente 85,88 und 110,48 × 30,75. Nichts ist abgeschnitten.
  - 640 und 1280 px: eine Zeile, 36,75 px, kein Überlauf.
- Desktop 1280 px gegen HEAD pixelgleich (Screenshot-Puffer gleich):
  RecordPager `Filled`, `WithActions`, `InUse`, `BackOnly` und
  `StepPaging`. `StepPaging` wich im ersten Lauf einmal ab. Zwei weitere
  Läufe je Port waren gleich, ebenso alle 104 Blatt-Geometrien. Die
  Abweichung war also ein Timing-Ausreißer.
- Pager ohne `actions` bei 390 px gegen HEAD pixelgleich: `Filled`,
  `InUse`, `BackOnly`, `StepPaging`. Nur der berechnete `flex-wrap` ist
  anders.
- Mit `actions` bei 390 px gewollt anders: Bei `WithActions` stehen die
  Actions in eigener Zeile, auch wo sie vorher passten. Die Leiste wächst
  von 28 auf 60 px, „Zurück + Actions“ von 24 auf 51,4 px. Das ist
  gleichförmig und folgt der Regel „eine Spalte“.

**N3 `Segmented`, HEAD → jetzt.**

| Ort (Story) | Grund | Höhe vorher → jetzt | Zählzahl inaktiv · aktiv | Hover inaktiv | Rand gegen Grund |
|---|---|---|---|---|---|
| Segmented `WithCounts` | App-Grund `#F4F6F8` | 37,38 → 37,38 | 2,61 · 3,61 → **6,17 · 11,64** | keiner → `#5C5C5C`→`#2D2D2D` | Spur 1,00:1 → Rand 1,20:1 |
| LogBrowser `Filled` | Weiß | 37,38 → 37,38 | 2,61 · 3,61 → **6,17 · 11,64** | keiner → ja | 1,30:1 |
| StatusInfoDialog `Entry` | Weiß | 37,38 → 37,38 | ohne Zahl | keiner → ja | 1,30:1 |
| PeriodField `Filled` | Weiß | 37,38 → 37,38 | ohne Zahl | keiner → ja | 1,30:1 |
| AccountDrawer `Opened` | `#FAFBFC` | 36,75 → 36,75 | ohne Zahl | keiner → ja | 1,26:1 |
| InvoiceLineList `AllExpanded` | `#FAFBFC` | 37,38 → 37,38 | ohne Zahl | keiner → ja | 1,26:1 |
| Belegliste `Filter` (DocumentListFilters, nach „Filter“) | Weiß | 37,38 → 37,38 | ohne Zahl | keiner → ja | 1,30:1 |
| AgentRun `InUse` | App-Grund | 37,38 → 37,38 | ohne Zahl | keiner → ja | 1,20:1, siehe H-R1 |
| AppShell `Phone`, Menü offen | Seitenleiste dunkel | 128 → **130** | ohne Zahl | **R1** | **R1** |

- Die Breite der Segmente mit Zählzahl ändert sich um +0,02 bis +0,12 px
  (Ziffern `tnum`), die Höhe nirgends.
- Hover-Text auf der Spur hat 12,71:1. Das aktive Segment antwortet nicht
  auf Hover, richtig, denn es löst nichts aus.
- Der Rand auf Grau mit 1,20:1 ist sichtbar (r07-segmented-now). Er liegt
  unter 3:1. Das Bedienelement erkennt man an den Wörtern und der aktiven
  Pille, die Spurgrenze trägt keine Information. 1.4.11 verlangt hier
  nichts.
- **Ist der Rand auf Weiß zu schwer? Nein.**
  - Auf Weiß 1,30:1, auf dem Drawer-Grund 1,26:1. Das ist derselbe Token
    wie der Kartenrand (`.v2card`, `--color-border`). Eingabefelder sind mit
    3,45:1 deutlich kräftiger.
  - In den Screenshots r07-logbrowser, -periodfield, -accountdrawer und
    -documentlistfilters liest er sich als leise Kante, nicht als zweite
    Karte.
  - `--color-border-subtle` wäre auf Weiß 1,15:1, auf Grau aber praktisch
    unsichtbar, und damit hätte der Rand seinen Zweck verloren. Eine Regel
    je Grund wäre eine zweite Form.
  - Empfehlung: so lassen.

#### Mängel der dritten Runde

**R1 Telefon-Menü: dunkle Schrift auf dunkler Leiste beim Hover und ein
heller Rahmen (Regression aus N3).**
- Wo: AppShell `Phone` (`v3-primitives-rahmen-appshell--phone`), 390 px,
  „Menü“ offen, Umschalter „Bereich“ in `.sb__phone`. In der App ist das
  der Bereichswechsel am Handy.
- Gemessen, HEAD → jetzt:
  - Hover auf „Kundenbetreuung“: Textfarbe `rgb(255,255,255)` → **`rgb(45,45,45)`**
    auf der Hover-Fläche `rgb(33,58,84)`, also **1,18:1** (vorher 11,68:1).
    Das Wort verschwindet unter dem Zeiger (r08-phone-sidebar-now).
  - Rahmen: `0px` → `1px solid rgb(221,226,232)` auf der Seitenleiste
    `rgb(19,46,72)`, 10,66:1. Ein heller Kasten um eine Navigationsliste,
    die sonst keinen Rand hat.
  - Die Liste wird 128 → 130 px hoch, die Einträge 268 → 266 px breit.
- Ursache:
  - `.sb__phone .v2seg` in `app-chrome.css` setzt `padding` und
    `background` zurück, den neuen `border` aber nicht.
  - `.v2seg__btn:not(.is-active):hover` (0,3,0) steht in `v3.css`, das nach
    `app-chrome.css` lädt. Es schlägt damit `.sb__phone .v2seg__btn:hover`
    (0,3,0).
- Abhilfe, im Telefon-Block von `app-chrome.css`:
  - `.sb__phone .v2seg` bekommt `border: 0;`.
  - Die Hover-Regel wird `.sb__phone .v2seg__btn:not(.is-active):hover`
    (0,4,0).
  - Nachmessen: Hover-Text ≥ 4,5:1 auf der Hover-Fläche, Höhe wieder 128.

#### Hinweise der dritten Runde

- **H-R1 Gestreckte Spur wird sichtbar.**
  - In AgentRun `InUse` steht `Segmented` als Kind eines Grids und wird auf
    1248 px gestreckt.
  - Vorher war die Spur auf dem App-Grund unsichtbar. Jetzt steht ein
    umrandeter Balken über die volle Breite, mit rund 850 px Leere rechts
    (r09-agentrun-now).
  - Das betrifft nur die Story, aber jeder Grid- oder Stretch-Elternteil
    zeigt es künftig.
  - Abhilfe: `justify-self: start` an `.v2seg` selbst. Dann wird
    `.v3pfld .v2seg { justify-self: start; }` überflüssig.
- **H-R2 Wohin ist die Frage?**
  - Nach dem Wieder öffnen in „Erledigt“ verschwindet die Frage. Rückmeldung
    geben nur der Zähler (`aria-live`, „Frage 2 von 2“) und die Zahl
    „Offen 3“.
  - Ein Satz wie „Steht jetzt unter Offen“ wäre neuer Text, darum hier nur
    als Frage an die Integration.
  - In „Offen“ steht sie am Ende der Liste, das ist richtig: Sie ist die
    jüngste.
- **H-R3 Hash nach dem Klemmen.** Nach der Antwort auf die letzte offene
  Frage bleibt `#part=open&i=2` stehen, angezeigt wird „2 von 2“. Das ist
  harmlos. `replaceState` mit dem geklemmten Index hielte die URL wahr.
- **H-R4 Fokus im Leerzustand.** Nach der letzten Antwort in „Offen“ liegt
  der Fokus auf `body`. Der Leertext ist kein Ziel. Das gehört zu H-N1 (Fokus
  nach dem Speichern).

#### Vier Linsen, dritte Runde

- **Sprache:** Keine neuen Wörter. Die Leertexte nennen die Zahl
  („Alle 5 Fragen sind beantwortet.“). Der CSS-Kommentar ist englisch.
- **Bedienung:**
  - Hash, Links und `aria-current` sind richtig, die Pager-Regel ist am
    mittleren Datensatz gemessen.
  - Der Hover fehlt nicht mehr, ist im Telefon-Menü aber unlesbar (R1).
  - Bei 390 px läuft nichts quer.
- **Logik:** Die Teile sind MECE (offen / beantwortet). Die Zahlen ziehen
  bei beiden Übergängen nach.
- **Darstellung:**
  - Die Zählzahl hat jetzt 6,17:1 bzw. 11,64:1.
  - Die Spur ist auf Grau sichtbar, die Höhe ist an den acht hellen Orten gleich.
  - Am Desktop ist alles pixelgleich.
  - Der Rahmen im dunklen Menü ist fremd (R1).

### Nach der dritten Runde (2026-12-09, Bauender) — R1, H-R1

- **R1:** Im Telefon-Block von `app-chrome.css` setzt `.sb__phone .v2seg`
  jetzt `border: 0`. Die Hover-Regel gilt zusätzlich als
  `.sb__phone .v2seg__btn:not(.is-active):hover` (0,4,0) und schlägt damit
  die helle Regel aus `v3.css`.
  - Gemessen in AppShell `Phone` bei 390 px, Menü offen: Rand 0 px, Liste
    128 px hoch wie in HEAD.
  - Hover am inaktiven Eintrag: Weiß auf `rgba(255,255,255,.06)` über
    dunklem Grund.
  - `check:contrast` grün.
- **H-R1:** `justify-self: start` steht an `.v2seg` selbst. Die Regel für
  `.v3pfld` ist entfallen. Gemessen: AgentRun `InUse` 396 statt 1248 px
  breit, PeriodField 150 px wie vorher.
- **Bleiben Hinweis:**
  - H-R2: Wohin die wieder geöffnete Frage wandert, ist eine Frage an die
    Integration F1101.
  - H-R3: Der Hash bleibt nach der letzten Antwort stehen, nur in der
    Story.
  - H-R4 und H-N1: Nach dem Speichern einer Antwort liegt der Fokus auf
    `body`. Das war schon vorher so und ist ein eigener Punkt.

