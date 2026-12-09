# 0284 · Kurzreferenz sichtbar: D-… am Beleg, T-… am Bankumsatz, an jeder Form

| | |
|---|---|
| Status | fertig: gebaut 2026-12-09, fremd abgenommen 2026-12-09 in acht Runden (zuletzt 0 M). Runden 1–7 in Commit 70cca95, Runde 8 (Nachtrag L-393) danach. Owner-Entscheid (c) zur Kürzung des Kontos 2026-12-09 |
| Stufe | `src/ludwig/modules/source-docs/domain/source-document-vm.ts` (Spiegel, Feld `shortRef`) · `entities/source-document` (Zelle, Spalten, Zeile, Karte, Fakten, Drawer, Ansicht, Ref-Zelle) · `entities/bank-transaction` (`BankTransactionCellData.shortRef`, Zelle, Spalten, Fakten, Drawer) · `entities/clarification/ClarificationCard` (Kasten „Quellen und Kontext“: Belege, Zahlungen) · `docs/design-guidelines.md` |
| Klassen-Test | ja: Ein Verweis im Text muss auf dem Schirm wiederzufinden sein. Das gilt in jeder App, deren Texte Datensätze nennen |
| Quelle | **Owner-Entscheid 2026-12-09** über ludwig-architekt: „Beleg D-0303 – die Belegnummer wird nicht konsistent verwendet. Im Drawer finde ich sie nicht, bei den Rückfragen und im Kontext wird die Belegnummer nicht genannt, die Sachverhaltsnummer schon. Wir sollten die Nummerierungen (insbesondere auch der Rückfragen) anzeigen, damit man sie im Text zuordnen kann.“ |
| Ersetzt | nichts. Die Rechnungsnummer bleibt als zweite Angabe |
| Regel (spec-schreiben §3) | 2: erweitern. Die Form ist `RecordKey` (0283). Neu sind zwei Felder und ihr Ort an jeder Form |
| Spec von / am | Claude, 2026-12-09 |

## Ziel

Agenten schreiben „Beleg D-0303 passt zur Zahlung T-0261“. Die Kanzlei
findet D-0303 heute nirgends auf dem Schirm: nicht im Drawer, nicht in der
Belegliste, nicht im Kasten „Quellen und Kontext“ der Rückfrage. Gezeigt
werden dort Rechnungsnummer, Dateiname oder ein Stück UUID. Ab jetzt steht
die **Kurzreferenz** (GLOSSARY `short_ref`: `D-0412`, `T-1233`, je Mandant
fortlaufend, nie wiederverwendet) an jeder Form von Beleg und Bankumsatz.
Sie ist gesetzt wie jede Kennung (`RecordKey`). Wer im Text „D-0303“ liest,
findet D-0303 auf dem Schirm wieder.

## Grundsatz (Guideline, Owner 2026-12-09)

Jede Kennung, die ein Text nennen kann (SV-, SV-…/E<n>, D-, T-, R-), steht
**an jeder Form ihrer Entität** sichtbar: Zelle, Zeile, Karte, Fakten,
Drawer-Kopf, Ansicht. Sie steht als `RecordKey` vor dem Namen, gedämpft. Wo
die Form keinen Namen hat, steht sie als Wert. Nicht gemeint sind fremde
Nummern (Rechnungsnummer, Belegfeld 1): Sie bleiben, wo sie heute stehen,
als zweite Angabe.

## Schnittstelle

| Prop | Typ | Pflicht | Bedeutung |
|---|---|---|---|
| `SourceDocumentVM.shortRef` | `string \| null` | nein | Kurzreferenz `D-…` (`client_source_docs.short_ref`, in der DB Pflicht). Optional, weil der Spiegel der App folgt und Fixtures ohne sie bestehen. Fehlt sie, bleibt jede Form wie heute |
| `BankTransactionCellData.shortRef` | `string \| null` | nein | Kurzreferenz `T-…` (`client_bank_transactions.short_ref`), vererbt an Zeile, Detail, Fakten |
| `EvidenceDocument.shortRef` | `string \| null` | nein | `D-…` im Kasten „Quellen und Kontext“ |
| `EvidencePayment.shortRef` | `string \| null` | nein | `T-…` im Kasten „Quellen und Kontext“ |
| `SourceDocumentRefCell.shortRef` | `string \| null` | nein | `D-…` des verknüpften Belegs in der Spalte „Beleg“ der Buchungstabellen |
| `EntryRow.documentShortRef`, `AccountEntry.documentShortRef`, `ProposalRow.documentShortRef` | `string \| null` | nein | dasselbe, je Zeilentyp, an die RefCell gereicht |

Der Spiegel `src/ludwig/…/source-document-vm.ts` bekommt das Feld vor der
App. Das ist ein Befund an die App (`docs/befunde-app.md`): Die App-Spec
füllt `shortRef` im Mapper.

## Orte

| Form | Beleg (D-) | Bankumsatz (T-) |
|---|---|---|
| Zelle (XS) | `SourceDocumentCell`: vor der Kennung (Rechnungsnummer oder Datei) | `BankTransactionCell`: vor der Gegenpartei; ohne Gegenpartei vor dem Verwendungszweck |
| Buchungstabellen | `SourceDocumentRefCell` (Spalte „Beleg“ in `journalEntryColumns`, `AccountEntryList`, `JournalEntryReviewList`): ohne Belegfeld 1 steht `D-…` statt „Beleg“ als Text des Links; mit Belegfeld 1 steht es in **beiden** Varianten darunter, bündig unter der Nummer, eine Unterzeile hoch wie „ohne Beleg“ (Nachtrag M2). Die Belegfeld-1-Nummer bleibt vorn: Sie ist die DATEV-Spalte (L5). Feld `documentShortRef` an den drei Zeilentypen | — |
| Zeile in Listen | `sourceDocumentColumns`: vor dem Namen **der Spalte, die die Zeile führt** (`lead`: „Beleg“, „Gegenpartei“ oder „Datei“), im Zeilenlink, als `RecordKey lead` (Nachtrag M3/M4). Die Rechnungsnummer bleibt in der zweiten Zeile. Die Spalte `identifier` heißt „Rechnungsnummer“ und zeigt nur die Nummer (Nachtrag M5) | Spalte „Zahlung“ (Auszug) und „Gegenpartei“ (Auszug voll): vor dem Namen, im Zeilenlink |
| `SourceDocumentRow` | vor dem Namen, im Zeilenlink | — |
| Karte | `SourceDocumentCard`: über ihre Fakten (Zeile „Kurzreferenz“). Die Karte hat keinen eigenen Kopf mit Kennung | — |
| Fakten | `SourceDocumentFacts`: Zeile „Kurzreferenz“ zuerst; die frühere Zeile „Kennung“ heißt nach ihrem Wert „Rechnungsnummer“, „Datei“ oder „Gegenstand“ (Nachtrag M5) | `BankTransactionFacts`: Zeile „Kurzreferenz“ zuerst, Block „Zahlung“ |
| Drawer-Kopf | `SourceDocumentDrawer`: vor der Rechnungsnummer in `.v2doc__ident`, getrennt durch „·“ (Nachtrag H4) | `BankTransactionDrawer`: statt der nachgeschlagenen Referenz, wenn gesetzt |
| Ansicht (L) | `SourceDocumentView` ist ein Rahmen ohne Daten; der Kopf (`EntityHeader`) gehört der Seite. Die Story setzt `D-…` in `meta` vor die Einordnung, wie die Kennungszeile des Drawers | — |
| Prüfung | `SourceDocumentReview`: Themenzeile, vor dem Namen | — |
| Rückfrage, Kasten | Gruppe Belege: erste Spalte „Nummer“ (Pick), „Beleg-Nr.“ heißt immer „Rechnungsnummer“. Die Spalte „Nummer“ steht nur, wenn ein Beleg der Gruppe einen Schlüssel hat; eine Zeile ohne behält den Pick am Datum | Gruppe Zahlungen: erste Spalte „Nummer“ (Pick), Regel wie bei Belegen |
| Rückfrage, Seitenkasten (Schrittform) | vor dem Namen | vor der Gegenpartei |

Das Wort „Kurzreferenz“ steht im GLOSSARY (`short_ref`). Neu ist es nur als
Fakt-Label. „Rechnungsnummer“ steht schon in der Registry
(`invoice_number`).

## Rückfrage R-

Seit 0282/0283 zeigen Karte (`h3`), Schrittform (`h2`), `ClarificationRow`,
`ClarificationCell`, `ClarificationThread`, `toTodoItem` und `CaseTimeline`
die Nummer, sobald `number` gesetzt ist. Für R- ist hier nichts zu tun.

## Stories

- Belegliste, `SourceDocumentCard`, `SourceDocumentDrawer` und
  `SourceDocumentView`: Fixtures mit `shortRef`, eine Zeile ohne.
- `BankTransactionDrawer`, Auszug und Liste: Fixtures mit `shortRef`.
- `ClarificationCard` `Filled`/`Step`: Belege und Zahlungen mit `shortRef`.

## Abnahmekriterien

- [ ] Jede Form der Tabelle „Orte“ zeigt `D-…`/`T-…` als `RecordKey`
      (gemessen `.v3key`), die Rechnungsnummer bleibt sichtbar
- [ ] Ohne `shortRef` ist jede Form pixelgleich zu vorher
- [ ] Zeilenhöhen in Belegliste, Auszug und Kasten unverändert. Bei 1280 px
      und 390 px ragt nichts über die Spalte, mehr als vorher
- [ ] Kasten „Quellen und Kontext“: „Nummer“ zuerst, Pick öffnet wie bei
      Sachverhalt; „Rechnungsnummer“ statt „Beleg-Nr.“
- [ ] Guideline nennt den Grundsatz mit Owner-Datum
- [ ] `pnpm typecheck`, `pnpm build`, `check:*` grün

## Gebaut (2026-12-09)

- Felder: `SourceDocumentVM.shortRef` (Spiegel), `BankTransactionCellData.shortRef`, `EvidenceDocument.shortRef`, `EvidencePayment.shortRef`, `documentShortRef` an `EntryRow`, `AccountEntry` und `ProposalRow`, Prop `shortRef` an `SourceDocumentRefCell`.
- CSS:
  - `.v2rowlink .v3key--muted` behält im Zeilenlink sein Grau. Ohne die Regel nahm die Kennung die Textfarbe an (`a .v3key { color: inherit }`).
  - Abstand eines Worts vor dem Namen in `.v2doc__key` und `.v2doccol__lead`, die keinen `gap` haben.
  - `.v3docref--stack` stellt Nummer und `D-…` untereinander.
  - In der Bankzelle ohne Gegenpartei wird die Zeile zur Flex-Reihe. Der Verwendungszweck ist ein Flex-Kasten und schob die Kennung auf eine eigene Zeile (+21 px).
- ~~`fonts.css`: JetBrains Mono jetzt mit `font-weight: 400 800`, aus 0283 H11.~~ Zurückgenommen, siehe Nachtrag M6 (Befund L-392).
- Guideline §1 „Schrift“: Grundsatz mit Owner-Datum. §10: ein Prüfpunkt (die Erstfassung nannte hier fälschlich §9, Abnahme H9). Mit der Behebung kam ein Prüfpunkt in §9 dazu.
- Befund L-391 an die App: die Mapper.
- Offen, mit Grund:
  - 0283 H9: `CasePicker` setzt die SV-Kennung weiter in den Text-`hint` der Option. Der `hint` ist ein String und zugleich der Tooltip der Option. `RecordKey` dort heißt, die Combobox umzubauen, das wird ein eigener Punkt.
  - `journalEntryColumns` aus App-Typen (`entryRowFromJournalEntry`) füllt `documentShortRef` noch nicht, weil der App-Typ das Feld nicht hat (L-391).

## Selbstmessung (2026-12-09, Storybook, 1280 und 390 px)

Stand vor der Behebung. Die Messung danach steht im Nachtrag.

Vergleichswert: derselbe Baum ohne 0284, im Stash gemessen, nach 0286.

- Zeilenhöhen mit und ohne 0284:
  - Gleich bei 1280 und 390 px:
    - Belegliste `DocumentList`: 47,1 / 47,1 / 47,1 / 46,1, die letzte Zeile ohne Schlüssel.
    - Auszug `Filled`: 65,7 / 65,7 / 67,3 / 46,4 / 68,8 / 65,7 / 64,7.
    - Liste `Filled`: 67,3 / 46,4 / 46,4 / 47,1 / 46,1.
    - Seitenkasten der Schrittform.
    - `SourceDocumentRow`: 72,2.
    - `AccountEntries`: `Variants` und `InExpander`.
    - Prüf-Übersicht: 63,7 / 63,7 / 47,1 / 63,7 / 47,1 / 62,7.
  - Kasten „Quellen und Kontext“: bei 1280 px gleich. Bei 390 px werden die Zeilen von Belegen und Zahlungen 14 bis 19 px höher (91 → 110,4). Die neue Spalte „Nummer“ (72 px) nimmt den anderen Platz. Die Seite war schon vorher 446 px breit, das liegt nicht an 0284.
  - Bankzelle bei 390 px: 77,5 → 79,1. Der Name wird um die Kennung breiter, das Datum bricht in die nächste Zeile. Ohne Gegenpartei bleibt sie bei 56,2.
- Keine Kennung ragt aus ihrer Zelle, bei 1280 und 390 px (Prüfung `getBoundingClientRect` gegen die Zelle). Seitenbreite bei 390 px: Belegliste, Auszug, Liste und Schrittform 390.
- Farbe:
  - Vor dem Namen gedämpft `rgb(92,92,92)`, auch im Zeilenlink.
  - Als Wert in den Fakten `rgb(45,45,45)`.
  - Als Pick im Kasten `rgb(45,45,45)`, die Pick-Kennung der Sachverhalte ist genauso.
  - Im Link der Belegzelle `rgb(43,111,156)`.
  - Schrift: JetBrains Mono 12,5 px.
- Zeilenlink: Sein Name beginnt mit der Kennung („D-0412Bürobedarf Meier GmbH“).
- Bei geführter Datei (`Stuck`) bleibt die Endung: Der Name wird in der Mitte gekürzt, `.pdf` steht.
- RefCell: Der `title` nennt die Kennung („Beleg 8810 ansehen | D-0300“).

## Abnahme (Runde 1, 2026-12-09, fremder Agent)

Protokoll wörtlich. Nur die absoluten Pfade sind auf den Repo-Pfad gekürzt (`.playwright-mcp/…`).

> ## Abnahme 0284 „Kurzreferenz sichtbar“: Ergebnis
>
> **Die Änderung ist nicht abnahmefähig.** Die Form selbst stimmt überall. Gemessen habe ich jede `.v3key` mit `D-`/`T-` in 50 Stories, je bei 1280 und 390 px: JetBrains Mono, 12,5 px, Gewicht 400, `nowrap`, eine Zeile, in keiner Zelle angeschnitten.
> - Farbe nach Rolle:
>   - vor dem Namen gedämpft `#5C5C5C`
>   - als Wert `#2D2D2D`
>   - im Link der Belegzelle `#2B6F9C`
> - Kontrast:
>   - gedämpft: 6,69:1 auf Weiß, 6,45:1 im Drawer-Kopf (`#FAFBFC`), 6,17:1 auf der Hover-Zeile
>   - als Wert: 13,77:1 bzw. 12,71:1
>   - im Link: 5,03:1 auf `bg-soft`
>
> Die Rechnungsnummer bleibt sichtbar: in der Zelle, im Drawer-Kopf, als zweite Zeile in Belegliste und Prüf-Übersicht und im Kasten.
>
> Den Stand vorher habe ich ohne Checkout nachgestellt: Kennungen samt Leerzeichen im Browser aus dem DOM entfernt. Für den Kasten habe ich zusätzlich die Spalte „Nummer“ entfernt, den Pick zurück auf das Datum gesetzt und „Beleg-Nr.“ wieder eingesetzt. Der Arbeitsbaum ist unverändert.
>
> ### Mängel
>
> **M1. Die Bankzelle bricht um eine Zeile mehr um, auch bei 1280 px.**
> - `.v2btx__top` hat `flex-wrap: wrap`, und `.v2btx__who` geht mit seiner vollen Inhaltsbreite in die Zeile. Die Kennung macht ihn 48–53 px breiter, dann rutschen Konto, Datum und Betrag in die nächste Zeile.
> - Gemessen, Höhe der `.v2btx`, mit Kennung gegen ohne:
>   - `BankTransactionCell` `InUseGate` bei 1280: zweite Zelle 20,9 → 52,3 px, die Tabellenzeile 46,1 → 76,3 px. Der Betrag steht allein in einer zweiten Zeile (Screenshot `abn0284-btxgate-1280.png` gegen `-nokey.png`).
>   - `WithAccount` und `InUseTimeline` bei 390: 79,1 → 110,5 px.
>   - `Filled` und `Plain` bei 390: 77,5 → 79,1 px.
> - Die Selbstmessung nennt nur den letzten Fall.
> - Vorschlag: Erst kürzt der Name (mit `title`), bevor Konto, Datum und Betrag umbrechen. Zum Beispiel eine Flex-Basis mit lesbarer Mindestbreite für `.v2btx__who`, danach die fünf Stories bei beiden Breiten nachmessen. Sonst die Ausnahme benennen.
>
> **M2. In den Buchungstabellen steht `D-…` nirgends sichtbar.** Das verfehlt das Ziel und den Vier-Wochen-Test.
> - `AccountEntries` `InExpander` und `InDrawerWithAll` sind die einzigen Stories mit `documentShortRef`. Beide nutzen `compact`, dort steht die Kennung nur im `title` („Beleg 8813 ansehen\nD-0303“). Den `title` findet weder Strg+F noch die Tastatur noch ein Touch-Gerät.
> - `JournalEntryReviewList`: Das Fixture-Feld ist gesetzt, aber keine Story zeigt die Spalte „Beleg“.
> - `journalEntryColumns` hat kein Fixture.
> - Die Guideline sagt „an jeder Form … sichtbar“. Die gestapelte `full`-Form zeigt nur die isolierte `SourceDocumentRefCell`-Story.
> - Vorschlag: Für `compact` beim Owner entscheiden. Etwa die Kennung gedämpft hinter Belegfeld 1 in derselben Zeile, oder die Ausnahme mit Owner und Datum in die Guideline. Dazu eine Story mit `full` in einer echten Tabelle.
> - Die Entscheidung „Belegfeld 1 vorn“ selbst halte ich für tragfähig: Das ist die DATEV-Spalte (L5).
>
> **M3. Die Titelkante springt in gemischten Listen.** Das widerspricht der Regel aus 0283 in der Guideline: „hält eine Zeile ohne Kennung den Platz (Owner 2026-12-09)“.
> - Gemessen, Name mit Kennung gegen Name ohne:
>   - Belegliste `DocumentList`: x = 88 gegen 35 (Scan-Zeile).
>   - Auszug `Filled`: 235,4 gegen 187.
>   - Prüf-Übersicht: 2 von 6 Zeilen eingerückt.
>   - `SourceDocument` `Kinds`: 3 von 11 Zeilen eingerückt.
> - Der Kasten löst den gemischten Fall mit „—“, die Listen gar nicht. Dieselbe Frage bekommt zwei Antworten.
> - Vorschlag: den Platz nur halten, wenn die Liste überhaupt eine Kennung hat (`:has()` wie bei `.v2cl`). Dann bleibt eine Liste ganz ohne Kennungen pixelgleich. Sonst die Ausnahme benennen.
>
> **M4. Die Platzierung ist sichtbar gleich, aber nicht gleich gebaut.**
> - Kennung im Zeilenlink:
>   - Darin: Belegliste, Prüf-Übersicht, Auszug „Zahlung“ und Belegzelle. Der Link-Name lautet „D-0412 Bürobedarf Meier GmbH“.
>   - Davor: `SourceDocumentRow` („ACME GmbH“), Kontoauszug-Liste „Gegenpartei“ („Handwerk Schulz KG“) und Bankzelle.
>   - Folge: Der Fokusring schließt die Kennung einmal ein, einmal nicht. In der Liste stößt er direkt an `T-0265` (`abn0284-focus-btxlist.png`).
> - Abstand von der Kennung zum Namen:
>   - 8 px bei Beleg-Formen (`margin`)
>   - 3,4–3,8 px bei Bank-Formen, Prüf-Thema und Seitenkasten (Leerzeichen)
>   - 8 px in der Bankzelle ohne Gegenpartei (Flex-Lücke)
>   - zum Vergleich: 8 px bei `CaseCell`, 12 px bei R-
> - Farbe in der XS-Zelle: `D-` in der Belegzelle linkblau, `T-` in der Bankzelle grau.
> - Vorschlag: eine Regel. Die Kennung steht im Link, der Zeile oder Namen trägt. Der Abstand kommt aus einer CSS-Regel mit `--space-2`, dazu ein echtes Leerzeichen im DOM.
>
> **M5. Das Wort „Kennung“ benennt jetzt die fremde Nummer, direkt unter „Kurzreferenz“.**
> - In `SourceDocumentFacts` steht „Kurzreferenz D-0412“ und darunter „Kennung RE-4471“. Die Spalte `identifier` heißt ebenfalls „Kennung“.
> - Die Guideline (0283/0284) definiert „Kennung“ als SV-/D-/T-/R- und sagt: Die Rechnungsnummer ist keine Kennung. Im Kasten heißt dieselbe Nummer „Rechnungsnummer“, das GLOSSARY nennt sie „Belegnummer“.
> - Eine Sache hat damit drei Wörter, und wer nach vier Wochen „Kennung“ liest, findet die Rechnungsnummer.
> - Vorschlag: Owner-Frage, weil es ein Label ändert. Beachten: Der Wert ist eine Rückfallkette (Rechnungsnummer, sonst Datei), ein Wort allein trägt ihn nicht.
>
> **M6. Kriterium 2 („ohne `shortRef` pixelgleich“) bricht an der 4. Zeile der Belegliste, durch `fonts.css`.**
> - `Scan-2026-09-01-14-32-08.pdf` in Mono 600 wird jetzt mit dem echten 600er-Schnitt gesetzt statt mit dem hochgerechneten Fettschnitt. Gemessen gegen eine nachgestellte HEAD-Schrift (`400 500`): 727 abweichende Pixel in y 284–296, Breite gleich 180 px (`abn0284-font-diff.png`).
> - Die Karte `SCAN` (`Missing`) ist pixelgleich. Abweichend ist nur der animierte Vorschaubereich, der auch zwischen zwei Aufnahmen desselben Stands abweicht.
> - Laut 0283 sollte H11 als Befund an den Architekten gehen, zusammen mit `localFont` der App. Einen Befund dazu gibt es nicht, die App bleibt bei `400 500`. Storybook und App setzen fette Mono jetzt verschieden.
> - Vorschlag: aus 0284 herauslösen und als eigenen Punkt mit `localFont` und Befund führen. Oder Befund plus datierter Nachtrag zum Kriterium.
>
> **M7. Kriterium 3 ist beim Kasten bei 390 px verfehlt, ohne datierten Nachtrag.**
> - Zeilen der Belege 91 → 110,4 und 76,8 → 96,1 px, Zahlungen 97,1 → 116,5 und 96,1 → 115,5 px.
> - Bei 1280 px gleich: 52,3/38 und 39/38.
> - Die Selbstmessung nennt den Zuwachs, ändert das Kriterium aber nicht.
> - Vorschlag: datierter Nachtrag. Es ist die Folge der neuen Spalte, genau wie bei der Gruppe „Sachverhalt“, die schon „Nummer“ über „Titel“ stapelt.
>
> ### Hinweise
>
> - **H1. Zugänglicher Name.**
>   - Chrome liest den Zeilenlink als „D-0412 Bürobedarf Meier GmbH“, mit Pause, weil die Flex-Kinder als Blöcke zählen.
>   - Im DOM steht aber `textContent` „D-0412Bürobedarf…“.
>   - Die Bank-Formen haben ein echtes Leerzeichen. Das empfehle ich auch bei den Beleg-Formen, damit es nicht vom Browser abhängt.
>   - Picks im Kasten: „D-0303 genannt“, „T-0261“.
> - **H2. Stories ohne Kennung:** `SourceDocumentList`, `BankTransactionRow`, `BankTransactionWorklist`, Drawer `InContext`. Den gemischten Fall im Kasten („—“ plus Pick auf dem Datum) zeigt keine Story. Dort wechselt „genannt“ je nach Zeile die Spalte.
> - **H3. Höhe des Stapels in der RefCell:** Der `full`-Stapel ist 38,8 px hoch, der Stapel mit „ohne Beleg“ 37,2 px. Im Kontenblatt nachgestellt werden die Zeilen 52,2 → 53,8 px und damit ungleich. Die Kennung beginnt außerdem unter dem Icon (x 228), nicht unter der Nummer (x 246).
> - **H4. Zwei Nummern ohne Trenner.** Im Drawer-Kopf steht „D-0412 RE-4471“: gleiche Größe, gleiches `#5C5C5C`, 8 px Abstand, nur die Schrift unterscheidet sie. In der Belegzelle sind beide blau. Es liest sich wie eine Nummer. Ein „·“ wie in der Ansicht würde trennen.
> - **H5. Mehr gekürzte Namen.**
>   - Bei 390 px sind „Bürobedarf Meier GmbH“ und „Immobilien Musterstadt KG“ jetzt gekürzt (151 px statt 159/177).
>   - In `Stuck` bei 1280 px auch „Mietvertrag-Bueroflaeche-2026“ (166 statt 218 px).
>   - Der `title` trägt den vollen Namen.
> - **H6. Trefferfläche:** Der RefCell-Link ohne Nummer war mit „Beleg“ 24,8 px hoch, mit „D-0304“ sind es 19,4 px. Das ist der setweit offene Punkt 0211 M3 (Text-Links unter 24 px).
>   - Neue Picks im Kasten: 45 × 24 px, dazu die ganze Zeile 744 × 38 px. Hover unterstreicht und färbt die Zeile, Fokusring 2 px.
> - **H7. Ansicht:** Die Kennung im Kopf steht nur im Story-Code (`Head`), und L-391 nennt den Seitenkopf nicht. Tragfähig ist die Entscheidung trotzdem, weil die Fakten der Ansicht D-0412 zeigen. Den Kopf würde ich in den Befund aufnehmen.
>   - Karte nur über die Fakten: tragfähig, die Kurzreferenz steht in der ersten Faktzeile.
> - **H8. Schon vor 0284 so, nicht verursacht:**
>   - Auszug `InStep` bei 1280: Spalte „Zahlung“ 10 px breit, der Kopf überlappt („T.“ statt „H.“).
>   - Breite bei 390 px: Ansicht 403 px, RefCell `States` 520 px, Kasten 446 px.
>   - Prüf-Thema zeigt „-4,76 €“ mit Bindestrich (0x2D) statt echtem Minus.
> - **H9. Spec gegen Code:**
>   - Der Prüfpunkt der Guideline steht in §10, nicht in §9 wie unter „Gebaut“ angegeben.
>   - Der Selbstmessung fehlen die Bankzellen-Fälle aus M1.
> - **H10. Prüfungen:**
>   - `typecheck` grün.
>   - `check:css`, `check:icons`, `check:contrast`, `check:mirror`, `check:when`, `check:domain-paths`, `check:language`, `check:type`, `check:format`, `check:jobs`, `check:bank-balance` grün.
>   - `check:classes`: nur die vier bekannten Klassen.
>   - `check:type:runtime` lief nicht: Chromium 1243 fehlt am erwarteten Pfad.
>   - `pnpm build` habe ich wie verlangt nicht gestartet.
>   - Die neue Regel `.v2rowlink .v3key--muted` ändert in Fall- und Rückfragen-Listen nichts.
>
> Nach Änderungen läuft der Vergleich mit den Skripten unter `.playwright-mcp/abn0284/` erneut. Die Screenshots liegen als `abn0284-*.png` in `.playwright-mcp/`.
>
> **Fazit:** nicht abnahmefähig. Vor einer erneuten Abnahme müssen M1 und M2 behoben sein. M3–M5 sind Konsistenzfragen, M5 mit Owner-Entscheid. M6 und M7 brauchen einen datierten Nachtrag oder das Herauslösen der Schriftänderung.

## Nachtrag Behebung (2026-12-09)

### Mängel

- **M1 Bankzelle:** `.v2btx__who` hat jetzt `flex: 1 1 16ch` statt `1 1 auto`. Der Name wird gekürzt (mit `title`), bevor Konto, Datum und Betrag umbrechen. Gemessen in allen sieben `BankTransactionCell`-Stories bei 1280 und 390 px: mit Kennung so hoch wie ohne (`InUseGate` 1280: 42,3 / 20,9; `WithAccount` 390: 79,1; `Filled` 390: 77,5 / 77,5). Folge auch ohne Kennung (siehe Nachtrag zu Kriterium 2): `WithoutCounterparty` bei 1280 px 56,2 → 24,8 px, der Verwendungszweck steht gekürzt in einer Zeile statt in zwei. `TagsAndPlainAccount` bei 1280 px 79,1 → 77,5 und bei 390 px 110,5 → 79,1.
- **M2 Buchungstabellen:** Die Kennung steht in **beiden** Varianten unter Belegfeld 1, nicht mehr im `title`. Belegfeld 1 bleibt vorn (DATEV-Spalte, L5). In einer Zeile passt beides nicht: In der Spalte `compact` (88 px) brauchen Zeichen, Nummer und Kennung rund 101 px. Bündig unter der Nummer (x 180 = x 180) und eine Unterzeile hoch: Der Stapel ist 37,2 px hoch, genauso hoch wie „ohne Beleg“ (H3). Folge: Eine sonst einzeilige Buchungszeile mit Nummer und verknüpftem Beleg wird 37,1 → 52,2 px hoch (`AccountEntries` `Variants`, `InExpander`). Zeilen, die schon zweizeilig sind, bleiben gleich (`InDrawerWithAll`). Weil fast jede Buchung einen Beleg hat, betrifft das in einzeiligen Tabellen fast jede Zeile. Das ist die Folge der Regel „an jeder Form sichtbar“ und geht als Hinweis an den Architekten. Die Ausnahme dazu wäre ein Owner-Entscheid. Story: `AccountEntries` `Variants` hat jetzt zwei verknüpfte Belege mit Kennung in `compact` **und** `full` (Fixture `ENTRIES` e1, e2).
- **M3 Kante:** Neue Option `RecordKey lead` für jede Kennung vor einem Namen: gedämpft, `inline-block`, `min-width: 6ch`, `margin-right: --space-2`. Ohne Wert rendert sie einen leeren Platzhalter (`.v3key--slot`, `aria-hidden`). Der Platzhalter nimmt nur Platz ein, wenn die Liste (`.v2tbl`, `ul`, `ol`) eine Kennung hat. Gemessen: Je Liste beginnt jeder Name an einer Kante (Belegliste x 88, `Kinds` x 88, Prüf-Übersicht x 88, Auszug x 240 bzw. 88 bei 390 px, Seitenkasten x 950). Höhen mit und ohne Kennung sind in allen Listen bei 1280 und 390 px gleich.
- **M4 Eine Bauweise:** Alle Orte aus der Tabelle setzen die Kennung jetzt über `RecordKey lead`, und sie steht im Link, der den Namen trägt. Das gilt jetzt auch für `SourceDocumentRow`, die Spalte „Gegenpartei“ der Kontoauszug-Liste und die Bankzelle. Mit dem Verwendungszweck als Name steht sie davor, denn der Zweck bringt seinen eigenen Link mit. Der Abstand ist überall 8 px (gemessen). In der Belegzelle käme die Flex-Lücke dazu, deshalb fällt dort die Marge weg. Im Link bleibt die Kennung grau (`a .v3key--lead`), auch in der XS-Belegzelle. Die Regel `.v2rowlink .v3key--muted` ist dadurch entfallen. Das Leerzeichen liegt in `.v2vh` (geschütztes Leerzeichen, nur für Screenreader), sonst addierte es sich zur Marge. Link-Namen laut Playwright: „D-0412 Bürobedarf Meier GmbH“, „T-1235 Handwerk Schulz KG“, „T-0261 Bürobedarf Meier GmbH“.
- **M5 Wort:** Owner-Entscheid 2026-12-09 über ludwig-architekt, Variante (a): „Kennung“ bezeichnet nur SV-, D-, T- und R-. In `SourceDocumentFacts` richtet sich das Label nach dem Wert:
  - „Rechnungsnummer“ für die Nummer
  - „Datei“ für den Dateinamen
  - „Gegenstand“ für den Gegenstand eines Vertrags. Diesen dritten Zweig nennt der Entscheid nicht; das Wort ist das der App (Spalte `subject` auf der Fakten-Seite).
  - Ein Stück der Datensatz-ID bekommt keine Zeile mehr, den Beleg nennt `D-…`. Dafür trägt `sourceDocumentIdentifier` jetzt `isId`.
  Die Spalte `identifier` heißt „Rechnungsnummer“ und zeigt nur die Nummer, ohne Nummer bleibt sie leer. `documentNumber` gibt kein ID-Stück mehr als Nummer aus.
- **M6 Schrift:** `fonts.css` ist zurück auf HEAD (`400 500`). Der Punkt steht als Befund L-392 in `docs/befunde-app.md`: Design-System und `localFont` der App ziehen ihn in einem Zug.
- **M7 Kasten bei 390 px:** siehe Nachtrag zu Kriterium 3.

### Nachträge zu den Kriterien (2026-12-09)

- **Kriterium 2** („ohne `shortRef` pixelgleich“) gilt mit zwei benannten Abweichungen:
  - die Bankzelle (M1): Der Name kürzt, bevor die Zeile umbricht. Die Zelle wird damit nie höher, sondern niedriger.
  - die Spalte `identifier` und die Fakten-Zeile (M5).
- **Kriterium 3** („Zeilenhöhen in Belegliste, Auszug und Kasten unverändert“) gilt bei 1280 px. Bei 390 px wachsen im Kasten die Zeilen von Belegen und Zahlungen um 14–19 px, weil die neue Spalte „Nummer“ (72 px) dazukommt. Bei der Gruppe „Sachverhalt“ war es schon so. Buchungstabellen mit Kennung siehe M2.

### Hinweise

- **H1** behoben mit M4.
- **H2** teilweise. Den gemischten Fall zeigen jetzt zwei Stories:
  - Kasten (`InBatchReview`): `doc-4470` ohne Kennung. In „Nummer“ steht „—“, der Pick sitzt auf dem Datum. Gemessen bei 1280 px 52,3 / 38, bei 390 px 110,4 / 96,1.
  - Seitenkasten der Schrittform (`STEP_QUESTION`): `D-0871` und ein Beleg ohne Kennung, mit Platzhalter.
  `SourceDocumentList`, `BankTransactionRow`, `BankTransactionWorklist` und Drawer `InContext` bleiben ohne Kennung. Sie zeigen damit den Fall „ohne“.
- **H3** behoben mit M2.
- **H4** behoben: „D-0412 · RE-4471“ im Drawer-Kopf. Der Punkt ist `aria-hidden`.
- **H5** bleibt: Der volle Name steht im `title`.
- **H6** bleibt beim setweiten Punkt 0211 M3.
- **H7**: Der Kopf der Ansicht steht jetzt in L-391.
- **H8** nicht verursacht, bleibt.
- **H9** behoben: „Gebaut“ nennt jetzt §10. Mit der Behebung steht zusätzlich ein Prüfpunkt in §9.
- **H10**: wie oben.
- Folgepunkt, nicht in 0284: Bei R- und SV- steht die Kennung vor dem Titel noch mit Leerzeichen (`Timeline`, `TodoList`, `ClarificationThread`, Karte), mit 3,5 px Abstand. `CaseCell` hat 8 px. Diese Stellen sollen auch auf `RecordKey lead`. Das ist ein eigener Punkt, weil es fünf weitere Bausteine ändert.

### Messung nach der Behebung (Storybook, 1280 und 390 px)

Skripte unter `.playwright-mcp/fix0284/` (`lead.js`, `heights.js`). Vergleich: dieselbe Seite mit Kennung, und nachgestellt ohne Kennung (Kennung, Platzhalter und Screenreader-Leerzeichen aus dem DOM entfernt).

- Höhen mit und ohne Kennung gleich, bei 1280 und 390 px: Belegliste, `Kinds`, Prüf-Übersicht, Auszug `Filled`, Liste `Filled`, alle Bankzellen, `JournalEntryReviewList` `Flat`/`Compact`, Schrittform der Rückfrage.
- Unterschied nur in den Buchungstabellen, wo eine Kennung unter Belegfeld 1 steht: 37,1 → 52,2 px (M2).
- Abstand Kennung → Name: überall 8 px.
- Farbe: überall `rgb(92,92,92)`.
- Name je Liste an einer Kante.
- Seitenbreite bei 390 px gleich der Viewport-Breite, außer `AccountEntries` `InExpander` (656) und `InDrawerWithAll` (976). Gemessen sind beide mit und ohne Kennung gleich breit. Die Breite kommt von der Mindestbreite der Tabelle, nicht von 0284.
- `pnpm typecheck` grün. `pnpm build` grün (Log im Scratchpad). `check:css`, `check:language`, `check:when`, `check:type`, `check:icons`, `check:contrast` und `check:format` grün. `check:classes` zeigt nur die vier bekannten Klassen.


## Abnahme (Runde 2, 2026-12-09, fremder Agent)

Protokoll wörtlich. Nur die absoluten Pfade sind auf den Repo-Pfad gekürzt (`.playwright-mcp/…`).

> Abnahme Runde 2 für `docs/backlog/0284-short-ref-visible.md`
>
> Ergebnis: nicht abnahmefähig. Drei Mängel aus Runde 1 sind nicht ganz behoben, dazu kommen Lücken zwischen Spec und Code. Alles andere ist behoben und gemessen. Die Prüfungen sind grün: `typecheck`, `check:css|language|when|type|icons|contrast|format`. `check:classes` meldet nur die vier bekannten Klassen.
>
> ## Mängel
>
> **M1 Fokusring: Bei drei Orten liegt die Kennung weiter außerhalb (der Mangel M4 aus Runde 1 besteht fort).**
> - Befund: Die Kennung steht jetzt im Link, aber in Inline-Links zeichnet Chrome den Ring nur um den Namen.
>   - Kennung außerhalb des Rings: Bankzelle (`Filled`, `InUseGate`) und Kontoauszug-Liste Spalte „Gegenpartei“ (`RowLink`).
>   - Kennung innerhalb des Rings: Belegliste, Belegzelle, Auszug `WithReason` und Seitenkasten.
>   - Damit gibt es wieder zwei Antworten auf dieselbe Frage. Der Nachtrag M4 nennt den Punkt behoben.
> - Messwert: Ich habe fokussierte und unfokussierte Pixel verglichen (Koordinaten im Ausschnitt, die Linkkante liegt bei 12).
>   - Liste: Die Kennung reicht von 12 bis 57, der Ring von 60 bis 203. Ohne Kennung reicht der Ring von 12 bis 150.
>   - Bankzelle: Der Ring reicht von 63 bis 227. Ohne Kennung reicht er von 12 bis 174.
>   - Gate: Der Ring reicht von 60 bis 227.
>   - Bilder: `.playwright-mcp/abn0284r2-focusring-liste-x4.png`, `.playwright-mcp/abn0284r2-focusring-btxcell-x4.png` und `.playwright-mcp/abn0284r2/ring-*-{a,b}.png`.
>   - Ursache ist die Behebung: Ein `inline-block` in einem Inline-Link liegt nicht im gezeichneten Umriss.
> - Vorschlag: Den Link an diesen drei Orten als `inline-flex; align-items: baseline` bauen, wie in der Belegzelle. Danach prüfen, ob `.v2btx__who` und `.v2trunc` mit `overflow: hidden` den linken Rand des Rings abschneiden, und gegebenenfalls Platz geben oder den Offset nach innen legen.
> - Eine Korrektur zu meinem eigenen Zwischenstand: Mein erster Lauf nur über die Geometrie hatte „umschließt überall“ ergeben. Die Pixel zeigen das Gegenteil, es gilt der Pixelbefund.
>
> **M2 Bankzelle: Der Satz „Name kürzt, bevor Konto, Datum, Betrag umbrechen“ (Nachtrag zu Kriterium 2) stimmt in Zellen mit Konto nicht.**
> - Befund und Messwerte:
>   - `TagsAndPlainAccount` bei 1280 (Rahmen 520 px): Der Name ist auf 207,6 px gekürzt („Stadtwerke München…“), und der Betrag steht trotzdem allein in Zeile 2. In HEAD stand der Name ganz.
>   - `WithAccount` bei 1280: „Bürobedarf Meier Gm…“, der Betrag steht ebenfalls allein in Zeile 2.
>   - `InUseGate` bei 390: gleiches Bild.
>   - Die Kürzung kommt aus der Behebung (`.v2btx__who { flex: 1 1 16ch }` in `src/styles/v3.css`). Den allein stehenden Betrag gab es schon vorher.
>   - Die übrigen Zahlen der Spec stimmen alle, zum Beispiel `WithoutCounterparty` 56,2 → 24,8 und `TagsAndPlainAccount` bei 390 110,5 → 79,1.
> - Vorschlag: Die Basis so wählen, dass nicht beides gleichzeitig passiert. Oder den Satz korrigieren und die Ausnahme mit Owner und Datum benennen.
>
> **M3 Die Dichte im Kontenblatt bleibt ohne Owner-Entscheid.**
> - Befund: `AccountEntries` wird durch den Stapel aus Nummer und Kennung höher. Die Folge ist in der Spec benannt, aber es gibt keinen Entscheid. Den „Hinweis an den Architekten“ finde ich nirgends: `docs/befunde-app.md` hat nur L-391 und L-392.
> - Messwert:
>   - Bei 1280 wird die Zeile 37,1 → 52,2 px hoch. Betroffen sind 4 Zeilen in `Variants` und 9 von 17 Zeilen in `InExpander`.
>   - Bei 390 kommen +15,2 px dazu (zum Beispiel 96,7 → 111,9). Das steht nicht in der Spec.
>   - Das berührt V1 (Dichte ist Entscheidung, Prüfpunkt „Zeilenhöhe ≤ `.v2tbl__row`“).
> - Vorschlag: Den Owner fragen und das Ergebnis als datierten Nachtrag eintragen, oder die Ausnahme in der Guideline benennen.
>
> **M4 Spec und Code weichen voneinander ab.**
> - `RecordKey.lead` fehlt in der Prop-Tabelle. Der Nachtrag M3 nennt die Option zwar, aber die Tabelle in `docs/backlog/0283-record-key.md` hat nur `value`, `href` und `tone`. Das JSDoc in `src/ui/v3/primitives/Cells.tsx` erwähnt `lead` im Docblock nicht.
> - „14–19 px“ Zuwachs im Kasten: Gemessen sind überall 19,3–19,4 px.
> - Die Messung „Flat/Compact gleich“ in `JournalEntryReviewList` ist leer, weil keine Story die Spalte „Beleg“ einschaltet. Es wurden 0 Stapel gemessen.
> - Der Zuwachs bei 390 in `AccountEntries` fehlt (siehe M3).
> - Der Satz zu M4 „behoben“ stimmt nicht (siehe M1).
>
> ## Hinweise
>
> - **H1** Prüf-Thema bei 390: 18,8 → 37,5 px, weil das Datum umbricht. Das kommt aus 0284 selbst, nicht aus der Behebung. Bei 1280 bleibt es gleich.
> - **H2** `src/ui/v3/entities/payment-account/payment-account-columns.tsx:116` hat den Kopf „Kennung“ für IBAN und Karte, dazu `PaymentAccountEditor.tsx:210` mit „keine Kennung“. Das stand schon vor 0284 so, widerspricht jetzt aber dem neuen §9-Prüfpunkt.
> - **H3** `lead` ignoriert `href` und `tone` still, der Typ erlaubt die Kombination aber. Vorschlag: getrennte Typen, oder ein Satz im JSDoc.
> - **H4** Gemischte Gruppe im Kasten: Der Pick auf der Kennung ist dunkel (#2D2D2D), der Pick auf dem Datum in einer Zeile ohne Kennung ist blau. Dieselbe Handlung sieht in einer Spalte zweimal anders aus. Die Größen stimmen: 45 × 24, D-0303 45 × 37,2, Datum 71,6 × 24.
> - **H5** Auszug `InStep`: Die Spalte ist 10 px breit und schneidet Kennung und Ring ab. Das war schon vorher so (H8 aus Runde 1).
> - **H6** Der Fokusring wird von `overflow: hidden` abgeschnitten, mit und ohne Kennung, also schon vorher so (2.4.7).
>   - `SourceDocumentRow`: Es bleibt nur ein Strich rechts übrig (`.v2doc__key`).
>   - Prüf-Übersicht: Der Ring ist gar nicht sichtbar (`.v3docrow__name`, schon in HEAD).
>   - Gehört in die Befunde oder ins Backlog.
> - **H7** Text-Links unter 24 px Höhe (Bankzellen-Link 16,5 px) gehören zum offenen Punkt 0211 M3 und sind nicht durch 0284 verursacht.
> - **H8** Die Primitives haben keine Story für `RecordKey lead` samt Platzhalter. Die Option ist nur in den Entitäts-Stories zu sehen.
> - **H9** Das Label „Gegenstand“ kommt aus der App (Fakten-Seite) und hat keinen Owner-Entscheid. Unkritisch.
>
> ## Behoben, gemessen
>
> - **M3 aus Runde 1:** Alle Namen beginnen an einer Kante (Belegliste x 88, Liste 198 bzw. 88, Seitenkasten 950 bzw. 110). Eine Liste ganz ohne Kennung ist pixelgleich, 0 Platzhalter sichtbar.
> - **M4 aus Runde 1, außer dem Ring:**
>   - Der Abstand ist überall 8,0 px, die Kennung steht im Link oder Button des Namens.
>   - Link-Namen laut ariaSnapshot: „D-0412 Bürobedarf Meier GmbH“, „T-0261 …“, „T-0265 …“, „D-0287 …“, Seitenkasten „D-0871 Wolkenhaus …“.
>   - Die gedämpfte Kennung hat rgb(92,92,92): 6,69:1 auf Weiß, 6,17:1 auf der Hover-Zeile.
> - **M5:** Die Fakten zeigen „Kurzreferenz“ zuerst, dann „Rechnungsnummer“ oder „Gegenstand“ und „Datei“. „Kennung“ ist bei Beleg und Bankumsatz weg.
> - **M6:** `src/styles/fonts.css` ist gleich HEAD, L-392 steht in `docs/befunde-app.md`.
> - **M7:** Die Kastenwerte der Spec stimmen (1280: 52,3/38, 39/38; 390: 110,4/96,1, 116,5/115,5). „—“ und der Pick auf dem Datum funktionieren.
> - **Drawer-Kopf:** „D-0412 RE-4471“, der Punkt ist `aria-hidden`, Lücke 8 px.
> - **Sweep über 157 Stories bei 390 und 1280:** Keine neue Überbreite, alle Überbreiten sind mit und ohne Kennung gleich. Abgeschnitten ist eine Kennung nur in H5.
>
> ## Fazit
>
> Nicht abnahmefähig. Es fehlen:
> - der einheitliche Fokusring (M1),
> - die Bankzelle ohne doppelten Verlust oder mit benannter Ausnahme (M2),
> - der Owner-Entscheid zur Dichte des Kontenblatts (M3),
> - die Spec-Korrekturen aus M4.
>
> Meine Messskripte liegen unter `.playwright-mcp/abn0284r2/`, die Screenshots als `.playwright-mcp/abn0284r2-*.png` und `.playwright-mcp/abn0284r2/ring-*.png`. Ich habe keine Datei im Baum geändert.

## Nachtrag Behebung Runde 2 (2026-12-09)

### Mängel

- **M1 Fokusring:**
  - Die Kennung steht jetzt `display: inline` statt `inline-block`. Chrome zieht den Umriss eines Inline-Links dann um Kennung und Name. `min-width: 6ch` wirkt nur noch dort, wo die Kennung blockartig wird (Flex-Kind in der Belegzelle).
  - Danach schnitt das `overflow: hidden` der kürzenden Namenskästen den Ring (2 px Versatz, 2 px Breite) links ab. Deshalb tragen `.v2trunc`, `.v2caserow__name`, `.v2btx__who`, `.v2doc__lead > .v2main` und `.v3docrow__name` jetzt `overflow: clip; overflow-clip-margin: 4px`. `hidden` bleibt davor als Rückfall für Browser ohne `clip`. Die Auslassungspunkte bleiben.
  - Gemessen per Pixelvergleich fokussiert gegen unfokussiert, bei doppelter und vierfacher Auflösung (`.playwright-mcp/fix0284/ring.js`, `r2.js`). Der Ring umschließt die Kennung mit vollem linken Rand an diesen Orten:
    - Liste (x 141–336)
    - Bankzelle (36–256)
    - Gate
    - Belegliste (31–251)
    - Belegzelle
    - `SourceDocumentRow`
    - Auszug
    - Seitenkasten
    - Prüf-Übersicht
  - Die Prüf-Übersicht ist über die Tabulatortaste gemessen, nachdem „Alle zu prüfenden Belege“ aufgeklappt war. In der zugeklappten Liste misst `focus()` nichts. Gemessen: fünf Tabulatorschritte, `:focus-visible`, der Ring durchgehend 2 px.
  - Regression: A/B von `clip` gegen `hidden` über alle 244 Story-Breiten-Fälle der betroffenen Entitäten bei 1280 und 390 px (`clipab0–3.js`). Keine Abweichung in Seitenbreite, Höhe oder Breite der Kästen.
  - Bilder: `.playwright-mcp/fix0284/r2-ring-*.png`, `ring-x4-*.png`, `ring-clip-*.png`, `r2-ring-pruef-tab.png`.
- **M2 Bankzelle:**
  - Konto, Datum und Betrag sind jetzt eine Gruppe (`.v2btx__meta`).
  - Passt die Gruppe neben den Namen, wird der Name höchstens bis auf seine Basis von 16 Zeichen gekürzt. Sonst geht die ganze Gruppe in die zweite Zeile, und der Name bekommt die volle Breite.
  - Der Name wächst 100-mal stärker als die Gruppe (`flex: 100 1 16ch` gegen `1 0 auto`). Deshalb fällt der Umbruch nie zwischen Konto und Betrag.
  - Gemessen in allen sieben `BankTransactionCell`-Stories bei 1280 und 390 px: mit und ohne Kennung gleich hoch. Gekürzt ist der Name nur noch, wo er auch allein die volle Zeile überragt: `TagsAndPlainAccount` braucht mit Kennung 523 px bei 472 px Zeile.
  - Der Satz im Nachtrag zu Kriterium 2 gilt damit in dieser Form: Der Name kürzt, bevor die Gruppe umbricht, und nach dem Umbruch steht er ganz.
- **M3 Dichte im Kontenblatt:**
  - Entscheid des Owners über ludwig-architekt, 2026-12-09: „Zu M2: D-… bleibt sichtbar, auch wenn die Buchungszeilen dadurch 15 px höher werden. Das folgt aus der Owner-Regel „an jeder Form sichtbar“, eine Ausnahme für Buchungstabellen gibt es nicht.“ Die höhere Zeile ist damit keine Ausnahme, sondern die Folge der Regel.
  - Die Zahlen bei 1280 px: Eine Zeile wird 37,1 → 52,2 px hoch. Betroffen sind 4 Zeilen in `Variants` und 9 von 17 in `InExpander`.
  - Bei 390 px: +15,2 px, zum Beispiel 96,7 → 111,9.
- **M4 Spec und Code:**
  - `RecordKey.lead` steht jetzt in der Prop-Tabelle von 0283 (Zeile `lead`, Nachweis-Story `Cells` `RecordKeyLead`). Der Docblock von `RecordKey` nennt die Option. Das JSDoc von `lead` sagt, dass `href` und `tone` dann nicht gelten (H3).
  - Korrektur zum Nachtrag zu Kriterium 3: Im Kasten wachsen die Zeilen bei 390 px um 19,3–19,4 px, nicht um 14–19.
  - Korrektur zur Messung nach der Behebung: Gemessen wurde für `JournalEntryReviewList` `Flat`/`Compact` nichts, denn keine Story schaltet die Spalte „Beleg“ ein. Die Zeile gilt für diese Liste nicht.
  - Korrektur zu M4 aus Runde 1: „behoben“ galt nicht für den Ring. Das ist jetzt M1 dieser Runde.

### Hinweise

- **H1** bleibt: Das Prüf-Thema wird bei 390 px 18,8 → 37,5 px hoch, weil das Datum umbricht. Das ist die Folge der Kennung in einer schmalen Zeile. Bei 1280 px bleibt die Höhe gleich.
- **H2** ist ein Folgepunkt, nicht Teil von 0284: Der Kopf „Kennung“ für IBAN und Karte (`payment-account-columns.tsx`) und „keine Kennung“ im `PaymentAccountEditor` widersprechen dem Wort aus M5. Das Wort für die Zahlungsverkehrs-Angabe braucht einen eigenen Entscheid.
- **H3** behoben über das JSDoc (siehe M4). Für eine Option lohnen getrennte Typen nicht.
- **H4** bleibt: Der Pick auf der Kennung ist dunkel, der auf dem Datum blau. Das sind die Farben von `RecordKey` und `Time` als Pick. Sie anzugleichen wäre ein Entscheid über die Pick-Farben im ganzen Set, nicht über 0284.
- **H5** bleibt, das war schon vorher so (H8 aus Runde 1).
- **H6** teilweise behoben: In `SourceDocumentRow` und der Prüf-Übersicht ist der Ring jetzt ganz (M1). Kürzende Kästen mit `overflow: hidden` außerhalb von 0284 bleiben ein eigener Punkt.
- **H7** bleibt bei 0211 M3.
- **H8** behoben: Die Story `Cells` `RecordKeyLead` zeigt eine gemischte Liste (mit Platzhalter) und eine Liste ohne Kennung (ohne Platzhalter).
- **H9** bleibt beim Entscheid aus M5. „Gegenstand“ ist das Wort der App.

### Prüfungen

- `pnpm typecheck` und `pnpm build` grün, das Log liegt im Scratchpad.
- `check:css` grün nach `pnpm build:css`.
- `check:language`, `check:when`, `check:type`, `check:icons`, `check:contrast` und `check:format` grün.
- `check:classes` meldet nur die vier bekannten Klassen.

## Abnahme (Runde 3, 2026-12-09, fremder Agent)

Protokoll wörtlich. Nur die absoluten Pfade sind auf den Repo-Pfad gekürzt (`.playwright-mcp/…`).

> # Abnahme 0284, Runde 3 (2026-12-09, fremder Prüfer)
>
> **Ergebnis: nicht abnahmefähig.** Es bleibt ein Mangel: Die Behebung von R2-M2 macht die Bankzelle wieder höher als vorher. Bei 390 px kommt eine ganze Zeile dazu. Alles andere aus Runde 2 ist behoben und gemessen. Im Baum habe ich nichts geändert, `git status` zeigt dieselben 44 Einträge wie zu Beginn. Meine Skripte und Bilder liegen unter `.playwright-mcp/abn0284r3/` (der Ordner ist git-ignoriert).
>
> ## Mängel
>
> **M1 Bankzelle: Die neue Gruppe `.v2btx__meta` macht die Zelle höher als vorher, bei 390 px um eine ganze Zeile.**
> - Befund:
>   - Bei 390 px ist die Gruppe aus Konto, Datum und Betrag breiter als die Zeile (310 px). Sie geht in Zeile 2 und bricht dort selbst um.
>   - Der Betrag steht dann allein in Zeile 3.
>   - Vorher stand der Name mit dem Konto in Zeile 1 und Datum mit Betrag in Zeile 2.
> - Messwerte, Höhe `.v2btx`, jetzt gegen den nachgestellten Stand vor 0284:
>   - So nachgestellt: keine Kennung, `.v2btx__meta { display: contents }`, `.v2btx__who { flex: 1 1 auto }`.
>   - Die Nachstellung trifft alle früher veröffentlichten Werte: WithAccount und InUseTimeline 390 = 79,1; Filled und Plain 390 = 77,5; InUseGate 1280 = 20,9; WithoutCounterparty 1280 = 56,2; TagsAndPlainAccount 79,1 / 110,5.
>   - 390 px:
>     - `WithAccount` 79,1 → 110,5
>     - `InUseTimeline` 79,1 → 110,5, beide Zellen
>     - `Filled` 77,5 → 79,1, beide Zellen
>     - `Plain` 77,5 → 79,1
>     - `InUseGate` 73,7 → 75,2
>   - 1280 px: `WithAccount` 77,5 → 79,1.
>   - Ohne Kennung sind die Höhen beim jetzigen CSS dieselben. Die Ursache ist also die Gruppe, nicht die Kennung.
>   - Damit sind die Werte aus R1-M1 zurück („WithAccount und InUseTimeline bei 390: 79,1 → 110,5“), jetzt auch ohne Kennung.
> - Widerspricht drei Stellen:
>   - `docs/backlog/0284-short-ref-visible.md:272`, Nachtrag zu Kriterium 2: „Die Zelle wird damit nie höher, sondern niedriger.“
>   - `docs/backlog/0284-short-ref-visible.md:415`: „Deshalb fällt der Umbruch nie zwischen Konto und Betrag.“
>   - Kommentar in `src/styles/v3.css:4474–4479` („or all three move to the second line“). Die Regel steht in `src/styles/v3.css:4484`.
> - Der Satz „mit und ohne Kennung gleich hoch“ im Nachtrag stimmt, aber er vergleicht mit dem neuen CSS, nicht mit dem Stand vorher.
> - Bilder: `.playwright-mcp/abn0284r3/btx-with-account-390-now.png` gegen `btx-with-account-390-headsim.png`.
> - Vorschlag: Die Gruppe darf nicht in sich umbrechen. Zum Beispiel nur Datum und Betrag als Paar binden, das Konto als eigenes Glied davor. Oder unter 640 px das alte Verhalten behalten. Sonst die Ausnahme mit Owner und Datum benennen und den Nachtrag korrigieren. Nachmessen mit `.playwright-mcp/abn0284r3/btxhead.js`.
>
> ## Hinweise
>
> - **H1 Ring bei gekürzten Namen rechts offen.** Das war schon vorher so und ist nicht durch 0284 entstanden. Mit `hidden` war dort der ganze Ring beschnitten, jetzt nur noch die rechte Kante.
>   - Wo der Inline-Link in einem kürzenden Kasten steht, fehlt die rechte Kante des Rings (Abdeckung 0 %). Der Ring endet 4 px hinter dem Kasten.
>   - `banktransactionlist--row-link` bei 1280, „T-0261 Kontoführungsentgelt August 2026“: Ring 141–359, Kasten endet bei 355.
>   - `banktransactioncell--tags-and-plain-account`: bei 1280 Ring 36–516 (Kasten 512), bei 390 Ring 36–354 (Kasten 350).
>   - Wo der Link selbst kürzt, ist der Ring geschlossen: Belegliste 390, Prüf-Übersicht 390, Auszug `WithReason`. Das sind zwei Antworten auf denselben Fall.
>   - Bild: `ring-btxcell-tags-1280-0.png`. Gehört zu R2-H6 (kürzende Kästen).
> - **H2 Bankzelle ohne Gegenpartei** (`banktransactioncell--without-counterparty`, auch die zweite Zelle in `InUseGate`).
>   - Die Kennung T-0261 steht vor dem Link des Verwendungszwecks, nicht darin. Der Link-Name enthält sie nicht.
>   - Der Ring des Zweck-Links ist bis auf die untere Kante abgeschnitten: Abdeckung links, rechts und oben 0. Ursache ist `.v2purp--inline .v2purp__text { overflow: hidden }` (`v3.css:4414`), das war schon vorher so.
>   - Die Ausnahme steht nur im Nachtrag R1-M4 der Spec. Der Prüfpunkt in `docs/design-guidelines.md:314` („im Link des Namens“) nennt sie nicht.
>   - Bild: `ring-btxcell-nocp-1280-0.png`.
> - **H3 `overflow-clip-margin` in zu schmaler Spalte.** In `banktransactionexcerpt--in-step` bei 1280 (die Spalte ist 10 px breit, R2-H5) malen die Auslassungspunkte jetzt 4 px weiter (8 Pixel abweichend, x 197–200). Das ist nur in dieser schon kaputten Spalte sichtbar. Bilder: `zoom-excerpt-instep-{clip,hidden}.png`.
> - **H4 Prop-Tabelle 0283, Zeile `value`** (`0283-record-key.md:63`): Dort steht „`null` zeigt den Gedankenstrich“. Mit `lead` zeigt `null` den leeren Platz. Die Zeile `lead` und das JSDoc von `value` sagen es richtig, die Zeile `value` nicht.
>
> ## Behoben, gemessen
>
> - **R2-M1 Fokusring:** Pixelvergleich fokussiert gegen unfokussiert bei `deviceScaleFactor` 3, gezählt nur Pixel nahe der Fokusfarbe #3B8FC4, bei 1280 und 390.
>   - Überall gilt: Der Ring umschließt Kennung und Namen. Der linke Rand ist zu 100 % da. Der Ring ist nicht geteilt (0 innere Kanten). `:focus-visible` greift.
>   - Werte bei 1280:
>     - Belegliste 31–251
>     - Liste `RowLink` 141–336,3
>     - Bankzelle `Filled` 36–256
>     - `InUseGate` 31–251
>     - `SourceDocumentRow` 31–176
>     - Belegzelle 223,9–629,2
>     - Auszug `WithReason` 183–349,3
>     - Seitenkasten 871–1181: D-0871 und, nach Aufklappen von „Zahlungen“, T-0207
>     - Prüf-Übersicht 31–297, echte Tab-Schritte vom aufgeklappten Kopf aus (2 bzw. 3 Schritte)
>   - Die Zahlen des Entwicklers stimmen.
> - **Regel `overflow: clip`:**
>   - A/B gegen `overflow: hidden !important` über 136 Stories × 2 Breiten = 272 Fälle (`clipab0–3.js`).
>   - 136 Fälle haben einen der fünf Kästen, darin 99 gekürzte Kästen. Alle tragen `text-overflow: ellipsis`, die Kürzung funktioniert.
>   - 0 Abweichungen in Seitenbreite, Seitenhöhe und Breite, Höhe oder Kürzung der Kästen.
>   - Pixel mit spürbarer Abweichung (Summe über 30): nur 1–3 Pixel Kantenglättung in 10 Fällen, dazu H3.
> - **R2-M2 im gefragten Sinn:** In keiner der 19 Zellen (7 Stories × 2 Breiten) ist der Name gekürzt, während die Gruppe in Zeile 2 steht und der Name allein in die volle Zeile passen würde.
>   - Gekürzt ist nur `TagsAndPlainAccount`: Der Name braucht 522,7 px bei 472 bzw. 310 px Zeile.
>   - Die Höhen mit und ohne Kennung sind gleich. Der neue Mangel M1 steht oben.
> - **R2-M3:** Der Owner-Entscheid steht wörtlich und datiert in `0284:419`. Die Zahlen stimmen:
>   - 1280: 37,1 → 52,2 px; 4 Zeilen in `Variants`, 9 von 17 in `InExpander`.
>   - 390, `Variants`: +15,2 px (96,7 → 111,9; 116,1 → 131,3; 193,6 → 208,8; 215,0 → 230,1).
>   - `InDrawerWithAll` bleibt bei 52,2.
> - **R2-M4:**
>   - Die Zeile `lead` in 0283 stimmt mit `RecordKey` in `src/ui/v3/primitives/Cells.tsx` überein: `boolean`, `false`, gedämpft, 8 px gemessen. Der Platzhalter ist 45 px breit, so breit wie die Kennung. `href` und `tone` werden ignoriert.
>   - Der Docblock nennt `lead`.
>   - Die Story `v3-primitives-tabelle-zellen--record-key-lead` gibt es:
>     - Die gemischte Liste zeigt 1 Platzhalter, alle Namen bei x 88.
>     - Die Liste ohne Kennung zeigt keinen Platzhalter.
>   - Kasten bei 390 bestätigt: 110,4/96,1 und 116,5/115,5. Gegen die Ausgangswerte aus Runde 1 sind das +19,3 bis 19,4 px.
>   - `JournalEntryReviewList`: alle 4 Stories ohne `.v3docref` und ohne D-/T-Kennung. Die Korrektur stimmt.
> - **Runde 1/2, nichts wieder kaputt:**
>   - Abstand Kennung → Name überall 8,0 px.
>   - Kennung überall rgb(92,92,92), JetBrains Mono 12,5 px, Gewicht 400.
>   - Namen je Liste an einer Kante: Belegliste und `Kinds` 88, Prüf-Übersicht 88, Liste 198/88, Auszug 240/88, Seitenkasten 950/110, `Stuck` 347/88.
>   - Kein Platzhalter in einer Liste ohne Kennung (0 Fälle).
>   - Link-Namen: „D-0412 Bürobedarf Meier GmbH“, „T-0265 Handwerk Schulz KG“, „T-0261 Bürobedarf Meier GmbH“, „D-0287 Serverhaus Nord GmbH“, im Seitenkasten der Button „D-0871 Wolkenhaus S.à r.l. …“.
> - **Befehle:**
>   - `pnpm typecheck` grün.
>   - `check:css` grün (dist passt), `check:language`, `check:when`, `check:type`, `check:icons`, `check:contrast` und `check:format` grün.
>   - `check:classes` meldet nur v3clt__step, v3clt, v2tbl__foot und cy-page.
>
> ## Fazit
>
> Nicht abnahmefähig, wegen M1. Die Bankzelle ist ohne Kennung höher als vorher: bei 390 px +31,4 px in `WithAccount` und `InUseTimeline`, +1,5 bis 1,6 px in vier weiteren Fällen. Das widerspricht dem datierten Nachtrag zu Kriterium 2. H1 bis H4 blockieren nicht.
>
> Skripte: `.playwright-mcp/abn0284r3/` (`ring-1280.js`, `ring-390.js`, `ring-nocp.js`, `clipab0–3.js`, `btx.js`, `btxhead.js`, `lead.js`). Bilder liegen im selben Ordner als `ring-*.png`, `btx-*.png` und `zoom-*.png`.

## Nachtrag Behebung Runde 3 (2026-12-09)

### Mangel M1 Bankzelle

- **Ursache, zwei Teile:**
  - Die Gruppe aus Konto, Datum und Betrag ging bei 390 px als Ganzes in Zeile 2 und brach dort selbst um. Konto (113 px), Datum und Betrag brauchen zusammen 340 px, die Zeile hat 310.
  - Die +1,5 bis 1,6 px kamen nicht aus der Gruppe, sondern aus dem Kasten um das Datum (`.v2btx__when`). Er erbte 16 px Schrift und trug damit einen Zeilen-Strut von 24,8 px um ein Datum von 19,4 px. Je nachdem, in welche Zeile der Umbruch das Datum setzte, wurde diese Zeile höher. Das war schon vor 0284 so und fiel erst auf, als sich die Zeilen neu verteilten.
- **Behebung:**
  - Das Konto hat in der Gruppe die Basis 0 (`flex: 1 1 0; min-width: 0; max-width: max-content`). Es bricht also nie um. Wo Platz ist, nimmt es seine volle Breite; wo keiner ist, wird es gekürzt, mit `title`. Für die Basis der Gruppe zählt es weiter ganz (`max-width: max-content`), deshalb geht die Gruppe auf einer breiten Zeile lieber nach unten, als das Konto zu kürzen.
  - `.v2btx__when` hat jetzt die Schriftgröße des Datums darin (`--fs-ui-sm`). Damit ist jede Zeile gleich hoch, egal wo das Datum steht.
  - Die Regel heißt jetzt: **Jede Kürzung spart eine Zeile, und zuerst gibt das Konto nach.** Der Name wird nur gekürzt, wenn alles in eine Zeile passt oder er allein die Zeile überragt.
- **Gemessen** mit `.playwright-mcp/fix0284/r3-yield.js`. Die Nachstellung des Stands vor 0284 ist dieselbe wie in `btxhead.js`, zusätzlich mit dem alten Konto (`flex: 0 0 auto`) und dem geerbten Strut. Höhe `.v2btx` vorher → jetzt, mit und ohne Kennung jeweils gleich:
  - 1280 px:
    - `Filled` 46,2 → 42,3, beide Zellen
    - `WithoutCounterparty` 56,2 → 19,4
    - `WithAccount` 77,5 → 73,7
    - `TagsAndPlainAccount` 79,1 → 73,7. Mit Kennung ist der Name gekürzt, weil er allein die Zeile überragt (523 px bei 472).
    - `Plain` 46,2 → 42,3
    - `InUseTimeline` 46,2 → 42,3, beide Zellen
    - `InUseGate` 42,3 / 20,9 → 42,3 / 19,4
  - 390 px:
    - `Filled` 77,5 → 73,7, beide Zellen
    - `WithoutCounterparty` 56,2 → 50,8
    - `WithAccount` 79,1 → 73,7, das Konto gekürzt (83 von 113 px)
    - `TagsAndPlainAccount` 110,5 → 73,7, das Konto gekürzt (83 von 113 px), der Name überragt allein die Zeile
    - `Plain` 77,5 → 73,7
    - `InUseTimeline` 79,1 → 73,7, das Konto gekürzt (89 bzw. 109 von 113 px)
    - `InUseGate` 73,7 / 52,3 → 73,7 / 50,8
  - Zusätzlich jede Zelle auf 200 px Breite gezwungen (bei 1280): nichts ragt über den Rand, keine Zelle ist höher als vorher (zum Beispiel `WithAccount` 140,3 → 105,0, `Filled` 110,5 → 105,0). Das Konto ist auf 61 von 113 px gekürzt. Datum und Betrag brechen erst hier um, weil sie allein breiter sind als die Zeile.
  - Ein Name „gekürzt, obwohl er allein in die volle Zeile passt“ kommt in keinem Fall vor.
  - Bilder: `.playwright-mcp/fix0284/r3-btx-with-account-390.png`, `r3-btx-in-use-timeline-390.png`, `r3-btx-with-account-390-acctfocus.png` (Fokus auf dem gekürzten Konto-Link, `:focus-visible`).
- **Folge, als Annahme benannt:** Bei 390 px steht „Commerzban…“. Die Kontonummer steht nur im `title` und hinter dem Link. Die Gegenvariante (Konto neben dem Namen, Datum und Betrag als Paar) kürzt stattdessen den Namen: „T-0261 Bürobedarf Meier G…  Commerzbank · 1210“. Sie kürzt ihn aber auch dort, wo das Konto ohne Verlust in Zeile 2 passen würde: bei Zellbreiten von etwa 340 bis 470 px, gemessen in `TagsAndPlainAccount` bei 1280 ohne Kennung. Ich habe nach der Rangfolge der Komponente entschieden: Der Name ist die Identität und trägt Link und Kennung, das Konto ist die dritte Angabe (JSDoc `account`). Kippt der Owner die Rangfolge, ist das eine Umstellung im DOM und zwei Regeln.

### Korrekturen an früheren Nachträgen

- Nachtrag zu Kriterium 2 („nie höher, sondern niedriger“): Das galt in Runde 2 nicht. Jetzt stimmt es, gemessen in allen 14 Story-Breiten-Fällen und bei 200 px.
- Nachtrag R2-M2, Satz „Deshalb fällt der Umbruch nie zwischen Konto und Betrag“: Das war falsch. Richtig ist: Das Konto bricht nie um. Datum und Betrag trennen sich erst, wenn sie allein breiter sind als die Zeile: in den Stories unter etwa 215 px, mit Konto unter etwa 227 px, weil die Lücke vor dem Datum bleibt.
- Nachtrag R2-M2, „mit und ohne Kennung gleich hoch“: Das stimmte, verglich aber mit dem neuen CSS und nicht mit dem Stand vor 0284. Die Messung oben vergleicht mit dem Stand vorher.

### Hinweise

- **H1** bleibt bei R2-H6 (kürzende Kästen, eigener Punkt). Dazu kommt jetzt der gekürzte Konto-Link: Auch dort fehlt die rechte Kante des Rings, die linke ist ganz.
- **H2** behoben: Der Prüfpunkt in `docs/design-guidelines.md` §9 nennt jetzt den Fall „Verwendungszweck statt Name“. Dort steht die Kennung vor dem Link des Zwecks. Der abgeschnittene Ring des Zweck-Links (`.v2purp--inline .v2purp__text`) war schon vorher so und gehört zu R2-H6.
- **H3** bleibt bei R2-H5: Die Spalte ist 10 px breit.
- **H4** behoben: Die Zeile `value` in 0283 nennt jetzt den leeren Platz bei `lead`.

### Prüfungen

- `pnpm typecheck` grün, `pnpm build:css` geschrieben, `check:css` grün.
- `check:language`, `check:when`, `check:type`, `check:icons`, `check:contrast` und `check:format` grün.
- `check:classes` meldet nur die bekannten Klassen.

## Abnahme (Runde 4, 2026-12-09, fremder Agent)

Protokoll wörtlich. Nur die absoluten Pfade sind auf den Repo-Pfad gekürzt (`.playwright-mcp/…`).

> # Abnahme 0284, Runde 4 (2026-12-09, fremder Prüfer)
>
> **Ergebnis: nicht abnahmefähig.** Die Zahlen im Nachtrag stimmen, aber die Aussage „nie höher“ gilt nur für die gemessenen Breiten.
> - Bei 390 px werden in zwei Sachverhalt-Stories die Zellen ohne Kennung eine ganze Zeile höher als vorher (M1).
> - Ohne Kennung wird jetzt auch das Konto gekürzt, wo vorher alles ganz stand. Höhe spart das nicht. Diese Abweichung von Kriterium 2 ist nicht benannt (M2).
>
> Im Baum habe ich nichts geändert: `git status` zeigt weiter 44 Einträge. Meine Skripte und Bilder liegen in `.playwright-mcp/abn0284r4/`. Der Ordner ist git-ignoriert.
>
> So habe ich „vorher“ nachgestellt: Kennung entfernt, keine Gruppe, Name `1 1 auto`, Konto `0 0 auto` ohne Kürzung, Datum mit geerbter Schriftgröße. Das trifft alle früher veröffentlichten Werte.
>
> ## Mängel
>
> **M1 Bankzelle: ohne Kennung höher als vorher, außerhalb der gemessenen Breiten**
> - **Ursache:** die feste Basis `flex: 100 1 16ch` des Namens (`src/styles/v3.css:4466`).
>   - Ist ein Name schmaler als 16ch (142,5 px), hält er trotzdem 142,5 px frei. Datum und Betrag rutschen dann in Zeile 2.
>   - Vorher passten Name, Datum und Betrag in diesen Fällen in eine Zeile.
> - **Gemessen, vorher → jetzt:**
>   - `seiten-sachverhalt-einträge--payment-foreign-currency` und `--pass-through-twin` bei 390 px: 42,3 → 73,7 (+31,4).
>     - Die Zelle ist 316 px breit, die Namen 101 bzw. 109 px.
>     - Die Zellen haben dort keine Kennung.
>   - `--payment-foreign-currency` bei 430 px: ebenfalls 42,3 → 73,7.
>   - `banktransactioncell--filled`, zweite Zelle (Name 115 px, ohne Kennung):
>     - bei Viewport 414–440 px: 46,2 → 73,7 (+27,5);
>     - im Breiten-Durchlauf (Zelle 180–1000 px, alle 9 Zellen) nur bei Zellbreite 334–360 px.
> - **Widerspricht:**
>   - `docs/backlog/0284-short-ref-visible.md:272` („nie höher, sondern niedriger“);
>   - der Korrektur in `:585` („Jetzt stimmt es“). Die 14 Story-Breiten und 200 px stimmen, gelten aber nicht allgemein.
> - **Getesteter Weg, nicht im Baum:** `.v2btx__who { max-width: max-content }`.
>   - Breiten-Durchlauf 180–1000 px, mit und ohne Kennung: 0 Fälle höher.
>   - Beide Sachverhalt-Stories bleiben bei 42,3 wie vorher.
>   - Name gekürzt, obwohl er allein passt: 0. Konto gekürzt, obwohl die Gruppe passt: 0. Überstand: 0.
>   - Ring und Hover habe ich mit dieser Regel nicht geprüft.
> - **Bilder:** `case-foreign-currency-390-now.png` gegen `-head.png`.
> - **Skripte:** `btx4b.js` (Durchlauf), `btx4c.js` (echte Viewports), `btx4p.js` und `btx4cp.js` (Test mit `max-width`).
>
> **M2 Konto ohne Kennung gekürzt, nicht benannt**
> - Bei 390 px ohne Kennung:
>   - `WithAccount`: jetzt „Commerzban…“ (83 von 113 px), vorher stand alles ganz.
>   - `InUseTimeline`: jetzt 89 und 109 von 113 px, vorher stand alles ganz.
>   - Vorher standen Name (185 bzw. 191 px) und Konto ganz in Zeile 1.
> - Gewonnen ist dabei keine Höhe.
>   - Die alte Anordnung nur mit der neuen Datumsgröße ergibt ebenfalls 73,7 und kürzt nichts.
>   - Die 5,4 px Gewinn stammen allein vom Datumskasten.
> - Kriterium 2 („ohne `shortRef` pixelgleich“) nennt als Abweichung der Bankzelle nur die Kürzung des Namens und die Höhe.
> - Die „Folge, als Annahme benannt“ (`:581`) beschreibt nur den Fall mit Kennung.
> - Bilder: `cell-with-account-390-nokey.png` gegen `-head.png`.
>
> ## Bewertung: Konto statt Name kürzen
>
> - **Mit Kennung: in Ordnung.**
>   - Das folgt der Rangfolge der Komponente: `account` ist laut JSDoc die dritte Angabe.
>   - Die Kürzung hat Auslassungspunkte, `title` und Link, wie der Name seit 0100.
>   - Die Zahl „340 bis 470 px“ für die Gegenvariante habe ich nicht nachgemessen.
> - **Ohne Kennung: Owner-Frage.** Hier verliert die Zelle Information gegenüber vorher und gewinnt nichts.
>   - Das ist eine Ausnahme zu Kriterium 2. Nach CLAUDE.md §7 entscheidet der Owner darüber.
>   - Bis zur Antwort gehört die Abweichung in den Nachtrag zu Kriterium 2. Daraus folgt M2.
>
> ## Hinweise
>
> - **H1 Die Kürzung trifft die Kontonummer.**
>   - „Commerzban…“ verliert „1210“, also genau den Teil, der zwei Konten derselben Bank unterscheidet.
>   - Bei 390 px, also auf Touch-Geräten, erreicht man `title` nicht.
>   - In `TagsAndPlainAccount` ist das Konto kein Link. Dort ist die Nummer in der Zelle gar nicht erreichbar.
>   - Vorschlag, falls die Rangfolge bleibt: den Banknamen kürzen und die Nummer stehen lassen. Das geht innerhalb von `.v2btx__acct` und braucht kein neues Wort.
> - **H2 Fokusring am gekürzten Konto-Link** (Bestätigung der Aussage im Nachtrag, DPR 3, `:focus-visible`):
>   - links, oben und unten zu 100 % da, rechts 0;
>   - Ring 36–127,3 px bei Kasten 40–123,4 px (`WithAccount` bei 390);
>   - `InUseTimeline`: 33–130,3 und 33–150.
>   - Gehört zu R2-H6. Bild: `ring-acct-with-account-0.png`.
> - Es bleiben die früheren Hinweise R2-H5 (Spalte 10 px) und R2-H6 (kürzende Kästen).
>
> ## Behoben, gemessen
>
> - **R3-M1 bei den Story-Breiten:** Alle Höhen im Nachtrag (`:563–577`) stimmen auf die Zehntelstelle, mit und ohne Kennung gleich.
>   - 1280 px:
>     - `Filled` 46,2 → 42,3
>     - `WithoutCounterparty` 56,2 → 19,4
>     - `WithAccount` 77,5 → 73,7
>     - `TagsAndPlainAccount` 79,1 → 73,7; mit Kennung ist der Name gekürzt
>     - `Plain` 46,2 → 42,3
>     - `InUseTimeline` 46,2 → 42,3
>     - `InUseGate` 42,3/20,9 → 42,3/19,4
>   - 390 px:
>     - `Filled` 77,5 → 73,7
>     - `WithoutCounterparty` 56,2 → 50,8
>     - `WithAccount` 79,1 → 73,7, Konto 83/113
>     - `TagsAndPlainAccount` 110,5 → 73,7, Konto 83/113
>     - `Plain` 77,5 → 73,7
>     - `InUseTimeline` 79,1 → 73,7, Konto 89/113 und 109/113
>     - `InUseGate` 73,7/52,3 → 73,7/50,8
>   - 200 px: `WithAccount` 140,3 → 105,0, `Filled` 110,5 → 105,0, Konto 61/113, nichts ragt über.
> - **Regeln im Breiten-Durchlauf** (180–1000 px, 9 Zellen, mit und ohne Kennung):
>   - Name gekürzt, obwohl er allein in die Zeile passt: 0.
>   - Konto gekürzt, obwohl die ganze Gruppe in eine eigene Zeile passt: 0.
>   - Überstand über die Zelle: 0.
>   - Datum und Betrag trennen sich nur unter 216 px (ohne Konto) bzw. 228 px (mit Konto). Das bestätigt „unter etwa 215/227 px“.
> - **Datumskasten:**
>   - Der Text bleibt gleich: 12,5 px, Gewicht 400, 127,47 px breit, 15 px hoch.
>   - Nur der Kasten schrumpft: 24,8 → 19,4 px, in `InUseGate` 20,9 → 19,4 px.
> - **Konto:** `title` ist „Commerzbank · 1210“, der Name des Links bleibt unverändert.
> - **H2 aus Runde 3:** behoben, `docs/design-guidelines.md:314` nennt den Fall „Verwendungszweck statt Name“.
> - **H4 aus Runde 3:** behoben, `docs/backlog/0283-record-key.md:63` nennt den leeren Platz bei `lead`.
> - **Rückfälle aus Runde 1 bis 3** (`abn0284r3/lead.js`, 1280 und 390 px): alle Werte wie in Runde 3.
>   - Abstand 8 px; Farbe rgb(92,92,92); JetBrains Mono 12,5 px.
>   - Pro Liste eine Kante für die Namen.
>   - 0 Platzhalter in Listen ohne Kennung.
>   - Die Link-Namen sind unverändert.
> - **Sachverhalt-Seite:** 12 Stories enthalten die Bankzelle.
>   - Bei 1280 px alle 42,3, wie vorher.
>   - Bei 390 und 430 px gleich hoch oder niedriger, außer den Fällen unter M1.
> - **Befehle:**
>   - `pnpm typecheck` grün.
>   - `check:css` (dist passt), `check:language`, `check:when`, `check:type`, `check:icons`, `check:contrast` und `check:format` grün.
>   - `check:classes` meldet nur die vier bekannten Klassen.
>
> ## Fazit
>
> Nicht abnahmefähig.
> - **M1:** Ohne Kennung wird die Zelle bis zu +31,4 px höher. Das passiert in zwei Sachverhalt-Stories bei 390 px und widerspricht Kriterium 2. Wahrscheinlich reicht eine Deklaration; der Weg ist getestet.
> - **M2:** Die Konto-Kürzung ohne Kennung ist eine unbenannte Abweichung. Sie muss benannt und dem Owner vorgelegt werden, oder sie wird vermieden.
>
> Die Rangfolge „Konto vor Name“ mit Kennung ist in Ordnung.

## Nachtrag Behebung Runde 4 (2026-12-09)

### M1 Bankzelle: kurzer Name hielt 16 Zeichen frei

- **Behebung** wie vom Prüfer getestet: `.v2btx__who { max-width: max-content }`. Ein Name unter 16 Zeichen hält nur seine eigene Breite frei.
- **Gemessen** mit `.playwright-mcp/fix0284/r4-sweep.js`, 4.620 Fälle:
  - Alle Stories mit Bankzelle: 7 `BankTransactionCell` und die Sachverhalt-Einträge.
  - Zellbreite 180–1000 px in Schritten von 4 px, dazu echte Viewports 390, 414, 430, 440 und 1280.
  - „Vorher“ ist nachgestellt wie beim Prüfer.
  - Ohne Kennung höher als vorher: 0. `payment-foreign-currency` und `pass-through-twin` bei 390 px stehen wieder bei 42,3.
  - Mit Kennung höher als ohne: 0. Mit Kennung höher als vorher: 0.
  - Name gekürzt, obwohl er allein in die Zeile passt: 0.
  - Konto gekürzt, obwohl die Gruppe in eine eigene Zeile passt: 0.
  - Überstand über die Zelle: 0.
- **Grenze, die keine Story zeigt:** ein Name unter 16 Zeichen **mit** Kennung.
  - Gemessen mit eingesetzter Kennung `T-0999` (`r4-shortkey.js`) bei 390 px:
    - `payment-foreign-currency`: Name 79 px, mit Kennung 132 px, Höhe 42,3 → 73,7.
    - `pass-through-twin`: 94 → 147 px, ebenfalls 42,3 → 73,7.
  - Bei 430 und 1280 px bleibt es bei 42,3.
  - Kennung, Name, Datum und Betrag passen dort nicht in eine Zeile. Die Zeile ließe sich nur halten, wenn ein kurzer Name unter seine eigene Breite gekürzt würde („T-0999 Kont…“). Das tut die Regel nicht: Sie kürzt bis auf 16 Zeichen, nicht weiter.
  - Das ist derselbe Fall wie R2-M3, Owner-Entscheid 2026-12-09: Die Kennung bleibt sichtbar, auch wenn die Zeile dadurch höher wird.
- **Korrektur:** Der Satz „Jetzt stimmt es“ im Nachtrag Runde 3 galt nur für die gemessenen Breiten. Er gilt jetzt für den ganzen Durchlauf, mit der Grenze oben.

### M2 Konto ohne Kennung gekürzt: benannt, Owner-Frage

- **Benannte Abweichung zu Kriterium 2.** Ohne Kennung kürzt die Bankzelle das Konto, wo es vorher ganz stand.
  - Im Durchlauf sind das 191 von 4.620 Fällen.
  - Gezählt gegen die alte Anordnung mit der neuen Datumsgröße (`r4-acct2.js`), damit der Gewinn aus dem Datumskasten nicht mitzählt:
    - 137 Fälle sparen eine Zeile.
    - 54 sparen nichts: `WithAccount` (17 im Durchlauf, dazu 390 und 414 px), `InUseTimeline` (29 im Durchlauf, dazu beide Zellen bei 390 px), `TagsAndPlainAccount` (3), `payment-out-full` (1).
  - In den 54 Fällen stand vorher das Konto neben dem Namen, Datum und Betrag in Zeile 2.
- **Warum nicht vermieden:**
  - Die Anordnung hängt nicht an der Breite des Namens, damit die Kennung keine Zeile kostet (R1-M1).
  - Das Konto neben dem Namen zu halten, wo beide passen, ginge nur über die Breite des Namens.
  - Die Gegenvariante (Konto fest neben dem Namen) kürzt mit Kennung den Namen, auch wo das Konto unten ohne Verlust passen würde (Runde 3, „Folge, als Annahme benannt“).
- **Owner-Frage, offen seit 2026-12-09:** Was weicht in der Bankzelle, wenn der Platz nicht reicht?
  - (a) Das Konto kürzt am Ende. So ist es jetzt gebaut, mit `title`. Die Kontonummer geht dabei zuerst verloren (Hinweis H1 des Prüfers): Auf Touch-Geräten erreicht man `title` nicht, und in `TagsAndPlainAccount` ist das Konto kein Link.
  - (b) Das Konto steht fest neben dem Namen, Datum und Betrag bilden ein Paar. Ohne Kennung ist das wie vorher. Mit Kennung kürzt der Name, auch wo es nicht nötig wäre.
  - (c) Wie (a), aber das Konto kürzt vorn („…bank · 1210“), die Nummer bleibt. Das wäre die einzige Kürzung im Set, die vorn kürzt, also eine benannte Ausnahme zu „Gleiches sieht gleich aus“.
  - Bis zur Antwort gilt (a).

### Hinweise

- **H1** steht in der Owner-Frage, Variante (c).
- **H2** bestätigt: Am gekürzten Konto-Link fehlt die rechte Kante des Rings. Das gehört zu R2-H6.
- R2-H5 und R2-H6 bleiben.

### Prüfungen

- `pnpm typecheck` grün, `pnpm build:css` geschrieben, `check:css` und `check:type` grün.

## Abnahme (Runde 5, 2026-12-09, fremder Agent)

Protokoll wörtlich. Nur die absoluten Pfade sind gekürzt (`.playwright-mcp/…`, `scratchpad/…`).

> ## Abnahme 0284, Runde 5 (2026-12-09)
>
> Geprüft auf dem Stand (a), wie er im Baum liegt. Im Baum ist nichts geändert, `git status --short` zeigt wie zu Beginn 44 Zeilen.
>
> ### Ergebnis
>
> - **R4-M1 ist behoben.** Ohne Kennung ist keine Zelle höher als vorher. Das gilt im ganzen Durchlauf und in allen Sachverhalt-Stories.
> - **Ring und Hover sind mit `max-width: max-content` unverändert.**
> - **Die Grenze „kurzer Name mit Kennung“:**
>   - Die Zahlen stimmen.
>   - Der Umfang ist größer als benannt.
>   - Der Verweis auf R2-M3 trägt nur halb.
>   - Das ist kein Mangel, siehe H1.
> - **R4-M2:** Die Zählung 191 / 137 / 54 ist exakt bestätigt. Mit dem Owner-Entscheid (c) ist die Frage beantwortet. Gebaut ist (c) noch nicht.
> - **Rückfälle aus Runde 1 bis 4:** keine.
>
> ### Mängel
>
> Am Stand (a) keine.
>
> ### Hinweise
>
> **H1 Grenze „kurzer Name mit Kennung“.** Gemessen mit `btx5k.js`, eingesetzte Kennung `T-0999`, 4.992 Fälle.
>
> - **Zahlen:** Die Werte des Entwicklers stimmen: 79 → 132 px, 94 → 147 px, 42,3 → 73,7 px bei 390. Bei 430 und 1280 px bleibt es bei 42,3.
> - **Umfang:** In 58 Fällen kostet die Kennung eine Zeile, also +31,4 px. Der Name wird dabei in keinem Fall gekürzt. Das sind mehr Fälle, als der Nachtrag (`0284-short-ref-visible.md:743–749`) nennt:
>   - `seiten-sachverhalt-einträge--payment-foreign-currency`: bei 390 **und 414**, dazu im Durchlauf bei Zellbreiten 294–346 px (27 Breiten).
>   - `--pass-through-twin`: bei 390 **und 414**, dazu bei 302–348 px (24 Breiten).
>   - **`--open-item-paid`** fehlt im Nachtrag ganz. Name 138 → 191 px. Bei Viewport 440 springt die Höhe 42,3 → 73,7, im Durchlauf bei 366–368 px.
> - **„Keine Story zeigt“ führt in die Irre.** In der App trägt jede Zahlung eine Kennung. Auf dem Handy ist das der Regelfall für jeden Namen unter 16 Zeichen (142,5 px). Am Desktop tritt der Fall nur bei einer Zellbreite von 294–368 px auf, bei 1280 px zeigt ihn keine Story.
> - **Verweis auf R2-M3:**
>   - R2-M3 entscheidet: „Kennung sichtbar, auch wenn die Zeile höher wird“.
>   - Hier ist die Kennung in beiden Varianten sichtbar. Die Frage ist eine andere: ganzer Name oder flache Zeile. Die entscheidet R2-M3 nicht.
>   - Die Wahl ist trotzdem richtig. Der Name zeigt immer mindestens seine eigene Breite oder 16 Zeichen, je nachdem, was kleiner ist. Einen kurzen Namen unter 16 Zeichen zu kürzen, während ein langer 16 behält, wäre ungleich.
>   - Es bricht keine Regel: Kriterium 3 gilt nur bei 1280 px. Eine Owner-Frage ist deshalb nicht nötig.
> - **Bitte im Nachtrag korrigieren:**
>   - Viewports 390, 414 und 440 nennen, dazu die dritte Story.
>   - „In der App der Regelfall“ statt „keine Story zeigt“.
>   - Als Begründung die 16-Zeichen-Regel, nicht „derselbe Fall wie R2-M3“.
> - **Empfehlung:** Eine Sachverhalt-Story mit kurzem Namen und Kennung (CLAUDE.md §4.3, realistische Daten).
>
> **H2 Kriterien-Nachtrag und Status der Spec.**
>
> - `0284-short-ref-visible.md:271` spricht von „zwei benannten Abweichungen“. Die Kontokürzung aus R4-M2 ist eine dritte. Sie steht nur in `:754`.
> - `:272` „nie höher, sondern niedriger“ stimmt jetzt. Gemessen: 0 von 9.152 Fällen höher.
> - Status in `:5` steht noch auf „in Abnahme (Runde 3)“.
>
> **H3 Owner-Entscheid (c) festhalten.**
>
> - **Spec:** Die Owner-Frage in `:764–768` schließen. (c) wörtlich mit Datum eintragen. „Bis zur Antwort gilt (a)“ streichen.
> - **Guideline:** Benannte Ausnahme zur Kürzung am Ende, mit Owner und Datum (CLAUDE.md §3).
> - **Die Behauptung „einzige Kürzung im Set, die vorn kürzt“ hält.**
>   - Gesucht in `src/ui/v3` und `src/styles`: kein `direction: rtl`, kein `text-overflow` mit Zeichenkette, kein vorangestelltes „…“.
>   - Es gibt aber einen nahen Nachbarn: `clipMiddle` (`src/ui/v3/entities/source-document/SourceDocument.tsx:166`) kürzt Dateinamen in der Mitte, damit die Endung bleibt. Den als `@instead` oder Nachbarfall nennen.
> - **Was ich an (c) messen werde:**
>   - Die Nummer ist in allen 191 Fällen sichtbar.
>   - Wenn (c) mit `direction: rtl` gebaut ist: Reihenfolge von „·“ und Ziffern.
>   - Der Vorlesetext ist ganz, `title` bleibt.
>   - Ring am Konto-Link (heute fehlt die rechte Kante, R2-H6).
>   - Kein Rückfall von M1 und der Grenze aus H1.
>
> **H4 `check:classes` ist rot, aber nicht wegen 0284.**
>
> - Vier Klassen ohne CSS-Regel:
>   - `v3clt` und `v3clt__step` in `ClarificationThread.tsx` (zuletzt in Commit 486ec43, 0285)
>   - `v2tbl__foot` in `Table.tsx`
>   - `cy-page` in `ClientYearPage.tsx`
> - Keine der drei Dateien ist geändert, und der CSS-Diff berührt keine dieser Klassen.
> - Bitte an die Sitzung von 0285 geben.
>
> **Bleiben bestehen:** R2-H5, R2-H6 (Tags-Ring rechts offen) und R3-H2 (Ring am Link des Verwendungszwecks ohne Gegenpartei). Alle drei messen gleich wie in Runde 3.
>
> ### Behoben, gemessen
>
> **R4-M1** (`btx5.js`, unabhängig vom Skript des Entwicklers, Schritt 2 px statt 4 px):
>
> - 19 Stories: 7 `BankTransactionCell` und 12 Sachverhalt-Einträge.
> - Natürliche Breite, dazu Zellbreite 180–1000 px bei 1280, dazu Viewports 440, 430, 414 und 390. Zusammen 9.152 Fälle.
> - In allen Fehlerklassen 0:
>   - ohne Kennung höher als vorher
>   - mit Kennung höher als vorher
>   - mit Kennung höher als ohne
>   - Name gekürzt, obwohl er passt
>   - Konto gekürzt, obwohl die Gruppe passt
>   - Überstand
> - Ohne Kennung niedriger als vorher: 4.962 Fälle, gleich hoch: 4.190.
> - `payment-foreign-currency` und `pass-through-twin` stehen bei 390 wieder auf 42,3 px.
>
> **Ring** (Pixelvergleich bei DPR 3; `ring-1280.js`, `ring-390.js`):
>
> | Story | Ring bei 1280 und 390 |
> |---|---|
> | Filled | 36–256 |
> | InUseGate | 31–251 |
> | WithAccount | 36–256 |
>
> - Bei allen drei sind die vier Kanten zu 1,0 abgedeckt, ohne inneren Strich.
> - Kennung und Name liegen im Ring, mit 4 px Abstand.
> - Das ist gleich wie in Runde 3.
> - `.v2btx__who` endet jetzt am Link: 251,8 statt 284,4 bei 1280. Der Ring ragt 4 px darüber und bleibt ganz, weil `overflow-clip-margin: 4px` greift.
>
> **Hover** (`hover.js`, jetziger Stand gegen `max-width: none`):
>
> - 7 Stories bei 1280 und 390, 18 Links.
> - Die Link-Rechtecke sind überall gleich.
> - Hover färbt von rgb(43,111,156) auf rgb(26,58,92), mit Zeiger-Cursor; `title` ist vorhanden.
> - 6 px rechts vom Namen reagiert kein Hover, weder vorher noch jetzt.
> - Einzige Änderung: Der Kasten `.v2btx__who` ist schmaler. Damit wird auch die `title`-Fläche schmaler, aber nur bei ungekürzten Namen, wo der Tooltip ohnehin nichts Neues zeigt.
>
> **R4-M2 Zählung:** 191 von 4.620 Fällen exakt bestätigt. 137 sparen eine Zeile, 54 sparen nichts:
>
> | Story | Fälle ohne Gewinn |
> |---|---|
> | WithAccount | 17 im Durchlauf, dazu 414 und 390 |
> | InUseTimeline | 29 im Durchlauf, dazu 2 bei 390 |
> | Tags | 3 |
> | payment-out-full | 1 |
>
> - Die Benennung reicht.
> - Mit (c) ist die Owner-Frage beantwortet. Offen bleiben der Bau und die Doku aus H3.
>
> **Rückfälle** (`lead.js`, 15 Stories bei 1280 und 390):
>
> - Kennung rgb(92,92,92), JetBrains Mono, 12,5 px, Gewicht 400.
> - 8 px Abstand zum Namen, eine Namenskante je Liste.
> - Falsche Platzhalter: 0. Die Vorlesenamen beginnen mit der Kennung.
>
> **Prüfbefehle:**
>
> - Grün: `typecheck`, `check:css`, `check:type`, `check:language`, `check:when`, `check:icons`, `check:contrast`, `check:format`.
> - Rot: `check:classes`, siehe H4.
> - Log: scratchpad/r5-checks.log
>
> **Skripte und Bilder:** `.playwright-mcp/abn0284r5/` (`btx5.js`, `btx5k.js`, `ring-1280.js`, `ring-390.js`, `ring-nocp.js`, `hover.js`, `lead.js`, `ring-*.png`).
>
> ### Fazit
>
> **R4-M1 ist abgenommen.** Ring, Hover und alle Rückfallprüfungen sind am Stand (a) ohne Befund.
>
> **0284 als Ganzes: nicht abnahmefähig.** Der einzige Grund: Der Baum zeigt (a), der Owner hat (c) entschieden.
>
> Abnahmefähig wird 0284 mit:
> - dem Bau von (c),
> - den Doku-Korrekturen aus H1 bis H3,
> - einer Prüfung von (c). Dafür laufe ich `btx5.js` und `btx5k.js` neu und messe die Punkte aus H3.

## Nachtrag Behebung Runde 5 (2026-12-09)

### Owner-Entscheid zu R4-M2: Variante (c)

- **Owner 2026-12-09**, Antwort auf die Frage im Nachtrag Runde 4: „c“.
  - Das Konto in der Bankzelle kürzt vorn, die Nummer am Ende bleibt.
  - Die Owner-Frage ist damit geschlossen. Der Satz „Bis zur Antwort gilt (a)“ gilt nicht mehr.
- **Gebaut:**
  - `src/styles/v3.css`, `.v2btx__acct`: `direction: rtl` setzt die Auslassungspunkte nach links.
  - `BankTransactionCell.tsx`: Ein `<bdi dir="ltr">` um Name und Link hält die Leserichtung der Bezeichnung.
  - `title` bleibt am Kasten, der Vorlesetext ist die ganze Bezeichnung.
  - Die Bezeichnung endet in allen bekannten Formen mit der Nummer: `Commerzbank · 1210` in den Stories, `Name · IBAN` aus `payment-account-options.ts`, `Bankname Kontonummer` in `SourceDocumentMilestones`.
- **Mindestbreite `5ch` (neu, nicht Teil der Owner-Frage):**
  - Gemessen mit `.playwright-mcp/fix0284/r6-c2.js`: Ohne Mindestbreite war die Nummer in 31 von 191 gekürzten Fällen nicht ganz zu sehen.
  - Das waren Zellbreiten 208–252 px. Dort war der Kontokasten 1–25 px breit, schmaler als die Nummer selbst (23,6–26,2 px).
  - Das trifft auch einen echten Viewport: 320 px, also 400 % Zoom bei 1280 (WCAG 1.4.10). Dort ist die Zelle 240–246 px, der Kasten 13–19 px, und die Nummer fehlt.
  - `min-width: 5ch` hält die Auslassungspunkte und die letzten vier Ziffern. `text-align: left` hält eine Bezeichnung, die kürzer ist als die Mindestbreite, an der linken Kante.
  - Gemessen mit `r6-min.js`, 4.664 Fälle: Die letzten vier Ziffern fehlen in 0 Fällen, mit `6ch` ebenso. Überstand: 0.
  - Preis: In 49 Fällen wird die Zelle eine Zeile höher als bei (c) ohne Mindestbreite, 73,7 → 105 px. Das betrifft Zellbreiten ab 228 px, höchstens bis 268 px, und den Viewport 320. Mit `6ch` wären es 65 Fälle, bis 268 px; eine größere Mindestbreite bricht nie seltener um.
  - Bei 320 px stehen dann Konto und Datum in Zeile 2 und der Betrag allein rechts in Zeile 3. Bild: `r6-with-account-320.png`.
    - Das ist nicht höher als vor 0284.
    - Ein Paar aus Datum und Betrag, das zusammen umbricht, ergäbe dieselbe Höhe. Es bräuchte aber neues Markup und brächte das Überlaufrisiko unter 215 px aus Runde 3 zurück.
- **Messung gegen HEAD** mit `r6-sweep.js`, 4.664 Fälle: alle Stories mit Bankzelle, Zellbreite 180–1000 px, Viewports 320, 360, 390, 414, 430, 440 und 1280.
  - Ohne Kennung höher als vor 0284: 0.
  - Name gekürzt, obwohl er allein passt: 0. Konto gekürzt, obwohl die Gruppe passt: 0. Überstand: 0.
  - Mit Kennung höher als ohne: 15. Alle liegen in `payment-foreign-currency`, das jetzt eine Kennung trägt (siehe H1): Zellbreiten 296–344 px sowie Viewports 390 und 414.
  - Konto ohne Kennung gekürzt, wo es vorher ganz stand: 182 statt 191. Die Mindestbreite schiebt das Konto in einigen Fällen in eine eigene Zeile, statt es zu kürzen.
- **Gegen (a) gemessen** (`r6-c2.js`, vor der Mindestbreite): Die Höhe ist in allen 1.050 Fällen mit Konto gleich. Die Reihenfolge stimmt („·“ vor den Ziffern, erstes Zeichen links der Nummer), und `title` ist die ganze Bezeichnung.
- **Nicht gemessen:** der Ring am gekürzten Konto-Link. Erwartet wird, dass jetzt die linke statt der rechten Kante fehlt, wie in R2-H6. Das prüft der Prüfer (H3).

### H1 Grenze „kurzer Name mit Kennung“: Korrektur des Nachtrags Runde 4

- **Umfang** laut Messung des Prüfers in Runde 5 (`btx5k.js`, eingesetzte Kennung): 58 Fälle.
  - `payment-foreign-currency` und `pass-through-twin` bei 390 **und 414** px, dazu bei Zellbreiten von 294 bis 348 px.
  - `open-item-paid` bei 440 px und bei Zellbreiten von 366 bis 368 px.
  - Der Name wird dabei nie gekürzt.
- **„Keine Story zeigt“ war falsch.** In der App trägt jede Zahlung eine Kennung. Auf dem Handy ist der Fall der Regelfall für jeden Namen unter 16 Zeichen. Am Desktop tritt er nur bei Zellbreiten von 294 bis 368 px auf, bei 1280 px in keiner Story.
- **Begründung ist die 16-Zeichen-Regel, nicht R2-M3.**
  - Der Name zeigt mindestens seine eigene Breite oder 16 Zeichen, je nachdem, was kleiner ist.
  - Einen kurzen Namen unter seine Breite zu kürzen, während ein langer 16 Zeichen behält, wäre ungleich.
  - Kriterium 3 gilt nur bei 1280 px, deshalb bricht die Grenze keine Regel.
- **Story:** In `Seiten/Sachverhalt/Einträge`, `PaymentForeignCurrency`, trägt die Zahlung jetzt ihre Kennung `T-0418` („GITHUB INC“, 79 px). Die Grenze ist dort bei 390 und 414 px zu sehen. Die Beschreibung der Story nennt sie.

### H2 Kriterium 2 und Status

- **Kriterium 2** („ohne `shortRef` pixelgleich“) gilt mit **drei** benannten Abweichungen. Damit ist der Satz „zwei benannte Abweichungen“ im Nachtrag Runde 1 abgelöst.
  - Die Bankzelle kürzt den Namen, bevor die Zeile umbricht (R1-M1). Die Zelle wird nie höher als vorher, gemessen: 0 von 4.664 Fällen, beim Prüfer 0 von 9.152.
  - die Spalte `identifier` und die Zeile in den Fakten (R1-M5)
  - Die Bankzelle kürzt das Konto vorn, wo es vorher ganz stand (R4-M2, Owner-Entscheid (c)). Das sind 182 von 4.664 Fällen.
- Der Status oben steht auf „in Abnahme (Runde 6)“.

### H3 Ausnahme festgehalten

- **Guideline:** In `docs/design-guidelines.md` §2 steht eine neue Zeile „Kürzung“.
  - Die Regel: Text, der nicht passt, kürzt am Ende (`clipEnd`, `text-overflow: ellipsis`).
  - Zwei benannte Ausnahmen: Dateinamen kürzen in der Mitte (`clipMiddle`), das Konto der Bankzelle kürzt vorn (**Owner 2026-12-09**, 0284).
- **Nachbarfall:** `clipMiddle` in `SourceDocument.tsx` hat ein `@instead` für das Konto der Bankzelle. Der CSS-Kommentar an `.v2btx__acct` nennt `clipMiddle`.

### H4

- `check:classes` ist rot, aber nicht wegen 0284. Betroffen sind `v3clt`, `v3clt__step`, `v2tbl__foot` und `cy-page`.
- Der Befund geht mit der Meldung des Commits an ludwig-architekt, damit ihn die Sitzung von 0285 aufnimmt.

### Prüfungen

- `pnpm typecheck` grün.
- `pnpm build:css` geschrieben. `check:css`, `check:language`, `check:when` und `check:type` grün.

## Abnahme (Runde 6, 2026-12-09, fremder Agent)

Protokoll wörtlich. Nur der absolute Pfad des Logs ist gekürzt (`scratchpad/…`).

> ## Abnahme 0284, Runde 6 (2026-12-09)
>
> Geprüft wurde der Stand im Baum: Variante (c) mit `min-width: 5ch`. Ich habe im Baum nichts geändert. `git status --short` zeigt wie zu Beginn 45 Zeilen. Skripte und Bilder liegen in `.playwright-mcp/abn0284r6/`.
>
> ### Ergebnis
>
> - **(c) tut, was der Owner entschieden hat.** Reihenfolge, `title`, Vorlesetext und Ring stimmen. Mit den Story-Daten („Commerzbank · 1210“) ist die Nummer in jedem gekürzten Fall ganz zu sehen.
> - **Die Mindestbreite `5ch` hält nicht, was Kommentar und Nachtrag sagen.** Bei breiten Ziffern wie „0000“ oder „8000“ liegt die erste Ziffer unter den Auslassungspunkten. Die Zelle zeigt dann eine falsche Nummer, siehe M1.
> - **Frage 2, der Preis von `5ch`, ist tragbar.** Das ist kein Mangel, siehe H4.
> - **Frage 3:** Die meisten Zahlen im Nachtrag stimmen. Fünf Stellen weichen ab, siehe H1.
> - **Frage 4:** Es gibt keine Rückfälle aus Runde 1 bis 5.
>
> ### Mängel
>
> **M1 `5ch` ist zu schmal für die Auslassungspunkte und vier breite Ziffern.**
>
> - **Ort:**
>   - `src/styles/v3.css:4506` (`min-width: 5ch`).
>   - Der Kommentar in `:4499` („`5ch` holds the ellipsis and the last four digits“).
>   - Derselbe Satz steht in `docs/backlog/0284-short-ref-visible.md:946–947`.
> - **Gemessen in der Schrift des Kontos** (`digits.js`, `wide.js`):
>   - Die Auslassungspunkte sind 9,9 px breit. `5ch` sind 36,3 px.
>   - Breite der vier Ziffern: „1210“ 23,6 px, „1200“ 26,2 px, „5539“ 27,9 px. „0000“, „8000“ und „4848“ sind 28,9–29,1 px.
>   - Nötig sind 39,0 px. Es fehlen 2,7 px. Bei „1200“ bleiben nur 0,1 px Luft.
> - **Folge, gemessen.** Ich habe zur Laufzeit „Commerzbank · 8000“ bzw. „· 0000“ statt „· 1210“ eingesetzt, Schritt 1 px:
>   - `with-account`, `tags-and-plain-account` und `payment-out-full` bei Zellbreite 263–265 px.
>   - `in-use-timeline`, zweite Zelle, bei 244–245 px.
>   - Dort steht der Kasten auf der Mindestbreite, 36,4–38,4 px. Die erste der vier Ziffern liegt unter den Auslassungspunkten.
>   - Das sind 14 Fälle mit Kennung und 28 Fälle mit und ohne Kennung.
>   - Bild `wide-263-8000.png`: „…000“ für das Konto 8000. Gegenprobe `wide-263-1210.png`: „…1210“.
> - **Warum es ein Mangel ist:**
>   - „…000“ liest sich als Nummer und nicht als gekürzte Nummer.
>   - Gerade das Merkmal, für das der Owner (c) entschieden hat, wird damit falsch.
>   - Eine IBAN endet auf beliebige Ziffern (`payment-account-options.ts:67`). Der Fall kommt also in der App vor.
> - **Behebung, gemessen** (`floor-cand.js`, Schritt 4 px, Bezeichnung „· 0000“):
>
>   | Mindestbreite | Zellen eine Zeile höher | erste Ziffer fehlt | Zellbreiten |
>   |---|---|---|---|
>   | `5ch` (jetzt) | 49 | 14 | 208–260 px |
>   | `calc(4ch + 1em)` | 55 | 0 | 208–264 px |
>   | `5.5ch` | 55 | 0 | 208–264 px |
>   | `6ch` | 65 | 0 | 180–268 px |
>
> - **Empfehlung: `calc(4ch + 1em)`.**
>   - `4ch` sind vier Nullen, also 29,0 px. Das entspricht den breitesten gemessenen Ziffernfolgen.
>   - `1em` sind 11,5 px (`--fs-ui-xs`). Das ist breiter als die Auslassungspunkte (9,9 px).
>   - So sagt der Ausdruck, was er hält, und wächst mit der Schrift.
>   - Preis: 6 Fälle mehr als jetzt. Keine Zelle wird höher als vor 0284.
>   - `5.5ch` kostet dasselbe, hat aber nur 0,9 px Luft.
>   - Kommentar und Nachtrag sollten danach den Bedarf von 39,0 px nennen.
>
> ### Hinweise
>
> **H1 Der Nachtrag weicht an diesen Stellen von der Messung ab** (Frage 3, `docs/backlog/0284-short-ref-visible.md`):
>
> - **`:941`** „endet in allen bekannten Formen mit der Nummer“ stimmt nicht. Ohne IBAN liefert `payment-account-options.ts:67` nur `displayName`. Siehe H2.
> - **`:943–944`** „31 von 191 … Kasten 1–25 px … 208–252 px“:
>   - Diese Zahlen sind ohne die Breite der Auslassungspunkte gezählt. Mit diesem Maß reproduziere ich sie genau.
>   - Rechnet man die 9,9 px der Auslassungspunkte mit, war die Nummer ohne Mindestbreite in 46 Fällen nicht ganz zu sehen: 42 Fälle im Durchlauf und 4 bei 320 px.
>   - Die Zellbreiten lagen bei 208–262 px, der Kasten bei bis zu 35,4 px. Die Folgerung bleibt dieselbe.
> - **`:946–947`** „hält … die letzten vier Ziffern“ und „fehlen in 0 Fällen“ gilt nur für „1210“, siehe M1. Für `6ch` stimmt es.
> - **`:948`** „Zellbreiten ab 228 px, höchstens bis 268 px“:
>   - Gemessen sind 208–260 px bei Schritt 4 und 208–262 px bei Schritt 2.
>   - Die Breiten 208–242 px kommen aus `in-use-timeline`, zweite Zelle.
>   - 268 px ist die obere Grenze von `6ch`. Dort beginnt der Bereich bei 180 px.
>   - Diese Angaben stimmen: 49 Fälle, 73,7 → 105 px, 65 Fälle mit `6ch`, „bricht nie seltener um“.
> - **`:966`** „Auf dem Handy der Regelfall“:
>   - Gemessen ist der Fall bei 390 und 414 px in zwei Stories und bei 440 px in `open-item-paid`.
>   - Bei 320 und 360 px kostet die Kennung keine Zeile, weil die Zeile ohnehin umbricht.
>   - Das Wort stammt aus meinem Protokoll von Runde 5. Genauer wäre „bei 390 bis 440 px“.
> - **`:958`** „Nicht gemessen: der Ring“ kann jetzt dem Messwert aus H3 weichen.
> - **Kleinigkeit in `:915`:** Mein Protokoll aus Runde 5 ist wörtlich übernommen, bis auf die angekündigte Pfadkürzung. Dazu kommt der Zusatz „(Sitzungsordner, nicht im Repo)“. Das ist inhaltlich richtig, aber nicht angekündigt.
>
> **H2 Ein Konto ohne Nummer verliert vorn den Namen.**
>
> - `payment-account-options.ts:67` liefert ohne IBAN nur den Namen.
> - Gemessen mit der Bezeichnung „Geschäftskonto Hausbank“ bei 320 px (`with-account`, Kasten 100,5 px): Sichtbar ist „…konto Hausbank“. Bild: `no-number-320.png`.
> - Das JSDoc von `account` (`BankTransactionCell.tsx:37–41`) sagt nicht, dass die Bezeichnung mit der unterscheidenden Nummer enden soll.
> - Vorschlag:
>   - Die Erwartung ins JSDoc schreiben.
>   - Einen Eintrag in `docs/befunde-app.md`, ob Konten ohne IBAN vorkommen.
> - Das ist kein Mangel. Der Owner hat (c) für Bezeichnungen mit Nummer entschieden.
>
> **H3 Ring am gekürzten Konto-Link: Die linke Kante fehlt wie erwartet.**
>
> - Gemessen mit `acct-ring.js`, DPR 3.
> - `with-account` bei 390 px, 320 px, Zellbreite 300 px und 236 px; `in-use-timeline` bei 390 px, beide Zellen:
>   - Abdeckung links 0, rechts, oben und unten 1.
>   - `:focus-visible` mit 2 px solid und 2 px Abstand.
>   - `scrollLeft` ist vor und nach dem Fokus 0. Der Text verrutscht also nicht.
> - Ungekürzt (1280 px, beide Stories): alle vier Kanten 1.
> - Das ist dieselbe Art wie R2-H6, nur gespiegelt. WCAG 2.4.7 ist erfüllt.
>
> **H4 Der Preis von `5ch` ist tragbar** (Frage 2):
>
> - 49 Fälle mit 73,7 → 105 px. Danach steht der Betrag allein in Zeile 3.
> - Keine Zelle wird höher als vor 0284 (0 von 9.196 Fällen).
> - Es trifft nur Zellbreiten von 208–262 px und den Viewport 320 px, also 400 % Zoom. Bei 1280 px ist keine Story betroffen.
> - Bei 400 % Zoom ist eine sichtbare Nummer mehr wert als eine Zeile weniger.
> - Mit der Behebung aus M1 werden es 55 Fälle. Die Bewertung bleibt gleich.
>
> ### Behoben, gemessen
>
> **(c) und die Punkte aus H3 von Runde 5:**
>
> - **Durchlauf:** `c6.js`, alle Stories mit Bankzelle, Zellbreite 180–1000 px in Schritt 2, Viewports 1280, 440, 430, 414, 390, 360 und 320.
> - **Nummer sichtbar mit „1210“:** Die letzten vier Zeichen und das letzte Wort fehlen in 0 Fällen, mit den Auslassungspunkten gerechnet. Bei 320 px ist der Kasten 100,5–106,5 px breit, die Nummer steht ganz da.
> - **Reihenfolge:** „·“ steht vor den Ziffern, falsche Reihenfolge 0, falscher Punkt 0. Bild `acct-ring-with-account-320-0.png`: „…merzbank · 1210“.
> - **`title` und Vorlesetext:**
>   - `title` ist in allen Fällen die ganze Bezeichnung (0 Abweichungen).
>   - Der Vorlesetext ist ungekürzt: `link "Commerzbank · 1210"`.
> - **Hover am gekürzten Link** (`acct-hover.js`):
>   - Über der Nummer und über den Auslassungspunkten reagiert der Link: rgb(43,111,156) → rgb(26,58,92).
>   - 2 px links vom Kasten trifft man den Link noch, wegen `overflow-clip-margin` 4 px. 6 px links trifft man ihn nicht mehr.
>   - Bei (a) war das dasselbe auf der rechten Seite.
> - **320 px:** Die Zelle ist 240 bzw. 246 px breit. Ohne Mindestbreite war der Kasten 13,4 bzw. 19,4 px. Mit Mindestbreite stehen Konto und Datum in Zeile 2, der Betrag in Zeile 3. Das stimmt mit dem Bild `r6-with-account-320.png` überein.
>
> **Rückfälle und Zahlen des Nachtrags:**
>
> - **R1-M1 und R4-M1:**
>   - Ohne Kennung ist keine Zelle höher als vor 0284 (0 von 9.196 Fällen).
>   - Name gekürzt, obwohl er passt: 0. Konto gekürzt, obwohl die Gruppe passt: 0. Überstand: 0.
> - **Mit Kennung höher als ohne:**
>   - Bei Schritt 4 sind es 15 Fälle, bei Schritt 2 sind es 29.
>   - Alle liegen in `payment-foreign-currency`: bei 296–344 bzw. 294–346 px sowie bei 390 und 414 px. Das stimmt mit `:955` überein.
> - **Konto gekürzt, wo es vorher ganz stand:** 182 Fälle, gegen HEAD gleich wie gegen HEAD mit Datumsgröße (`:956`, `:978`).
> - **(c) ohne Mindestbreite gegen (a):** In allen 1.050 Fällen gleich hoch (`:957`).
> - **Grenze aus H1** (`btx6k.js` und `c6.js`):
>   - `pass-through-twin` bei 302–348 px sowie 390 und 414 px.
>   - `open-item-paid` bei 366–368 px und 440 px.
>   - `payment-foreign-currency` bei 294–346 px sowie 390 und 414 px.
>   - Zusammen 58 Fälle, wie in Runde 5. Der Name wird nie gekürzt. Bei 1280 px tritt der Fall in keiner Story auf.
>   - Die Story trägt `T-0418`. „GITHUB INC“ ist 79 px breit, die Story-Beschreibung nennt den Fall (`:962–971`).
> - **Kennung vorn** (`lead.js`, 16 Stories bei 1280 und 390 px, jetzt mit `payment-foreign-currency`):
>   - rgb(92,92,92), JetBrains Mono, 12,5 px, Schriftstärke 400, Abstand 8 px.
>   - Eine Kante je Liste. `badSlots` 0.
> - **Ring am Namen:**
>   - Filled 36–256, InUseGate 31–251, WithAccount 36–256: alle vier Kanten, bei 1280 und 390 px.
>   - Tags 36–516 bei 1280 px und 36–354 bei 390 px. Die rechte Kante ist offen, wie in den Runden davor.
>   - Without-counterparty: Abdeckung links, rechts und oben 0, unten 1. Unverändert.
> - **Hover am Namen** (`hover.js`):
>   - Die Link-Flächen sind unverändert gegen Runde 5.
>   - rgb(43,111,156) → rgb(26,58,92), Mauszeiger `pointer`. Rechts vom Namen kein Hover.
> - **Doku:**
>   - `docs/design-guidelines.md:74` hat die Zeile „Kürzung“ mit zwei benannten Ausnahmen und Owner-Datum.
>   - `clipMiddle` hat ein `@instead` (`SourceDocument.tsx:165`). Der CSS-Kommentar nennt `clipMiddle`.
>   - Der Status in `:5` steht auf „in Abnahme (Runde 6)“.
>   - Die drei Abweichungen in H2 (`:975–978`) stimmen mit der Messung überein.
> - **Prüfungen:**
>   - `typecheck`, `check:css`, `check:type`, `check:language`, `check:when`, `check:icons`, `check:contrast` und `check:format` sind grün.
>   - `check:classes` ist rot, unverändert seit Runde 5: `v3clt`, `v3clt__step`, `v2tbl__foot`, `cy-page`. Das liegt nicht an 0284.
>   - `dist/ludwig.css` enthält die neue Regel für `.v2btx__acct`.
>   - Log: `scratchpad/r6-checks.log`.
>
> ### Fazit
>
> **Nicht abnahmefähig**, wegen M1. Was bis zur Abnahme fehlt:
>
> - Mindestbreite auf `calc(4ch + 1em)` oder `5.5ch` setzen.
> - Den CSS-Kommentar (`v3.css:4499`) und den Nachtrag (`:941`, `:943–948`) an die Messung angleichen.
>
> H2 bis H4 blockieren nicht.

## Nachtrag Behebung Runde 6 (2026-12-09)

### M1 Mindestbreite des Kontos

- **Behebung** wie empfohlen: `.v2btx__acct { min-width: calc(4ch + 1em) }`, gemessen 40,5 px.
  - `4ch` sind vier Nullen (29,0 px), die breitesten gemessenen Ziffern.
  - `1em` sind 11,5 px, das ist breiter als die Auslassungspunkte (9,9 px).
  - Nötig sind 39,0 px, Luft 1,5 px.
  - Der CSS-Kommentar nennt den Bedarf und den Anlass („…000“ für 8000 mit `5ch`).
- **Gemessen** mit `.playwright-mcp/fix0284/r7-wide2.js`:
  - Die letzten vier Ziffern jeder Kontobezeichnung werden zur Laufzeit durch „0000“, „8000“ und „1210“ ersetzt.
  - Zellbreite 180–1000 px in Schritten von 2 px, dazu die Viewports 320, 360, 390, 414, 430, 440 und 1280.
  - Geprüft wird, ob die vier Ziffern rechts der Auslassungspunkte stehen, mit deren Breite gerechnet.
  - Von 6.255 Fällen sind 1.059 gekürzt. Eine Ziffer fehlt in 0 Fällen.
  - Gegenprobe im selben Lauf mit `min-width: 5ch`: In 10 Fällen fehlt eine Ziffer. Die Prüfung erkennt den Mangel also.
- **Gegen HEAD** mit `r6-sweep-all.js`, 4.664 Fälle, Zellbreite 180–1000 px in Schritten von 4 px und die Viewports wie oben:
  - Ohne Kennung höher als vor 0284: 0.
  - Name gekürzt, obwohl er allein passt: 0. Konto gekürzt, obwohl die Gruppe passt: 0. Überstand: 0.
  - Mit Kennung höher als ohne: 15, unverändert und alle in `payment-foreign-currency`.
  - Konto ohne Kennung gekürzt, wo es vorher ganz stand: 178, vorher 182.
- **Preis** laut Messung des Prüfers (`floor-cand.js`): 55 statt 49 Zellen eine Zeile höher als ohne Mindestbreite, bei Zellbreiten von 208 bis 264 px. Der Prüfer hat ihn in R6-H4 als tragbar bewertet.

### Korrekturen am Nachtrag Runde 5 (R6-H1)

Die Sätze stehen unter „## Abnahme“ und bleiben wörtlich. Sie gelten mit diesen Korrekturen:

- „Die Bezeichnung endet in allen bekannten Formen mit der Nummer“ ist falsch. Ohne IBAN liefert `payment-account-options.ts:67` nur `displayName`, siehe R6-H2 unten.
- „31 von 191 gekürzten Fällen“, „1–25 px“ und „208–252 px“ waren ohne die Breite der Auslassungspunkte gezählt. Mit ihr sind es 46 Fälle (42 im Durchlauf, 4 bei 320 px), Zellbreiten 208–262 px, Kasten bis 35,4 px. Die Zahlen stammen vom Prüfer; die Folgerung bleibt dieselbe.
- „`5ch` hält … die letzten vier Ziffern“ und „fehlen in 0 Fällen“ galten nur für „1210“. Sie sind durch M1 oben abgelöst.
- „Zellbreiten ab 228 px, höchstens bis 268 px“: Richtig sind 208–260 px bei Schritten von 4 px und 208–262 px bei Schritten von 2 px. Mit der neuen Mindestbreite sind es 208–264 px.
- „Auf dem Handy ist der Fall der Regelfall“: Genauer gilt das bei 390 bis 440 px. Bei 320 und 360 px kostet die Kennung keine Zeile, weil die Zeile ohnehin umbricht.
- „Nicht gemessen: der Ring am gekürzten Konto-Link“: Der Prüfer hat ihn gemessen (R6-H3). Links ist die Abdeckung 0, an den anderen drei Kanten 1. Das ist R2-H6, gespiegelt, und erfüllt WCAG 2.4.7.
- **Protokoll Runde 5:** Mein Zusatz „(Sitzungsordner, nicht im Repo)“ ist entfernt. Die Zeile steht jetzt wörtlich, nur mit der angekündigten Pfadkürzung.

### R6-H2 Konto ohne Nummer

- Das JSDoc von `account.label` in `BankTransactionCell.tsx` sagt jetzt:
  - Die Bezeichnung endet mit dem, was zwei Konten unterscheidet, also mit der Nummer oder der IBAN.
  - Die Zelle kürzt vorn, damit dieses Ende bleibt.
  - Eine Bezeichnung ohne Nummer verliert dort den Anfang ihres Namens.
- Befund **L-393** in `docs/befunde-app.md`: Gibt es Zahlungskonten ohne IBAN? Wenn ja, soll die Ableitung der Bezeichnung ein anderes unterscheidendes Ende anhängen.

### R6-H3 und R6-H4

Zur Kenntnis genommen, keine Änderung.

### Prüfungen

- `pnpm typecheck` grün.
- `pnpm build:css` geschrieben. `dist/ludwig.css` enthält `min-width:calc(4ch + 1em)`.
- `check:css`, `check:language`, `check:when`, `check:type`, `check:icons`, `check:contrast` und `check:format` grün.
- `check:classes` rot wie seit Runde 5, nicht wegen 0284.

## Abnahme (Runde 7, 2026-12-09, fremder Agent)

Protokoll wörtlich. Nur die absoluten Pfade sind gekürzt (`scratchpad/…`, `.playwright-mcp/…`).

> ## Abnahme 0284, Runde 7 (2026-12-09)
>
> ### Ergebnis
>
> R6-M1 ist behoben. Die Mindestbreite `calc(4ch + 1em)` misst 40,5 px. Sie hält die Auslassungspunkte und die letzten vier Ziffern, auch bei der breitesten Ziffernfolge.
>
> Der Nachtrag Runde 6 stimmt mit den Messungen. Eine Zahl ist falsch, und sie stammt aus meinem eigenen R6-Protokoll (H1). Die Korrekturen am Nachtrag Runde 5 stimmen.
>
> Die Protokolle der Runden 5 und 6 stehen wörtlich in der Spec. Es gibt keine Rückfälle aus den Runden 1 bis 6.
>
> ### Mängel
>
> Keine.
>
> ### Hinweise
>
> - **H1 Die breiteste Ziffer ist 4, nicht 0. Der Fehler ist meiner, aus R6.**
>   - Gemessen in `--fs-ui-xs` (11,5 px) mit `abn0284r7/digits.js`:
>     - „4444“ misst 29,7 px.
>     - „0000“ misst 29,0 px.
>     - „8888“ misst 28,5 px.
>     - „1111“ misst 18,7 px.
>   - „…4444“ braucht damit 39,7 px, nicht 39,0 px. An der Mindestbreite bleiben 0,8 px Luft, nicht 1,5 px.
>   - Die Mindestbreite hält trotzdem. `wide.js` mit „Commerzbank · 4444“: 8.280 Fälle, davon 1.588 gekürzt. Eine Ziffer fehlt in 0 Fällen. Gegenprobe mit `5ch`: in 32 Fällen.
>   - Die falsche Zahl steht an drei Stellen:
>     - `src/styles/v3.css:4499–4501`: „the widest included: `4ch` are four zeros (29.0 px)“ und „39.0 px are needed“.
>     - Spec `:1170`: „die breitesten gemessenen Ziffern“.
>     - Spec `:1172`: „Nötig sind 39,0 px, Luft 1,5 px“.
>   - Herkunft: mein R6-Protokoll, Spec `:1046` („Das entspricht den breitesten gemessenen Ziffernfolgen“) und `:1051`. Der Entwickler hat die Aussage richtig übernommen.
>   - `r7-wide2.js` prüft nur 0000, 8000 und 1210, also nicht die breiteste Ziffer. Vorschlag: „4444“ als Endung aufnehmen.
>   - Vorschlag für den Wortlaut: „`4ch` sind vier Nullen (29,0 px); die breiteste Folge „4444“ misst 29,7 px. Nötig sind 39,7 px, Luft 0,8 px.“
> - **H2 Statuszeile.** Spec `:5` steht noch auf „in Abnahme (Runde 6)“.
> - **H3 Spanne der Zellbreiten.**
>   - Spec `:1185` und `:1194` nennen „208–264 px“. Das gilt bei Schritten von 4 px.
>   - Bei Schritten von 2 px sind es 208–266 px (`c7`). Dazu kommt der Viewport 320 px.
>   - Die Bewertung ändert sich dadurch nicht.
>
> ### Behoben, gemessen
>
> - **R6-M1**
>   - `wide.js`:
>     - Endung „4444“, Schritt 1 px, sieben Viewports, mit und ohne Kennung.
>     - Baum: 8.280 Fälle, davon 1.588 gekürzt. Der kleinste Kasten misst 40,5 px. Eine Ziffer fehlt in 0 Fällen.
>     - Mit `5ch` fehlt eine Ziffer in 32 Fällen.
>   - `floor-cand.js`: Der Baum ergibt 55 / 0 / 208–264 px, genau wie `calc(4ch + 1em)`.
>   - `digits.js`:
>     - Geprüft: zehn gleiche Ziffern je Folge, 0 bis 9.
>     - Zellbreiten 236–268 px, dazu die Viewports 320 und 390 px.
>     - Die letzten vier Ziffern sind immer sichtbar.
>   - Bild `abn0284r7/floor-180-4444.png`: „…4444“ ganz sichtbar bei einem Kasten von 40,5 px.
> - **`r7-wide2.js` nachgelaufen**
>   - 6.255 Fälle, davon 1.059 gekürzt. Eine Ziffer fehlt in 0 Fällen.
>   - Gegenprobe mit `5ch`: 10 Fälle.
>   - Auslassungspunkte 9,945 px, Mindestbreite 40,5195 px.
>   - Alle Werte decken sich mit Nachtrag `:1174–1179`.
> - **`c7`-Durchlauf (Zelle und Fall)**
>   - 9.196 Fälle. Die Teilmenge mit Schritt 4 hat 4.686 Fälle, darin 22 natürliche Fälle bei 1280 px.
>   - In jeder Fehlerklasse 0:
>     - ohne Kennung höher als vor 0284
>     - Name falsch gekürzt
>     - Konto falsch gekürzt
>     - Überstand
>     - letzte vier Ziffern weg
>     - Kennung weg
>     - Reihenfolge
>     - Punkt
>     - `title`
>     - niedriger als mit `5ch`
>   - Mit Kennung höher als ohne: 15 bei Schritt 4, 29 bei Schritt 2. Alle Fälle liegen in `payment-foreign-currency`.
>   - Konto gekürzt, wo es vor 0284 ganz stand: 178. Mit `5ch` waren es 182.
>   - Das bestätigt Nachtrag `:1180–1184`.
> - **320 px**
>   - Story `with-account`: Höhe 73,7 px mit `min-width: 0`, 105 px im Baum, 108,9 px bei HEAD.
>   - Der CSS-Kommentar `v3.css:4502–4504` stimmt.
> - **R6-H2**
>   - Das JSDoc in `BankTransactionCell.tsx:36–45` nennt die Erwartung an die Bezeichnung und die Folge, wenn sie fehlt.
>   - L-393 in `docs/befunde-app.md:48` nennt die Fundstelle `payment-account-options.ts:67`, die Frage und die Wirkung. Die Zeile hat 7 Spalten wie ihre Nachbarn.
> - **R6-H1-Korrekturen** (Spec `:1189–1197`): Sie decken sich mit meinem R6-Protokoll. Das gilt für die 46 Fälle, 208–262 px, 35,4 px, 390–440 px und den Ring links 0.
> - **Wörtlichkeit**
>   - Verglichen mit meinen Übergaben aus dem Transkript, per diff.
>   - R6 (Spec `:1002–1163`): gleich, bis auf die angekündigte Pfadkürzung.
>   - R5 (`:784–929`): ebenso. „Sitzungsordner“ steht nur noch in meinem R6-Text (`:1073`) und im Nachtrag (`:1197`).
> - **Rückfälle: alle Werte wie in R6**
>   - Ring am Konto-Link:
>     - Gekürzt: links 0, rechts, oben und unten 1.
>     - Ungekürzt: alle Kanten.
>     - `scrollLeft` 0, Name „Commerzbank · 1210“, `title` vorhanden.
>   - `btx6k`: 29 Fälle, Bänder unverändert, kein Name gekürzt.
>   - Kennung: rgb(92,92,92), JetBrains Mono 12,5 px, Gewicht 400, Abstand 8 px, falsche Plätze 0.
>   - Ringe am Namen:
>     - Filled 36–256 px, InUseGate 31–251 px, WithAccount 36–256 px, jeweils an allen Kanten.
>     - Tags: 36–516 px bei 1280 und 36–354 px bei 390. Die rechte Kante ist offen wie in R2-H6.
>     - Ohne Kennung: wie in R6.
>   - Hover:
>     - Name: rgb(43,111,156) wird zu rgb(26,58,92). Rechts vom Namen kein Hover.
>     - Konto-Link: reagiert auf der Nummer, auf den Auslassungspunkten und 2 px links vom Kasten. 6 px links reagiert er nicht.
>   - `payment-out-full` bei w220 und w308: links Abweichung unter einem Pixel, wie in R6.
> - **Prüfungen**
>   - Grün: `typecheck`, `check:css`, `check:type`, `check:language`, `check:when`, `check:icons`, `check:contrast`, `check:format`.
>   - `check:classes` ist rot mit vier Klassen: v3clt, v3clt__step, v2tbl__foot und cy-page. Keine davon stammt aus 0284.
>   - Log: `scratchpad/r7-checks.log`.
>   - `dist/ludwig.css` enthält `min-width:calc(4ch + 1em)`, per grep geprüft. `pnpm build` ist nicht gelaufen, weil es in `dist/` schreibt.
>   - `git status`: 45 Einträge, wie zu Beginn der Runde. Im Baum ist nichts geändert.
>   - Skripte und Bilder liegen unter `.playwright-mcp/abn0284r7/`.
>
> ### Fazit
>
> **abnahmefähig.**
>
> H1 ist nur eine Korrektur an Kommentar und Spec. Die falsche Zahl stammt aus meinem R6-Protokoll, und die Mindestbreite hält auch für „4444“. H2 und H3 blockieren nicht.

## Nachtrag nach der Abnahme (2026-12-09)

Nur Kommentar und Doku, keine Regel geändert.

- **R7-H1:** Die breiteste Ziffernfolge ist „4444“ mit 29,7 px, nicht „0000“.
  - Nötig sind 39,7 px, die Mindestbreite gibt 40,5 px, Luft 0,8 px.
  - Die Sätze „die breitesten gemessenen Ziffern“ und „Nötig sind 39,0 px, Luft 1,5 px“ im Nachtrag Runde 6 gelten mit dieser Korrektur.
  - Der CSS-Kommentar an `.v2btx__acct` nennt jetzt „4444“ und 39,7 px.
  - Dass die Mindestbreite auch für „4444“ hält, hat der Prüfer gemessen (`wide.js`: 1.588 gekürzte Fälle, 0 mit fehlender Ziffer).
- **R7-H2:** Status oben auf „fertig“.
- **R7-H3:** Die Spanne „208–264 px“ im Nachtrag Runde 6 gilt bei Schritten von 4 px. Bei Schritten von 2 px sind es 208–266 px, dazu der Viewport 320 px.
- **Kein Zitat aus Beispieldaten:** Im Nachtrag Runde 5 stand eine Kontobezeichnung mit Nummer, zitiert aus `SourceDocumentMilestones.stories.tsx`. Ob sie echt ist, ist nicht geklärt. Sie steht jetzt nur noch in ihrer Form („`Bankname Kontonummer`“).

## Nachtrag L-393: Konto ohne Nummer kürzt hinten (2026-12-09, nach Commit 70cca95)

Der Architekt hat die Frage aus L-393 auf Staging beantwortet (lesend, nur Zahlen).

- 189 Zahlungskonten haben keine IBAN. Bei Bank (142) enden 14 mit einer Nummer, bei Kreditkarte (7) fünf. Kasse, Verrechnung und PayPal haben nie eine Nummer.
- 5 dieser Konten tragen Bankumsätze. In der Bankzelle steht also auch „PayPal“ ohne Nummer.

Entscheid: Vorn kürzt das Konto nur, wenn seine Bezeichnung mit einer Ziffer endet. Sonst kürzt es hinten wie jeder Text (Guideline §2 „Kürzung“).

Die Ausnahme (c) bleibt, wie der Owner sie entschieden hat. Sie gilt jetzt nur dort, wo ihr Grund besteht: Es gibt eine Nummer, die bleiben soll.

- **Code:** `BankTransactionCell` setzt `v2btx__acct--tail`, wenn `/\d$/` auf die Bezeichnung passt. Nur dieser Modifikator trägt `direction: rtl`. Mindestbreite, `bdi` und `title` bleiben wie abgenommen.
- **JSDoc:** `account.label` sagt nicht mehr, dass die Bezeichnung immer mit Nummer oder IBAN endet.
- **Story:** `AccountClipped` zeigt beide Fälle nebeneinander, Rahmen 340 px.
- **Gemessen** in Chrome bei 1280 und 390 px (`.playwright-mcp/fix0284/r8-tail.js`):
  - „Commerzbank Geschäftskonto · 1210“ steht als „…nto · 1210“ (`rtl`, 65,4 px).
  - „Verrechnungskonto Mitarbeiter Reisekosten“ steht als „Verrechn…“ (`ltr`, 65,4 px).
  - Die Zelle ist 74,1 px hoch.
  - `WithAccount` und `TagsAndPlainAccount` stehen wie vorher: `rtl`, 113 und 83,4 px, 74,1 px hoch.
- **Maße:** Die Richtung ändert keine Maße. Die Abnahme der Breiten und Höhen aus den Runden 5 bis 7 gilt deshalb weiter.

## Abnahme (Runde 8, 2026-12-09, fremder Agent)

Protokoll wörtlich. Nur der absolute Pfad des Logs ist gekürzt (`scratchpad/…`).

> ## Abnahme 0284, Runde 8 (2026-12-09, Nachtrag L-393)
>
> ### Ergebnis
>
> Die Änderung tut, was sie soll.
> - Eine Bezeichnung mit einer Ziffer am Ende kürzt vorn. Mindestbreite, `bdi`, `title` und Ring verhalten sich wie in R7.
> - Eine Bezeichnung ohne Ziffer am Ende kürzt hinten. Die Auslassungspunkte stehen rechts, der Anfang steht bündig links.
> - Die Richtung ändert kein Maß: Höhe, Kastenbreite und Kürzung sind in jedem gemessenen Fall gleich.
> - Der Lauf `c7` aus R7 ergibt ohne die neue Story dieselben Zahlen wie in R7.
>
> Gemessen habe ich mit `r8-run.mjs` in headless Chrome, weil der gemeinsame MCP-Browser belegt war. Skripte und Bilder liegen unter `.playwright-mcp/abn0284r8/`.
>
> ### Mängel
>
> Keine.
>
> ### Hinweise
>
> - **H1 Die Zahl 189 im CSS-Kommentar ist falsch zugeordnet.**
>   - `src/styles/v3.css:4497` sagt: „A label without one („PayPal“, cash; 189 accounts on staging, 5 of them with transactions)“.
>   - Laut Spec `:1350` haben 189 Konten keine IBAN. Davon enden 19 mit einer Nummer (14 Bank, 5 Kreditkarte). Ohne Nummer sind es also 170.
>   - Ob die 5 Konten mit Bankumsätzen alle ohne Nummer sind, sagt die Spec nicht.
>   - L-393 (`docs/befunde-app.md:48`) gibt die Zahl richtig wieder.
>   - Die Staging-Zahlen selbst habe ich nicht geprüft. Ich habe keine Sicht auf Staging.
> - **H2 Der Verweis beim Nachbarn ist veraltet.**
>   - In `SourceDocument.tsx:164–166` steht beim `@instead` von `clipMiddle` weiter „clipped at the start in CSS, so its number stays (`.v2btx__acct`, …)“.
>   - Es fehlen die Bedingung „endet mit einer Ziffer“ und die Klasse `--tail`.
> - **H3 Spec `:1359`:** „zeigt beide Fälle nebeneinander“. Die beiden Zellen stehen aber untereinander, in einem Raster mit einer Spalte.
> - **H4 Der Fall ohne Nummer hat in der Story keinen Link.**
>   - Die zweite Zelle von `AccountClipped` hat kein `href`. Ring und Hover am hinten gekürzten Link zeigt die Story deshalb nicht.
>   - Ich habe sie simuliert: in `WithAccount` die Klasse ohne `--tail` und eine lange Bezeichnung, so wie der Code sie für so eine Bezeichnung setzt. Die Werte stehen unten. Sie sind in Ordnung.
> - **H5 Der Entscheid trägt keinen Namen.**
>   - Spec `:1353` beginnt mit „Entscheid:“. Die Guideline (`design-guidelines.md:74`) nennt „(2026-12-09, L-393)“.
>   - Die Ausnahme (c) ist ein Owner-Entscheid. Bitte nennen, wer ihre Einschränkung entschieden hat.
> - **H6 Die Auslassungspunkte bei `rtl` stehen nicht an der Kante.** Das kommt nicht aus R8, sondern besteht seit (c).
>   - Chrome setzt sie direkt vor die erste ganze Glyphe. Gemessen in `AccountClipped`, Zellbreite 180–420 px: Abstand zur linken Kante 0–7,6 px, im Mittel 2,7 px.
>   - Bei `ltr` liegt der Abstand rechts und fällt nicht auf.
>   - In der neuen Story sieht man es, weil beide Zellen untereinander stehen (`clipped-390.png`): „…nto · 1210“ beginnt etwa 5 px weiter rechts als „Verrechn…“.
>   - Eine Lösung nur mit CSS kenne ich nicht. Es ist kein Mangel von 0284.
>
> ### Behoben, gemessen
>
> - **Kürzung nach Ende der Bezeichnung** (`tail.js`):
>   - Story `AccountClipped`, beide Zellen. Viewports 1280, 440, 390, 360 und 320 px, dazu bei 1280 die Zellbreiten 180–420 px in Schritten von 2 px. Das sind 252 Fälle.
>   - In keinem Fall eine Abweichung bei:
>     - Klasse und Richtung, passend zu `/\d$/`
>     - `bdi dir="ltr"`
>     - `title` gleich der Bezeichnung
>     - zusammenhängendem sichtbarem Text
>   - Mit Nummer: Das Ende bleibt, die letzten vier Ziffern sind immer sichtbar.
>   - Ohne Nummer: Der Anfang bleibt und steht bündig links.
>   - Bei 1280, 440 und 390 px ist der Kasten 65,4 px breit. Zu sehen sind „…nto · 1210“ und „Verrechn…“, die Zelle ist 74,1 px hoch.
>   - Bei 360 px: Kasten 53,4 px, „…o · 1210“ und „Verrech…“.
>   - Bei 320 px: Kasten 100,5 px, „…häftskonto · 1210“ und „Verrechnungsko…“, Zelle 105,5 px hoch.
>   - Bilder: `clipped-*.png`.
> - **Zahlen im Nachtrag:** Mit `fix0284/r8-tail.js` nachgelaufen, Wert für Wert gleich.
>   - 65,4 px bei `rtl` und bei `ltr`, die Zelle 74,1 px hoch.
>   - `WithAccount` bei 1280 px: `rtl`, 113 px, 74,1 px hoch.
>   - `TagsAndPlainAccount` bei 390 px: `rtl`, 83,4 px, 74,1 px hoch.
> - **Maße unverändert** (`dir-sweep.js`):
>   - 44 Stories (Zelle und Sachverhalt-Einträge). Zellbreite 180–1000 px in Schritten von 4 px, dazu die Viewports 320 bis 440 px. Das sind 5.112 Fälle, davon 1.491 mit Konto.
>   - Verglichen: Baum, alle Konten `rtl` (Stand R7) und alle Konten `ltr`.
>   - Höhe, Kastenbreite und Kürzung sind in jedem Fall gleich, in drei Durchgängen:
>     - mit den Bezeichnungen der Stories (325 Fälle gekürzt)
>     - mit einer langen Bezeichnung ohne Nummer (536 gekürzt)
>     - mit einer langen Bezeichnung mit Nummer (473 gekürzt)
>   - Die vier Bezeichnungen der Stories tragen Klasse und Richtung, die zu `/\d$/` passen.
> - **Stichprobe aus R7** (`c7-cell.js` und `c7-case.js` unverändert gegen den Baum):
>   - 10.032 Fälle. Ohne `AccountClipped` sind es 9.196, so viele wie in R7.
>   - Ohne `AccountClipped` sind alle Werte gleich wie in R7:
>     - Konto gekürzt, wo es vor 0284 ganz stand: 178 bei Schritt 4 (mit `5ch`: 182).
>     - Eine Zeile höher wegen der Mindestbreite: 55.
>     - Höher als mit `5ch`: 6.
>     - Mit Kennung höher als ohne: 29 bei Schritt 2 und 15 bei Schritt 4, alle in `payment-foreign-currency`.
>     - Jede Fehlerklasse 0.
>     - `payment-out-full` bei w220 und w308: links unter einem Pixel, wie in R7.
>   - „Letzte vier Ziffern weg“ in 149 Fällen. Alle betreffen `AccountClipped` #1, die Bezeichnung ohne Nummer. Sie kürzt gewollt hinten.
> - **Ring** (`ring8.js`, Bildschirm mit dreifacher Pixeldichte):
>   - Mit Nummer (`AccountClipped` #0 bei 1280 und 390 px, `WithAccount` bei 390, 320 und w236, `InUseTimeline` bei 390):
>     - Abdeckung links 0, rechts, oben und unten 1.
>     - `scrollLeft` bleibt 0. Der Name ist die ganze Bezeichnung.
>     - Ungekürzt sind alle Kanten geschlossen.
>   - Ohne Nummer (simuliert, siehe H4; 390, 320, w236 und w300):
>     - Links 1, rechts 0, oben und unten 1.
>     - `scrollLeft` bleibt 0.
>     - Das ist R2-H6 gespiegelt, wie am Namen.
> - **Hover** (`hover8.js`, bei 390 und 320 px):
>   - Mit Nummer: Der Link reagiert auf der Nummer, auf den Auslassungspunkten und 2 px links vom Kasten, aber nicht 6 px links.
>   - Ohne Nummer: Der Link reagiert am Anfang, auf den Auslassungspunkten und 2 px rechts vom Kasten, aber nicht 6 px rechts.
>   - Farbe in Ruhe rgb(43,111,156), beim Hover rgb(26,58,92).
> - **Code und Doku stimmen überein:**
>   - Code, JSDoc, der Kommentar in der TSX, der Satz in der Guideline, L-393 und der Nachtrag sagen dasselbe: vorn nur mit einer Ziffer am Ende, sonst hinten.
>   - Ausnahmen: H1 bis H3.
> - **Prüfungen:**
>   - Grün: `typecheck`, `check:css`, `check:language`, `check:when`, `check:type`, dazu `check:icons`, `check:contrast` und `check:format`.
>   - `check:classes` ist rot mit den bekannten vier Klassen: v3clt, v3clt__step, v2tbl__foot und cy-page. Keine davon stammt aus 0284.
>   - `dist/ludwig.css` enthält `.v2btx__acct{…}` ohne `direction` und `.v2btx__acct--tail{direction:rtl}`.
>   - Log: `scratchpad/r8-checks.log`.
> - **Baum:** Ich habe nichts geändert. `git status` ist von 17 auf 30 Einträge gewachsen, durch andere Sitzungen (zum Beispiel 0289, gestagte Dateien). Meine Dateien liegen nur unter `.playwright-mcp/abn0284r8/`, und der Ordner ist von git ausgenommen.
>
> ### Fazit
>
> **abnahmefähig.**
>
> H1 bis H3 sind kleine Korrekturen an Kommentar und Doku. H4 bis H6 sind Hinweise. Keiner davon blockiert.

## Nachtrag nach der Abnahme Runde 8 (2026-12-09)

Nur Kommentar, Doku und ein Link in der Story. Keine Regel geändert.

- **R8-H1:** Der CSS-Kommentar nennt jetzt „170 der 189 Konten ohne IBAN“. Die 5 Konten mit Bankumsätzen sind Konten ohne IBAN. Ob sie eine Nummer tragen, ist nicht bekannt, deshalb sind sie dort nicht mehr genannt.
- **R8-H2:** Das `@instead` von `clipMiddle` nennt die Bedingung und `.v2btx__acct--tail`.
- **R8-H3:** Im Nachtrag L-393 muss es heißen: Die Story zeigt beide Fälle „untereinander“, nicht „nebeneinander“.
- **R8-H4:** Die zweite Zelle von `AccountClipped` hat jetzt einen Link (`#account-clearing`). Ring und Hover am hinten gekürzten Link zeigt damit die Story selbst. Der Prüfer hat genau diesen Fall simuliert gemessen.
- **R8-H5:** Die Einschränkung hat der Designer am 2026-12-09 entschieden, auf Vorschlag des Architekten und im Rahmen des Owner-Entscheids (c). Die Guideline nennt das jetzt so.
- **R8-H6:** Bleibt offen. Bei `rtl` setzt Chrome die Auslassungspunkte vor die erste ganze Glyphe, 0–7,6 px von der Kante. Eine Lösung nur mit CSS ist nicht bekannt. Das ist kein Mangel von 0284.
