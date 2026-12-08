# 0279 · Beleg-Drawer: Prozessbild, Reiter „Verlinkungen“, Fuß; PDF mit Ladezustand; BU in der Buchungszelle (D1084.1, D1084.2, T1084.3)

| | |
|---|---|
| Status | fertig: gebaut 2026-12-08, fremd abgenommen 2026-12-08 in zwei Runden (erst 5 M, nach der Nachbesserung 0 M) |
| Stufe | `entities/source-document/SourceDocumentDrawer` · `entities/source-document/SourceDocumentPreview` mit neuer interner Client-Insel `OriginalFrame.tsx` (nicht im Barrel) · `entities/journal-entry/JournalEntryCompact` (`JournalEntryCell showTaxKey`) |
| Klassen-Test | nein, Entität Beleg |
| Quelle | App-Spec `ludwig/app/docs/backlog/F1084-document-and-transaction-drawer-rework.md`, Teile D1084.1 und D1084.2. Owner-Go 2026-12-08 über ludwig-architekt. Die Entscheide stehen dort; diese Datei ist die DS-Seite mit Schnittstelle und Abnahme |
| Ersetzt | in der App: `ui/drawers/DocumentDrawer.tsx` auf generischem `Drawer` und das nackte `<iframe>` samt Handy-Knopf aus `document-quick-view.tsx` (F783) |
| Regel (spec-schreiben §3) | 2: erweitern. `SourceDocumentDrawer` und `SourceDocumentPreview` decken den Fall bis auf Ladezustand, Prozessbild, zweite Sicht und Fuß; keine neue Form |
| Spec von / am | Claude, 2026-12-08 |

## Ziel

Gemessen auf Staging: Nach dem Klick auf einen Beleg stehen die Fakten nach
ca. 55 ms. Danach zeigt der Rahmen 1 bis 1,5 s lang eine leere graue Fläche,
bis die Blob-URL antwortet (erstes Byte nach ca. 580 ms) und der PDF-Viewer
gestartet ist. Der Owner liest das als „lädt lange“. Ab jetzt sagt der
Rahmen, dass er lädt. Der Kopf zeigt den Stand als Prozessbild. Was aus dem
Beleg wurde, steht in einem zweiten Reiter.

## Schnittstelle

### `SourceDocumentPreview` (D1084.1)

Keine neue Prop. Bei `original.kind === "pdf"` zeichnet `OriginalFrame` den
Rahmen:

| Zustand | Was steht |
|---|---|
| lädt | `.v2skel` liegt über dem Rahmen, bis `iframe onLoad` kommt. Dazu `aria-busy` und versteckt „Vorschau wird geladen …“ |
| langsam (ab 8 s ohne `onLoad`) | darunter „Die Vorschau lädt noch.“ mit dem Link „In neuem Fenster öffnen“ (`target="_blank"`), in einer Live-Region (`role="status"`), die von Anfang an steht |
| da | das PDF |
| unter 640 px | statt des Rahmens der Knopf „Beleg öffnen“ (`is-phone-only`). Rahmen und Hinweis tragen `is-secondary`. Der ausgeblendete Rahmen lädt mit `loading="lazy"` nichts |

- Die Rahmen-URL bekommt `#view=FitH&navpanes=0` (llcto 2026-10-27), außer
  sie trägt schon ein `#`.
- Wechselt die URL, beginnt der Zustand von vorn.

Grenze (als `ponytail:` im Code benannt): Ein `<iframe>` meldet keine
HTTP-Fehler. `onError` feuert bei 403/404 nicht, und `onLoad` kommt auch bei
der Fehlerseite einer abgelaufenen Signatur. Der Fehlerweg ist die
Zeitschwelle mit dem neuen Fenster. Einen Fehler, den die App kennt, gibt sie
wie bisher als `original: { kind: "file", reason }`.

### `SourceDocumentDrawer` (D1084.2)

| Prop | Typ | Pflicht | Bedeutung | Nachweis (Story) |
|---|---|---|---|---|
| `process` | `ReactNode` | nein | im Kopf, eine Zeile unter Kennung und Erledigungsstand. Gedacht für `<ProcessBox picture={…} />` **ohne** `onOpen`: Ein Dialog über dem Drawer ginge mit Escape zusammen mit ihm zu, weil beide am `window` hören (P33) | `WithProcessAndLinks` |
| `links` | `ReactNode` | nein | gesetzt → Reiter „Beleg“ · „Verlinkungen“ über dem Körper. Lokaler Zustand, Start „Beleg“, eine neue `reference` startet wieder auf „Beleg“. Die Leiste steht auch beim Laden, damit nichts springt; bei Fehler und „nicht gefunden“ fehlt sie. Inhalt in der App: `SourceDocumentMilestones` | `WithProcessAndLinks`, `LoadingWithLinks` |
| `footer` | `ReactNode` | nein | eine weitere Handlung vor „Vollansicht öffnen“ (F220, z. B. „Zurück an den Agenten“) | `WithProcessAndLinks` |
| `onOpenFull` | `() => void` | **nein (war ja)** | ohne sie kein Vollansicht-Knopf. Fehlen `onOpenFull` und `footer`, fehlt der Fuß | `WithoutFullView` |

Die Grenze (Zone 4) steht nur im Reiter „Beleg“. Ein `tabpanel` gibt es
nicht: Der Körper ist eine Flex-Spalte mit Abstand, und die Reiter des Sets
tragen auch sonst keins.

**Benannte Ausnahmen** (F1084, Owner-Go 2026-12-08):

- A10 sagt „Vollansicht öffnen als einziger Knopf“. Hier darf ein zweiter
  stehen (`footer`), und der Knopf fällt ohne Zugang zur Vollansicht weg.
- D7 sagt „ein Zustand im Kopf“. Hier stehen Erledigungsstand und
  Prozessbild zusammen, laut F1084 „Kopf: … Erledigungsstand wie im
  DS-Drawer. Dazu das Prozessbild“.

### `JournalEntryCell`: `showTaxKey` (für T1084.3, Bestellung ludwig-architekt 2026-12-08)

| Prop | Typ | Pflicht | Bedeutung | Nachweis (Story) |
|---|---|---|---|---|
| `showTaxKey` | `boolean` | nein, Default `false` | hängt nach den Konten „· BU 401“ an, bei mehreren Schlüsseln „· BU 101/102“. Die Form ist die aktuelle DATEV-Form über `TaxKeyCell`, wie in der BU-Spalte der Karte (F271), mit dem § 13b-Fall. Zeilen auf einem Automatikkonto (`automaticRate`) fallen weg, ohne Schlüssel steht nichts | `CellTaxKey` |

Die gesplittete Buchung bleibt „1200 Bank an 2 Konten …“. ludwig-architekt hat
2026-12-08 bestätigt, dass das für Leiste und Verlinkungen reicht.

## Stories

- `SourceDocumentDrawer`: plus `WithProcessAndLinks` (Prozessbild, Reiter,
  `footer` und `onOpenFull` als Rundlauf), `LoadingWithLinks` (Kopf aus
  `record`, Reiter, Körper als Skelett) und `WithoutFullView`.
- `JournalEntryCompact`: plus `CellTaxKey` (ein Schlüssel, zwei, § 13b,
  Automatikkonto).
- `SourceDocumentPreview`: plus `PdfHanging`. Die URL zeigt auf eine
  Adresse, die nicht antwortet (`http://10.255.255.1/…`), so laufen „lädt“
  und „langsam“ echt ab.

## Nicht im Auftrag

- Prozessbilder anderer Entitäten (P79)
- ein klickbares Prozessbild im Drawer: Dafür müssten Overlays stapeln
  können, `Esc` und `Tab` dürften nur die oberste Ebene erreichen
- Sammeldokument und Teilbelege in „Verlinkungen“
- App-Code

## Abnahmekriterien

Fest:

- [ ] `pnpm typecheck`, `pnpm build`, `pnpm check:type` grün
- [ ] Code englisch; `@when`/`@instead` unverändert gültig
- [ ] kein Hex, kein px in TSX, keine lokale Label-Map
- [ ] Stories oben vorhanden, die bestehenden laufen unverändert
- [ ] im Browser gemessen

Variabel:

- [ ] `PdfHanging`: Bis `onLoad` liegt das Skelett deckend über dem Rahmen, keine leere graue Fläche. Ab 8 s stehen „Die Vorschau lädt noch.“ und der Link, mit `target="_blank"`
- [ ] Mit erreichbarer URL (`Filled` u. a.) verschwindet das Skelett nach `onLoad`, der Hinweis erscheint nicht
- [ ] Die Rahmen-URL endet auf `#view=FitH&navpanes=0`. Eine URL mit `#` bleibt unverändert
- [ ] Bei 390 px: kein Rahmen, kein Hinweis, dafür der Knopf „Beleg öffnen“ (Trefferfläche ≥ 24 px, `target="_blank"`). Ab 640 px kein Knopf
- [ ] Unter `prefers-reduced-motion` schimmert das Skelett nicht
- [ ] `WithProcessAndLinks`: Das Prozessbild steht unter der Kennung und ist kein Fokus-Stopp und hat keinen Hover. Die Reiter wechseln, „Verlinkungen“ zeigt den Weg des Belegs. Im Fuß steht `footer` vor „Vollansicht öffnen“
- [ ] `LoadingWithLinks`: Titel, Kennung und Reiter stehen, der Körper ist ein Skelett. Nach dem Laden springt die Reiterleiste nicht
- [ ] `WithoutFullView`: kein Fuß
- [ ] Ohne `process`, `links`, `footer` sieht der Drawer aus wie vorher (`Opened`, `Loading`, `Error`, `NotFound`)
- [ ] `Esc` schließt den Drawer, aus ihm öffnet sich kein Dialog
- [ ] `CellTaxKey` zeigt „· BU 401“, „· BU 101/102“, „· BU 506“, und beim Automatikkonto keinen BU. Ohne `showTaxKey` bleiben `Filled`, `Split` usw. Zeichen für Zeichen gleich

## Ausbau

- **Klickbares Prozessbild** (`ProcessBox onOpen`), sobald Overlays stapeln.
- **Echter Ladefehler** über `fetch` → Blob-URL. Braucht CORS am Blob-Host.
  Auslöser: Die Zeitschwelle reicht nachweislich nicht.
- **BU im Weg des Belegs:** `SourceDocumentMilestones` könnte
  `showTaxKey` in der Art `entries` setzen. Nicht bestellt. Das ändert auch
  die Belegseite und wäre deshalb ein Systementscheid.

## Nachtrag 2026-12-08 (Spec-Autor, nach der ersten fremden Abnahme)

Die erste Abnahme fand fünf Mängel der Stufe M und acht Hinweise. Behoben
ist Folgendes, und diese Kriterien gelten ab jetzt:

- **„langsam“ bleibt stehen (M1).** Bei einer Adresse, die nicht antwortet,
  lädt Chrome nach ca. 14 s seine Fehlerseite. Dann feuert `onLoad`, und
  Skelett und Ausweg verschwanden. Ab jetzt bleibt der Link „In neuem
  Fenster öffnen“ stehen, sobald die 8 s um sind. Nur der Satz „Die Vorschau
  lädt noch.“ fällt nach `onLoad` weg, denn ob der Rahmen das PDF oder eine
  Fehlerseite zeigt, kann niemand erkennen. Die Zeile „da“ der Tabelle oben
  gilt damit nur, wenn `onLoad` vor der Schwelle kommt.
- **Rahmen erst nach der Hydration (M2).** Ein `load` vor der Hydration ginge
  verloren, weil React ihn für `<img>` nachspielt, nicht für `<iframe>`.
  Ab jetzt steht auf dem Server nur das Skelett, der Rahmen kommt mit
  `useSyncExternalStore` nach dem Mount. Der Rahmen-Wrapper hat dieselbe
  Höhe wie der Rahmen.
- **Kriterium „aus dem Drawer öffnet sich kein Dialog“ eingeschränkt (M3).**
  Es gilt jetzt nur noch: „**Das Prozessbild** öffnet keinen Dialog.“ Das (i)
  am Erledigungsstand (`SourceDocumentCompletion`) öffnet seinen Dialog wie
  vorher, und ein `Esc` schließt Dialog und Drawer zusammen. Das ist P33 der
  App und nicht Teil dieser Aufgabe. Der Weg dahin steht unter Ausbau
  (Overlays stapeln).
- **Ausnahmen benannt (M4)**, mit Owner und Datum:
  - A10 in `design-guidelines.md`
  - D7 in `web-ui-regeln.md` und `detailseiten-standard.md`
  - `DrawerFullView @when`
  - Kopfkommentar von `SourceDocumentDrawer`
- **Kein Deutsch in Literal-Werten der Stories (M5).** Phasen-Keys wie in
  `document-process.ts` (`intake` … `handover`), Träger aus `HOLDER`, URL
  `document-RE-4471.pdf`.
- Hinweise:
  - Der Rahmen ist während des Ladens `visibility: hidden`, das pulsierende
    Skelett lässt also nichts durchscheinen (H1).
  - „Vorschau wird geladen …“ steht sichtbar und gedämpft oben links im
    Skelett, auch für reduced motion (H2).
  - Der Link im Hinweis hat 24 px Trefferhöhe (H3).
  - `WithProcessAndLinks` schließt und öffnet wieder (H5).
- Offen als Hinweis, nicht hier: In der nicht klickbaren `ProcessBox` ist
  die aktive Phase unterstrichen (H4, vorbestehend in `ProcessPicture`).
  Zwei Nachweise fehlen noch in Stories (H6): die URL mit `#` und der
  Wechsel der `reference`.

## Abnahme

Fremde Abnahme 2026-12-08, frischer Agent, gemessen in Storybook bei
1280 px und 390 px.

**Runde 1: nicht abgenommen.** 5 Mängel der Stufe M:

- M1: Der Ausweg verschwand nach dem späten `onLoad` der Fehlerseite (bei
  ca. 14 s).
- M2: Wettlauf bei der Hydration, `iframe load` vor React.
- M3: Kriterium 14, denn das (i) am Erledigungsstand öffnet einen Dialog,
  und ein `Esc` schließt beide.
- M4: Die Ausnahmen waren nicht in der Guideline benannt.
- M5: Deutsch in Story-Literalen.

Dazu kamen die Hinweise H1 bis H8. Die Kriterien 1 bis 13 und 15 bis 20
waren erfüllt; im Static-Markup waren die 11 alten `JournalEntryCompact`-Stories
identisch mit HEAD.

**Runde 2: abgenommen.**

- M1: Der Link blieb über 20,4 s stehen, gemessen alle 250 ms. Die
  Fehlerseite kam bei 8,55 s.
- M2: `renderToString` liefert kein `<iframe>`.
- M3 bis M5, H1 bis H3 und H5 sind behoben.

Kein neuer Mangel M. Neue Hinweise:

- N1, N2: in diesem Commit behoben.
- N3: Ob ein echter PDF-Viewer in einem iframe mit `visibility:hidden`
  zuverlässig `load` meldet, lässt sich in Storybook nicht messen. Das wird
  beim Einbau auf Staging einmal angesehen (ludwig-architekt).

Weiter offen: H4 (Unterstrich der aktiven Phase in der nicht klickbaren
`ProcessBox`, vorbestehend) und H6 (Stories für eine URL mit `#` und für den
Wechsel der `reference`).
