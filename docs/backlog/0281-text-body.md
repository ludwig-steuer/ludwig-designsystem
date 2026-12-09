# 0281 · TextBody: fremder Text mit Markdown-Schalter, Verweisen und Lesebreite

| | |
|---|---|
| Status | fertig: gebaut 2026-12-09, fremd abgenommen 2026-12-09 in drei Runden (erst M1/M2, dann M3, zuletzt 0 M) |
| Stufe | `primitives/TextBody` (neu, eigene Datei; `TextRefs` und `linkRefs` in `primitives/Markdown.tsx`) · `primitives/Markdown` und `primitives/LongText` erweitert (`refs`) · Durchreichen in `patterns/Provenance` (`ProvenanceRows`, `ProvenanceNote`), `entities/journal-entry` (`AiBookingNotes`, `AiBookingNotesBody`, `BookingReview`, `JournalEntryFacts`), `entities/clarification/ClarificationCard` |
| Klassen-Test | ja: fremden Text mit Verweisen auf Datensätze zeigt auch eine Versicherungs-App |
| Quelle | Owner-Auftrag 2026-12-09 über ludwig-architekt: „einen View-Component, der einschaltbar Markdown erlaubt (per Parameter) und per Regex die Drawer verlinkt … eine Option, um Text auf die maximal lesbare Breite kürzen zu lassen“. Owner-Entscheid P77 (2026-12-08): Begründung ohne Markdown, die Oberfläche verlinkt die Schlüssel |
| Ersetzt | `Markdown`/`LongText`/`<p>` an den Stellen unten. Die App reicht Muster und Ziel durch und öffnet `?ref=…` als Leiste (App-Spec von ludwig-architekt) |
| Regel (spec-schreiben §3) | 2+3: erweitern, dann **ein** neuer Eingang. `Markdown` und `LongText` lernen Verweise (`refs`). `TextBody` wählt zwischen beiden und trägt Lesebreite. Eine dritte Darstellung für fremden Text entsteht nicht |
| Spec von / am | Claude, 2026-12-09 |

## Ziel

Agenten, Module und Kanzlei schreiben Texte, in denen Schlüssel stehen:
„Buchung zweimal beanstandet: SV-2026-0686/E3 … Satz SV-2026-0686/E1 …“.
Heute sind das tote Zeichen. Wer nachsehen will, sucht von Hand. Ab jetzt
ist jeder Schlüssel ein Link, und die App öffnet ihn als Leiste neben der
Arbeit. Wo der Text Markdown sein darf, steht eine Tabelle als Tabelle da.
Wo er es nicht darf (Begründung, P77), bleibt er reiner Text. Absätze und
Zeilenumbrüche bleiben dabei erhalten. Auf Wunsch bricht der Text bei der
Lesebreite um.

## Einordnung

- **Wiederverwenden:** `Markdown` („Text someone else wrote“) zeichnet
  Markdown sicher, nur mit React-Elementen. `LongText` faltet reinen Text nach
  Zeichen. Keiner kennt Verweise, und keiner kennt einen Schalter zwischen
  beiden Modi.
- **Erweitert:** Beide bekommen `refs?: TextRefs`. Der Verweis wird im
  Tokenizer von `Markdown` gesetzt, nur in Text-, Fett- und Kursiv-Tokens. In
  Code-Spannen, in fertigen Markdown-Links und in Codeblöcken wird nichts
  verlinkt. `LongText` verlinkt im aufgeklappten Text. Der Anriss im
  `<summary>` bleibt Text, weil ein Link in einem `summary` beim Klicken
  zugleich klappt.
- **Neu, weil:** Der Auftrag will einen Baustein mit Schalter. `TextBody` ist
  dieser Eingang: `markdown` → `Markdown`, sonst reiner Text mit `pre-line`,
  bei `max` über `LongText`. Er hat eine eigene Datei: `Markdown`
  und `LongText` teilen sich `linkRefs` aus `Markdown.tsx`, und ein
  `TextBody` darin wäre ein Ringimport.
- **`safeHref`:** Erlaubt waren `http(s)://`, `mailto:`, `/` und `#`. Neu
  dazu kommt `?`, eine relative Abfrage, die kein Schema tragen kann. Der
  Verweis-Link läuft ebenfalls durch `safeHref`. Liefert `refs.href` etwas
  anderes, etwa `javascript:`, bleibt der Schlüssel Text.
- **Lesebreite:** `--content-measure` wie in 0280. Im Markdown-Modus gilt sie
  für Absätze, Listen, Überschriften und Zitate, nicht für Tabellen und
  Codeblöcke: Eine Tabelle ist kein Fließtext und darf die Breite der Fläche
  nutzen. Damit entfällt das Maß am Behälter `.v2clc__prose` aus 0280. Es
  sitzt jetzt an den Textblöcken.
- **`FieldList values="prose"`:** Die Liste zeichnet keinen Text, sie
  bekommt fertige Werte. Den Baustein bekommen deshalb ihre Aufrufer:
  `ProvenanceRows` (Begründung, Einschätzung) zeichnet mit `TextBody`.

## Schnittstelle

### `TextRefs` (Typ, exportiert)

| Feld | Typ | Bedeutung |
|---|---|---|
| `pattern` | `RegExp` | Was ein Schlüssel ist. Kommt aus der App, das Set kennt keine Schlüssel. Flags bleiben, `g` wird ergänzt. Leere Treffer werden übergangen |
| `href` | `(key: string) => string` | Ziel je Schlüssel (der ganze Treffer). Läuft durch `safeHref`. Der Link öffnet im selben Tab, ohne `target`, damit die App ihn abfangen kann |

Ein Objekt statt zweier Props: Beide gibt es nur zusammen, und durch sieben
Bausteine reicht sich eines leichter. Es enthält eine Funktion und ein
`RegExp`, ist also nicht serialisierbar. Der Aufrufer reicht es dort durch,
wo er schon Callbacks reicht.

### `TextBody`

| Prop | Typ | Pflicht | Bedeutung | Nachweis (Story) |
|---|---|---|---|---|
| `text` | `string \| null` | ja | leer oder `null` → nichts | `Plain`, `Empty` |
| `markdown` | `boolean` | nein, `false` | `false`: reiner Text, nichts wird als Markup gelesen, Absätze und Umbrüche bleiben (`pre-line`). `true`: `Markdown` | `Plain`, `WithMarkdown` |
| `measure` | `boolean` | nein, `false` | Lesebreite `--content-measure`. Im Markdown-Modus nur an Textblöcken | `Measure` |
| `refs` | `TextRefs` | nein | Schlüssel werden Links | `Refs`, `RefsInMarkdown` |
| `max` | `number` | nein | nur reiner Text: ab `max` Zeichen gefaltet wie `LongText` | `Folded` |
| `className` | `string` | nein | Rolle des Aufrufers (`lw-ui-text`, `v2clc__prose`) | `BookingReview` `WithRefs`, `ClarificationCard` `StepWithRefs` |

### Erweitert

| Baustein | Neu | Verhalten |
|---|---|---|
| `Markdown` | `refs?: TextRefs` | in beiden Varianten (`full`, `inline`) |
| `LongText` | `refs?: TextRefs` | im aufgeklappten und im ungefalteten Text; Anriss bleibt Text |
| `ProvenanceRows`, `ProvenanceNote` | `refs?: TextRefs` | Begründung und Einschätzung über `TextBody` |
| `AiBookingNotes`, `AiBookingNotesBody` | `refs?: TextRefs` | an `ProvenanceRows` |
| `BookingReview` | `refs?: TextRefs` | Begründung (`TextBody`, ohne Markdown, P77, gefaltet ab 700 wie bisher) und Einschätzung des Judge |
| `JournalEntryFacts` | `refs?: TextRefs` | Herleitung und Satz des Judge im Drawer |
| `ClarificationCard` | `refs?: TextRefs` | Frage (Schritt- und Kartenform), Kontext, Text, alle mit `markdown` und `measure` |

Was die Komponente nicht kann (bewusst): kein eigenes Öffnen (die App fängt
den Link ab), keine Schlüssel im Set, keine Verweise in Codeblöcken, kein
Markdown-Faltmaß nach Zeichen (dafür hat `Markdown` `maxHeight`).

## Verhalten

- Server-fähig: kein Zustand, keine Effekte. `TextBody`, `Markdown`,
  `LongText` bleiben ohne `"use client"`.
- Ein Verweis ist ein Link (`v2link`): Hover, Fokusring, Tab-Reihenfolge wie
  jeder Link. Er steht im Lauf des Textes, deshalb gilt für ihn die Ausnahme
  „inline“ von WCAG 2.5.8 (Trefferfläche).
- Zustände: gefüllt · leer (`null`/Leerraum → nichts, kein Strich). Laden und
  Fehler hat der Text nicht, die trägt die Fläche um ihn.

## Stories

`v3/Primitives/Fläche/TextBody` (neben `Markdown`).

| Story | Beweist |
|---|---|
| `Plain` | reiner Text, zwei Absätze, Umbruch bleibt, `**` bleibt sichtbar |
| `WithMarkdown` | derselbe Schalter `markdown`: Tabelle als Tabelle, Liste, Code |
| `Refs` | Schlüssel `SV-2026-0686/E3`, `D-…`, `T-…` als Links, im reinen Text |
| `RefsInMarkdown` | Verweis in Absatz, Fett, Tabellenzelle; **nicht** in Code-Spanne, Codeblock, fertigem Link |
| `Measure` | mit und ohne `measure` bei 1280: Absatz bei 68ch, Tabelle breiter |
| `Folded` | `max`: Anriss ohne Link, aufgeklappt mit Link |
| `UnsafeHref` | `refs.href` liefert `javascript:…` → Schlüssel bleibt Text |
| `Empty` | `null`, `""`, `"  "` → nichts |

Dazu: `v3/Entitäten/Buchungssatz/BookingReview` `WithRefs` (Begründung ohne
Markdown mit Verweisen, Einschätzung des Judge mit Verweisen) und
`v3/Entitäten/Klärung/ClarificationCard` `StepWithRefs` (Frage und Kontext mit
Verweisen, Markdown-Tabelle breiter als die Lesebreite). Das Muster der
Stories liegt einmal in `primitives/text-refs-fixtures.ts` (`STORY_REFS`).

Gemessen beim Bau: Reiner Text trägt die Schriftgröße der Oberfläche
(`--fs-ui`) wie `.v2mk`. Vorher erbte er 16 px, und `measure` ergab 686 statt
579 px. Werte in `FieldList values="prose"` laufen mit normalen statt
tabellarischen Ziffern. Neben der Begründung wirkte `D-48213` in der
Einschätzung sonst gesperrt.

## Ausbau

| Was fehlt | Welche Prop es trägt | Woran man merkt, dass es Zeit ist |
|---|---|---|
| Verweise in der Frage, die `ChoicePrompt` beim Antworten zeigt (Kartenform) | `ChoicePrompt.question` als `ReactNode` oder `refs` | die App will dort Links |
| Verweise in `JournalEntryEditor` `aiReview` | `aiReview.refs` | Editor zeigt Schlüssel |
| weitere fremde Texte (`CaseFacts` Zusammenfassung, Notizen, Antworten) | `refs` an der Stelle, `TextBody` statt `LongText` | ein Text dort trägt Schlüssel |

## Abnahmekriterien

Fest:

- [ ] `pnpm typecheck`, `pnpm build`, `check:type`, `check:css`, `check:when`, `check:language`, `check:classes` (nur Altklassen) grün
- [ ] Code englisch, kein Hex, kein px in TSX, `@when`/`@instead` an `TextBody`
- [ ] Nie `dangerouslySetInnerHTML`
- [ ] Im Browser gemessen

Variabel:

- [ ] Reiner Text: `**fett**`, `[x](y)`, `| a |` bleiben wörtlich, Absätze und Umbrüche bleiben (`Plain`)
- [ ] Markdown: Tabelle ist `<table>` (`WithMarkdown`)
- [ ] Verweis: jeder Treffer ist `<a href>` mit dem Schlüssel als Text, ohne `target` (`Refs`, `RefsInMarkdown`)
- [ ] Kein Verweis in Code-Spanne, Codeblock, fertigem Markdown-Link (`RefsInMarkdown`)
- [ ] `javascript:` aus `refs.href` und aus einem Markdown-Link wird kein Link; `?ref=X` wird einer (`UnsafeHref`, Unit-Probe)
- [ ] `measure`: Absatz `max-width` = `--content-measure`, Tabelle nicht (`Measure`)
- [ ] Heutige Stellen ohne `refs` unverändert: `BookingReview` `InFoldout`, `ClarificationCard` `Filled`, `Provenance` `Rows` — gleicher Text, gleiche Breite bis auf erhaltene Zeilenumbrüche
- [ ] `ClarificationCard` Schrittform: Frage und Kontext weiter mit gemeinsamer Kante (0280); eine Markdown-Tabelle im Kontext ist breiter als die Lesebreite

## Abnahme

Gemessen im laufenden Storybook (Port 6107) mit Playwright bei 1280 × 900
und 1920 × 1200 px: `getBoundingClientRect`, `getComputedStyle`, Text-Ranges
nur über Textknoten, Tastatur mit einem `Tab` je Schritt und
`focusin`-Protokoll. Story-IDs ohne Präfix `v3-primitives-fläche-textbody--`,
`v3-entitäten-buchungssatz-bookingreview--`,
`v3-entitäten-klärung-clarificationcard--`, `v3-patterns-prüfen-provenance--`.
„Vorher“ ist im Browser per DOM nachgestellt (Klassen `v3text*` entfernt oder
die Hülle ausgepackt, altes `max-width` am Behälter, `tabular-nums` zurück) und
gegen die Messwerte der Abnahme von 0280 gehalten. Fälle, die keine Story
trägt, sind per `updateStoryArgs` eingespielt (wie im Controls-Panel) und so
benannt. Unit-Probe: `safeHref`, `linkRefs` und `parseInline` wörtlich kopiert
nach `/private/tmp/claude-501/s/320970995712/scratchpad/abn0281/probe.mjs`,
Ringsuche `cycles.mjs`, Screenshots ebenda (Kopie in `.playwright-mcp/abn0281/`,
nicht im Repo).

| Kriterium | Nachweis (Story-ID · Befehl · Screenshot) | Ergebnis |
|---|---|---|
| `pnpm typecheck`, `pnpm build`, `check:type`, `check:css`, `check:when`, `check:language`, `check:classes` (nur Altklassen) grün | `typecheck` Exit 0; `check:type` Exit 0 („0 older findings“); `check:css` Exit 0 („dist/ludwig.css matches src/styles“); `check:when` Exit 0; `check:language` Exit 0 („0 German comment lines“); `check:icons` Exit 0. `check:classes` Exit 1 mit genau den vier bekannten Altklassen (`v3clt__step`, `v3clt`, `v2tbl__foot`, `cy-page`), keine neue. `pnpm build` lief laut Auftrag separat, hier nicht wiederholt und nicht belegt | ✓ (ohne `build`) |
| Code englisch, kein Hex, kein px in TSX, `@when`/`@instead` an `TextBody` | Diff und neue Dateien: Bezeichner, Kommentare und Story-Exporte englisch, Deutsch nur in Nutzer-Strings und Beispieltexten. Kein Hex, kein `px` in den Bausteinen. In `BookingReview` `WithRefs` steht der Rahmen `maxWidth: 1180` wie in sechs bestehenden Stories derselben Datei. `TextBody` und `linkRefs` tragen `@when`/`@instead`. Zu den Nachbarn siehe M1 | ✓ |
| Nie `dangerouslySetInnerHTML` | `grep -rn dangerouslySetInnerHTML src/ui/v3`: ein Treffer, der Kommentar in `Markdown.tsx` Z. 10. Im Browser kommt `<b>tag</b>` im reinen Text als `&lt;b&gt;tag&lt;/b&gt;` an | ✓ |
| Im Browser gemessen | Alle Zeilen hier. 198 Konsolenmeldungen über alle besuchten Stories, 0 Fehler, 0 Warnungen | ✓ |
| Reiner Text: `**fett**`, `[x](y)`, `\| a \|` bleiben wörtlich, Absätze und Umbrüche bleiben (`Plain`) | `plain` (1280): `div.v3text.v3text--plain`, `white-space: pre-line`, 13,5 px, 0 Kind-Elemente, 0 `strong`. `innerText` gleich der Quelle mit `\n` und `\n\n`, 4 Zeilen bei 1248 px. Per `updateStoryArgs` eingespielt: `Erst **fett**, dann [x](y) und \| a \| b \|.` + Umbruch + Leerzeile + `` `code` <b>tag</b> `` → wörtlich, 0 Elemente, 4 Zeilen. Die Story selbst zeigt nur `**`, siehe M2 | ✓ |
| Markdown: Tabelle ist `<table>` (`WithMarkdown`) | `with-markdown`: `div.v2mk.v3text`, 1 `table` (Kopf Satz/Konto/Betrag, 2 Zeilen), 1 Liste mit 3 Punkten, 2 `code`, 1 `pre`, 1 `strong` | ✓ |
| Verweis: jeder Treffer `<a href>` mit dem Schlüssel als Text, ohne `target` (`Refs`, `RefsInMarkdown`) | `refs`: 4 Links `SV-2026-0686/E3`, `SV-2026-0686/E1`, `D-48213`, `T-90417`, je `href="?tab=needs_review&ref=…"` (Schrägstrich als `%2F`), ohne `target` und `rel`, `v2link` 600, `rgb(43,111,156)` 5,03:1 auf `rgb(244,246,248)`, Hover unterstreicht (gemessen in `step-with-refs`). `refs-in-markdown`: Absatz `D-48213`, Tabellenzellen `SV-2026-0686/E1` und `/E3`, Liste `T-90417`, alle ohne `target`. Fett, kursiv, Zitat und Überschrift nur per eingespieltem Text, dort ebenfalls Links (siehe M2). Screenshots `01-refs-1280.png`, `03-refs-in-markdown-1280.png` | ✓ |
| Kein Verweis in Code-Spanne, Codeblock, fertigem Markdown-Link (`RefsInMarkdown`) | `code` „SV-2026-0686/E3“: 0 Links. `pre` „match SV-2026-0686/E1 -> 4220“: 0 Links. Der fertige Link „Vertrag SV-2026-0001“ bleibt ein Link auf `https://example.com/vertrag` (`target="_blank"`), ohne Verweis darin. Randfall Code in Fett siehe H9 | ✓ |
| `javascript:` aus `refs.href` und aus einem Markdown-Link wird kein Link; `?ref=X` wird einer (`UnsafeHref`, Unit-Probe) | `unsafe-href`: Block 1 „Satz SV-2026-0686/E1 prüfen.“ ist reiner Text, Block 2 „Ein Link und ein Verweis.“ hat genau ein `a` auf `?ref=D-48213`. `javascript:` steht nirgends im gerenderten HTML. Unit-Probe gesperrt: `javascript:`, `JavaScript:`, ` javascript:`, `\tjavascript:`, NBSP davor, `\u0001javascript:`, `java\tscript:`, `data:text/html,…`, `vbscript:`, leer, nur Leerraum; `[a](javascript:alert(1))` wird Text. Durchgelassen: `?ref=…`, `?javascript:alert(1)` (löst als Abfrage der eigenen Seite auf, harmlos), `#x`, `/…`, `HTTPS://…`, `mailto:`. Zu `//evil.com` siehe H1 | ✓ |
| `measure`: Absatz `max-width` = `--content-measure`, Tabelle nicht (`Measure`) | `measure` (1280): ohne Maß 1248 px breit, Textkante 1257,6. Mit Maß reiner Text `max-width` 579,129 px (`68ch` bei 13,5 px, Gegenprobe 579,125), Textkante 585,4. Markdown mit Maß: `p` und `ul` je `max-width` 579,129 px, `table` und `pre` `none` und 1248 px breit. Screenshot `04-measure-1280.png` | ✓ |
| Heutige Stellen ohne `refs` unverändert: gleicher Text, gleiche Breite bis auf erhaltene Zeilenumbrüche | `in-foldout` (1920): Begründung x 80, 579,13 × 83,69 px, Story 815,73 px hoch, 0 Links; mit entfernten `v3text`-Klassen identisch. `provenance--rows`: Liste 932 × 236,53 px, Label-Spalte 78,53 px, jede Wertzelle 579,13 px, alle sieben Zeilenhöhen mit nachgestelltem alten DOM (Hülle ausgepackt, `tabular-nums`) gleich; nur die Textkanten wandern durch die Ziffern um −16,9 bis +2,5 px (Begründung 664,4 wie in 0280 → 666,9). `clarificationcard--filled`: Frage-`p` `max-width` 605,592 px, Kante 638,59; Kontext und Text 579,129 px, Kante 612,13, wie in 0280. Alle Oberkanten (185,84 · 218,76 · 293,52 · 473,13) und die Höhe 538,8 gleich vorher. `--step`: Höhe 668,08 und alle Oberkanten gleich vorher. Gewollte Änderung: In `with-refs` steht „Kein Hinweis auf Anlagegut.“ nach dem `\n` auf eigener Zeile. Screenshots `07-…`, `08-…`, `09-…` | ✓ |
| `ClarificationCard` Schrittform: gemeinsame Kante (0280); Markdown-Tabelle im Kontext breiter als die Lesebreite | `--step` (1920): Frage und Kontext je `p` 41 → 620,125, Textkanten 588,3 (2 Zeilen) und 609,4 (5 Zeilen), dieselben Werte wie in 0280. `--step-with-refs` (1920 und 1280): Frage und Kontext je 41 → 620,13, Textkanten 605,8 und 590,3. Tabelle 41 → 815 (774 px), `.v2mk__tblwrap` scrollt nicht, die Seite wird nicht breiter als das Fenster. Antwortbereich 774 px, Karte 1180 px. Screenshot `10-clarification-step-with-refs-1920.png` | ✓ |
| Zusatz: Tastatur, Fokusring, Lesereihenfolge | `refs`: vier `Tab` erreichen die vier Links in Lesereihenfolge, je `:focus-visible`, Ring `2px solid rgb(59,143,196)`, Offset 2 px, 3,28:1 auf `bg-soft`. Das fünfte `Tab` verlässt die Story. `folded`: `Tab` → `SUMMARY`, `Enter` öffnet, `Tab` → `SV-2026-0686/E3`, `Tab` → `SV-2026-0686/E1`. Zugeklappt hat der Anriss 0 Links, 12 Links sind unsichtbar. `bookingreview--with-refs`: 12 `Tab` erreichen Konten 4930, 401, 1576, 70044, dann die Begründung `SV-2026-0412/E1`, `D-48213`, `T-90417`, dann „Regeln“, zwei Prüf-Faltungen, dann die Einschätzung `D-48213`, `SV-2026-0686/E3`. Ring 3,55:1 auf Weiß. `step-with-refs`: 8 `Tab` erreichen Frage (2), Kontext-Absatz (3), Tabelle (2), dann „Grundlage“. Kein positives `tabindex`. Höhe der Verweise 16,5 px, Ausnahme „inline“ (2.5.8) wie in der Spec. Screenshots `02-…`, `05-…`, `06-…` | ✓ |
| Zusatz: Server-fähig | `TextBody.tsx`, `Markdown.tsx`, `LongText.tsx`: kein `"use client"`, kein Hook. Importe nur `react` (`Fragment`, Typen) und untereinander | ✓ |
| Zusatz: kein Ringimport | `TextBody` → `LongText`, `Markdown`; `LongText` → `Markdown`; `Markdown` → nur `react`. Tiefensuche über alle relativen Importe ab den acht berührten Dateien (63 Dateien): 0 Ringe, mit und ohne Typimporte | ✓ |
| Zusatz: `font-variant-numeric: normal` an `FieldList values="prose"` | Gewollt laut Spec, wirkt in allen Aufrufern. `ProvenanceRows`: siehe oben. `FactRecordView` „Ergebnis“ (`v3-entitäten-faktensatz-factrecordview--with-assumptions`): Label-Spalte 117,41 px und alle sechs Zeilenhöhen gleich, Textkanten −4,8 bis +1,4 px. Keine Spalte verliert ihre Ausrichtung, denn jeder Wert steht allein und links. Stört nicht, siehe H4 | ✓ |

Abgenommen von / am: fremde Abnahme, 2026-12-09 · Offene Punkte: Alle Kriterien
erfüllt, `pnpm build` ist hier nicht belegt. Offen sind zwei Mängel außerhalb
der Kriterienliste. Beide lassen sich ohne Verhaltensänderung lösen. Dazu kommen
zehn Hinweise.

**M1 · Die Nachbarn kennen die neue Tür nicht.** CLAUDE.md §3: „der Nachbarfall
bekommt seinen `@instead`-Verweis“. `Markdown` sagt weiter
`@when Text someone else wrote — an agent's reasoning, a note, a playbook`. Das
ist fast wörtlich das `@when` von `TextBody` („Foreign text — an agent's
reason, … a note“). Damit beantworten zwei Bausteine dieselbe Frage. `LongText`
sagt in `@instead` „Formatted text from elsewhere → Markdown“ und nennt
`TextBody` nicht. `check:when` prüft nur, ob es die Tags gibt, und ist deshalb
grün. Abhilfe: Das `@when` von `Markdown` auf „mit Höhengrenze oder als Leser“
eingrenzen, mit `@instead` „other foreign text → TextBody“. `LongText` bekommt
im `@instead` „a whole foreign text → TextBody“.

**M2 · Spec und Stories decken sich nicht ganz.** Die Prop-Tabelle nennt für
`className` die Story `InUse`. In `TextBody.stories.tsx` gibt es sie nicht. Die
Rolle zeigen `BookingReview` `WithRefs` und `ClarificationCard`
`StepWithRefs`. Für `RefsInMarkdown` sagen die Stories-Tabelle und der
Story-Kommentar „Verweis in Absatz, Fett, Tabellenzelle“. Im Fixture steht in
Fett aber kein Schlüssel („**dieselbe Rechnung**“). `Plain` zeigt nur `**`,
nicht `[x](y)` und `| a |` aus dem Kriterium. Alle drei Fälle sind per
`updateStoryArgs` nachgestellt, das Verhalten stimmt. Abhilfe: `InUse`
streichen oder auf die beiden Entitäts-Stories verweisen. In `MARKDOWN` einen
Schlüssel in Fett setzen. In `PLAIN` `[x](y)` und `| a |` aufnehmen.

**H1 · `//evil.com` geht als „relativ“ durch.** `safeHref` lässt `//evil.com`
und `/\evil.com` durch. Beide lösen auf `https://evil.com/` auf. Das gilt seit
0022 (Zweig `/`), 0281 hat es nicht eingeführt. Es öffnet keinen Skript-Weg und
erlaubt nicht mehr, als `https://` ohnehin erlaubt. Ein Markdown-Link öffnet
zudem in neuem Tab und zeigt das Ziel im `title`. Gewollt ist es aber nicht. Der
neue Kommentar spricht von „relative forms“, und ein Verweis-Link ohne
`target`, den die App als eigene Adresse abfängt, sollte den Host nicht wechseln
können. Vorschlag: `\/(?![\/\\])` statt `\/`, oder der Kommentar nennt es offen.
Entscheiden sollen Architekt oder Owner.

**H2 · Flag `y` schaltet Verweise still ab.** `y` bleibt erhalten und bindet
`matchAll` an die Position 0. `/D-\d{4}/y` auf „Beleg D-1234 und D-5678“ ergibt
keinen Link, auf „D-1234 D-5678“ nur den ersten. Die Flags `i`, `u`, `v` und `g`
arbeiten richtig. Leere Treffer (`/x*/`, `/(?:)/`, `/(?=D)/`) werden
übergangen, und das `lastIndex` des Aufrufers bleibt unberührt. Vorschlag: `y`
entfernen oder in `TextRefs.pattern` nennen. Wirft `refs.href`, fällt die
Darstellung aus. Das ist Sache der App, ein Satz im JSDoc genügt.

**H3 · Schlüssel brechen am Bindestrich um.** In `Measure` laufen 3 von 29
Verweisen über zwei Zeilen („SV-“ / „2026-0686/E1“), mit zwei Stücken
Fokusring. Ein Schlüssel ist ein Wort, das man vergleicht. Vorschlag:
`white-space: nowrap` an Verweis-Links, im schmalen Fall `overflow-wrap` als
Notbremse. Das ist ein Designentscheid, kein Fehler gegen die Spec.

**H4 · Normale Ziffern treffen auch andere Prosa-Werte.**
`font-variant-numeric: normal` gilt in `FactRecordView` „Ergebnis“ (Konto 4964,
Steuerschlüssel 506) und im Zitat „25,41 EUR“ unter „Quellen“. Höhen und
Label-Spalte bleiben gleich, die Kanten wandern bis −16,9 px. Das ist
unschädlich, aber der Kommentar in `v3.css` nennt nur den Judge.

**H5 · Markdown-Tabellen kennen kein `---:`.** In `WithMarkdown`,
`RefsInMarkdown` und `StepWithRefs` steht „Betrag“ links (gemessen
`text-align: left`), obwohl die Quelle `---:` schreibt. Das ist alt (0022),
wird aber jetzt in drei neuen Stories vorgeführt, gegen „Zahlen rechts“. Das ist
ein Befund an `Markdown` und eine eigene Aufgabe.

**H6 · `StepWithRefs` mischt zwei Fälle.** Titel, Frage und Kontext handeln von
zwei Mietbuchungen. Antwortoptionen, „Warum empfohlen“ und der Kasten „Kontext“
stammen aus `STEP_QUESTION` (Wolkenhaus, 6837, BU 506). Für den Beweis der Kante
ist das egal. Als Beispiel für den Vier-Wochen-Blick ist es irreführend.

**H7 · Der JSDoc von `Step` hängt an der falschen Story.** `StepWithRefs` steht
zwischen dem JSDoc von `Step` und `export const Step`. Der Kommentar „The slim
question (0222) …“ steht jetzt über der neuen Story, und `Step` hat keinen. Ohne
Docs-Addon ist das unsichtbar, im Quelltext aber falsch zugeordnet.

**H8 · Markdown-Links auf `?ref=` öffnen einen neuen Tab.** Ein solcher Link, den
ein Agent selbst schreibt (`[Verweis](?ref=D-48213)` in `UnsafeHref`), öffnet
wie jeder Markdown-Link mit `target="_blank"`. Nur Verweise aus `refs` bleiben
im selben Tab. Schreiben Agenten künftig solche Links, fängt die App sie nicht
ab.

**H9 · Code in Fett wird verlinkt.** Bei ``**`SV-2026-0686/E3`**`` zeigt der
Parser die Backticks wörtlich und verlinkt den Schlüssel dazwischen. Der Parser
kennt keinen Code in Fett, das ist alt. Es bleibt ein Randfall gegen „nicht in
Code-Spannen“, so wie ein Leser den Satz versteht.

**H10 · M1 aus 0280 besteht weiter.** In der Kartenform hat die fette Frage
605,592 px, Kontext und Text 579,129 px (26,5 px Unterschied). Das Maß sitzt
jetzt am `p`, das das Gewicht 600 erbt. 0281 hat das weder verschlechtert noch
behoben.

## Nachtrag 2026-12-09 — nach der Abnahme (M1, M2, H1–H3, H5–H8)

- **M1:** `Markdown` hat ein eigenes `@when`: ein Markdown-Dokument mit
  Höhengrenze (geklemmt oder als Leser), der lange Text eines Rohdatensatzes.
  `@instead` von `Markdown` und `LongText` verweist auf `TextBody`.
- **M2:** Die Prop-Tabelle nennt die wirklichen Stories. `Plain` zeigt `**`,
  `[x](y)` und `| a |` wörtlich. In `RefsInMarkdown` steht ein Schlüssel in
  Fett.
- **H1, Sicherheit:** `safeHref` sperrt `//host` und `/\host`. Der Browser
  liest beide als fremden Host, relativ sind sie nicht. Das Muster ist
  `\/(?![/\\])`. Bisher ließ es seit 0022 beide durch.
- **H2:** `linkRefs` entfernt `y` und setzt `g`. Mit `y` fände es nur
  Schlüssel, die direkt aufeinander folgen. Wirft `refs.href`, bleibt der
  Fehler sichtbar. Das ist ein Fehler der App, und das Set verschluckt ihn
  nicht.
- **H3:** Ein Verweis bricht nicht um (`.v3text__ref { white-space: nowrap }`).
- **H5:** `---:` in einer Markdown-Tabelle setzt die Spalte rechts, mit
  Tabellenziffern (`.v2mk__r`). Zentriert wird links gelesen, denn nichts
  steht zentriert. Das galt seit 0022 nicht und stand in drei neuen Stories
  gegen „Zahlen rechts“.
- **H6:** `StepWithRefs` bleibt beim Wolkenhaus-Fall, mit Verweisen und einer
  Tabelle der Vorjahressätze. Frage und Optionen passen zusammen.
- **H7:** Das JSDoc von `Step` steht wieder über `Step`.
- **H8:** Ein Markdown-Link auf ein Ziel in der App (`/`, `#`, `?`) öffnet im
  selben Tab, damit die App ihn abfangen kann. Nur ein Ziel außerhalb der App
  öffnet einen neuen Tab, mit dem Ziel im Tooltip.
- **H4:** Der CSS-Kommentar nennt alle Prosa-Werte. H9 (Schlüssel in Fett
  um eine Code-Spanne) und H10 (bekannt aus 0280) bleiben Hinweise.

- [ ] `//evil.com`, `/\evil.com` aus Markdown und aus `refs.href` werden kein Link; `?ref=…`, `/…`, `#…` werden einer
- [ ] Markdown-Link `[x](?ref=D-1)` ohne `target`, `[x](https://…)` mit `target="_blank"`
- [ ] Spalte `---:` rechts mit Tabellenziffern (`RefsInMarkdown`, `StepWithRefs`), andere Spalten links
- [ ] Kein Verweis bricht am Bindestrich um (`Measure`)
- [ ] `StepWithRefs` stimmig, JSDoc von `Step` an seinem Ort
- [ ] Befehle grün wie oben

### Abnahme des Nachtrags (2026-12-09)

Fremde Abnahme. Die Bedingungen sind dieselben wie oben: Storybook auf Port
6107, Playwright bei 1280, 1920 und 390 px. Was keine Story trägt, ist per
`updateStoryArgs` in `refs-in-markdown` eingespielt, auch ein `refs` mit
eigener `href`-Funktion. Die Unit-Probe läuft auf dem Stand des Nachtrags:
`probe.mjs`, der alte Stand liegt als `probe-v1.mjs` daneben. Screenshots
`11-…` bis `13-…` liegen unter
`/private/tmp/claude-501/s/320970995712/scratchpad/abn0281/`.

| Kriterium | Nachweis (Story-ID · Befehl · Screenshot) | Ergebnis |
|---|---|---|
| `//evil.com`, `/\evil.com` aus Markdown und aus `refs.href` werden kein Link; `?ref=…`, `/…`, `#…` werden einer | Unit-Probe: `//evil.com`, `//evil.com/?ref=1` und `/\evil.com` werden gesperrt, alle `javascript:`-Varianten bleiben gesperrt. `/%2Fevil.com` bleibt auf dem eigenen Host. Im Browser: Markdown `[a1](//evil.com)` und `[a2](/\evil.com)` werden Text; `?ref=D-1`, `/close/bookings` und `#x` werden Links. `refs.href` liefert je Schlüssel `//evil.com`, `/\evil.com`, `?ref=…`, `/close/bookings?ref=…`, `#…`. Die ersten beiden bleiben Text, die drei anderen werden `a.v2link.v3text__ref`. Lücke über Tab oder Zeilenumbruch: siehe H11 | ✓ |
| Markdown-Link `[x](?ref=D-1)` ohne `target`, `[x](https://…)` mit `target="_blank"` | Eingespielt: `?ref=D-1`, `/close/bookings` und `#x` ohne `target` und `rel`. `https://example.com` und `mailto:` mit `target="_blank"` und `rel="noopener noreferrer"`. Alle behalten `title` = Ziel. Der fertige Link in `refs-in-markdown` hat weiter `_blank` | ✓ |
| Spalte `---:` rechts mit Tabellenziffern (`RefsInMarkdown`, `StepWithRefs`), andere Spalten links | `refs-in-markdown`: „Betrag“ in `th` und `td` hat `v2mk__r`, `text-align: right`, `tabular-nums`, Textkante 1254 = Zelle 1264 − 10 px Polster. „Satz“ und „Konto“ links, `normal`. `step-with-refs`: „Betrag“ rechts mit `tabular-nums`, „Satz“, „Konto“, „Gegenkonto“ und „BU“ links. **Aber:** Eingespielt `\|:--:\|:---:\|---:\|:---\|` ergibt die Spalten rechts · rechts · rechts · links. Zentrierte Spalten werden rechts gesetzt, nicht links. Die Unit-Probe bestätigt es: `/-:\s*$/` trifft auch `:---:`. Siehe M3 | ✗ (zentriert) |
| Kein Verweis bricht am Bindestrich um (`Measure`) | `measure` (1280): 0 von 28 Verweisen über zwei Zeilen (vorher 3 von 29), `white-space: nowrap`. Keine Textkante über ihrem Block (585,4 und 586,5 bei Box 595,1). Bei 390 px liegt kein Verweis außerhalb des Fensters, die Seite ist 390 px breit und die Tabelle scrollt nicht. `step-with-refs`: 0 geteilte Verweise. Screenshot `12-nachtrag-measure-1280.png` | ✓ |
| `StepWithRefs` stimmig, JSDoc von `Step` an seinem Ort | `step-with-refs` (1920): Titel „Steuerschlüssel unklar: Wolkenhaus S.à r.l. 42,84 €“. Frage, Kontext, Tabelle der Vorjahressätze (SV-2025-0874/E1, -0911/E1, 6837, BU 506, 70412), Optionen, „Warum empfohlen“ und der Kasten „Kontext“ handeln alle von Wolkenhaus. 6,84 € sind 19 % von 36,00 € netto zu 42,84 € brutto, die Zahl stimmt. Frage und Kontext je 41 → 620,125, Textkanten 552,8 und 616,1; Tabelle 41 → 815. Im Quelltext steht der JSDoc „The slim question (0222) …“ in Z. 656 direkt über `export const Step` in Z. 660. Screenshot `13-nachtrag-step-with-refs-1920.png` | ✓ |
| Befehle grün wie oben | `typecheck`, `check:type`, `check:css`, `check:when`, `check:language` und `check:icons` mit Exit 0. `check:classes` mit Exit 1, darin genau die vier Altklassen; `v3text__ref` und `v2mk__r` haben Regeln. `pnpm build` lief laut Auftrag separat. 184 Konsolenmeldungen, 0 Fehler, 0 Warnungen | ✓ (ohne `build`) |
| Zusatz: M1, M2, H2 | `Markdown` `@when`: „A Markdown document … held to a height … a raw record's long text“, `@instead` → `TextBody`. `LongText` `@instead` → `TextBody`. Prop-Tabelle `className` → `BookingReview` `WithRefs`, `ClarificationCard` `StepWithRefs`. `plain`: `**Lager**`, `[Vertrag](https://example.com)` und `\| Spalte \|` stehen wörtlich da, 0 Kind-Elemente, 4 Zeilen. `refs-in-markdown`: `D-48213` liegt in `strong`. H2: `/D-\d{5}/y` findet im Browser alle Schlüssel mitten im Text, die Unit-Probe mit `y` und `gy` ebenso | ✓ |
| Zusatz: Ändert `---:` bestehende Tabellen? | Im Set tragen nur die zwei neuen Stories `---:` (`TextBody.stories.tsx` Z. 19, `ClarificationCard.stories.tsx` Z. 640). `Markdown.stories` (`REPORT`, `SPEC_ACCEPTANCE`), die OCR-Tabelle in `RawRecord.stories`, `Columns` und `OpenPoints` haben nur `\|---\|` und bleiben unverändert. Kein Fixture und keine Story hat `:--:` oder `:---:`. Im App-Bereich `src/ludwig` schreibt `tax-key-backtest.ts` seinen Bericht mit `---:` (Brutto und alle Zählspalten). Die stehen künftig rechts mit Tabellenziffern, gewollt nach V3, aber eine sichtbare Änderung, wo die App den Bericht zeigt. In `docs/` haben 7 Dateien `---:` und 1 Datei `:--:` (`design-guidelines.md` §3 „Farbrollen“, Spalten Text/Fläche/Rand mit „ja“, „nein“, „—“). Das Set zeichnet keine Datei aus `docs/` | ✓ (bis auf M3) |
| Zusatz: Bricht derselbe Tab für relative Markdown-Links eine Stelle? | Im Set hat kein Fixture einen Link auf `/…` oder `?…`. Nur `[Kontenblatt](#)` in `Markdown.stories` öffnet jetzt im selben Tab. In `markdown--reader` gemessen: Die URL bekommt `#`, die Story bleibt, nichts lädt neu. `RawRecord`: Die OCR-Fixtures haben keinen Link. Playbooks zeichnet das Set nicht. In `../app` zeichnet die App ihr eigenes `Markdown` (Agent-Läufe, Produkt-Feedback, `ReworkStep`, `BatchDetailScreen`). Nach dem Einbau öffnen eigene Pfade dort im selben Tab, wie jeder Link in der App. Gebrochen ist nichts. Storybook selbst: Ein Klick auf einen `?`-Verweis ersetzt die Abfrage des iframes (`iframe.html?tab=needs_review&ref=SV-2026-0686%2FE3`), die Story ist weg. Das galt schon für `refs` und gilt jetzt auch für Markdown-Links, siehe H12 | ✓ |

Abgenommen von / am: fremde Abnahme, 2026-12-09 · Offene Punkte: M1, M2 und
H1–H3, H5–H8 sind behoben. Die Kriterien 1, 2 und 4–6 des Nachtrags sind
erfüllt. Kriterium 3 ist in den beiden genannten Stories erfüllt, aber nicht
für zentrierte Spalten (M3). Dazu kommen drei neue Hinweise. H9 und H10 bleiben
wie benannt.

**M3 · Zentrierte Spalten stehen rechts.** Der Nachtrag sagt: „Zentriert wird
links gelesen, denn nichts steht zentriert.“ Der Code-Kommentar sagt dasselbe.
Die Prüfung `/-:\s*$/` trifft aber jede Zelle, die auf `-:` endet, auch
`:--:` und `:---:`. Gemessen: `\|:--:\|:---:\|---:\|:---\|` ergibt rechts ·
rechts · rechts · links. Die einzige solche Tabelle im Haus ist die
„Farbrollen“-Tabelle in `design-guidelines.md` §3. Ihre Ja/Nein-Spalten
stünden rechts mit Tabellenziffern, sobald sie durch dieses `Markdown` läuft.
Abhilfe: rechts nur ohne Doppelpunkt vorn, etwa `/^\s*-+:\s*$/`, und eine
Story-Zeile mit `:---:` als Beweis.

**H11 · Tab oder Zeilenumbruch hinter dem Schrägstrich umgehen H1.**
`/\t/evil.com`, `/\n/evil.com` und `/\r\evil.com` bestehen `safeHref`. Der
Browser streicht Tab, LF und CR beim Lesen der URL und landet auf
`https://evil.com/`. Aus fremdem Markdown ist das nicht erreichbar, denn das
Ziel eines Markdown-Links schließt Leerraum aus (`[^)\s]+`). Erreichbar ist es
nur, wenn `refs.href` der App solche Zeichen liefert. Vorschlag: vor der
Prüfung `clean.replace(/[\t\n\r]/g, "")`, wie der URL-Parser es tut.

**H12 · Ein Verweis-Klick in Storybook verlässt die Story.** `?tab=…&ref=…`
ersetzt die Abfrage des iframes, und Storybook zeigt keine Story mehr. Seit H8
gilt das auch für Markdown-Links auf `?…`. In der App fängt die App den Klick
ab, in den Stories fängt ihn niemand. Vorschlag: In den `refs`-Stories den Klick
abfangen und eine Zeile „Leiste öffnet: SV-2026-0686/E3“ zeigen, wie `StepFrame`
es für den Kasten „Kontext“ tut.

**H13 · Kleinigkeiten an `.v2mk__r` und `title`.** `.v2mk__r` setzt nur
`tabular-nums`, sonst steht im Haus `tabular-nums lining-nums`. Mit Inter ist
das gleich, als Regel aber uneinheitlich. Ein Markdown-Link in die App zeigt im
`title` die rohe Adresse (`?ref=D-1`). Für Ziele außerhalb der App war das
gewollt, innerhalb der App ist es Technik vor Klartext.

## Nachtrag 2026-12-09 — zweite Nachbesserung (M3, H11, H13)

- **M3:** Rechts steht nur `---:` ohne Doppelpunkt vorn (`/^\s*-+:\s*$/`).
  `:---:` und `:---` werden links gelesen. Beweis: In `WithMarkdown` und
  `RefsInMarkdown` hat die Spalte „Beanstandet“ `:---:` und steht links,
  „Betrag“ hat `---:` und steht rechts.
- **H11, Sicherheit:** `safeHref` streicht Tab, LF und CR vor der Prüfung,
  wie es der Browser beim Lesen der URL tut. `/\t/evil.com` wird so zu
  `//evil.com` und damit gesperrt.
- **H13:** `.v2mk__r` mit `tabular-nums lining-nums` wie im Haus. Ein
  Markdown-Link in die App hat keinen Tooltip mit roher Adresse mehr. Nur ein
  Ziel außerhalb zeigt sein Ziel.
- **H12** (ein Klick auf einen Verweis ersetzt in Storybook das iframe) bleibt
  Hinweis. In der App fängt der Interceptor den Klick ab.

- [ ] `|:--:|:---:|---:|:---|` ergibt links · links · rechts · links
- [ ] `/\t/evil.com`, `/\n/evil.com`, `/\r\\evil.com` werden kein Link; alle Fälle der ersten Probe unverändert
- [ ] Markdown-Link auf `?ref=…` ohne `title`, auf `https://…` mit `title`

### Abnahme der zweiten Nachbesserung (2026-12-09)

Fremde Abnahme, nur das Delta. Die Bedingungen sind dieselben wie oben. Die
Unit-Probe `probe.mjs` läuft mit dem neuen `safeHref` und der neuen
Spaltenprüfung. Ihre Ausgabe ist Zeile für Zeile gegen den Stand des ersten
Nachtrags verglichen (`probe-v2.mjs`, `out-v2.txt` gegen `out-v3.txt` unter
`/private/tmp/claude-501/s/320970995712/scratchpad/abn0281/`).

| Kriterium | Nachweis (Story-ID · Befehl · Screenshot) | Ergebnis |
|---|---|---|
| `\|:--:\|:---:\|---:\|:---\|` ergibt links · links · rechts · links | Unit-Probe: `[false,false,true,false]`. `\|:-:\|` ist jetzt links, vorher rechts. Im Browser (`refs-in-markdown`, eingespielt): Kopf und Zelle a, b links, c rechts, d links. `with-markdown` und `refs-in-markdown` aus der Story: „Satz“, „Konto“ und „Beanstandet“ (`:---:`) links mit `normal`; „Betrag“ (`---:`) rechts mit `v2mk__r` und `lining-nums tabular-nums` | ✓ |
| `/\t/evil.com`, `/\n/evil.com`, `/\r\\evil.com` werden kein Link; alle Fälle der ersten Probe unverändert | Gesperrt sind `/\t/evil.com`, `/\n/evil.com`, `/\r\evil.com`, `\t//evil.com` und `/\t\t/evil.com`. `/ /evil.com`, `/\u000b/evil.com` und `/\f/evil.com` bleiben auf dem eigenen Host (`/%20/…`, `/%0B/…`, `/%0C/…`), harmlos. `?\tref=D-1` wird zu `?ref=D-1`. Vergleich mit dem ersten Nachtrag: Alle `safeHref`-, Markdown-Link-, `linkRefs`- und Inline-Fälle sind gleich. Anders sind nur die zwei gewollten Spaltenzeilen (`:---:` und `:-:` jetzt links) | ✓ |
| Markdown-Link auf `?ref=…` ohne `title`, auf `https://…` mit `title` | Eingespielt in `refs-in-markdown`: `?ref=D-1`, `/close/bookings` und `#x` ohne `title` und ohne `target`. `https://example.com` und `mailto:` mit `title` = Ziel und `target="_blank"`. `with-markdown`: Der fertige Link „Vertrag SV-2026-0001“ hat `title="https://example.com/vertrag"` | ✓ |
| `typecheck`, `check:css`, `check:language` | Alle drei Exit 0 („dist/ludwig.css matches src/styles“, „0 German comment lines“). 192 Konsolenmeldungen, 0 Fehler, 0 Warnungen | ✓ |

Abgenommen von / am: fremde Abnahme, 2026-12-09 · Offene Punkte: M3, H11 und
H13 sind behoben, alle drei Kriterien erfüllt. Offen bleiben die Hinweise H9,
H10 und H12, wie benannt.

