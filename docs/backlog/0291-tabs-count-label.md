# 0291 · Tabs: die Zahl am Reiter sagt, was sie zählt (`countLabel`)

| | |
|---|---|
| Status | fertig — gebaut 2026-12-18, fremd abgenommen 2026-12-18 nach Nachprüfung (JSDoc englisch) |
| Stufe | `primitives/` (Erweiterung von `Tabs`/`TabItem` in `Nav.tsx`) |
| Klassen-Test | „Ergäbe das auch in einer Versicherungs-App Sinn?“ → ja: „Dokumente 3“ mit der Vorlesehilfe „3 fehlende Nachweise“ |
| Quelle | App `docs/concepts/care-object-views.md` (ll-dev32), Durchsicht designsystem 2026-12-17, Frage 2. Owner-Entscheid 2026-12-18 „wie empfohlen“ (über ll-dev32 und ll-ceo): E4, die Zahl am Reiter ersetzt den Reiter „Konfigurationsstand“. Folge (b) |
| Ersetzt | nichts; heute liest ein Screenreader „Identität 3“ ohne Bedeutung |
| Blockiert | App F1282 (nach F1281) |
| Spec von / am | designsystem, 2026-12-18 |

## Ziel

Auf den Konfigurations-Reitern eines Mandanten steht künftig eine Zahl:
„Kontoarten und Auszüge 2“. Wer sieht, liest sie im Zusammenhang mit der
Zeile „Konfiguration: 3 Punkte offen“ in „Zu tun“. Wer vorlesen lässt, hört
heute nur „Kontoarten und Auszüge 2“ – zwei was? Bei Mengen-Reitern („Offen
12“) ist das klar, bei einem Zähler für offene Punkte nicht. Die Zahl
bekommt ein Wort, das die Sicht nicht stört.

## Einordnung

- **Wiederverwenden:** `Tabs` mit `count` (@when „Views with their own
  content, one active; counter and alarm on the tab.“) deckt den Fall zu vier
  Fünfteln. Es fehlt nur die Bedeutung der Zahl.
- **Erweitern, weil:** Regel 2. Das Fehlende ist eine Designentscheidung, die
  wiederkommt (Mandant: Konfiguration; Kanzlei: Einstellungen, Reiter
  Mitarbeiter und Konventionen), und lässt sich in einem Halbsatz sagen.
- **Je Reiter, nicht je Leiste:** In einer Leiste können Zahlen
  Verschiedenes zählen (Kanzlei: „Mitarbeiter 4“ ist eine Menge,
  „Konventionen 2“ sind offene Punkte).
- **Nicht für `dot`:** Ein Punkt zählt nichts. Seine Bedeutung trägt schon
  `title`/`aria-hidden` (0049). YAGNI.

## Schnittstelle

| Prop | Typ | Pflicht | Bedeutung | Nachweis (Story) |
|---|---|---|---|---|
| `TabItem.countLabel` | `string` | nein | Was die Zahl zählt, als ganze Wortgruppe mit der Zahl: „2 offene Punkte“. Wirkt nur zusammen mit `count` und nur am lauten Reiter (Zweig ohne `quiet`). Wird Teil des `aria-label` des Reiters (hinter dem Namen) und `title` der Zahl | `CountLabel` |

- Der Aufrufer bildet Singular und Plural („1 offener Punkt“, „3 offene
  Punkte“). `Tabs` beugt nicht und kennt kein Fachwort.
- Der Name des Reiters wird nicht wiederholt.
- Ohne `count` zeichnet `countLabel` nichts. Das wird nicht im Typ
  ausgeschlossen, denn es schadet nicht; anders als `quiet` mit `alarm`
  widerspricht es sich nicht.

## Verhalten

- Sichtbar ändert sich nichts. Die Zahl steht wie bisher gedämpft, mit
  `alarm` rot und fett.
- Mit `count` und `countLabel` trägt der Reiter `aria-label` = Name, Komma,
  `countLabel`. Der zugängliche Name ist damit „Kontoarten und Auszüge, 2
  offene Punkte“ statt „Kontoarten und Auszüge 2“. Er beginnt mit dem
  sichtbaren Namen (2.5.3, Label in Name).
- **Warum nicht versteckter Text hinter der Zahl** (so stand es zuerst in
  dieser Spec): Die Zahl ist ein Flex-Element, und Chrome setzt beim Bilden
  des Namens ein Leerzeichen davor. Gemessen kam „Kontoarten und Auszüge , 2
  offene Punkte“ heraus. `aria-label` ist genau, braucht kein zusätzliches
  Element und keine CSS-Regel.
- `title` an der Zahl trägt denselben Text wie `countLabel`: Beim Zeigen
  erklärt sich die Zahl auch Sehenden, ohne Klick.
- Zustände: Die Erweiterung ändert keinen Zustand von `Tabs`. Lädt, Fehler
  und Leer bleiben, wie sie sind.

## Stories

| Story | Beweist |
|---|---|
| `CountLabel` (neu, in `Tabs.stories.tsx`) | Die Konfigurations-Leiste aus E4: „Identität“, „Kontoarten und Auszüge 2“, „Buchungsregeln 1“, „Wiederkehrende Buchungen“, dazu ein Reiter mit `alarm` („Klärung 1“, „1 Fehler“). Sichtbar wie `WithCounters`, vorgelesen mit Bedeutung |

Eine Story. Für eine optionale String-Prop ohne Enum, Layout und Callback
ergibt die Ableitung keine weitere.

## Offene Frage (mit Default)

1. **Null an einem Zähler offener Punkte:** `AllEmpty` legt fest, dass ein
   Zähler die Null zeigt, statt zu verschwinden. Das gilt für Mengen einer
   Sicht. Ein Zähler offener Punkte ist ein Hinweis auf Arbeit, und eine
   Leiste voller „0“ wäre Lärm. **Ohne Antwort:** Er steht nur bei > 0; der
   Aufrufer übergibt `count` dann nur bei > 0. So ist es auch an ll-dev32
   für F1282 gesagt (2026-12-18). Die Regel für Mengen bleibt.
   **Antwort (ll-ceo für den Owner, 2026-12-18):** bestätigt. Steht jetzt in
   `docs/web-ui-regeln.md` R9 („Zwei Arten Zähler am Reiter“) und in D10.

## Ausbau

| Was fehlt | Welche Prop es trägt | Woran man merkt, dass es Zeit ist |
|---|---|---|
| Eine Vorlesehilfe für `dot` | `countLabel` auch ohne `count` | Ein Punkt-Reiter wird in einer Prüfung mit Screenreader nicht verstanden |

## Abnahmekriterien

Fest (gilt immer):

- [ ] `pnpm typecheck` und `pnpm build` grün, `pnpm check:type` grün
- [ ] Datei nach der Familie benannt, Story daneben, Titel in der richtigen Gruppe
- [ ] Code englisch; `@when`/`@instead` an jedem Export
- [ ] Kein Hex, kein px, keine lokale Label-Map; Status nur über Registry
- [ ] Alle Stories oben vorhanden; ausgeschlossene Zustände begründet
- [ ] Prüfliste `design-guidelines.md` §9 durchgegangen
- [ ] Im Browser angesehen (Storybook), nicht nur gebaut

Variabel (aus dieser Spec):

- [ ] Zugänglicher Name des Reiters in `CountLabel` ist „Kontoarten und Auszüge, 2 offene Punkte“ (Accessibility-Baum, gemessen); die Zahl wird nicht doppelt gelesen
- [ ] `title` der Zahl ist „2 offene Punkte“ (gemessen)
- [ ] Sichtbar pixelgleich: Reiterbreite und -höhe in `CountLabel` gleich derselben Leiste ohne `countLabel` (gemessen)
- [ ] Ohne `countLabel` unverändert: `WithCounters`, `WithAlarm`, `AllEmpty`, `TabsWithDot`, `Quiet` lesen wie vorher (Name „Offen 12“)
- [ ] Bei 320 px scrollt die Leiste, die Seite nicht (`scrollWidth` des Dokuments = Fensterbreite, gemessen)
- [ ] `countLabel` an einem `quiet`-Reiter ist ein Typfehler (der Zweig sperrt es)

## Abnahme

| Kriterium | Nachweis (Story-ID · Befehl · Screenshot) | Ergebnis |
|---|---|---|
| `pnpm typecheck` und `pnpm build` grün, `pnpm check:type` grün | `pnpm typecheck` Exit 0. `pnpm check:type` Exit 0 („ok. 0 older findings left“). Zusätzlich `pnpm check:css` Exit 0 („dist/ludwig.css matches src/styles“). `pnpm build` nicht selbst ausgeführt, weil er im Arbeitsbaum `storybook-static/` leert; laut Auftrag läuft er beim Bauenden, darauf verlassen | ✓ (Build nicht selbst gesehen) |
| Datei nach der Familie benannt, Story daneben, Titel in der richtigen Gruppe | Code gelesen: Erweiterung in `src/ui/v3/primitives/Nav.tsx`, Story in `Tabs.stories.tsx` daneben, Titel „v3/Primitives/Navigation/Tabs“. Story-ID `v3-primitives-navigation-tabs--count-label` lädt | ✓ |
| Code englisch; `@when`/`@instead` an jedem Export | Code gelesen: Prop `countLabel`, ihr JSDoc und der Kommentar im Render sind englisch, deutsch nur als zitiertes UI-Beispiel („2 offene Punkte“). `Tabs` trägt `@when`/`@instead` unverändert, `Nav.tsx` bekommt keinen neuen Export. Story-Exportname `CountLabel` und Schlüssel (`identity`, `accounts`, `rules`, `recurring`, `clarification`) englisch. **Aber:** Der JSDoc über dem neuen Story-Export `CountLabel` (`Tabs.stories.tsx` Z. 28–33) ist deutsch. CLAUDE.md §5, README „Sprache“ und Skill `v3-komponente` verlangen Kommentare und JSDoc auf Englisch, auch in Stories. Die Nachbar-Stories der Datei sind ebenfalls deutsch; das ist Altbestand und nicht Teil dieser Änderung | ✗ (klein): JSDoc der Story auf Englisch |
| Kein Hex, kein px, keine lokale Label-Map; Status nur über Registry | Diff gelesen: keine Stil-, CSS- oder Registry-Änderung, kein `style` in der neuen Story, keine Label-Map; die Wörter kommen vom Aufrufer. Status nicht berührt | ✓ |
| Alle Stories oben vorhanden; ausgeschlossene Zustände begründet | Story-Deckung: Die eine neue Prop hat ihre Story `CountLabel` mit dem Inhalt der Spec (fünf Reiter, „Klärung 1“ mit `alarm` und „1 Fehler“). Die Spec begründet, dass die Erweiterung keinen Zustand ändert; Leer bleibt `AllEmpty` | ✓ |
| Prüfliste `design-guidelines.md` §9 durchgegangen | Was die Änderung berührt: Zahl mit `tnum` unverändert; Rot nur am Alarm-Zähler, dessen Bedeutung jetzt auch als Wort („1 Fehler“) vorliegt; Trefferfläche gemessen, kleinster Reiter 84,98 × 42,92 px; Kontrast, Hover und Fokus pixelgleich zur Leiste ohne `countLabel` (siehe unten); Schrift aus der Skala (`check:type` grün); keine Überschrift, keine Karte, kein Icon. Nach Skill übersprungen: „ersetzt v1-Gegenstück“ und „§11 auf v2“ | ✓ |
| Im Browser angesehen (Storybook), nicht nur gebaut | Storybook auf 6107, Playwright: alle sieben Tabs-Stories geladen, Konsole ohne Fehler und ohne Warnung (nur der Info-Hinweis auf die React-DevTools). Screenshots `.playwright-mcp/0291-count-label-active-1280.png`, `.playwright-mcp/0291-plain-same-strip-1280.png`, `.playwright-mcp/0291-count-label-320.png` | ✓ |
| Zugänglicher Name „Kontoarten und Auszüge, 2 offene Punkte“; die Zahl wird nicht doppelt gelesen | `count-label`, `ariaSnapshot()` und CDP `Accessibility.getFullAXTree`: Name „Kontoarten und Auszüge, 2 offene Punkte“, Quelle `aria-label`; ebenso „Buchungsregeln, 1 offener Punkt“ und „Klärung, 1 Fehler“. „Identität“ und „Wiederkehrende Buchungen“ ohne `aria-label`. Die Zahl steht im Namen einmal, und der Reiter hat keine Beschreibung, also wird „2 offene Punkte“ nicht ein zweites Mal angehängt | ✓ |
| `title` der Zahl ist „2 offene Punkte“ | Gemessen am `.n` des zweiten Reiters: „2 offene Punkte“; dazu „1 offener Punkt“ und „1 Fehler“. Reiter ohne `countLabel` haben kein `title` | ✓ |
| Sichtbar pixelgleich: Reiterbreite und -höhe gleich derselben Leiste ohne `countLabel` | Dieselbe Leiste ohne `countLabel` mit dem echten `Tabs` aus dem laufenden Modul an derselben Stelle gerendert (Story-Wurzel ausgeblendet). Alle fünf Reiter gleich breit und hoch bis auf die Nachkommastelle (z. B. 206,86 × 42,92 px bei x 106,06), Leiste 1248 px in beiden Fällen. Screenshot des Ausschnitts 1280 × 67 px bytegleich. Farbe, Gewicht und Deckkraft der Zahl gleich (gedämpft 0,6; Alarm `rgb(168, 64, 60)`, 700) | ✓ |
| Ohne `countLabel` unverändert: `WithCounters`, `WithAlarm`, `AllEmpty`, `TabsWithDot`, `Quiet` | `ariaSnapshot()` je Leiste: `with-counters` „Alle 118“, „Offen 12“, „Unterwegs 3“, „In DATEV 103“; `with-alarm` „Alle 118“, „Offen 12“, „Erledigt 106“; `all-empty` „Alle 0“, „Offen 0“; `tabs-with-dot` „Rückfragen 2“, „Saldo & Konten“, „Plausibilität“, „Historie 12“; `quiet` in beiden Leisten (die zweite „Beleg mit aktiven Rohdaten“) „Positionen 14“, „Vorsteuer 2“, „Rohdaten“. An keinem dieser Reiter ein `aria-label` oder `title` | ✓ |
| Bei 320 px scrollt die Leiste, die Seite nicht | `count-label` bei 320 px: `document.documentElement.scrollWidth` 320 = `innerWidth` 320; Leiste `overflow-x: auto` mit `scrollWidth` 774 bei `clientWidth` 288. Per Tastatur bis „Klärung“: die Leiste scrollt (`scrollLeft` 486,5), Reiter rechts bei 303,87 innerhalb 304, Seite `scrollX` 0 | ✓ |
| `countLabel` an einem `quiet`-Reiter ist ein Typfehler | Wegwerfdatei `src/ui/v3/primitives/__AbnahmeQuietCountLabel.tsx` mit `{ quiet: true, countLabel: "2 offene Punkte" }` und daneben einem lauten Reiter mit `count` und `countLabel`: `pnpm typecheck` Exit 2, genau ein Fehler TS2322 in der `quiet`-Zeile („Types of property 'countLabel' are incompatible“); die laute Zeile ist gültig. Datei sofort gelöscht, `git status` zeigt sie nicht | ✓ |
| Zusatz: Hover und Fokus unverändert | Hover auf „Kontoarten und Auszüge“, Tastaturfokus auf diesem Reiter und auf „Klärung“: Screenshot je Zustand bytegleich zur Leiste ohne `countLabel`. Fokusring 2 px `rgb(59, 143, 196)`, Versatz −2 px, `:focus-visible` wahr. Enter wählt den Reiter (`aria-selected`) | ✓ |
| Zusatz: Spec und Code stimmen überein (Prop-Tabelle und Sätze) | Gelesen: Typ `string`, optional, nur im Zweig ohne `quiet` (dort `never`). `aria-label` = Name, Komma, `countLabel` nur bei gesetztem `count` und nicht leerem `countLabel`; `title` an der Zahl; ohne `count` kein `aria-label` und kein Element. Die `href`-Variante reicht `aria-label` über `Link` (`...rest`) durch. Der JSDoc der Prop deckt die Sätze der Spec | ✓ |
| Zusatz: vier Linsen | Sprache: deutsche UI-Wörter aus E4, Singular und Plural vom Aufrufer, Schlüssel englisch; Mangel nur der deutsche Story-JSDoc (Zeile 3). Bedienung: `aria-label` ist hier das richtige Mittel; der Name beginnt mit dem sichtbaren Namen, die sichtbare Zahl folgt nach dem Komma, damit hält er 2.5.3 (Label in Name) auch für „Kontoarten und Auszüge 2“ per Sprachsteuerung. Tastatur und Trefferfläche unverändert. Logik: Bedeutung je Reiter, nicht je Leiste, wie in der Spec; die Null-Regel liegt beim Aufrufer (offene Frage mit Default). Darstellung: nichts sichtbar geändert | ✓ bis auf Zeile 3 |
| Zusatz: Beobachtung, kein Mangel | Im Chrome-Baum hängt `title` als Beschreibung am inneren `generic` der Zahl, nicht am Reiter. Weil `tab` seine Kinder als Darstellung behandelt, liest eine Vorlesehilfe den Reiter mit seinem Namen; mit echter Vorlesehilfe (NVDA, VoiceOver) ist das in dieser Abnahme nicht geprüft. Der `title`-Tooltip sitzt nur auf der Zahl (8,75 px breit), nicht auf dem ganzen Reiter; als Zusatz für Sehende genügt das | Hinweis |

Abgenommen von / am: Abnahme-Agent (fremd), 2026-12-18 · Offene Punkte: Der JSDoc über dem Story-Export `CountLabel` (`Tabs.stories.tsx` Z. 28–33) ist deutsch und muss nach CLAUDE.md §5 englisch sein. `pnpm build` nicht selbst gesehen, auf den Bauenden verlassen.

Urteil: nicht abgenommen. Alle sechs variablen Kriterien sind gemessen erfüllt, und die Leiste ist pixelgleich. Offen ist allein der deutsche JSDoc der neuen Story (festes Kriterium „Code englisch“). Nach der Übersetzung genügt ein Blick auf den Diff; eine neue Messung ist nicht nötig, weil ein Kommentar nichts an der Darstellung ändert.

**Nachprüfung 2026-12-18** (Abnahme-Agent, fremd): Geprüft wurde nur der offene Punkt. Der JSDoc über `CountLabel` (`Tabs.stories.tsx` Z. 28–33) ist jetzt englisch; deutsch sind nur die zitierten UI-Texte („Kontoarten und Auszüge, 2 offene Punkte“). Die Reiter-Daten der Story sind unverändert. `pnpm typecheck` endet mit Exit 0. Die Story lädt, und die Namen sind wie zuvor gemessen („Kontoarten und Auszüge, 2 offene Punkte“, „Buchungsregeln, 1 offener Punkt“, „Klärung, 1 Fehler“). Damit ist „Code englisch“ ✓.

Urteil nach Nachprüfung: abgenommen. Offen bleibt nur der Vermerk, dass `pnpm build` nicht selbst gesehen wurde; auf den Bauenden verlassen.
