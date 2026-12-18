# 0290 · ObjectBand: das Band über jeder Seite eines Mandanten oder einer Kanzlei

| | |
|---|---|
| Status | fertig — gebaut 2026-12-18, fremd abgenommen 2026-12-18; Auflagen 1–7 vor dem Commit erledigt (Nachtrag) |
| Stufe | `primitives/` (Gruppe Rahmen, neben `PageHeader` und `AppShell`) |
| Klassen-Test | „Ergäbe das auch in einer Versicherungs-App Sinn?“ → ja: das Band über allen Seiten eines Kunden mit Name, Nummer, Zustand und Jahreswahl |
| Quelle | App `docs/concepts/care-object-views.md` (ll-dev32), Durchsicht designsystem 2026-12-17, Frage 1. Owner-Entscheid 2026-12-18 „wie empfohlen“ (über ll-dev32 und ll-ceo): (a) Band als DS-Baustein mit Zustand für Mandant und Kanzlei |
| Ersetzt | App `apps/web/src/ui/components/layout/ClientBand.tsx` (über `ClientAreaHeader` in den Layouts von `clients`, `care/clients` und `technical/clients`); auf den Kanzleiseiten der Kundenbetreuung den Kanzleinamen als Titel im `PageHeader` |
| Blockiert | App F1279 (ll-dev7 entwirft) |
| Spec von / am | designsystem, 2026-12-18 |

## Ziel

Wer in der Kundenbetreuung zwischen einem Mandanten und seiner Kanzlei
wechselt, soll auf jeder Seite oben gleich lesen können, **wer** das ist und
in welchem Zustand: Name, Kennung, Lebenszyklus-Zustand seit wann. Heute
gibt es dafür zwei Logiken. Der Mandant hat das Band der App
(`ClientBand`), aber ohne Zustand, und sein Einstieg in die Kundenbetreuung
ist ein Schraubenschlüssel ohne Wort. Bei der Kanzlei steht der Name als
Seitentitel. Künftig trägt das Band, wer es ist, und der `PageHeader`
darunter nennt, welche Seite das ist („Übersicht“, „Konfiguration“,
„Verwaltung“, „Einstellungen“). Den Namen nennt er nicht noch einmal (D24).

## Einordnung

- **Wiederverwenden:** `PageHeader` (`@when` „The top of every page: what this
  is …“) nennt die Seite, nicht das Objekt über allen Seiten. Wo das Band
  steht, wäre der Name im `PageHeader` doppelt (D24). `EntityHeader` ist der
  Kopf einer Detailseite **eines Datensatzes**, mit Kennzahl und Fakten; er
  wechselt mit der Seite und steht nicht über allen Seiten. Beide reichen
  nicht. Das Aussehen gibt es schon: die Klassen `.ludwig-client-band*` in
  `app-chrome.css` (0253). Die Komponente dazu steht nur in der App.
- **Neu, weil:** Regel 3 (neue Primitive): kein `@when` passt, kein Fachwort
  nötig, zwei Verwendungen ab F1279 (Mandant und Kanzlei), und die App baut
  es heute selbst (`ClientBand.tsx`, 70 Zeilen).
- **Zuschnitt:** eine Datei `primitives/ObjectBand.tsx`. Sie hat keinen
  Zustand und ist eine Server-Component. Die Jahreswahl ist ein Slot,
  weil sie Daten und Navigation der App braucht.
- **Setzt auf:** `Link` (Wortlink), `Time` (`format="date"`, `prefix="seit"`).
  Den Zustand liefert der Aufrufer als `StatusBadge` der Registry.
- **Klassennamen:** Das Band behält `.ludwig-client-band*`. Damit bleibt die
  Ablösung von `ClientBand.tsx` am Desktop pixelgleich (außer den bewussten
  Änderungen unten), und die Regel `.app__main:has(> .ludwig-client-band:first-child)`
  greift weiter. Auf Englisch ist „client“ auch für die Kanzlei richtig,
  denn sie ist der Kunde von Ludwig. Neu sind nur `__state` und `__link`.

### Bewusste Änderungen gegenüber `ClientBand.tsx`

1. **Wortlink statt Schraubenschlüssel.** Ein Zeichen steht nie ohne Wort
   (CLAUDE §2), und `lucide-react` wird nicht direkt eingebunden. Der Text
   kommt vom Aufrufer (`link.label`).
2. **Kennung getrennt gesetzt.** Das Wort steht in UI-Schrift, die Zahl in
   `--font-mono` mit `tnum`, wie bei Konto- und BU-Nummern. Heute steht
   „DATEV 10234“ ganz in Mono.
3. **Zustand in der Namenszeile.** `StatusBadge` und „seit TT.MM.JJJJ“
   stehen hinter der Kennung.
4. **Fokus nicht verdeckt (2.4.11).** Das Band klebt oben in `.app__main`.
   Wer rückwärts mit Shift+Tab durch eine lange Liste geht, sah den
   Fokusring bisher unter dem Band verschwinden (gemessen: 4 von 26 Schritten
   in `InUse`). Jetzt hält `.app__main:has(> .ludwig-client-band:first-child)`
   ab 1280 px `scroll-padding-top: var(--space-24)` frei. Das sind 96 px; das
   Band misst höchstens 88 px, wenn Name und Zustand auf zwei Zeilen umbrechen
   und die Rechtsform darunter steht.
5. **Unter 1280 px klebt das Band nicht mehr**, auch am Tablet nicht
   (bisher nur auf dem Handy, 0253). Mit Link und Jahr daneben brechen Name
   und Zustand dort auf bis zu vier Zeilen um (gemessen bei 640 px: 125 px).
   Ein so hohes klebendes Band würde einen Fokus verdecken und einen kurzen
   Bildschirm aufzehren.
6. **Rechtsform in einer Zeile.** Sie kürzt mit Ellipse, `title` trägt den
   vollen Namen. Bisher brach sie um.

## Schnittstelle

| Prop | Typ | Pflicht | Bedeutung | Nachweis (Story) |
|---|---|---|---|---|
| `name` | `string` | ja | Anzeigename des Objekts. Die zwei Initialen der Marke kommen daraus. Lange Namen kürzt eine Ellipse, `title` trägt den vollen Namen | `Client`, `LongNames` |
| `legalName` | `string` | nein | Zweite Zeile. Sie steht nur, wenn sie sich von `name` unterscheidet; die Komponente prüft das selbst | `Client`, `LongNames` |
| `number` | `{ label: string; value: string }` | nein | Die Kennung: das Wort in UI-Schrift („DATEV“, „Beraternummer“), der Wert in Mono mit `tnum` | `Client`, `Practice` |
| `status` | `ReactNode` | nein | Der Lebenszyklus-Zustand als `StatusBadge` der Registry (`client_lifecycle`, `tenant_lifecycle`), samt (i). Er steht in der Namenszeile | `Client`, `States` |
| `since` | `string \| Date` | nein | Seit wann der Zustand gilt. Angezeigt als „seit TT.MM.JJJJ“ über `Time format="date"`, nur zusammen mit `status` | `Client`, `States` |
| `link` | `{ href: string; label: string }` | nein | Ein Wortlink in einen anderen Bereich, etwa „In der Kundenbetreuung öffnen“. Ersetzt den Schraubenschlüssel | `Client` |
| `scope` | `ReactNode` | nein | Ein Steuerelement am rechten Ende, das alle Seiten darunter eingrenzt. Beim Mandanten ist das die Jahreswahl der App (`YearSwitcher`) | `Client`, `InUse` |

Typen aus `src/ludwig/`: keine. Das Band kennt keine Entität; Wörter und
Zustand kommen vom Aufrufer. GLOSSARY: „Mandant“ (client), „Kanzlei“
(tenant), „Beraternummer“.

Was das Band **nicht** kann (bewusst):
- **Keine Hauptaktion.** Sie gehört auf die Seite (`PageHeader actions`) oder
  in die Zeile „Zu tun“. Stünde sie im Band, gäbe es auf Seiten mit eigener
  Hauptaktion zwei Primärknöpfe.
- **Kein „Dran ist“.** Das Objekt hat keinen einzelnen Halter, die Aufgaben
  haben ihn (Z5, D24). Wer eine Phase hält, erklärt das (i) am Zustand.
- **Keine Einstiege „Konfiguration“ und „Verwaltung“.** Das ist ein
  dauerhafter Weg und gehört in die Seitenleiste (Menügruppe
  „Einstellungen“).
- **Höchstens ein Link.** Ein zweiter Bereichswechsel gehört ins Menü.
- **Kein Experiment-Hinweis.** Der Streifen der Experiment-Kopie
  (`ExperimentClientBanner`) bleibt ein eigenes Element unter dem Band.

## Verhalten

- **Server-Component**, ohne Zustand und ohne Tastaturweg.
- **Fokusziele:** nur `link` und das Steuerelement in `scope`, in
  Lesereihenfolge. Der Link hat eine Trefferfläche von mindestens 24 px Höhe,
  Hover wie `Link` (`.v2link`), und sein Fokusring ist sichtbar.
- **Klebt** ab 1280 px oben in `.app__main`, wie heute. `scroll-padding-top`
  hält den Fokus darunter frei (siehe oben). Unter 1280 px scrollt es mit.
- **Umbruch:** Name, Kennung und Zustand stehen in einer Zeile, solange sie
  passen. Sonst rutschen Kennung und Zustand unter den Namen, so wie die App
  heute umbricht. Ein Name, der allein zu lang ist, kürzt mit Ellipse. „seit …“
  rutscht unter das Badge, wenn der Zustand allein nicht passt. Kein Teil
  wird auf null gedrückt, nichts läuft seitlich über.
- **Schmal (unter 640 px):** Im Band stehen Name, Zustand und `scope`. Marke,
  Kennung, Rechtsform, „seit …“ und der Link stehen in der Schublade. Dorthin
  setzt sie die App (`.sb__phone`), so wie heute Rechtsform und
  DATEV-Nummer. Der Zustand bleibt im Band, denn ein pausierter Mandant muss
  auch auf dem Handy als pausiert zu sehen sein. Ist der Name lang, bricht
  der Zustand unter ihn.
- **Leere Slots** nehmen keinen Platz ein: kein Abstand, kein Trenner.
- **Zustände:** gefüllt (`Client`). Leer gibt es nicht, denn `name` ist
  Pflicht; das kleinste Band ist `NameOnly`. „Leer nach Filter“ fällt weg,
  weil das Band keine Liste ist. „Lädt“ fällt weg: Das Layout rendert das
  Band auf dem Server mit den Daten der Seite, und es steht schon, während
  der Inhalt darunter lädt. „Fehler“ fällt weg: Ohne Objekt gibt es die
  Seite nicht (404 der App), eine eigene Datenquelle hat das Band nicht.

## Stories

Titel `v3/Primitives/Rahmen/ObjectBand`.

| Story | Beweist |
|---|---|
| `Client` | Mandant aktiv: Name, Rechtsform, „DATEV 10234“, Zustand `client_lifecycle` „Aktiv“ seit 02.12.2026, Link „In der Kundenbetreuung öffnen“, Jahreswahl |
| `Practice` | Kanzlei: Name, „Beraternummer 1234567“, ohne Jahreswahl und ohne Link (siehe Vormerkung) |
| `States` | Untereinander die Zustände `setup_review`, `paused`, `failed` und `closed` mit „seit“, also vier Töne im selben Platz |
| `NameOnly` | Nur `name`: kein leerer Platz, keine Trenner |
| `LongNames` | Name mit 83 Zeichen, Rechtsform mit 120 Zeichen: Ellipse mit `title`, Umbruch ohne Überlauf bei 1280, 640 und 390 px |
| `InUse` | In `AppShell`: Band, darunter `PageHeader` „Konfiguration“ mit den Reitern aus E6, dann eine Karte mit 24 Auszügen. Bei 1280 und bei 390 px ansehen, mit Shift+Tab durch die Auszüge |

Sechs Stories, Untergrenze für ein Primitive ist 3. Dazu: kein Enum, kein
Layout-Boolean und kein Callback, daher je Achse keine eigene Story. Eine
Rand-Story gibt es, weil die Komponente kürzt.

**Vormerkung Kanzlei-Zustand:** Die Achse `tenant_lifecycle` (App F1271) liegt
noch auf keinem Zweig von `origin`. `Practice` zeigt den Zustand, sobald sie
gespiegelt ist. Die Komponente braucht dafür nichts, denn `status` nimmt
jeden `StatusBadge`. Die Achse `client_lifecycle` ist für diese Spec als
Patch aus `origin/staging` 0dbda724d vorgezogen
(`docs/spiegel-vormerkungen.md`, 2026-12-18).

## Ausbau

| Was fehlt | Welche Prop es trägt | Woran man merkt, dass es Zeit ist |
|---|---|---|
| Ein Kennzeichen für die Experiment-Kopie im Band statt als eigener Streifen | `status` reicht (zweiter Badge im Knoten) oder `note?: ReactNode` | Die App will den Streifen loswerden |
| Ein drittes Objekt (Mitarbeiter, Konzept §2) | keine neue Prop | Eine Seite für Mitarbeiter mit eigenen Reitern entsteht |

## Abnahmekriterien

Fest (gilt immer):

- [x] `pnpm typecheck` und `pnpm build` grün, `pnpm check:type` grün
- [x] Datei nach der Familie benannt, Story daneben, Titel in der richtigen Gruppe
- [x] Code englisch; `@when`/`@instead` an jedem Export
- [x] Kein Hex, kein px, keine lokale Label-Map; Status nur über Registry
- [x] Alle Stories oben vorhanden; ausgeschlossene Zustände begründet
- [x] Prüfliste `design-guidelines.md` §9 durchgegangen
- [x] Im Browser angesehen (Storybook), nicht nur gebaut

Variabel (aus dieser Spec):

- [x] Jede Prop verhält sich wie ihre Zeile der Schnittstelle (Stories wie dort genannt)
- [x] `legalName` gleich `name` erzeugt keine zweite Zeile (`NameOnly`, per Controls `legalName` auf den Namen setzen)
- [x] Kennung: Wort in `--font-sans`, Wert in `--font-mono` mit `tabular-nums` (gemessen, `Client`)
- [x] „seit 02.12.2026“ im Format TT.MM.JJJJ, `<time datetime>` gesetzt (`Client`)
- [x] Link: Wort statt Zeichen, Trefferfläche ≥ 24 px hoch, Hover und Fokusring sichtbar, Text ≥ 4,5:1 (gemessen)
- [x] Am Desktop pixelgleich zu `ClientBand.tsx` bis auf die sechs bewussten Änderungen: ohne Zustand misst das Band mit Name, Kennung und Rechtsform 54 px wie bisher (`Practice`, gemessen)
- [x] 2.4.11: In `InUse` bei 1280 × 720 mit Shift+Tab vom letzten Auszug nach oben: Kein Fokusring liegt unter der Unterkante des Bands. Gegenprobe ohne `scroll-padding-top` verdeckt ihn (gemessen)
- [x] Unter 1280 px klebt das Band nicht (`position: static` bei 900 und 390 px, gemessen)
- [x] 390 px: Name, Zustand und `scope`; Marke, Kennung, Rechtsform, „seit“ und Link verborgen; nichts läuft seitlich über (gemessen)
- [x] `LongNames`: Name und Rechtsform mit Ellipse und `title`; bei 640 px liegt der Zustand innerhalb der Textspalte (gemessen)
- [x] Ersetzt `ClientBand.tsx` in der App ohne Funktionsverlust: Name, DATEV-Nummer, Rechtsform, Einstieg Kundenbetreuung, Jahreswahl

## Nachtrag 2026-12-18 nach der Abnahme

Die Abnahme hat Mängel der Spec benannt. Diese Sätze gelten statt der
gleichlautenden oben:

- `States` zeigt **drei** Töne, nicht vier: `paused` und `closed` sind beide
  `neutral`.
- Die Rechtsform in `LongNames` hat **115** Zeichen, nicht 120.
- **Fokusziele:** `link`, das Steuerelement in `scope` und das (i) des
  Zustands, wenn `status` ein `StatusBadge` mit (i) ist. Name, Kennung und
  Rechtsform bleiben Text.
- Zusätzliches Kriterium: `pnpm check:css` ist grün, also ist
  `dist/ludwig.css` mit den neuen Regeln gebaut.
- Initialen überspringen Teile ohne Buchstaben: „Berger & Partner“ wird zu
  „BP“, nicht „B&“. `ClientBand.tsx` in der App hat dieselbe Logik und zieht
  mit der Ablösung nach.
- **Vormerkung Kanzlei-Zustand erfüllt:** `tenant_lifecycle` ist seit App
  `origin/staging` 1fc334eae (F1271–F1274) gespiegelt (Patch ohne Lauf,
  `docs/spiegel-vormerkungen.md`). `Practice` zeigt jetzt „Aktiv“. Die
  54-px-Messung ohne Zustand gilt dem Stand der Abnahme; mit Zustand misst
  `Practice` so hoch wie `Client`.

## Abnahme

Gemessene Abnahme, nicht schlank. Storybook-Dev-Server auf Port 6107, ein
Playwright-Chromium für alle Messungen. Story-IDs stehen ohne das Präfix
`v3-primitives-rahmen-`. Den Kontrast rechnet die WCAG-Formel aus den
berechneten Farben, der Hintergrund des Bands ist `rgb(255, 255, 255)`.

| Kriterium | Nachweis (Story-ID · Befehl · Messwert) | Ergebnis |
|---|---|---|
| `pnpm typecheck` und `pnpm build` grün, `pnpm check:type` grün | `pnpm typecheck` Exit 0; `pnpm check:type` Exit 0 („ok. 0 older findings“). `pnpm build` nicht wiederholt: Die Abnahme misst im Arbeitsbaum (Skill v3-komponente: wer misst, baut nicht), und kein Code wurde geändert; grün laut Auftrag. Dazu `check:when`, `check:language`, `check:classes`, `check:icons`, `check:contrast`, `check:domain-paths`, `check:format` je Exit 0 | erfüllt, mit Anmerkung (Build nicht selbst gemessen) |
| Datei nach der Familie benannt, Story daneben, Titel in der richtigen Gruppe | `primitives/ObjectBand.tsx` mit `ObjectBand.stories.tsx` daneben, Titel `v3/Primitives/Rahmen/ObjectBand` wie in der Spec. Der Export in `src/ui/v3/index.ts` steht aber unter `/* Fläche */` (Zeile 121, hinter `PageHeader`), nicht unter `/* Rahmen */` (Zeile 56, bei `AppShell` und `ExtensionShell`). Der Skill verlangt: Gruppe der Story = Gruppen-Kommentar im Barrel | mit Anmerkung |
| Code englisch; `@when`/`@instead` an jedem Export | JSDoc, Prop-Kommentare und `initialsOf` sind englisch; `@when`/`@instead` stehen am einzigen Export, `PageHeader.tsx` verweist mit `@instead` zurück. `pnpm check:when` „in Ordnung“, `pnpm check:language` „0 German comment lines“. Deutsch nur in Nutzertexten und Story-Beschreibungen (wie in `PageHeader.stories.tsx`) | erfüllt |
| Kein Hex, kein px, keine lokale Label-Map; Status nur über Registry | `ObjectBand.tsx` ohne Hex und px. Die neuen CSS-Regeln nutzen nur Tokens (`--space-*`, `--fs-ui-*`, `--font-sans`, `--color-text-muted`). Der Zustand kommt über `StatusBadge axis="client_lifecycle"`, das Wort „DATEV“ oder „Beraternummer“ vom Aufrufer. `Table cols="1fr 120px 140px"` in der Story ist die Spaltenvorlage der `Table`-API, wie an 72 anderen Stellen | erfüllt |
| Alle Stories oben vorhanden; ausgeschlossene Zustände begründet | Sechs Stories (`objectband--client`, `--practice`, `--states`, `--name-only`, `--long-names`, `--in-use`), alle rendern, Konsole ohne Fehler und Warnung. Leer, leer nach Filter, lädt und Fehler sind unter „Verhalten → Zustände“ begründet. Abweichungen der Spec: `States` zeigt vier Zustände, aber drei Töne, weil `paused` und `closed` in der Registry beide `neutral` sind; die Spec sagt „vier Töne“. `LongNames` hat eine Rechtsform mit 115 Zeichen, die Spec nennt 120 | erfüllt, mit Anmerkung (Mangel der Spec, nicht des Codes) |
| Prüfliste `design-guidelines.md` §9 durchgegangen | Kontrast, Trefferfläche, Hover und Fokus siehe unten. Schrift aus der Skala: Link 12,5 px = `--fs-ui-sm`, „seit …“ 11,5 px = `--fs-ui-xs`. `min-width: 0` an `__text`, kein Zeichen ohne Wort, Text links. Zwei Punkte von §9 gelten der App (v1-Ersatz, §11). Befund: Die Marke in `--practice` zeigt „B&“ für „Berger & Partner“, weil `initialsOf` jedes Wort nimmt, auch „&“. Das tut `ClientBand.tsx` in der App genauso, Kanzleinamen mit „&“ sind aber häufig | erfüllt, mit Anmerkung |
| Im Browser angesehen (Storybook), nicht nur gebaut | Alle sechs Stories und `appshell--phone` bei 1280 × 720 geladen, je ohne Fehler und Warnung. Screenshots angesehen: `--client`, `--practice`, `--states`, `--long-names` (1280 und 640 px), `--in-use` (390 px) | erfüllt |
| Jede Prop verhält sich wie ihre Zeile der Schnittstelle | `name`: Ellipse und `title` (`--long-names`, 83 Zeichen im `title`); Initialen siehe §9. `legalName`: zweite Zeile mit `title`. `number` siehe unten. `status`: Badge in der Namenszeile (`--client`, oben bündig mit dem Namen bei y = 10). `since`: wird nur innerhalb des `status`-Zweigs gerendert. `link` siehe unten. `scope`: `display: contents`, Knopf „Jahr 2026“ rechts außen, 92 × 30 px. Fokusziele in `--client`: (i) des Zustands, Link, Jahr, in Lesereihenfolge. Das (i) ist ein drittes Fokusziel; „Verhalten“ sagt „nur `link` und `scope`“, die Zeile `status` verlangt aber „samt (i)“ | erfüllt, mit Anmerkung (Spec widerspricht sich beim (i); Initialen „B&“) |
| `legalName` gleich `name` erzeugt keine zweite Zeile | `--name-only`, Args über den Storybook-Kanal (`updateStoryArgs`): `legalName` = „Bäckerei Schulz“ ergibt kein `.ludwig-client-band__legal`, Band 51 px. Gegenprobe „Bäckerei Schulz GmbH“: Zeile da, 53,88 px. Zurück auf den Namen: wieder 51 px | erfüllt |
| Kennung: Wort in `--font-sans`, Wert in `--font-mono` mit `tabular-nums` | `--client`: `__numlabel` „DATEV“ in `Inter, …` (= `--font-sans`); der Wert „10234“ steht als Textknoten in `__num` mit `"JetBrains Mono", …` (= `--font-mono`) und `font-variant-numeric: tabular-nums`; beide 11,5 px; Kontrast 4,88:1 | erfüllt |
| „seit 02.12.2026“ im Format TT.MM.JJJJ, `<time datetime>` gesetzt | `--client`: `<time datetime="2026-12-02T00:00:00.000Z">seit 02.12.2026</time>`, 11,5 px, Kontrast 6,69:1. `--states` ebenso mit 16.12.2026, 30.11.2026, 18.12.2026 und 30.06.2026. `datetime` trägt den UTC-Zeitpunkt statt nur des Tages; das kommt aus `Time` | erfüllt |
| Link: Wort statt Zeichen, Trefferfläche ≥ 24 px hoch, Hover und Fokusring sichtbar, Text ≥ 4,5:1 | `--client`: `<a>` „In der Kundenbetreuung öffnen“, kein `svg`, 189,2 × 24 px. Hover: Farbe `rgb(43, 111, 156)` → `rgb(26, 58, 92)`, Unterstreichung an, `cursor: pointer`. Fokus per Tab (`:focus-visible`): Outline 2 px solid `rgb(59, 143, 196)`, Abstand 2 px, 3,55:1 gegen Weiß, ganz im Band (Ring 12,7 bis 44,7 px, Band 0 bis 58,5 px). Text 5,45:1 | erfüllt |
| Am Desktop pixelgleich zu `ClientBand.tsx` bis auf die sechs bewussten Änderungen: ohne Zustand 54 px (`Practice`) | `--practice` bei 1280: Band 53,88 px. Gegenprobe: das Markup von `ClientBand.tsx` (Kennung ganz in Mono) mit denselben Daten in dieselbe Seite gesetzt: 53,88 px, Name in beiden 111,8 px breit bei x = 74. Einziger Unterschied: Die Kennung ist 139,9 statt 144,9 px breit, weil das Wort jetzt in UI-Schrift steht (bewusste Änderung 2) | erfüllt |
| 2.4.11: In `InUse` bei 1280 × 720 mit Shift+Tab vom letzten Auszug nach oben, Gegenprobe ohne `scroll-padding-top` | `--in-use`, Viewport 1280 × 720 vor dem Laden gesetzt. Das Dokument scrollt nicht (`scrollTop` 0), `.app__main` scrollt (664 von 1468 px), `scroll-padding-top` 96 px, Band klebt, Unterkante 114,5 px. Vom letzten Auszug 28 Schritte bis ins Band: kein Fokusring unter dem Band, kleinster Abstand 33,3 px. Gegenprobe mit `style="scroll-padding-top: 0"`: 4 von 28 verdeckt (Ringoberkante 100,9 / 55,0 / 100,0 / 54,1 px). Zusatz: das 84 px hohe Band aus `--long-names` in die Shell gesetzt: 0 von 28 verdeckt, kleinster Abstand 7,9 px | erfüllt |
| Unter 1280 px klebt das Band nicht (`position: static` bei 900 und 390 px, gemessen) | `--in-use` bei 900 × 720: `static`, `scroll-padding-top` 0; nach `.app__main.scrollTop = 300` wandert die Bandoberkante von 56 auf −244 px. Bei 390 × 844: `static`, von 48 auf −252 px. Bei 640 ebenso `static`. Zum Vergleich 1280: `sticky`, bleibt bei 56 px | erfüllt |
| 390 px: Name, Zustand und `scope`; Marke, Kennung, Rechtsform, „seit“ und Link verborgen; nichts läuft seitlich über | `--in-use` und `appshell--phone` bei 390: Name, Badge „Aktiv“ mit (i) und „Jahr 2026“ sichtbar; `__avatar`, `__num`, `__legal`, `__since` und `__link` mit `display: none`; Überlauf von Dokument, `.app__main` und Band je 0 px, alle Kinder zwischen x = 16 und 374. `--long-names` bei 390: Name mit Ellipse, Zustand darunter (y = 33,5), Band 64,6 px, Überlauf 0 | erfüllt |
| `LongNames`: Name und Rechtsform mit Ellipse und `title`; bei 640 px liegt der Zustand innerhalb der Textspalte | 1280: Name 554 px mit Ellipse (`scrollWidth > clientWidth`), `title` 83 Zeichen; die Rechtsform passt in 868 px und braucht keine Ellipse, `title` 115 Zeichen; Band 84 px, Zustand in Zeile 2. 640: Name und Rechtsform je mit Ellipse; Textspalte x = 66 bis 310,6, Zustand ebenso (Badge bis 250,9); Band 124,7 px, Überlauf 0. Die Story-Beschreibung sagt „die Zeile bricht am Desktop nicht um“; bei 1280 rutscht der Zustand aber in Zeile 2, wie die Spec es vorsieht | erfüllt, mit Anmerkung (Satz der Story falsch) |
| Ersetzt `ClientBand.tsx` in der App ohne Funktionsverlust | Abgleich mit App `apps/web/src/ui/components/layout/ClientBand.tsx` (staging): `displayName` → `name`; `datevClientNumber` → `number={{ label: "DATEV", value }}`; `legalName` samt Vergleich mit dem Namen → `legalName`; `adminHref` (nur mit Recht gesetzt) → optionales `link`; `YearSwitcher` → `scope`. Gleiche Initialen-Logik, gleiche Klassen; neu ist `title` an der Rechtsform | erfüllt |
| Zusatz, kein Kriterium der Spec: `pnpm check:css` (Skill v3-komponente „Fertig ist es, wenn“, 0271) | Exit 1: „`dist/ludwig.css` ist veraltet“. Die neuen Regeln (`__numlabel`, `__state`, `__since`, `__link`, `__scope`, `scroll-padding-top`, `position: static` unter 1280) fehlen in `dist/ludwig.css` (Stand 17.12.), die App bekäme sie über das Submodul nicht | nicht erfüllt (Mangel der Spec: das Kriterium fehlt) |
| Zusatz: Spiegel-Vermerk „Patch ohne Lauf, 2026-12-18“ vollständig | Abgleich mit App `0dbda724d`: `assignment.ts` gleich; `client-lifecycle.ts` gleich bis auf den Spiegel-Importpfad `@/ludwig/shared/dates`; `berlinDay`, `CLIENT_LIFECYCLE`, Zustandsautomat, `AXIS_LABEL` „Mandant“ und `AXIS_SOURCE` gleich. Der Vermerk nennt den Eintrag „in `AXIS_INFO`“; die Konstante heißt `STATE_MACHINES`, `AXIS_INFO` gibt es nicht. „Spaltenzuordnung“ meint `AXIS_SOURCE` | mit Anmerkung |
| Zusatz: Nachtrag zu D19 und JSDoc von `quiet` in `Nav.tsx` | Kein Widerspruch zu D10 (je Quelle ein Reiter, MECE, eine Leiste), D11 (der Standard-Satz gilt der Detailseite), D12 („jede Detailseite“; die Objektseite ist ausdrücklich keine) und zum Rest der Zeile: Die Ausnahme nennt Owner und Datum, die Spalte „Falsch“ ist ergänzt. Sprache: Klartext, kein Ausrufezeichen, deutsche Anführungszeichen. JSDoc englisch, `check:language` grün. Offen: „E5“ und der Reiter „Zustand“ verweisen auf das Konzept der App, ohne es zu nennen; im Set steht „E5“ schon für anderes (0057, 0152, 0212). Ob der Satz leiser Reiter je Objektart fest ist oder je Mandant wechselt (D10: „ein Reiter, der bei manchen Datensätzen verschwindet“), sagt der Nachtrag nicht | mit Anmerkung |

Urteil: abgenommen. Alle 18 Kriterien der Spec sind erfüllt, 6 davon mit
Anmerkung. Auflage vor dem Commit: offener Punkt 1.

Abgenommen von / am: Abnahme-Agent (fremd), 2026-12-18 · Offene Punkte:

1. Vor dem Commit `pnpm build:css` ausführen, danach muss `pnpm check:css` grün sein. Sonst fehlt das neue Band in `dist/ludwig.css`.
2. Den Barrel-Export `ObjectBand` unter `/* Rahmen */` zu `AppShell` setzen, damit die Gruppe der Story und die Gruppe im Barrel übereinstimmen.
3. Initialen: Teile ohne Buchstaben überspringen („Berger & Partner“ → „BP“). Heute erbt die Marke „B&“ von `ClientBand.tsx`. Die Seitenleiste zeigt dieselben Initialen, also ist das ein Systementscheid.
4. Spiegel-Vermerk: „`AXIS_INFO`“ durch „`STATE_MACHINES`“ ersetzen, „Spaltenzuordnung“ durch „`AXIS_SOURCE`“.
5. Mängel der Spec, nur per datiertem Nachtrag: `States` zeigt drei Töne, nicht vier; die Rechtsform in `LongNames` hat 115 Zeichen, nicht 120; „Fokusziele: nur `link` und `scope`“ übergeht das (i) des Zustands; `check:css` fehlt als Kriterium.
6. Den Satz der Story `LongNames` „die Zeile bricht am Desktop nicht um“ berichtigen.
7. D19: die Quelle von „E5“ und vom Reiter „Zustand“ nennen (App `docs/concepts/care-object-views.md`) und festhalten, dass der Satz leiser Reiter je Objektart fest ist.
