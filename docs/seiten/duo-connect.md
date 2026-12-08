# Ludwig DUO-Connect — Seitenprofil (Browser-Erweiterung)

| | |
|---|---|
| Status | Nachtrag 9 (Einzelansichten, Popup) vom Owner abgenommen 2026-12-07 · geprüft — vom Owner angenommen 2026-11-27 (über plugin-mananger: U1–U15 übernommen, die drei Punkte unter „Zu entscheiden“ gelten wie entworfen); Verhalten und Abnahme stehen in `ludwig-plugin` `docs/spec-oberflaeche-und-fehler.md`, Abschnitt „Layout-Konzept“ |
| Route | keine App-Route: Erweiterungsseite `sync.html` (Hauptseite, ein Tab) und `popup.html` (etwa 320 px) im Repo `ludwig-plugin` |
| Heute gebaut in | `ludwig-plugin/ludwig-duo-sync/` (HTML, CSS, JS ohne Framework); Neubau mit React 19 und diesem Set (Simon 2026-11-27) |
| Entitäten | Mandant, Beleg, Bankkonto — nur als Namen und Zahlen; das Plugin zeigt keine Entitätsformen der App |
| Baustein in v3 | Rahmen 0263 `ExtensionShell`/`ExtensionPopup`; dazu 0264–0271 |
| Fachliche Quelle | `ludwig-plugin` Branch `umbau`: `docs/spec-oberflaeche-und-fehler.md` (Teil C, B8), `docs/spec-bausteine.md`, `docs/begriffe.md` (verbindliche Wörter), `docs/spec-verbinden-und-store-pruefung.md` (V1) |
| Profil von / am | Claude (designsystem), 2026-11-27, Auftrag Simon über plugin-mananger |
| Entwürfe | Storybook `Seiten/DUO-Connect/…` (`src/showcase/duo-connect/`) |
| Statuswörter | Achse `duo_sync` „DUO-Abgleich“ (freigegeben Simon 2026-11-27, in der App-Registry seit `ludwig/app` b4e1e9a48): Wartet · Läuft · Fertig · Fertig mit Problemen · Abgebrochen · Übersprungen (neutral · info · success · warning · warning · neutral). „Übersprungen“ und „Abgebrochen“ tragen immer einen Grund daneben |

## Job

> Wenn **neue Belege in DATEV liegen oder Ludwig Belege gebucht hat**, will
> **die Mitarbeiterin der Kanzlei** **einen oder alle Mandanten mit einem
> Klick abgleichen**, damit **Ludwig mit dem Stand von DATEV arbeitet und sie
> nichts von Hand übertragen muss**.

- **Fertig ist sie, wenn** der Satz oben im Ergebnis „Fertig“ sagt, oder wenn
  sie bei einem Problem weiß, was der nächste Schritt ist, und ihn als Knopf
  vor sich hat.
- **Misslungen ist die Seite, wenn** sie etwas entscheiden muss, das das
  Plugin selbst wissen kann (Zeitraum, Schritte), wenn sie einen Fehler an
  zwei Stellen suchen muss, oder wenn sie die Seite schließt, weil nichts
  sagt, dass sie offen bleiben muss.

Die Seite wird alle zwei bis vier Wochen geöffnet und dazwischen vergessen.
Deshalb gilt der Vier-Wochen-Test streng: Der Hauptweg kommt ohne Hotkey,
ohne Fachwort der Technik und ohne Farbe aus. Jeder Zustand sagt in einem Satz,
was gerade passiert und was zu tun ist.

## Aufteilung

Drei Reiter, eine Seite: **Abgleich · Verlauf · Einstellungen** (C5). Die
Aufteilung bleibt. Die Reiter sind Sichten mit eigener Form, keine Filter
(R9). Begründung in U10.

| Reiter | Job | Wie oft |
|---|---|---|
| Abgleich | abgleichen und sehen, was herauskam | bei jedem Öffnen |
| Verlauf | nachsehen, ob ein bestimmter Beleg ankam; Protokoll für den Support | selten, im Zweifel |
| Einstellungen | verbinden, trennen, Schritte, Bereitschaftsprüfung, Diagnose | einmal, dann im Fehlerfall |

Rahmen (0263): Kopf mit Zeichen, „Ludwig DUO-Connect“, Kennzeichen der
Umgebung nur außerhalb der Produktion („Staging“); die drei Reiter; Inhalt in
`--container-narrow` (720 px), weil die Seite eine Entscheidung und eine
Liste trägt, keine breite Tabelle; Fußzeile „Version 0.11.0 · Datenschutz“ (der Produktname steht schon im Kopf; Nachtrag 2026-11-27 aus dem Bau von 0263). Während eines Abgleichs trägt der Reiter Abgleich einen Punkt
(`Tabs dot`), bei einem Problem den Alarm.

## Fragen, in dieser Reihenfolge (Reiter Abgleich)

| Rang | Frage der Rolle | Antwort steht in | Baustein |
|---|---|---|---|
| 1 | „Kann ich loslegen?" | ein Satz mit der Auswahl und ein Knopf | `Combobox`, `Button` primary |
| 2 | „Was ist beim letzten Mal passiert?" | eine Zeile unter dem Knopf: „Zuletzt: heute, 09:14 · Fertig · 12 Belege übertragen“ | `Badge` (Übergang für `StatusBadge duo_sync`), `Time` |
| 3 | „Wie weit ist es?" | Schritte des Abgleichs mit Zählern; beim Durchgang zusätzlich „Mandant 3 von 12“ | 0265, `Progress` |
| 4 | „Was muss ich jetzt tun?" | eine hervorgehobene Hinweisfläche, nur wenn etwas wartet | `Callout`, 0264 `ProblemCard` |
| 5 | „Was kam heraus?" | ein Satz groß, darunter Zahlen, darunter nur die Probleme | 0269 `StatusCallout figures`, 0264 |
| 6 | „Was genau ist gelaufen?" | ~~eingeklappt~~ eigene Ansichten (Nachtrag 9): vollständige Tabelle und Protokoll | ~~`Disclosure`~~ `Row href`, `DataTable`, `LogList` |

Rang 1 und 2 stehen ohne Scrollen und ohne Klick. Rang 6 ist eingeklappt:
Diese Frage stellt man nur, wenn man dem Satz nicht glaubt.

## Ansichten und Zustände

Notation: **vorhanden** = Export in `src/ui/v3/index.ts`; **fehlt** = Spec
liegt, Baustein ist im Entwurf nachgestellt und als Entwurf gekennzeichnet.

### A Abgleich

| # | Zustand | Inhalt | Bausteine vorhanden | fehlt |
|---|---|---|---|---|
| A1 | Einrichtung · nicht verbunden | Schrittfolge „Verbinden · Prüfen · Fertig“ (Edge: „Browser-Freigabe“ als dritter Schritt). Satz: „Verbinden Sie das Plugin einmal mit Ihrem Ludwig-Zugang. Ein neuer Tab öffnet sich; dort bestätigen Sie mit „Verbinden“.“ Knopf **Mit Ludwig verbinden**. Eingeklappt: „Token von Hand eintragen“ mit Knopf **Token prüfen und speichern** — dasselbe Wort wie in C5a, weil auch hier erst geprüft und dann gespeichert wird (2026-11-29) | `StepRail` bzw. Schrittfolge, `Button`, `Disclosure`, `Field` + `Input type="password"` nach 0267 (kein eigener Baustein, kein „Anzeigen“) | 0263 |
| A1b | Einrichtung · wartet auf Bestätigung | „Bitte bestätigen Sie im Ludwig-Tab. Dieser Tab schließt sich danach von selbst.“ Laufanzeige klein. Knöpfe **Ludwig-Tab zeigen** · **Erneut verbinden** (V1: Link in anderem Browser geöffnet) | `Button` | 0268 `Spinner` |
| A1c | Einrichtung · Prüfung | nach dem Verbinden läuft die Bereitschaftsprüfung von selbst (C6, Punkte 1–6, 8–10); oben ein Satz mit dem Ergebnis, darunter die Prüfpunkte; Knopf **Weiter zum Abgleich** erst, wenn kein Fehler; solange gesperrt, darunter „Möglich, sobald kein Punkt einen Fehler zeigt.“ (2026-11-29) | `CheckItems` | 0270 (wird geprüft, Aktion je Zeile) |
| A2 | Einrichtung · Verbindung abgelaufen | wie A1, darüber Hinweisfläche warning: **Verbindung abgelaufen.** Eine Verbindung gilt 365 Tage; diese endete am 26.11.2026. Knopf **Neu verbinden**. Übergang bis V1 (F918, „Mit Ludwig verbinden“ noch nicht im Backend): kein Knopf, nur das Tokenfeld; Satz dann „**Verbindung abgelaufen.** Ludwig nimmt das gespeicherte Token nicht mehr an. Tragen Sie unten ein neues Token ein.“ (2026-11-29) | `Callout` | 0263 |
| A3 | Plugin zu alt | Problemkarte statt Auswahl, Abgleich gesperrt: **Ludwig DUO-Connect ist zu alt.** Installiert ist 0.10.1, Ludwig verlangt mindestens 0.11.0. Die Erweiterung aktualisiert sich meist von selbst. Sonst wählen Sie unter Erweiterungen „Aktualisieren“. Knopf **Anleitung öffnen** (als `ProblemCard`: `title` „Ludwig DUO-Connect ist zu alt.“, `cause` der Versionssatz, `step` die beiden Sätze danach, `resolution` user; Wortlaut fest, Sie-Form nachgezogen 2026-11-29) | `Button` | 0264 `ProblemCard` |
| A4 | Bereit · ein Mandant | „Mandant“ als Suchfeld mit der gemerkten Auswahl „Musterfirma GmbH · 10001“; darunter die Schritte in einer Zeile („Gebuchte Belege in DATEV einsortieren · Neue Belege aus DATEV holen · Kontoumsätze aus DATEV holen“, Link **Schritte ändern** → Einstellungen); Knopf **Mandant abgleichen**; Zeile „Zuletzt: heute, 09:14 · Fertig · 12 Belege übertragen“ | `Combobox`, `Button`, `Badge`, `Time`, `TextButton` | — |
| A4b | Bereit · Stichtag fragen (Übergang ohne `documentFetch`) | wie A4, zusätzlich Feld **Belege übernehmen ab** mit Hinweis „Erster Belegabruf für diesen Mandanten. Ältere Belege bleiben in DATEV.“ — je Mandant höchstens einmal | `DateField`, `Field` | — |
| A5 | Bereit · alle | Auswahl „Alle Mandanten (12)“; Zeile „10 werden abgeglichen · 2 übersprungen“; eingeklappt **Liste ansehen und einzelne abwählen** (= A6); Knopf **Alle Mandanten abgleichen** | `Combobox`, `Disclosure`, `Button` | — |
| A6 | Übersicht vor dem Durchgang (aufgeklappt in A5) | Tabelle: Auswahl · Mandant · Letzter Abgleich · Abrufzeitraum; darunter Gruppe „Werden übersprungen“ mit Grund („Keine DATEV-Mandantennummer in Ludwig“, „Einrichtung in Ludwig noch nicht abgeschlossen“); Abwahl gilt nur für diesen Durchgang. Wortlaut von A5–A13: Nachtrag 5 (DU) | `DataTable`, `Selection`, `Badge` | — |
| A7 | Läuft · ein Mandant | Hinweis oben: „Lassen Sie diese Seite und das DATEV-Fenster geöffnet, bis der Abgleich fertig ist.“ Kopf „Musterfirma GmbH wird abgeglichen“; vier Schritte als Zeilen: fertig („4 Ablageorte“) · läuft („Beleg 37 von 120“, Balken) · offen · offen; ausgeschaltete Belegübergabe erscheint nicht; Knopf **Abgleich abbrechen** (tertiary) | `Callout`, `Progress` | 0265, 0268 |
| A7b | Läuft · erster Belegabruf | in A7 über den Schritten Hinweisfläche info: **Erster Belegabruf für Musterfirma GmbH.** In DATEV liegen 214 Belege seit dem 01.01.2026, 38 kennt Ludwig schon, 176 werden übertragen. Das dauert einige Minuten. Knopf **Belegabruf abbrechen** (tertiary). Der Abgleich läuft weiter, ohne auf eine Antwort zu warten | `Callout` | — |
| A8 | Läuft · Durchgang | Gesamt „Mandant 3 von 10 · 2 übersprungen“ mit Balken; Block „Jetzt“: der laufende Mandant mit seinen Schritten (wie A7, kompakt); darunter die Liste aller Mandanten in fester Reihenfolge, je Zeile Status (Wartet, Läuft, Fertig, Fertig mit Problemen, Abgebrochen, Übersprungen + Grund) und Kurzergebnis; fertige Zeilen aufklappbar; Schnellfilter „Probleme (1) · Übersprungen (2)“; Knopf **Durchgang anhalten** | `Progress`, `DataTable`, `ExpandableRow`, `Badge`, `FilterBar`-Schnellfilter | 0265 |
| A8b | Läuft · Durchgang wird angehalten | Zeile: „Wird angehalten. Bäckerei Schneider e.K. wird noch fertig abgeglichen, die übrigen 9 werden übersprungen.“ Knopf **Doch weitermachen** — keine Rückfrage, weil umkehrbar (U13) | `Callout`, `Button` | — |
| A9 | Wartet auf DATEV-Anmeldung | Variante von A7/A8: Hinweisfläche warning hervorgehoben **Bitte melden Sie sich bei DATEV an.** Der Abgleich wartet, bis die Anmeldung im DATEV-Fenster abgeschlossen ist. Knopf **DATEV-Fenster zeigen**; der laufende Schritt zeigt „wartet auf Anmeldung“ statt Zahl. Wortlaut: Nachtrag 4, AB-08 | `Callout`, `Button` | 0265 |
| A10 | Ergebnis · alles gut | Satz groß: „Fertig. 12 Belege übertragen, Kontoumsätze von 2 Konten geholt.“ Zahlen: Belege übertragen 12 · schon in Ludwig 47 · einsortiert 4 · Konten 2. Nächster Schritt: **Belege in Ludwig ansehen** (Link) · **Erneut abgleichen** (secondary). Eingeklappt: Ergebnis im Einzelnen, Protokoll | `Disclosure`, `DataTable`, `LogList`, `CopyTextButton`, `Link` | 0269 (`StatusCallout` mit `figures`, kein eigener Baustein) |
| A11 | Ergebnis · mit Problemen | Satz: „Fertig mit Problemen. 9 Belege übertragen, 3 Belege nicht übertragen.“ darunter je Problem eine Problemkarte (Was · Ursache · nächster Schritt als Knopf · eingeklappt technischer Text). Neben **Erneut versuchen**: „Ein neuer Versuch überträgt nichts doppelt.“ | wie A10 | 0264, 0269 (`StatusCallout figures`) |
| A12 | Ergebnis · abgebrochen | Satz: „Abgebrochen bei „Neue Belege aus DATEV holen“, Beleg 37 von 120.“ Problemkarte mit Klasse: Anwender (z. B. Seite geschlossen), vorübergehend (Ludwig nicht erreichbar), „liegt nicht an Ihnen“ (DATEV hat anders reagiert). Bricht die Nutzerin selbst ab (A7 „Abgleich abbrechen“): „Abgebrochen“ mit Grund „von Ihnen abgebrochen“, ohne Problemkarte (plugin-mananger 2026-11-27). Wortlaut: Nachtrag 4, AB-10 und AB-11 | wie A11 | 0264, 0269 (`StatusCallout figures`) |
| A13 | Ergebnis · Durchgang | Satz: „Durchgang fertig mit Problemen. 10 Mandanten abgeglichen, 1 mit Problemen, 2 übersprungen.“ dann die Liste je Mandant, Probleme zuerst aufgeklappt | `DataTable`, `ExpandableRow` | 0264, 0269 (`StatusCallout figures`) |
| A14 | Stille Prüfung sperrt | vor dem Start: Problemkarte an der Stelle des Knopfs, z. B. **Mandant ohne DATEV-Mandantennummer.** In Ludwig fehlt für Musterfirma GmbH die DATEV-Mandantennummer. Knopf **E-Mail an den Support**; Link **Alle Prüfpunkte ansehen**. Wortlaut: Nachtrag 7, `client_without_number` (2026-11-29: die Nummer trägt nur der Ludwig-Support ein) | | 0264 |

### B Verlauf

| # | Zustand | Inhalt | vorhanden | fehlt |
|---|---|---|---|---|
| B1 | leer, nie befüllt | „Noch kein Abgleich. Nach dem ersten Abgleich stehen hier je Mandant der letzte erfolgreiche Abgleich und das Protokoll.“ Knopf **Zum Abgleich** | `EmptyState` (Art nie befüllt) | — |
| B2 | je Mandant | Suchfeld oben; Tabelle Mandant · Letzter erfolgreicher Abgleich · Letzter Abgleich (Status) · Abgleiche; Zeile aufklappbar mit den letzten Abgleichen; ein Abgleich öffnet seine Ergebnisansicht (dieselbe Form wie A10–A12, U9) | `DataTable`, `ExpandableRow`, `Badge`, `Time`, `SearchInput` | — |
| B3 | Suche nach Beleg | Eingabe „Beleg-Nummer oder Eingangsdatum“; Antwort je Fund in einem Satz: „Gesehen am 12.11.2026 im Abgleich Musterfirma GmbH · übertragen“ / „· schon in Ludwig“ / „· nicht übertragen: DATEV hat keine PDF-Datei geliefert“; kein Fund: „Diesen Beleg hat kein gespeicherter Abgleich gesehen. Gespeichert sind die Abgleiche der letzten 90 Tage.“ | `SearchInput`, `Table`, `EmptyState` (Art leer nach Filter) | — |
| B4 | Protokoll | Kopf „Protokoll · Musterfirma GmbH · 27.11.2026, 09:14“; Hinweis vor dem Herunterladen: „Das Protokoll enthält Mandantendaten (Namen, Beträge, IBAN). Geben Sie es nur an den Ludwig-Support weiter.“ Knöpfe **Protokoll herunterladen** · **Kopieren**; Text in fester Breite, scrollbar; ganz unten, abgesetzt: **Alle Protokolle löschen** (danger, mit Rückfrage) | `LogList`/`RawRecord`, `CopyTextButton`, `Callout`, `Button`, `Dialog` | — |

### C Einstellungen

| # | Karte | Inhalt | vorhanden | fehlt |
|---|---|---|---|---|
| C1 | Verbindung | Wertepaare Nutzer „Anna Berger“ · Gerät „Laptop Büro“ · gültig bis 26.11.2027; Knöpfe **Neu verbinden** · **Verbindung trennen** (danger, Rückfrage: „Verbindung trennen? Das Plugin kann danach nicht mehr abgleichen, bis Sie es neu verbinden. Ludwig widerruft die Verbindung.“ Primärknopf **Verbindung trennen**) | `Card`, `FieldList`, `Button`, `Dialog` | — |
| C2 | Schritte | Sofort wirkende Einstellung nach 0266 (kein Schalter, Owner 2026-09-04, 0018): Karte „Belege aus Ludwig an DATEV übergeben“, Zustandswort „ausgeschaltet“ grau im Kopf, Knopf **Belegübergabe einschalten** (bzw. **ausschalten**), Erklärtext aus C2: „Lädt Beleg-Dateien, die auf anderem Weg nach Ludwig kamen, zum Beispiel per E-Mail, nach DATEV Unternehmen Online hoch. Welche das sind, bestimmt Ludwig. Buchungen werden nicht übertragen.“ Gilt für alle Mandanten dieses Geräts | `Card`, `CardHead`, `CardSection`, `ActionButton` | 0266 (Seitenaufgabe; `ActionButton` sagt den Fehler an) |
| C3 | Fehlermeldungen | wie C2: Karte „Fehlermeldungen senden“, Zustandswort, Knopf **Fehlermeldungen senden** bzw. **Fehlermeldungen nicht mehr senden**, Erklärtext „Technische Meldungen ohne Mandantendaten an den Anbieter. Hilft, Fehler zu finden, die nicht an Ihnen liegen.“ | `Card`, `ActionButton` | 0266 |
| C4 | Alles bereit? | Satz oben („Alles bereit.“ / „1 Punkt braucht Sie.“), zehn Prüfpunkte mit Zustand, Erklärtext und Aktion; Knöpfe **Erneut prüfen** · **Bericht kopieren**; **Gründlich prüfen** steht in der Zeile von Punkt 7 (Nachtrag 4) | `CheckItems`, `CopyTextButton` | 0270 |
| C5 | Diagnose (eingeklappt) | Umgebung (Auswahl, nur entpackt), Zeitraum von Hand (zwei Datumsfelder), einzelne Schritte (Ankreuzfelder), Probeablage, Rohprotokoll als Text und JSON. Ein Abgleich von hier ist im Protokoll gekennzeichnet und verschiebt den Stand nicht. Wortlaut: Nachtrag 4, EI-04 bis EI-13 | `Disclosure`, `Select`, `DateRangeField`, `Checkbox`, `Button` | — |
| C5a | Diagnose › Verbindung, technisch (Owner 2026-11-27) | Wertepaare, immer sichtbar: Art („über „Mit Ludwig verbinden“ erzeugt“ / „von Hand eingetragen“) · Nutzer · Gerät · gültig bis · Umgebung · Token `lag_…a1b2` (mono). Knopf **Token anzeigen** (tertiary, nur Wort, kein Zeichen) → voller Wert in fester Breite, daneben **Kopieren**, darunter „Wird nach 30 Sekunden wieder ausgeblendet.“ und **Ausblenden**; blendet auch beim Verlassen des Bereichs aus; der Fokus springt dann auf **Token anzeigen** zurück, „Token ausgeblendet“ wird angesagt. Darunter **Token austauschen**: Feld „Neues Token“ (0267), Knopf **Token prüfen und speichern** — erst geprüft, dann gespeichert | `FieldList`, `RawValue`, `CopyTextButton`, `TextButton`, `Field` + `Input type="password"`, `ActionButton` | — (Komposition an der Aufrufstelle; benannte Ausnahme zu 0267, siehe dort) |
| C5b | Diagnose › Gespeicherte Daten | Satz: „Gespeichert sind die Einstellungen von Ludwig und der Stand der letzten Belegabrufe dieser Umgebung. Die Verbindung bleibt bestehen.“ Knopf **Gespeicherte Daten löschen** (danger). Rückfrage: Titel „Gespeicherte Daten löschen?“, Text „Der nächste Abgleich bestimmt den Abrufzeitraum neu aus Ludwig. Die Verbindung bleibt bestehen.“, Primärknopf **Gespeicherte Daten löschen** | `Card`, `Button`, `Dialog` | — |

Version steht nicht als eigene Karte da (U8): Fußzeile und Prüfpunkt 1.

### D Popup (etwa 320 px)

| # | Zustand | Inhalt | fehlt |
|---|---|---|---|
| D1 | verbunden | Zeichen + Name; Statuszeile „Verbunden als Anna Berger“; „Zuletzt: heute, 09:14 · Musterfirma GmbH · Fertig“; Knopf **Abgleich öffnen** (volle Breite) | 0263 `ExtensionPopup` |
| D2 | nicht verbunden | „Nicht verbunden. Richten Sie das Plugin einmal ein.“ Knopf **Einrichten** | 0263 |
| D3 | Abgleich läuft | „Abgleich läuft · Musterfirma GmbH“; „Neue Belege aus DATEV holen · Beleg 37 von 120“ mit Balken; Knopf **Abgleich öffnen** | 0263, 0268 |
| D4 | letzter Abgleich mit Problemen (Vorschlag U11) | Statuszeile mit Badge „Fertig mit Problemen“ und „3 Belege nicht übertragen“; Knopf **Ergebnis ansehen** | 0263 |

Der Knopf wechselt zu einer offenen Hauptseite, statt eine zweite zu öffnen (C5).

## Nachtrag 2026-11-27 — aus dem Bau der Entwürfe

- **A8 zählt nur, was läuft:** „Mandant 3 von 10 · 2 übersprungen“, nicht
  „3 von 12“ — Übersprungene laufen nie; A8b nennt „die übrigen 7“.
- ~~**Der Ergebnissatz wiederholt den Zustand nicht**~~ (abgelöst durch Nachtrag 2: keine Marke mehr über dem Satz, der Satz beginnt mit dem Zustandswort) (A10–A13): Die Marke
  trägt „Fertig“ bzw. „Abgebrochen“, der Satz beginnt mit dem Inhalt
  („12 Belege übertragen …“); A12: „Stehen geblieben bei „Neue Belege aus
  DATEV holen“, Beleg 37 von 120.“
- **Punkt am Reiter Abgleich:** Alarm (rot) nur bei Fehler (A3, A14), sonst
  der graue Punkt — auch bei Warnung und Abbruch (Farbe = Kritikalität).
- **Problemkarte (0264):** Die Karte trägt ihre eigene Stufe, unabhängig vom
  Zustand des Abgleichs: Seite geschlossen (A12a) ist Warnung, Ludwig nicht
  erreichbar und „liegt nicht an Ihnen“ (A12b, A12c) sind Fehler. Text in
  Textfarbe, der Knopf unter dem Satz, nicht rechts im Kopf (drückte den Text
  auf ein Drittel).
- **Lücke im Set (an 0263):** L1 macht Tabellen unter 1280 px **Fenster**
  zu Zeilenkarten. Die Erweiterung liegt neben DATEV oft bei rund 960 px und
  zeigte Karten, obwohl die 720-px-Spalte die Tabelle trägt. Weg: Der Rahmen
  setzt `container-type: inline-size` auf seinen Inhalt, und der Wechsel zu
  Zeilenkarten richtet sich dort nach der Spaltenbreite (`@container`, unter
  640 px), nicht nach dem Fenster. Am Desktop der App ändert sich nichts.
  Bis dahin sind die Entwürfe bei 1440 px fotografiert.

## Nachtrag 2 2026-11-27 — Simons Feedback zu den Entwürfen (17e044a)

U1–U16 und alle hier nicht genannten Zustände sind angenommen. Diese Punkte
ersetzen die Zeilen oben (Quelle: `ludwig-plugin` Branch `umbau`,
`docs/spec-oberflaeche-und-fehler.md`, „Feedback von Simon zu den
Entwürfen“).

| Zustand | Neu |
|---|---|
| A4, A5 Bereit | Die Wahl ist immer sichtbar: zwei Optionen untereinander (`RadioGroup`) **Ein Mandant** — darunter das Suchfeld mit der gemerkten Auswahl — und **Alle Mandanten (12)** — darunter „10 werden abgeglichen · 2 übersprungen“ und der Aufklapper zur Liste (A6). Der Knopf heißt nach der Wahl **Mandant abgleichen** bzw. **Alle Mandanten abgleichen**. Die Schritte stehen nicht mehr einzeln da, sondern als eine Zeile: „Alle Schritte“ bzw. „Alle Schritte, ohne Belegübergabe“ (Standard, weil die Belegübergabe aus ist) · **Schritte ändern** |
| A9 und jede Hinweisfläche mit Aktion im Plugin | Der Knopf steht in einer eigenen Zeile unter dem Text, linksbündig — nie rechts neben dem Text |
| A10–A12 Ergebnis | **Keine Zahlenkacheln, keine Marke über dem Satz.** Oben ein Satz, der mit dem Zustandswort beginnt: „**Fertig.** 12 Belege übertragen, Kontoumsätze von 2 Konten geholt.“ · „**Fertig mit Problemen.** 9 Belege übertragen, 3 Belege nicht übertragen.“ · „**Abgebrochen.** Stehen geblieben bei „Neue Belege aus DATEV holen“, Beleg 37 von 120.“ Bei Problemen und Abbruch trägt die Fläche Zeichen und Ton der Stufe (warning), damit der Zustand deutlich ist, ohne dass eine Marke daneben schwebt. Darunter die Ergebnisliste: **dieselben Schrittzeilen wie im Fortschritt (0265), jetzt im Endzustand** — Haken bzw. Warnzeichen, Anwendertext, rechts das Ergebnis: „4 Belege einsortiert“ · „12 übertragen, 47 schon in Ludwig“ (A11: Warnzeichen, „9 übertragen, 3 nicht übertragen“) · „2 Konten“. So läuft das Bild vom Fortschritt ins Ergebnis, ohne dass etwas springt. Dann die Problemkarten, dann eingeklappt Ergebnis im Einzelnen und Protokoll |
| A11, A12, B4 Support | Ein Block **Hilfe vom Support** am Ende des Ergebnisses (und im Protokoll B4): Satz „Das Protokoll enthält Mandantendaten. Geben Sie es nur an den Ludwig-Support weiter.“ Knöpfe **Angaben kopieren** (technische Angaben ohne Mandantendaten: Fehler-Code, Schritt, Plugin-Version, Browser, Kennung des Abgleichs) und **E-Mail an den Support**; darunter: „Ihr E-Mail-Programm öffnet sich mit allen Angaben. Das Protokoll wird dabei heruntergeladen — hängen Sie die Datei an.“ Gesendet wird erst, wenn Sie selbst senden. In der Problemkarte bleibt der technische Text eingeklappt unter **Technisch** (das Wort des Sets, T4 b) mit **Technischen Text kopieren** (0264; Entscheid Designsystem 2026-11-27, ein Wort für eine Sache) |
| A8, A13 Durchgang | Über der Liste eine **Zählzeile** (0272: `FilterChips` mit gesperrter Option) in fester Reihenfolge: Alle · Fertig mit Problemen · Abgebrochen · Läuft · Wartet · Fertig · Übersprungen, je Wort aus der Registry und Zahl; Zahl 0 grau und nicht wählbar. Jede Zahl ist zugleich Filter. Darunter zuerst die Gruppe **Mit Problemen** (Fertig mit Problemen und Abgebrochen), dann **Alle übrigen** in fester Reihenfolge. Ein Mandant wechselt nur einmal die Gruppe, wenn sein Abgleich mit Problem endet — das ist ein Ereignis, kein Springen. A13: die Gruppe Mit Problemen aufgeklappt, die übrigen eingeklappt mit Zahl |
| C2, C3 Einstellungen | **Schalter** (Owner 2026-11-27, hebt 0018 für sofort wirkende, umkehrbare Einstellungen auf; 0266 wird zur Spec des `Switch`): Zeile mit Titel, Erklärtext darunter, rechts der Schalter mit sichtbarem Zustandswort „An“/„Aus“. Wirkt sofort. Während des Speicherns gesperrt mit „wird gespeichert“; misslingt es, springt er zurück und der Fehler steht darunter (angesagt); gelingt es, sagt die Seite „Belegübergabe eingeschaltet“ an |

## Nachtrag 3 2026-11-28 — Bereitschaftsprüfung: Sätze und Knöpfe (aus dem Einbau, plugin-dev auf a600180)

Ersetzt die Sätze zu C4 „Alles bereit?“. Quelle der heutigen Sätze:
`ludwig-plugin/src/sync/readiness-check.ts` und `src/ui/readiness-view.ts`
(Branch `umbau`). Gelesen gegen T1–T9 (Sie, Imperativ mit Objekt, Fehler =
Was · Ursache · nächster Schritt, Wörter der Kanzlei). **Geändert** = so
übernimmt es das Plugin; sonst gilt der Satz wie gebaut. Zustandswörter:
in Ordnung · Hinweis · Fehler · nicht prüfbar · wird geprüft (0270).

| Punkt | Fall | Satz | Knopf |
|---|---|---|---|
| BP-01 | zu alt (Fehler) | **Geändert:** „Installiert ist Version 0.10.1, Ludwig verlangt mindestens 0.11.0. Aktualisieren Sie das Plugin.“ | **Geändert (2026-11-29, ab 0.12.0.0):** Anleitung öffnen — der Knopf öffnet die Anleitung (`updateUrl`), er aktualisiert nicht selbst; wie A3 |
| BP-01 | Update verfügbar (Hinweis) | „Version 0.11.2 ist verfügbar, installiert ist 0.11.0.“ | **Geändert (2026-11-29, ab 0.12.0.0):** Anleitung öffnen |
| BP-01 | aktuell | „Version 0.11.0 ist aktuell.“ | — |
| BP-02 | Ludwig antwortet nicht | „Ludwig antwortet nicht. Prüfen Sie die Internetverbindung und versuchen Sie es später erneut.“ | — |
| BP-02 | in Ordnung | „Ludwig antwortet.“ | — |
| BP-03 | nicht verbunden | „Nicht verbunden. Richten Sie das Plugin einmal ein.“ | Mit Ludwig verbinden |
| BP-03 | abgelaufen | **Geändert:** „Die Verbindung ist abgelaufen oder wurde in Ludwig getrennt. Verbinden Sie das Plugin neu.“ | Neu verbinden |
| BP-03 | Umgebung ohne Verbindung (nur Diagnose) | **Geändert:** „Für diese Umgebung ist keine Verbindung eingerichtet.“ | Mit Ludwig verbinden |
| BP-03 | verbunden | „Verbunden als ‹Name der Verbindung›.“ bzw. „Verbunden.“ — Nutzer und „gültig bis“ erst mit F918. **Geändert (2026-11-30):** „Verbunden als Anna Berger.“ nur mit dem Namen einer Person; der Name der Verbindung aus F918 ist der Gerätename („Chrome“) und steht nie nach „als“ — bis Ludwig einen Nutzer liefert „Verbunden.“ | — |
| BP-04 | kein Mandant (Fehler) | **Geändert (2026-11-29, ab 0.12.0.0):** „Für Ihre Kanzlei ist in Ludwig noch kein Mandant eingerichtet. Bitten Sie den Ludwig-Support, die Mandanten einzurichten.“ — eine Freigabe je Mitarbeiter gibt es nicht; Mandanten richtet nur der Ludwig-Support ein (ll-ceo, am Code geprüft) | **Geändert (2026-11-29, ab 0.12.0.0):** E-Mail an den Support |
| BP-04 | ein Mandant ohne Nummer (Hinweis) | **Geändert:** „Bei Musterfirma GmbH fehlt in Ludwig die DATEV-Mandantennummer; der Mandant wird übersprungen.“ **Geändert (2026-11-29, ab 0.12.0.0):** „Bitten Sie den Ludwig-Support, die Nummer einzutragen.“ — eintragen kann sie nur der Ludwig-Support | **Geändert (2026-11-29, ab 0.12.0.0):** E-Mail an den Support |
| BP-04 | mehrere ohne Nummer (Hinweis) | **Geändert:** „Bei 3 Mandanten fehlt in Ludwig die DATEV-Mandantennummer; sie werden übersprungen.“ **Geändert (2026-11-29, ab 0.12.0.0):** „Bitten Sie den Ludwig-Support, die Nummern einzutragen.“ | **Geändert (2026-11-29, ab 0.12.0.0):** E-Mail an den Support |
| BP-04 | stille Prüfung, gewählter Mandant (Fehler) | **Geändert:** „In Ludwig fehlt für Musterfirma GmbH die DATEV-Mandantennummer.“ **Geändert (2026-11-29, ab 0.12.0.0):** „Bitten Sie den Ludwig-Support, die Nummer einzutragen.“ | **Geändert (2026-11-29, ab 0.12.0.0):** E-Mail an den Support |
| BP-04 | alles da | „1 Mandant, mit DATEV-Mandantennummer.“ / „12 Mandanten, alle mit DATEV-Mandantennummer.“ | — |
| BP-05 | nicht prüfbar | „Lässt sich ohne geöffnetes DATEV nicht prüfen.“ | DATEV öffnen |
| BP-06 | nicht prüfbar | „Zeigt sich beim ersten Abgleich; der Abgleich wartet auf die Anmeldung.“ | DATEV öffnen |
| BP-08 | Chrome | „In Chrome ist keine Freigabe nötig.“ | — |
| BP-08 | Edge, offen (Hinweis) | **Geändert:** „Edge braucht eine Popup-Freigabe für DATEV. Tragen Sie unter edge://settings/content/popups bei „Zulassen“ [*.]datev.de ein und bestätigen Sie es hier.“ | **Geändert:** Freigabe bestätigen |
| BP-08 | Edge, bestätigt | **Geändert:** „Sie haben die Popup-Freigabe für DATEV bestätigt.“ | **Geändert:** Bestätigung zurücknehmen |
| BP-09 | vom Server | **Geändert:** „Von Ludwig geladen.“ | — |
| BP-09 | einzelne ungültig (Hinweis) | **Geändert:** „Von Ludwig geladen; 2 Einstellungen waren ungültig, für sie gelten die Standardwerte.“ | — |
| BP-09 | eine ungültig (Hinweis) | „Von Ludwig geladen; 1 Einstellung war ungültig, für sie gilt der Standardwert.“ | — |
| BP-09 | Zwischenspeicher (Hinweis) | **Geändert:** „Es gelten die zuletzt gespeicherten Einstellungen; Ludwig hat keine neuen geliefert.“ Die Versionsnummer gehört unter „Technisch“ bzw. in den Bericht | — |
| BP-09 | Standard (Hinweis / in Ordnung) | **Geändert:** „Es gelten die Standardwerte; Ludwig hat keine Einstellungen geliefert.“ bzw. „Es gelten die Standardwerte; Ludwig hat für das Plugin keine eigenen.“ | — |
| BP-10 | anderer Tab hält die Sperre (Fehler) | „In einem anderen Tab läuft gerade ein Abgleich. Warten Sie, bis er fertig ist, oder schließen Sie den anderen Tab.“ | — |
| BP-10 | Seite mehrfach offen (Hinweis) | „Die Seite ist in 3 Tabs offen. Schließen Sie die übrigen, damit kein Abgleich doppelt startet.“ | — |
| BP-10 | in Ordnung | **Geändert:** „Die Seite ist nur einmal offen.“ | — |
| alle | Zeitüberschreitung / keine Antwort | „Keine Antwort; lässt sich gerade nicht prüfen.“ · „Lässt sich ohne Antwort von Ludwig nicht prüfen.“ · „Lässt sich erst nach dem Verbinden prüfen.“ | — |
| Kopf | Satz | „Alles bereit.“ · „1 Punkt braucht Sie.“ · „3 Punkte brauchen Sie.“ · „Ein Abgleich läuft gerade. Geprüft wird, wenn er fertig ist.“ | Erneut prüfen · Bericht kopieren |
| Bericht | Zustände | in Ordnung · Hinweis · Fehler · nicht prüfbar; Punkt 4 als „Mandant ohne DATEV-Mandantennummer: ja/nein/**nicht prüfbar**“ (**geändert**: nie „nicht geprüft“ — ein Wort für eine Sache) | — |

**Diese Tabelle liest ein Test im Plugin wörtlich** (Satz und Knopf je Punkt und Fall). Spalten, Spaltenreihenfolge und die Kennungen BP-01 … BP-10 werden nicht umbenannt, ohne plugin-mananger vorher zu informieren — sonst scheitert die CI des Plugins beim nächsten Anheben des Submoduls (Absprache 2026-11-29).

Übergang, nicht aufgenommen (verschwindet mit C2/C5): ohne „Gründlich
prüfen“, BP-07 „Wird beim Abgleich geprüft …“, Einstellungen vorerst nur
ein Satz über „Alles bereit?“.

## Nachtrag 4 2026-11-29 — Abgleich eines Mandanten, Einstellungen, Punkt 7 (aus dem Einbau C2a, ludwig-plugin `umbau`, docs/pakete.md)

Entscheidet die 14 Abweichungen aus C2a und füllt die Texte, die dem Profil
fehlten. Form wie Nachtrag 3: **Geändert** = so übernimmt es das Plugin;
sonst gilt der Satz wie gebaut. ‹Name›, Uhrzeit und Zahlen sind Beispiele.
Diese Tabellen gehen den Zeilen A4–A14 und C2–C5 oben vor; wo die Entwürfe
in `src/showcase/duo-connect/` abweichen, gelten ebenfalls die Tabellen.

**Abgleich eines Mandanten (AB)**

| Punkt | Fall | Satz | Knopf |
|---|---|---|---|
| AB-01 | Bereit, Kopf | „Abgleichen“ | — |
| AB-02 | Bereit, Unterzeile des Kopfs | „Holt neue Belege und Kontoumsätze aus DATEV und sortiert gebuchte Belege ein.“ | — |
| AB-03 | Bereit, noch nie abgeglichen (statt „Zuletzt: …“) | „Noch kein Abgleich für Musterfirma GmbH.“ | — |
| AB-04 | Bereit, Stichtag fragen (A4b), Hinweis am Feld „Belege übernehmen ab“ | „Erster Belegabruf für diesen Mandanten. Ältere Belege bleiben in DATEV.“ — der Zusatz des Entwurfs „Die Frage kommt je Mandant nur einmal.“ entfällt | Mandant abgleichen |
| AB-05 | Läuft (A7), Kopf | „Musterfirma GmbH wird abgeglichen“ | Abgleich abbrechen |
| AB-06 | Läuft, Unterzeile des Kopfs | „Gestartet 09:11“ | — |
| AB-07 | Läuft (A7, A8), Hinweis oben | „Lassen Sie diese Seite und das DATEV-Fenster geöffnet, bis der Abgleich fertig ist.“ **Geändert (2026-11-29, Wunsch Simon):** zweiter Satz „Arbeiten Sie so lange nicht in DATEV Unternehmen Online, auch nicht in einem anderen Tab.“ — bleibt auch in A9 stehen; die Anmeldung, um die AB-08 bittet, ist die genannte Ausnahme | — |
| AB-08 | Wartet auf die DATEV-Anmeldung (A9) | „Bitte melden Sie sich bei DATEV an.“ **Geändert:** „Der Abgleich wartet, bis die Anmeldung im DATEV-Fenster abgeschlossen ist, und läuft dann von selbst weiter.“ — wie im Entwurf: Der Satz beantwortet, ob man danach neu starten muss | DATEV-Fenster zeigen |
| AB-09 | Ergebnis, fertig, nichts übertragen und keine Kontoumsätze (A10) | „Fertig.“ **Geändert:** „Keine neuen Belege oder Kontoumsätze.“ — statt „Nichts zu tun.“, das sich wie eine Anweisung liest und neben „4 Belege einsortiert“ in der Schrittzeile falsch klingt | Erneut abgleichen |
| AB-10 | Ergebnis, stehen geblieben vor dem ersten Schritt (A12) | „Abgebrochen.“ „Stehen geblieben bei „DATEV öffnen und Mandant wählen“.“ — „DATEV öffnen und Mandant wählen“ ist das Wort für die Vorbereitung, auch im Protokoll | Erneut versuchen |
| AB-11 | Ergebnis, von der Nutzerin abgebrochen (A12) | „Abgebrochen.“ **Geändert:** „Sie haben den Abgleich bei „Neue Belege aus DATEV holen“ abgebrochen, Beleg 37 von 120.“ bzw. vor dem ersten Schritt „Sie haben den Abgleich bei „DATEV öffnen und Mandant wählen“ abgebrochen.“ **Geändert:** Fläche neutral, ohne Warnzeichen (nichts braucht Sie; Farbe = Kritikalität), keine Problemkarte | **Geändert:** Erneut abgleichen, daneben „Ein neuer Abgleich überträgt nichts doppelt.“ |
| AB-12 | Ergebnis eines Abgleichs aus der Diagnose, Kopf | „Ergebnis · Musterfirma GmbH“, Unterzeile „27.11.2026, 09:11 · Diagnose“ | — |
| AB-13 | Einrichtung in Ludwig nicht abgeschlossen (`client_not_ready`), Problemkarte an der Stelle des Knopfs | **Geändert:** Was „Einrichtung in Ludwig noch nicht abgeschlossen.“ · Ursache „Ludwig gibt für diesen Mandanten erst nach der Einrichtung einen Abrufzeitraum vor.“ · Schritt „Schließen Sie die Einrichtung des Mandanten in Ludwig ab und gleichen Sie dann ab.“ (Was wie der Grund in A6 — ein Wort für eine Sache; kein „Onboarding“). **Geändert (2026-11-29, ab 0.12.0.0):** Ursache und Schritt wie Nachtrag 7, `client_not_ready` — die Einrichtung schließt nur der Ludwig-Support ab | **Geändert (2026-11-29, ab 0.12.0.0):** E-Mail an den Support |
| AB-14 | Bereit (A4, A5), direkt unter dem Knopf, vor „Zuletzt: …“ (2026-11-29, Wunsch Simon) | **Neu:** „Arbeiten Sie während des Abgleichs nicht in DATEV Unternehmen Online, auch nicht in einem anderen Tab.“ — grauer Hinweistext, kein Zeichen, kein Dialog, keine Bestätigung: ein Klick startet weiter (U1). Fehlt, wo eine Problemkarte den Knopf ersetzt (A14, AB-13) | Mandant abgleichen bzw. Alle Mandanten abgleichen |
| AB-15 | Ergebnis, abgebrochen, weil im DATEV-Tab ein anderer Mandant stand (`client_mismatch`), Problemkarte (Stufe Warnung, Klasse Anwender) | **Geändert:** Was „Im DATEV-Tab stand ein anderer Mandant.“ · Ursache „Während des Abgleichs wurde in DATEV Unternehmen Online der Mandant gewechselt, in diesem oder einem anderen Tab.“ · Schritt „Arbeiten Sie während des Abgleichs nicht in DATEV Unternehmen Online und gleichen Sie erneut ab.“ — derselbe Gedanke in denselben Worten wie AB-14 | Erneut versuchen |
| AB-16 | Läuft · erster Belegabruf (A7b), Hinweisfläche info über den Schritten; im Durchgang im Block „Jetzt“ | „Erster Belegabruf für Musterfirma GmbH.“ „In DATEV liegen 214 Belege seit dem 01.01.2026, 38 kennt Ludwig schon, 176 werden übertragen. Das dauert einige Minuten.“ — der Abgleich wartet auf keine Antwort (U3) | **Geändert:** Belegabruf abbrechen als `Button` tertiary wie „Abgleich abbrechen“ (A7), nicht als Textknopf — gleiche Handlung, gleiche Form |
| AB-17 | A7b, Zahlenformen (2026-11-29) | Einzahl mit dem Verb: „In DATEV liegt 1 Beleg seit dem 01.01.2026“ · „1 kennt Ludwig schon“ · „1 wird übertragen“. Ein Teil mit 0 entfällt („0 kennt Ludwig schon“ nie). Wird nichts übertragen (0 in DATEV oder Ludwig kennt alle), erscheint **keine** Fläche: Es gibt nichts zu warnen und nichts abzubrechen. „Das dauert einige Minuten.“ erst ab 20 zu übertragenden Belegen — ponytail: Schwelle geschätzt, nach dem Live-Test nachstellen | — |
| AB-18 | A7b nach „Belegabruf abbrechen“, bis der Schritt endet | **Neu:** Der Text der Fläche wird zu „Wird abgebrochen. Der laufende Beleg wird noch fertig übertragen; danach geht der Abgleich mit dem nächsten Schritt weiter.“ (Form wie A8b „Wird angehalten.“), Titel bleibt, Knopf entfällt. Endet der Schritt, verschwindet die Fläche | — |
| AB-19 | Ergebnis, Schrittzeile „Neue Belege aus DATEV holen“ nach eigenem Abbruch des Belegabrufs | **Neu:** „37 von 176 übertragen; von Ihnen abgebrochen“ — Zeile neutral, ohne Warnzeichen (wie AB-11); erst das Ergebnis, dann der Grund, wie in den anderen Schrittzeilen | — |
| AB-20 | Ergebnissatz, wenn nur der Belegabruf abgebrochen wurde | **Neu:** „Fertig.“ „37 Belege übertragen, Kontoumsätze von 2 Konten geholt. Die übrigen 139 Belege holt der nächste Abgleich.“, bei einem „Den übrigen Beleg holt der nächste Abgleich.“ (wie DU-24) — der Abgleich als Ganzes ist fertig, kein Problem, keine Problemkarte. Gilt, weil der Stand nach einem abgebrochenen Belegabruf nicht wandert und Ludwig nicht „Belege vollständig“ gemeldet bekommt (plugin-mananger, bestätigt 2026-11-29) | Erneut abgleichen |

Übernommen, ohne Zeile im Test:

- **A14 und AB-13 sperren den Start; ihre Problemkarte trägt die Stufe
  Fehler**, nicht Warnung, passend zum roten Punkt am Reiter (Nachtrag 1).
  Heute leitet das Plugin die Stufe aus der Klasse ab (`user` → Warnung).
- **In Ludwig öffnen** steht seit 2026-11-29 an keinem Prüfpunkt und keiner
  Problemkarte mehr: An BP-04, BP-07, A14 und AB-13 steht **E-Mail an den
  Support** (Nachtrag 7). Mit `clientUrl` (Befund L-390) kommt nur der
  Nebenweg „Mandant in Ludwig ansehen“.
  Dasselbe gilt für „Belege in Ludwig ansehen“ (Entschieden 3).
- Problemkarten aus `lib/errors.ts` im Infinitiv: Übergang bis C3. AB-13
  steht schon in der Zielform.

**Einstellungen (EI)**

| Punkt | Fall | Satz | Knopf |
|---|---|---|---|
| EI-01 | Belegübergabe (C2), Titel und Erklärtext | „Belege aus Ludwig an DATEV übergeben“ · „Lädt Beleg-Dateien, die auf anderem Weg nach Ludwig kamen, zum Beispiel per E-Mail, nach DATEV Unternehmen Online hoch. Welche das sind, bestimmt Ludwig. Buchungen werden nicht übertragen. Gilt für alle Mandanten dieses Geräts.“ — „Gilt für …“ als letzter Satz des Erklärtexts | Schalter An · Aus |
| EI-02 | Belegübergabe, Speichern misslungen | „Die Einstellung ist unverändert. Bitte versuchen Sie es noch einmal.“ | — |
| EI-03 | Schalter und Diagnose während eines Abgleichs | „Gesperrt, solange ein Abgleich läuft.“ | — |
| EI-04 | Diagnose, Aufklapper | **Geändert:** „Diagnose: Umgebung, Abgleich von Hand, Rohprotokoll“ — nennt, was drinsteht, damit man Rohprotokoll und Token dort findet; mit C5a und C5b „Diagnose: Umgebung, Verbindung, Abgleich von Hand, Rohprotokoll, gespeicherte Daten“ | — |
| EI-05 | Diagnose, Hinweis oben | **Geändert:** „Für Support und Entwicklung. Ein Abgleich von hier ist im Protokoll gekennzeichnet und ändert nicht, ab wann der nächste Abgleich Belege holt.“ — „den Stand“ allein sagt der Kanzlei nichts | — |
| EI-06 | Umgebung (nur bei entpackt geladenem Plugin) | Feld „Umgebung“, Werte „Produktion“ · „Staging“, Hinweis „Gilt für die ganze Erweiterung. Jede Umgebung hat ihre eigene Verbindung.“ Steht oben in der Diagnose, nicht unter „Abgleich von Hand“, weil sie für alles gilt | — |
| EI-07 | Abgleich von Hand, Gruppe | „Abgleich von Hand“, darunter **neu:** „Für Musterfirma GmbH · 10001, gewählt im Bereich Abgleich.“ — sonst sieht man hier nicht, für wen der Abgleich läuft | — |
| EI-08 | Abgleich von Hand, kein Mandant gewählt (Knöpfe gesperrt) | „Wählen Sie zuerst im Bereich Abgleich einen Mandanten.“ | — |
| EI-09 | Zeitraum | Gruppe „Zeitraum“, Felder „Von“ · „Bis“ | — |
| EI-10 | Schritte | Gruppe „Schritte“, je Schritt ein Ankreuzfeld mit dem Wort aus A4 | — |
| EI-11 | Start | — | Abgleich mit dieser Auswahl starten |
| EI-12 | Probeablage | **Neu:** Hinweis „Sortiert nur die Belege des ersten Ablageorts ein; alle anderen Schritte entfallen.“ — eigener Knopf statt Ankreuzfeld (Entwurf), weil er die Schritte übergeht | Probeablage starten (secondary) |
| EI-13 | Rohprotokoll | Gruppe „Rohprotokoll“, Satz „Das Protokoll enthält Mandantendaten. Geben Sie es nur an den Ludwig-Support weiter.“ (derselbe wie unter „Hilfe vom Support“, Nachtrag 2) | Rohprotokoll als Text herunterladen · Rohprotokoll als JSON herunterladen |
| EI-14 | Token von Hand speichern (A1 „Token von Hand eintragen“, C5a „Token austauschen“), Ludwig nimmt es nicht an — Fehler am Feld, die Eingabe bleibt stehen | **Neu (2026-11-29):** Was „Token nicht gespeichert.“ · Ursache „Ludwig hat das Token bei der Prüfung nicht angenommen.“ · Schritt „Prüfen Sie, ob Sie es vollständig eingefügt haben, und versuchen Sie es erneut. Tritt es wieder auf, schreiben Sie dem Ludwig-Support.“ — statt „Ludwig hat eine Anfrage abgelehnt.“; der Titel von `ludwig_rejected` (Nachtrag 7) gilt nur im Abgleich | Token prüfen und speichern |

**Punkt 7 „Gründlich prüfen“ (BP-07)** — ergänzt Nachtrag 3; die Zeilen dort
bleiben unverändert, bis das Plugin Punkt 7 gebaut hat. Der Knopf steht in der
Zeile von Punkt 7, nicht im Kopf von C4: Er prüft nur diesen Punkt, und der
Kopf in Nachtrag 3 nennt ihn schon nicht mehr. Frage: „Mandant in DATEV
zugänglich“.

| Punkt | Fall | Satz | Knopf |
|---|---|---|---|
| BP-07 | noch nicht geprüft (nicht prüfbar) | „Lässt sich nur in DATEV prüfen. „Gründlich prüfen“ öffnet DATEV in einem neuen Tab und wählt Musterfirma GmbH; dort ändert sich nichts.“ | Gründlich prüfen |
| BP-07 | kein Mandant gewählt (nicht prüfbar) | „Lässt sich erst prüfen, wenn im Bereich Abgleich ein Mandant gewählt ist.“ | — |
| BP-07 | wird geprüft | „DATEV wird geöffnet und Musterfirma GmbH gewählt …“ | — |
| BP-07 | in Ordnung | „Musterfirma GmbH lässt sich in DATEV öffnen.“ | — |
| BP-07 | Mandant in DATEV nicht gefunden (Fehler) | „DATEV findet Musterfirma GmbH mit den Nummern aus Ludwig nicht.“ **Geändert (2026-11-29):** „Bitten Sie den Ludwig-Support, Berater- und Mandantennummer zu prüfen.“ | **Geändert (2026-11-29):** E-Mail an den Support |
| BP-07 | Berechtigung fehlt (Fehler) | „Ihr DATEV-Zugang hat keine Berechtigung für Musterfirma GmbH. Lassen Sie sich den Mandanten in DATEV freigeben.“ | — |
| BP-07 | DATEV-Anmeldung nicht gelungen (nicht prüfbar) | „Lässt sich ohne DATEV-Anmeldung nicht prüfen. Melden Sie sich im DATEV-Tab an und prüfen Sie erneut.“ — nicht prüfbar statt Fehler: Ob der Mandant zugänglich ist, blieb offen | Gründlich prüfen |
| BP-07 | Prüfung lief nicht durch (nicht prüfbar) — DATEV antwortet nicht rechtzeitig oder die Seite sieht anders aus als erwartet | „Lässt sich gerade nicht prüfen; DATEV hat nicht wie erwartet reagiert. Versuchen Sie es erneut.“ — was genau, steht unter „Technisch“ bzw. im Bericht (2026-11-29) | Gründlich prüfen |
| BP-07 | Abgleich in einem anderen Tab (nicht prüfbar) | „Lässt sich nicht prüfen, solange in einem anderen Tab ein Abgleich läuft.“ (2026-11-29) | Gründlich prüfen |

**Auch diese drei Tabellen liest der Text-Test des Plugins**, sobald
plugin-dev sie aufnimmt. Für Spalten, Reihenfolge und die Kennungen AB-01 …,
EI-01 … und BP-07 gilt dieselbe Absprache wie bei Nachtrag 3.

## Nachtrag 5 2026-11-29 — Durchgang über alle Mandanten (DU)

Die Texte von A5, A6, A8, A8b und A13 als Tabelle mit Kennungen, damit der
Text-Test des Plugins sie mitprüft; dazu ein dritter Grund zum Überspringen.
Form und Absprache wie Nachtrag 3 und 4. Zustandswörter der Mandanten (Wartet,
Läuft, Fertig, Fertig mit Problemen, Abgebrochen, Übersprungen) kommen aus der
Registry (Achse `duo_sync`) und stehen deshalb nicht hier.

| Punkt | Fall | Satz | Knopf |
|---|---|---|---|
| DU-01 | Bereit, Wahl (Nachtrag 2) | Optionen „Ein Mandant“ · „Alle Mandanten (12)“ | — |
| DU-02 | Bereit · alle (A5), Zählzeile | „10 werden abgeglichen · 2 übersprungen“ | Alle Mandanten abgleichen |
| DU-03 | A5, Aufklapper | „Liste ansehen und einzelne abwählen“ | — |
| DU-04 | Übersicht (A6), Spalten | **Geändert (2026-11-29, wie der Entwurf OverviewTable):** Auswahlfeld im Kopf „Alle 10 auswählen“ · „Mandant“ · „Letzter Abgleich“ · „Abrufzeitraum“ | — |
| DU-05 | A6, Hinweis unter der Liste | **Neu:** „Die Abwahl gilt nur für diesen Durchgang.“ — bisher nur Regel, ohne Satz | — |
| DU-06 | A6, Gruppe | **Geändert (2026-11-29):** „Werden übersprungen (2)“ — mit Zahl wie DU-28 | — |
| DU-07 | übersprungen: keine Nummer | „Keine DATEV-Mandantennummer in Ludwig“ | — |
| DU-08 | übersprungen: Einrichtung offen | „Einrichtung in Ludwig noch nicht abgeschlossen“ | — |
| DU-09 | übersprungen: noch nie einzeln abgeglichen, Ludwig liefert keinen Abrufzeitraum (Übergang bis F917) | **Neu:** „Noch kein Belegabruf; gleichen Sie den Mandanten einmal einzeln ab“ — Vorschlag von plugin-dev, bestätigt. Der Schritt gehört hier in den Grund, weil der Weg anders als bei DU-07 und DU-08 nicht in Ludwig liegt. Ohne Punkt am Ende wie die beiden anderen Gründe. Derselbe Grund in A6, A8 und A13 | — |
| DU-10 | Läuft · Durchgang (A8), Gesamt | „Mandant 3 von 10 · 2 übersprungen“ — gezählt wird nur, was läuft (Nachtrag 1) | Durchgang anhalten |
| DU-11 | A8 und A13, Gruppen der Liste | „Mit Problemen“ · „Alle übrigen“ | — |
| DU-12 | Wird angehalten (A8b) | „Wird angehalten. Bäckerei Schneider e.K. wird noch fertig abgeglichen, die übrigen 7 werden übersprungen.“ | Doch weitermachen |
| DU-13 | Ergebnis · Durchgang mit Problemen (A13) | „Durchgang fertig mit Problemen.“ **Geändert:** „10 Mandanten abgeglichen, davon 1 mit Problemen; 2 übersprungen.“ — „davon“, weil „10 …, 1 …, 2 …“ wie drei getrennte Mengen liest | — |
| DU-14 | Ergebnis · Durchgang ohne Probleme | **Neu:** „Durchgang fertig.“ **Geändert (Satzbau DU-21):** „10 Mandanten abgeglichen; 2 übersprungen.“ | — |
| DU-15 | Ergebnis · Durchgang angehalten (nach A8b) | **Neu:** „Durchgang angehalten.“ „3 Mandanten abgeglichen; 7 wegen des Anhaltens übersprungen, 2 aus anderem Grund.“ bzw. ohne andere Gründe „3 Mandanten abgeglichen; 7 wegen des Anhaltens übersprungen.“ Mit Problemen wie DU-13: „3 Mandanten abgeglichen, davon 1 mit Problemen; 7 wegen des Anhaltens übersprungen.“ — ein Wort für den Zustand (übersprungen, wie in der Liste), der Grund unterscheidet. Fläche neutral wie AB-11; hat ein abgeglichener Mandant Probleme, Fläche und Zeichen der Stufe warning wie A13. Blieb beim Anhalten keiner übrig, gilt DU-13 bzw. DU-14 | **Neu:** Übrige Mandanten abgleichen — gleicht nur die wegen des Anhaltens übersprungenen ab; ohne „Ein neuer Abgleich überträgt nichts doppelt.“, weil für sie nichts begonnen hatte |
| DU-16 | übersprungen: Durchgang angehalten (Grund in der Liste) | **Geändert:** „Durchgang angehalten“ statt „angehalten“ — dieselbe Form wie DU-07 bis DU-09 | — |
| DU-17 | Bereit, Beschriftung der Wahl (RadioGroup, sichtbar) | **Geändert:** „Abgleich für“ statt „Welche Mandanten?“ — Beschriftungen sind Nomen wie „Mandant“, keine Fragen | — |
| DU-18 | Ergebnis · Durchgang, Kopf | „Ergebnis · Alle Mandanten“, Unterzeile „27.11.2026, 09:11“ — wie AB-12 mit Datum und Uhrzeit | — |
| DU-19 | Läuft · Durchgang (A8), Block „Jetzt“ | „Jetzt: Bäckerei Schneider e.K.“ über den kompakten Schritten | — |
| DU-20 | A8, Hinweis oben | **Geändert:** „Lassen Sie diese Seite und das DATEV-Fenster geöffnet, bis der Durchgang fertig ist. Arbeiten Sie so lange nicht in DATEV Unternehmen Online, auch nicht in einem anderen Tab.“ — AB-07 bleibt für A7; AB-14 bleibt auch in A5 („während des Abgleichs“), weil vor dem Start das Wort Durchgang noch nicht gefallen ist | — |
| DU-21 | Satzbau aller Ergebnissätze des Durchgangs (DU-13 bis DU-15, DU-23) | Teile in fester Reihenfolge, Gruppen mit Semikolon, Punkt am Ende: „‹n› Mandanten abgeglichen“ (dazu „, davon ‹p› mit Problemen“) · „‹a› abgebrochen“ · „‹s› übersprungen“, nach Anhalten oder Abbruch „‹h› wegen des Anhaltens übersprungen“ bzw. „‹h› wegen des Abbruchs übersprungen“, dazu „, ‹o› aus anderem Grund“. **Abgeglichen** = Fertig oder Fertig mit Problemen; **abgebrochen** = Abgebrochen und zählt nicht zu abgeglichen (plugin-mananger, bestätigt). Ein Teil mit 0 entfällt, außer dem ersten: „Kein Mandant abgeglichen“. Einzahl: „1 Mandant abgeglichen“. Beispiele: „8 Mandanten abgeglichen, davon 1 mit Problemen; 2 abgebrochen; 2 übersprungen.“ · „10 Mandanten abgeglichen.“ · „1 Mandant abgeglichen; 1 übersprungen.“ · „Kein Mandant abgeglichen; 12 übersprungen.“ Zustandswort „Durchgang fertig mit Problemen.“, sobald p oder a über 0 liegt | — |
| DU-22 | übersprungen: Durchgang abgebrochen (Grund in der Liste) | **Geändert:** „Durchgang abgebrochen“ statt „Durchgang beendet“ — „beendet“ klingt nach regulärem Ende | — |
| DU-23 | Ergebnis · Durchgang abgebrochen, Grund betrifft alle (nicht verbunden, Plugin zu alt, DATEV-Anmeldung nicht gelungen, Ludwig nicht erreichbar) | **Neu:** „Durchgang abgebrochen.“ „3 Mandanten abgeglichen; 1 abgebrochen; 6 wegen des Abbruchs übersprungen, 2 aus anderem Grund.“ Fläche und Zeichen der Stufe warning wie A12. Darunter, vor der Liste, **eine** Problemkarte mit dem Text des Codes (Was · Ursache · Schritt, Stufe nach Klasse) — die Ursache hängt an keinem Mandanten. Der Mandant, der dabei lief, steht in der Liste als Abgebrochen, ohne zweite Karte für dieselbe Ursache | Übrige Mandanten abgleichen — die abgebrochenen und die wegen des Abbruchs übersprungenen; daneben „Ein neuer Abgleich überträgt nichts doppelt.“, weil einer schon begonnen hatte |
| DU-24 | Wird angehalten (A8b), 1 übrig | **Neu:** „Wird angehalten. Bäckerei Schneider e.K. wird noch fertig abgeglichen, der übrige Mandant wird übersprungen.“ | Doch weitermachen |
| DU-25 | Wird angehalten, 0 übrig (der laufende wurde gerade der letzte) | **Neu:** „Wird angehalten. Bäckerei Schneider e.K. wird noch fertig abgeglichen.“ — das Ergebnis ist dann DU-13 bzw. DU-14 | Doch weitermachen |
| DU-26 | Läuft · Durchgang (A8), der laufende Mandant ist der letzte | **Neu:** Der Knopf bleibt stehen (nichts springt), gesperrt mit dem Grund „Der letzte Mandant läuft; danach endet der Durchgang von selbst.“ | Durchgang anhalten (gesperrt) |
| DU-27 | Übersicht (A6), Spalte „Letzter Abgleich“ | **Geändert:** der jüngste Abgleich, gleich wie er endete: Datum, daneben die Zustandsmarke (`StatusBadge`, Achse `duo_sync`) nur, wenn er nicht „Fertig“ endete. Ohne jeden Abgleich „Noch kein Abgleich“ (wie AB-03, ohne Punkt). Nicht der letzte erfolgreiche: Ab wann der nächste Abgleich Belege holt, sagt die Spalte „Abrufzeitraum“ — so trägt keine Spalte zwei Daten. Dieselbe Aussage wie die Zeile „Zuletzt“ in A4 | — |
| DU-28 | A6, Gruppe der gewählten | „Werden abgeglichen (8 von 10)“ — gewählte von abgleichbaren, wie im Entwurf; „x von y“ zeigt die Abwahl, „(n)“ allein verschweigt sie | — |

## Nachtrag 6 2026-11-29 — Verlauf, wenn Protokolle aus Platzgründen gelöscht wurden (VL)

Alle Protokolle zusammen dürfen 4 MB belegen; ein Durchgang kann ältere
verdrängen. Das Plugin hält je Mandant Zeit, Zustand und Kurzergebnis des
letzten Abgleichs in einer eigenen kleinen Ablage. Das Wort in der Oberfläche
ist **Protokoll**, nie „Lauf-Protokoll“ (B4, EI-13). Form und Absprache wie
Nachtrag 3 bis 5.

| Punkt | Fall | Satz | Knopf |
|---|---|---|---|
| VL-01 | Verlauf, Protokolle wegen Platz gelöscht | **Geändert:** „Ältere Protokolle werden gelöscht, sobald der Platz für Protokolle voll ist; bisher 3, zuletzt am 28.11.2026. Zeit, Zustand und Ergebnis des letzten Abgleichs je Mandant bleiben erhalten.“ — **ruhige Zeile** (Hinweistext) über der Liste, keine Hinweisfläche: Sie bleibt dauerhaft stehen und verlangt nichts; eine Fläche stünde für etwas, das jetzt wartet. Nennt die Regel, damit der Satz auch nach Wochen stimmt | — |
| VL-02 | Neuer Verlauf (B2), Mandant, dessen Protokolle gelöscht sind | **Neu:** bleibt in der Liste wie jeder Mandant; „Letzter Abgleich“ aus der kleinen Ablage; aufgeklappt statt der Abgleiche „Das Protokoll dieses Abgleichs ist nicht mehr gespeichert.“ — eine Liste, keine zweite | — |
| VL-03 | Übergang bis zum neuen Verlauf (C4) | **Geändert:** Aufklapper „Letzte Abgleiche ohne Protokoll“ mit Zahl; je Zeile Mandant · Zeit · Zustandsmarke · Kurzergebnis („12 Belege übertragen“). Kein „Protokoll nicht mehr gespeichert“ in jeder Zeile — das sagt der Aufklapper | — |
| VL-04 | Suche nach Beleg (B3), kein Fund | **Geändert:** „Diesen Beleg hat kein gespeicherter Abgleich gesehen. Gespeichert sind die Protokolle seit dem 12.10.2026.“ — statt „der letzten 90 Tage“: Die Grenze ist jetzt der Platz, das Datum ist das des ältesten gespeicherten Protokolls | — |

## Nachtrag 7 2026-11-29 — Problemkarten je Fehler-Code (Kennung = Code)

Quelle: `ludwig-plugin`, Branch `c2b`, `src/lib/errors.ts` (24 Codes) und
die Vorschläge von plugin-dev; mit der Berichtigung von plugin-mananger und
ll-ceo vom selben Tag: **DATEV-Mandantennummer, Beraternummer und die
Einrichtung eines Mandanten kann in Ludwig nur der Ludwig-Support pflegen**
(Berechtigung `client.onboard`); meist kommen die Nummern aus dem
DATEV-Stammdatenabgleich. Kein Text verlangt das von der Kanzlei. Ersetzt die
Texte aus `lib/errors.ts` (Übergang bis C3 in Nachtrag 4 endet hiermit).

Regeln für alle Karten:

- **Titel** ist das fette Was und endet mit Punkt.
- **Ursache**: Den Satz des Lösungswegs hängt der Baustein selbst an
  (`retry` „Das ist meist vorübergehend.“, `support` „Das liegt nicht an
  Ihnen.“); er steht nicht in der Tabelle. `support` passt auch, wo der
  Ludwig-Support Daten nachträgt: Der Satz sagt, wer es löst, und ist keine
  Entschuldigung. Der Baustein braucht keine neue Form.
- **Schritt** ist nie leer. Wo die Kanzlei nichts tun kann, gilt
  „Gleichen Sie erneut ab. Tritt es wieder auf, schreiben Sie dem Ludwig-Support.“
- **Knopf** nur für eine Handlung auf der Karte. „Erneut versuchen“ steht
  nicht auf jeder Karte, sondern einmal am Ergebnissatz, daneben „Ein neuer
  Versuch überträgt nichts doppelt.“ (A11). **¹** = **E-Mail an den Support**
  dort, wo kein Block „Hilfe vom Support“ auf der Seite steht (A14 an der
  Stelle des Knopfs, Zeilen von C4); im Ergebnis trägt ihn der Block darunter.
  Die E-Mail nennt den Mandanten über seine Kennung in Ludwig, damit der
  Support weiß, wo er nachtragen soll.
- **Stufe**: Klasse Anwender Warnung, sonst Fehler (Nachtrag 1); an der
  Stelle des Knopfs (A14, AB-13) immer Fehler.
- „In Ludwig öffnen“ entfällt auf diesen Karten. Liefert Ludwig `clientUrl`,
  kommt als Nebenweg zum Nachsehen der Textknopf **Mandant in Ludwig
  ansehen** dazu, nie als erster Schritt.

| Code | Titel | Ursache | Schritt | Knopf | Lösungsweg |
|---|---|---|---|---|---|
| ludwig_not_connected | „Nicht mit Ludwig verbunden.“ | „Für diese Umgebung ist im Plugin keine Verbindung zu Ludwig eingerichtet.“ | „Verbinden Sie das Plugin mit Ludwig.“ | Mit Ludwig verbinden | user |
| ludwig_unreachable | „Ludwig ist gerade nicht erreichbar.“ | „Die Verbindung zu Ludwig ist gescheitert oder hat zu lange gedauert.“ | „Gleichen Sie in einigen Minuten erneut ab.“ — verspricht keine eigenen Wiederholungen des Plugins | — | retry |
| ludwig_rejected | „Ludwig hat Daten aus dem Abgleich nicht angenommen.“ | — | „Gleichen Sie erneut ab. Tritt es wieder auf, schreiben Sie dem Ludwig-Support.“ | — | support |
| plugin_outdated | „Ludwig DUO-Connect ist zu alt.“ | „Installiert ist 0.10.1, Ludwig verlangt mindestens 0.11.0.“ | „Die Erweiterung aktualisiert sich meist von selbst. Sonst wählen Sie unter Erweiterungen „Aktualisieren“.“ — wortgleich mit A3 | Anleitung öffnen (wie A3 und BP-01) | user |
| connect_cancelled | „Verbinden abgebrochen.“ | „Das Anmeldefenster wurde geschlossen oder das Verbinden in Ludwig abgelehnt.“ — **ab 0.13.0.0 (V1):** „Der Ludwig-Tab wurde geschlossen oder das Verbinden in Ludwig abgebrochen.“ (es gibt dann kein Anmeldefenster mehr) | „Verbinden Sie das Plugin erneut mit Ludwig.“ | Mit Ludwig verbinden | user |
| datev_logged_out | „Bei DATEV abgemeldet.“ | „DATEV hat die Sitzung beendet.“ | „Melden Sie sich in DATEV neu an (SmartCard oder SmartLogin) und gleichen Sie erneut ab.“ | DATEV öffnen | user |
| client_not_found | „Mandant in DATEV nicht gefunden.“ | „Die Mandantensuche in DATEV findet den Mandanten mit den Nummern aus Ludwig nicht.“ | „Bitten Sie den Ludwig-Support, Berater- und Mandantennummer zu prüfen.“ — wie BP-07 | ¹ | support |
| client_ambiguous | „Mandant in DATEV nicht eindeutig.“ | „Die Mandantennummer gibt es in DATEV mehrfach, und in Ludwig fehlt die Beraternummer des Mandanten.“ | „Bitten Sie den Ludwig-Support, die Beraternummer einzutragen.“ | ¹ | support |
| duo_client_search_unclear | „Mandant in DATEV nicht sicher bestimmbar.“ | „Die Mandantensuche in DATEV hat sich anders verhalten als erwartet.“ | „Gleichen Sie erneut ab. Tritt es wieder auf, schreiben Sie dem Ludwig-Support.“ | ¹ | support |
| client_without_number | „Mandant ohne DATEV-Mandantennummer.“ | „In Ludwig fehlt für Musterfirma GmbH die DATEV-Mandantennummer. Sie kommt aus dem DATEV-Stammdatenabgleich oder vom Ludwig-Support.“ | „Bitten Sie den Ludwig-Support, die Nummer einzutragen.“ — wie BP-04 | ¹ | support |
| datev_unreachable | „DATEV ist nicht erreichbar.“ | „DATEV antwortet nicht: Internet, Firmennetz oder eine Störung bei DATEV.“ | „Prüfen Sie die Internetverbindung und gleichen Sie später erneut ab.“ | — | retry |
| popup_blocked | „Popup-Freigabe für DATEV fehlt.“ | „Edge blockiert das Fenster, über das DATEV die Kontoumsätze liefert.“ | „Tragen Sie in Edge unter edge://settings/content/popups bei „Zulassen“ [*.]datev.de ein und gleichen Sie erneut ab.“ — wie BP-08 | — | user |
| run_in_progress | „Ein Abgleich läuft bereits.“ | „In einem anderen Tab läuft gerade ein Abgleich.“ | „Warten Sie, bis er fertig ist, oder schließen Sie den anderen Tab.“ — wie BP-10 | — | user |
| client_mismatch | „Im DATEV-Tab stand ein anderer Mandant.“ | „Während des Abgleichs wurde in DATEV Unternehmen Online der Mandant gewechselt, in diesem oder einem anderen Tab.“ | „Arbeiten Sie während des Abgleichs nicht in DATEV Unternehmen Online und gleichen Sie erneut ab.“ — AB-15 | — | user |
| client_not_ready | „Einrichtung in Ludwig noch nicht abgeschlossen.“ | „Ludwig gibt für diesen Mandanten erst nach der Einrichtung einen Abrufzeitraum vor; die Einrichtung schließt der Ludwig-Support ab.“ | „Fragen Sie beim Ludwig-Support nach, wann sie abgeschlossen ist.“ — ersetzt den Schritt aus AB-13 | ¹ | support |
| account_other_client | „Bankkonto gehört zu einem anderen Mandanten.“ | „Ein Bankkonto im geöffneten DATEV-Mandanten gehört in Ludwig zu einem anderen Mandanten der Kanzlei.“ | „Prüfen Sie im DATEV-Fenster, ob der richtige Mandant geöffnet ist. Ist er es, schreiben Sie dem Ludwig-Support.“ | — | user |
| account_unknown | „Ludwig kennt dieses Konto noch nicht.“ | „Das Bankkonto aus DATEV ist in Ludwig noch keinem Zahlungskonto des Mandanten zugeordnet.“ | „Der Ludwig-Support ordnet es zu; danach holt der nächste Abgleich die Kontoumsätze.“ — Auskunft statt Auftrag, Stufe Warnung | — | support |
| duo_element_missing | „DATEV sieht anders aus als erwartet.“ | „Ein Teil der DATEV-Oberfläche, den der Abgleich braucht, wurde nicht gefunden.“ | „Gleichen Sie erneut ab. Tritt es wieder auf, schreiben Sie dem Ludwig-Support.“ | — | support |
| duo_timeout | „DATEV hat nicht rechtzeitig reagiert.“ | „Eine Seite oder Aktion in DATEV hat länger gedauert als erwartet.“ | „Gleichen Sie erneut ab.“ | — | retry |
| export_rejected | „DATEV hat den Export abgelehnt.“ | „DATEV hat die Export-Datei nicht erstellt.“ | „Gleichen Sie erneut ab. Tritt es wieder auf, schreiben Sie dem Ludwig-Support.“ | — | support |
| export_unreadable | „Export-Datei nicht lesbar.“ | „Die Export-Datei aus DATEV kam nicht beim Plugin an.“ | „Gleichen Sie erneut ab. Hilft das nicht, schalten Sie in der Erweiterungsverwaltung „Zugriff auf Datei-URLs zulassen“ ein.“ | — | retry |
| document_not_pdf | „Beleg-Datei nicht abrufbar.“ — „Beleg-Datei“ wie in EI-01, nicht „Beleg-Original“ | „DATEV liefert für einen Beleg keine Datei, die Ludwig übernehmen kann.“ | „Sehen Sie sich den Beleg in DATEV an. Betrifft es mehrere Belege, schreiben Sie dem Ludwig-Support.“ | — | support |
| cancelled_by_user | keine Karte (AB-11) | — | — | — | — |
| unknown | „Unerwarteter Fehler im Plugin.“ | „Im Plugin ist ein Fehler aufgetreten, mit dem es nicht gerechnet hat.“ | „Gleichen Sie erneut ab. Tritt es wieder auf, schreiben Sie dem Ludwig-Support.“ | — | support |

**Auch diese Tabelle liest der Text-Test des Plugins.** Für Spalten,
Reihenfolge und die Codes als Kennung gilt dieselbe Absprache wie bei
Nachtrag 3.

Technischer Text unter „Technisch“ und im Protokoll: **nur Tatsachen, keine
Aufforderung** — etwa „Mandantenwahl abgebrochen: Mandantennummer 10001 in
DATEV 2× gefunden, Beraternummer fehlt in Ludwig.“ Den nächsten Schritt sagt
allein die Karte; ein zweiter Ort für denselben Satz läuft auseinander
(Technik hinter Klartext).

**E-Mail an den Support (SM)** — der Text, den das E-Mail-Programm vorbelegt.
Er spricht in der Stimme der Absenderin zum Ludwig-Support; die Bitte an sie,
die Datei anzuhängen, steht in der Oberfläche (Nachtrag 2), nicht in der
E-Mail. Unter 1.800 Zeichen.

| Punkt | Fall | Satz | Knopf |
|---|---|---|---|
| SM-01 | Betreff | „Ludwig DUO-Connect: client_not_found · Abgleich 3f2a9c“; ohne Abgleich (Prüfpunkt, Karte vor dem Start) „Ludwig DUO-Connect: client_not_found“; ohne Code „Ludwig DUO-Connect: Frage“ — nie „Abgleich —“ | — |
| SM-02 | Anrede und Einleitung | „Guten Tag,“ — Leerzeile — „mit Ludwig DUO-Connect gibt es ein Problem. Die Angaben dazu:“ — statt „Hallo Ludwig-Support,“: Die Kanzlei schreibt an ihren Anbieter | — |
| SM-03 | Angaben, je eine Zeile in dieser Reihenfolge, leere entfallen | „Ludwig DUO-Connect 0.11.0 · Chrome 131 · Umgebung Produktion“ · „Zeitpunkt: 29.11.2026, 14:05“ · „Mandant (Kennung in Ludwig): …“ bzw. bei mehreren „Mandanten (Kennung in Ludwig): …, …“ · „Abgleich (Kennung): …“ bzw. „Abgleich (Kennung): nicht gespeichert“ · „Schritt: Neue Belege aus DATEV holen“ · „Fehler-Code: client_not_found“ · „Fehlertext: …“ (nur bei nicht eingeordneten Fehlern) · „Prüfpunkte: …“. „Kennung in Ludwig“ passt: Kennung ist das Wort für eine Nummer des Systems (wie „Kennung des Abgleichs“), nie Name oder DATEV-Nummer | — |
| SM-04 | Schluss, nur wenn eine Protokoll-Datei heruntergeladen wurde | „Das Protokoll hänge ich als Datei duo-sync-….json an.“ — in der Stimme der Absenderin, erinnert sie beim Lesen; statt „Bitte hängen Sie … an.“, das der Support als Bitte an sich läse | — |
| SM-05 | Gruß | „Mit freundlichen Grüßen“ — den Namen setzt die Absenderin selbst | — |
| SM-06 | Angaben, vor einem Fehlertext (2026-11-30) | „Der folgende Fehlertext kann Angaben zu Mandanten enthalten.“ — eine Feststellung, keine Bitte; passt zur Stimme von SM-02 | — |

## Nachtrag 8 2026-11-30 — Verlauf, Einstellungen, Popup, Verbinden (aus dem Einbau C4, C5, V1)

Quelle: `ludwig-plugin`, `docs/pakete.md`, Abschnitte C4, C5 (Branch `c2b`,
0.12.0.0) und „V1 Verbinden, Plugin-Teil“ (Branch `v1-verbinden`, 0.13.0.0),
je „Abweichungen für designsystme“. Wie gebaut übernommen, wo nichts anderes
steht. Geht den Zeilen A1b, A2, B2–B4, C1–C5b, D1 und D4 vor. Fachlich:
Nummern, Einrichtung und Kanzlei-Tokens pflegt nur der Ludwig-Support; ab V1
erstellt und widerruft eine Mitarbeiterin ihr eigenes Token selbst. EI-14
gilt auch bei 401.

| Punkt | Fall | Satz | Knopf |
|---|---|---|---|
| VL-05 | Verlauf (B2), Spalten | „Mandant“ · „Letzter erfolgreicher Abgleich“ · „Letzter Abgleich“ · „Abgleiche“ (mit Zahl) — wie B2; der Entwurf („Zuletzt erfolgreich“, ohne Zahl) ist abgelöst | — |
| VL-06 | Suche nach Beleg (B3), Fund | Beleg-ID und „Eingang 24.11.2026“, darunter der Satz aus B3 („Gesehen am 12.11.2026 im Abgleich Musterfirma GmbH · übertragen“); gesehen, aber nicht bearbeitet (Abgleich abgebrochen): der Satz ohne Ergebniswort — statt der Tabelle des Entwurfs | — |
| VL-07 | B3, kein Fund (leer nach Filter, `EmptyState`) | Titel „Diesen Beleg hat kein gespeicherter Abgleich gesehen.“ · Text „Gespeichert sind die Protokolle seit dem 12.10.2026.“ | Suche zurücksetzen |
| VL-08 | Protokoll (B4) | Der Hinweis auf Mandantendaten steht einmal, im Block „Hilfe vom Support“ (Nachtrag 2); die lange Fassung von B4 entfällt. Marke „Diagnose“ an Abgleichen aus der Diagnose | Zurück zum Verlauf |
| VL-09 | Karte mit „Alle Protokolle löschen“, nur wenn Protokolle gespeichert sind | „Protokolle auf diesem Gerät“ | Alle Protokolle löschen |
| EI-15 | Verbindung (C1), Rückfrage, Token von Hand oder Kanzlei-Token | Titel „Verbindung trennen?“ · „Das Token wird auf diesem Gerät gelöscht. Danach können Sie das Plugin neu verbinden.“ (Entscheid Simon), ohne Warnton | Verbindung trennen |
| EI-16 | dasselbe, Verbindung über „Mit Ludwig verbinden“ (ab 0.13.0.0) | „Das Token wird auf diesem Gerät gelöscht, und Ludwig widerruft die Verbindung. Danach können Sie das Plugin neu verbinden.“ | Verbindung trennen |
| EI-17 | C1, Wertepaare | „Gerät“ (Name der Verbindung aus Ludwig); „Nutzer“ und „gültig bis“ erst, wenn Ludwig sie liefert. Nicht verbunden: „Nicht verbunden“ | Einrichten; Neu verbinden nur, wenn Ludwig das Verbinden anbietet |
| EI-18 | C2 und C3 | eine Karte „Schritte und Meldungen“ wie im Entwurf, nicht zwei | — |
| EI-19 | C5a | „Nutzer“ nur mit Namen, sonst Art „von Hand eingetragen“; nach dem Speichern angesagt „Token geprüft und gespeichert.“; Hinweis am Feld „Ein neues Token ersetzt ein gespeichertes.“ | Token prüfen und speichern |
| EI-20 | C5b, Rückfrage | **Geändert:** „Der nächste Abgleich bestimmt den Abrufzeitraum neu aus Ludwig. Die Verbindung und die Protokolle bleiben erhalten.“ — statt „… und der Vermerk, welche DATEV-Angaben schon an Ludwig gingen“: ein interner Vermerk, mit dem die Kanzlei nichts tun kann (Technik hinter Klartext) | Gespeicherte Daten löschen |
| EI-21 | Einrichtung (A1), Token von Hand, bis V1 der einzige Weg | Schluss des Erklärtexts: „Tragen Sie das Token Ihrer Kanzlei ein. Das Token erhalten Sie vom Ludwig-Support.“ | Token prüfen und speichern |
| EI-22 | A2 bis V1 | **Geändert:** „Verbindung nicht mehr gültig.“ „Ludwig nimmt das gespeicherte Token nicht mehr an. Bitten Sie den Ludwig-Support um ein neues Token und tragen Sie es unten ein.“ — Titel wie VB-02, weil auch ein Widerruf dahinterstehen kann | — |
| PO-01 | Popup verbunden (D1) | „Verbunden.“, mit Nutzername „Verbunden als Anna Berger.“ (wie BP-03); darunter „Zuletzt abgeglichen:“ mit Zeit und Marke, wie im Entwurf | Abgleich öffnen |
| PO-02 | Popup letzter Abgleich mit Problemen (D4) | bei „Fertig mit Problemen“ und „Abgebrochen“, **nicht** nach eigenem Abbruch (AB-11: nichts braucht Sie; dann D1 mit Marke) | **Geändert:** Ergebnis ansehen öffnet das Ergebnis dieses Abgleichs (der Verlauf zeigt es seit C4 aus dem Protokoll); geht das nicht, heißt der Knopf „Verlauf öffnen“ — ein Knopf sagt, wohin er führt |
| VB-01 | Wartet auf Bestätigung (A1b, ab 0.13.0.0) | „Bitte bestätigen Sie im Ludwig-Tab mit „Verbinden“. Der Tab schließt sich danach von selbst, und es geht hier weiter.“ — statt „Dieser Tab …“, das sich auf der Hauptseite wie die Hauptseite liest; Laufanzeige „Warten auf Ihre Bestätigung in Ludwig …“; Hinweis zum Anmeldelink wie im Entwurf | Ludwig-Tab zeigen · Erneut verbinden |
| VB-02 | Verbindung nicht mehr gültig (A2, ab 0.13.0.0) | **Geändert:** „Verbindung nicht mehr gültig.“ „Sie ist abgelaufen (eine Verbindung gilt 365 Tage) oder wurde in Ludwig getrennt. Verbinden Sie das Plugin neu.“ — ohne Datum, weil Ludwig es nicht liefert; nennt beide Ursachen wie BP-03, weil ein 401 auch Widerruf oder Sperre sein kann; „Eine Verbindung gilt 365 Tage.“ allein legte den Ablauf als Ursache nahe | Neu verbinden |
| VB-03 | nach dem Trennen, widerrufen | „Verbindung getrennt.“ „Ludwig hat die Verbindung widerrufen.“ | — |
| VB-04 | nach dem Trennen, Kanzlei-Token (409 `token_not_personal`) | „Verbindung getrennt.“ „Dieses Token gehört Ihrer Kanzlei. Auf diesem Gerät ist es gelöscht; widerrufen kann es nur der Ludwig-Support.“ | — |
| VB-05 | nach dem Trennen, Widerruf nicht bestätigt (Netzfehler, 401) | „Verbindung getrennt.“ „Auf diesem Gerät ist das Token gelöscht; ob Ludwig es widerrufen hat, ließ sich nicht bestätigen.“ — ruhige Fläche, kein Alarm | — |

Übernommen ohne Zeile: Version nur in der Fußzeile (U8); B2 VL-02-Reihenfolge
(erst der jüngste ohne Protokoll mit dem Satz, darunter die älteren);
„Gespeicherte Daten löschen“ ohne Warnton.

## Nachtrag 9 2026-12-07 — Einzelansichten im Reiter Abgleich, Popup (Owner)

Simons Feedback aus der Nutzung von 0.12.0.2 (über ludwig-plugin-c2 und
direkt): Nach einem Abgleich stand zu viel auf der Seite — Ergebnis,
Problemkarte, Ergebnis im Einzelnen, Protokoll, Hilfe vom Support und darunter
das ganze Startformular. **Grundsatz: Eine Ansicht zeigt eine Sache.** Wer
tiefer will, geht hinein; jede Ansicht hat einen Weg zurück. Fehler zeigen nur
den Zustand und einen nächsten Schritt. Entwürfe in zwei Runden, vom Owner
abgenommen am 07.12.2026: Storybook `Seiten/DUO-Connect/Abgleich` (A4–A17,
„Durchklicken · ein Mandant“, „Durchklicken · Durchgang“) und
`Seiten/DUO-Connect/Popup`.

**Gekippt** (dieser Nachtrag geht vor):

- **U4** „Das Ergebnis bleibt stehen, bis der nächste Abgleich startet“ →
  Nach dem Ende ersetzt das Ergebnis die Ansicht „Läuft“, ohne Formular
  darunter. „Zurück zur Übersicht“ führt zur Übersicht; dort führt
  **Ergebnis ansehen** an der Zeile „Zuletzt“ zurück (EA-01). Wird die Seite
  neu geöffnet, beginnt der Reiter mit der Übersicht.
- **Rang 5 und 6** der Fragen-Tabelle: Rang 5 ist bei Fehlern nur noch der
  Zustand mit einem nächsten Schritt (EA-04 bis EA-07); Rang 6 ist nicht mehr
  eingeklappt, sondern eine eigene Ansicht (EA-09 bis EA-11).
- **Nachtrag 2, Zeile A10–A12:** „Dann die Problemkarten, dann eingeklappt
  Ergebnis im Einzelnen und Protokoll“ → bei Fertig bleiben die Schrittzeilen
  im Ergebnis, die Einzelheiten sind Zeilen in eigene Ansichten (EA-10); bei
  Problemen und Abbruch stehen Schrittzeilen und Problemkarten in „Ablauf und
  Ursache“ (EA-09).
- **Nachtrag 2, Support-Block „am Ende des Ergebnisses“** → „Hilfe vom
  Support“ steht nur noch in der Ansicht des Protokolls (EA-11) und in B4.
  Melden steht im Ergebnis als nächster Schritt (EA-04).
- **Nachtrag 7, Regeln „Knopf“:** „Erneut versuchen … einmal am
  Ergebnissatz“ und „¹ … im Ergebnis trägt ihn der Block darunter“ → im
  Ergebnis steht oben genau ein nächster Schritt nach dem Lösungsweg
  (EA-04 bis EA-07); die Karten in „Ablauf und Ursache“ tragen keinen Knopf.
  An der Stelle des Knopfs (A14, AB-13) und in C4 gilt ¹ unverändert.
- **A5/A6 und U1:** Die Liste vor dem Durchgang ist kein Aufklapper mehr,
  sondern eine eigene Ansicht (EA-14). U1 gilt weiter: Wer nichts abwählt,
  klickt einmal.
- **A8, A13 (Nachtrag 2):** Zeilen klappen nicht mehr auf. Die Zeile eines
  beendeten Abgleichs führt in das Ergebnis dieses Mandanten (EA-15, EA-16).
  Die Gruppen „Mit Problemen“ und „Alle übrigen“ bleiben.
- **A10** „Erneut abgleichen“ entfällt bei Fertig.
- **D1–D4, PO-01, PO-02** → PO-03 bis PO-07.

**Ein Wort für eine Sache:** „Übersicht“ heißt jetzt die Startansicht des
Reiters (Kopf „Abgleichen“, AB-01). Was bisher „Übersicht vor dem
Durchgang“ hieß (A6, DU-04, DU-27), heißt **Liste vor dem Durchgang**.

**Weg zurück:** Jede Ansicht unter der Übersicht hat oben links den Weg
zurück, der sein Ziel nennt (V14), in der Form von B4 „Zurück zum Verlauf“
(`TextButton` mit Pfeil). Ergebnisse tragen dazu **Zurück zur Übersicht** als
Knopf, immer als letzten Knopf ihrer Zeile (Owner 2026-12-07: „zusätzlich
Knopf unten“). Die Ansicht steht in der Adresse, die Zurück-Taste des Browsers
tut dasselbe. Ein Klick auf den Reiter „Abgleich“ führt zur Übersicht.

**Abgleich, Einzelansichten (EA)** — Form und Absprache wie Nachtrag 3 bis 8.
‹Name›, Zahlen und Zeiten sind Beispiele.

| Punkt | Fall | Satz | Knopf |
|---|---|---|---|
| EA-01 | Übersicht (A4, A5), Zeile „Zuletzt“ | „Zuletzt: 27.11.2026, 09:14 · ‹Marke› · 12 Belege übertragen“, am Ende der Link zum Ergebnis dieses Abgleichs | Ergebnis ansehen |
| EA-02 | Weg zurück, oben links | „Zurück zur Übersicht“ (Ergebnis, Liste vor dem Durchgang, Ergebnis des Durchgangs) · „Zurück zum Ergebnis“ (Ablauf und Ursache; Ergebnis im Einzelnen und Protokoll nach Fertig) · „Zurück zu Ablauf und Ursache“ (Ergebnis im Einzelnen und Protokoll nach einem Problem) · „Zurück zum Durchgang“ (Ergebnis eines Mandanten aus dem Durchgang) | — |
| EA-03 | Ergebnis, Fertig (A10, AB-09, AB-20) | „Fertig.“ und der Satz wie bisher. Fläche in der Stufe success mit dem Haken (`StatusCallout` `tone="success"`, `StateIcon done`), 1-px-Rahmen (Owner 2026-12-07: kein dickerer Rahmen). Darunter die Schrittzeilen im Endzustand, dann die Zeilen aus EA-10 | **Belege in Ludwig ansehen** (primary, öffnet den Eingang des Mandanten in Ludwig in neuem Tab, U14; nur mit `documentInboxUrl`, sonst entfällt er) · Zurück zur Übersicht |
| EA-04 | Ergebnis mit Problem oder Abbruch, Lösungsweg `support` (A11, A12) | „Fertig mit Problemen.“ bzw. „Abgebrochen.“, dann der Titel der Karte und „Schreiben Sie dem Ludwig-Support.“: „**Fertig mit Problemen.** Beleg-Datei nicht abrufbar. Schreiben Sie dem Ludwig-Support.“ Unter den Knöpfen: „Ihr E-Mail-Programm öffnet sich mit allen Angaben. Das Protokoll wird dabei heruntergeladen — hängen Sie die Datei an.“ Fläche warning wie bisher | E-Mail an den Support (primary) · Angaben kopieren · Zurück zur Übersicht |
| EA-05 | dasselbe, Lösungsweg `retry` | Titel und Schritt der Karte: „**Abgebrochen.** Ludwig ist gerade nicht erreichbar. Gleichen Sie in einigen Minuten erneut ab.“ Unter den Knöpfen: „Ein neuer Versuch überträgt nichts doppelt.“ | Erneut versuchen (primary) · Zurück zur Übersicht |
| EA-06 | dasselbe, Lösungsweg `user` | Titel und Schritt der Karte: „**Abgebrochen.** Bei DATEV abgemeldet. Melden Sie sich in DATEV neu an (SmartCard oder SmartLogin) und gleichen Sie erneut ab.“ | der Knopf der Karte aus Nachtrag 7 (hier DATEV öffnen) als primary · Zurück zur Übersicht. Hat die Karte keinen Knopf und endet ihr Schritt mit „gleichen Sie erneut ab“ (`client_mismatch`, `popup_blocked`): Erneut versuchen |
| EA-07 | dasselbe, mehrere Probleme | „**Fertig mit Problemen.** 2 Probleme. Schreiben Sie dem Ludwig-Support.“ — der Satz nennt die Zahl. Verlangt eines der Probleme den Lösungsweg `support`, gilt EA-04, sonst der Schritt des schwersten (Fehler vor Warnung) nach EA-05 bzw. EA-06 | wie EA-04 bzw. EA-05/EA-06 |
| EA-08 | Ergebnis mit Problem oder Abbruch, Zeile in die nächste Ansicht | „Ablauf und Ursache“, rechts „Schritte, Protokoll“ — die ganze Zeile führt hinein | — |
| EA-09 | Ansicht „Ablauf und Ursache“ | Kopf „Ablauf und Ursache · Musterfirma GmbH“, Unterzeile „27.11.2026, 09:14 · Abrufzeitraum 13.11.2026 bis 27.11.2026“. Darunter der Ergebnissatz ohne Zustandswort (Nachtrag 2: „11 Belege übertragen, 1 Beleg nicht übertragen …“ bzw. „Stehen geblieben bei „Neue Belege aus DATEV holen“, Beleg 37 von 120.“), die Schrittzeilen im Endzustand, je Problem die volle Karte (Nachtrag 7) mit „Technisch“, ohne Knopf, dann die Zeilen aus EA-10 | — |
| EA-10 | Zeilen in die Einzelheiten (Fertig: im Ergebnis; Problem: in Ablauf und Ursache) | „Ergebnis im Einzelnen“ mit Zahl · „Protokoll und Hilfe vom Support“ mit Zahl | — |
| EA-11 | Ansicht Protokoll | Kopf „Protokoll · Musterfirma GmbH“; oben der Block „Hilfe vom Support“ (Nachtrag 2), darunter das Protokoll — dieselbe Form wie B4 (U9) | Angaben kopieren · E-Mail an den Support |
| EA-12 | Übersicht · alle, nach Abwahl (A5) | Zählzeile „8 von 10 werden abgeglichen · 2 übersprungen“ (statt DU-02, sobald abgewählt ist). Der Knopf zählt die abgehakten (Owner 2026-12-07) | „8 Mandanten abgleichen“ bzw. „1 Mandant abgleichen“; ohne Abwahl Alle Mandanten abgleichen (DU-02) |
| EA-13 | Durchgang über weniger als alle — nach Abwahl oder über „Übrige Mandanten abgleichen“ (DU-15, DU-23) —, Kopf (A8) und Ergebnis (DU-18) | Der Kopf zählt, wer abgeglichen wird: „8 Mandanten werden abgeglichen“ · „Ergebnis · 8 Mandanten“, bei einem „1 Mandant wird abgeglichen“ · „Ergebnis · 1 Mandant“; über alle wie bisher „Alle Mandanten werden abgeglichen“ · „Ergebnis · Alle Mandanten“ | — |
| EA-14 | Liste vor dem Durchgang (war A6), eigene Ansicht | Link in A5 „Liste ansehen und einzelne abwählen“ (DU-03). Kopf „Liste vor dem Durchgang“, Unterzeile „10 werden abgeglichen · 2 übersprungen“; Tabelle, Gruppen und „Die Abwahl gilt nur für diesen Durchgang.“ wie DU-04 bis DU-08, DU-28. Die Abwahl gilt sofort, es gibt nichts zu speichern | — |
| EA-15 | Durchgang (A8, A13), Zeile eines Mandanten | Fertig, Fertig mit Problemen und Abgebrochen: die ganze Zeile führt in das Ergebnis dieses Mandanten, rechts ein Pfeil. Wartet, Läuft und Übersprungen führen nirgends hin. A13 trägt in der Fläche **Zurück zur Übersicht** | — |
| EA-16 | Ergebnis eines Mandanten aus dem Durchgang | dieselbe Ansicht wie A10–A12 (U9), Weg zurück „Zurück zum Durchgang“ | wie EA-03 bis EA-07 |

Nicht in der Tabelle: AB-11 (selbst abgebrochen, neutral) und AB-20 (Fertig,
Belegabruf abgebrochen) haben keine Karte und folgen der Form von EA-03 —
Schrittzeilen im Ergebnis, Zeilen aus EA-10; AB-11 mit **Erneut abgleichen**
(primary) und dem Satz daneben, AB-20 wie EA-03. DU-15 und DU-23 behalten
ihren Knopf und bekommen **Zurück zur Übersicht** dazu; der Satz „Ein neuer
Abgleich überträgt nichts doppelt.“ steht dann unter beiden Knöpfen, nicht
daneben, wie bei EA-04 und EA-05.

**Popup (PO)** — ersetzt D1–D4, PO-01 und PO-02 (Simon 2026-12-07: „Das eine
ist ja die Anzeige, was los ist, aber die andere ist auch immer eine Hilfe,
wie man jetzt hier weitergeht.“). Der laufende bzw. letzte Abgleich ist ein
eigener Einschub (`Card` mit `CardHead`, darin eine Zeile `ClickRow`), damit
er sich vom Zustand des Plugins abhebt. Der ganze Einschub ist klickbar und
führt zu diesem Abgleich, auch wenn die Seite geschlossen war: Der Klick
wechselt zur offenen Hauptseite oder öffnet sie und schließt das Popup — ein
`href` würde das Popup selbst umleiten (`ClickRow` @when).

| Punkt | Fall | Satz | Knopf |
|---|---|---|---|
| PO-03 | Popup, verbunden (Zustandszeile, live) | „Verbunden als Anna Berger.“ bzw. „Verbunden.“ (BP-03) | Abgleich öffnen |
| PO-04 | Popup, Einschub während eines Abgleichs (D3) | Überschrift „Laufender Abgleich“; Mandant; Marke „Läuft“ und der laufende Schritt; Balken „Beleg 37 von 120“; letzte Zeile „Abgleich ansehen“ mit Pfeil | — (der Einschub führt zur Ansicht „Läuft“) |
| PO-05 | Popup, Einschub nach einem Abgleich (D1, D4) | Überschrift „Letzter Abgleich“; Mandant; Marke und Zeit; Kurzergebnis ohne Punkt („12 Belege übertragen, Kontoumsätze von 2 Konten geholt“ bzw. „1 Beleg nicht übertragen“; nach einem Abbruch ohne Zahlen entfällt es, die Marke genügt); letzte Zeile „Ergebnis ansehen“ mit Pfeil | — (der Einschub führt zum Ergebnis; geht das nicht, „Verlauf öffnen“ wie PO-02) |
| PO-06 | Popup, nicht verbunden (D2) | Hinweisfläche (`Callout`, Stufe Hinweis, mit Zeichen): „**Nicht verbunden.** Verbinden Sie das Plugin einmal mit Ludwig, damit es Belege und Kontoumsätze abgleichen kann.“ | **Plugin einrichten** (statt „Einrichten“: Imperativ mit Objekt, Owner 2026-12-07) |
| PO-07 | Popup, Verbindung nicht mehr gültig | dieselbe Form in der Stufe Warnung (wie A2) mit dem Satz aus VB-02 | Neu verbinden |

Der Knopf heißt in allen verbundenen Zuständen **Abgleich öffnen**; das
Ergebnis erreicht man über den Einschub (bisher PO-02 „Ergebnis ansehen“ am
Knopf).

**Offen (Owner):** PO-07 setzt voraus, dass das Popup von einer abgelaufenen
Verbindung erfährt; heute erfährt das nur die Hauptseite. Bis Simon
entscheidet, zeigt das Popup dann PO-03 — eine bekannte Abweichung, die
Hauptseite zeigt beim Öffnen A2.

**Korrekturen 2026-12-08** (Rückmeldung ludwig-plugin-c2 nach dem Einbau):
EA-03 nennt `documentInboxUrl` statt `clientUrl` (`clientUrl` bleibt beim
Nebenweg „Mandant in Ludwig ansehen“, Nachtrag 7); EA-13 gilt auch für
„Übrige Mandanten abgleichen“ und nennt die Einzahl; der Satz unter den
Knöpfen von DU-15 und DU-23; `ClickRow` statt `Row href` im Popup; PO-05
nach einem Abbruch ohne Zahlen; PO-07 offen.

**Vorschlag, nicht entschieden — Verlauf und Einstellungen nach demselben
Grundsatz** (noch nicht gebaut):

- **Verlauf (B2):** Eine Mandantenzeile öffnet eine Ansicht „Abgleiche ·
  ‹Mandant›“ mit den Abgleichen dieses Mandanten statt aufzuklappen; ein
  Abgleich führt von dort in sein Ergebnis (dieselbe Form wie A10–A12, Weg
  zurück „Zurück zu ‹Mandant›“). B3 (Suche) und B4 bleiben.
- **Einstellungen (C5):** Die Diagnose wird eine eigene Ansicht mit
  „Zurück zu den Einstellungen“ statt eines Aufklappers; die Zeile nennt, was
  drinsteht (EI-04). Verbindung, Schritte und Meldungen sowie „Alles bereit?“
  bleiben auf der Seite.

## Schmale Fläche

- Die Hauptseite liegt oft neben dem DATEV-Fenster: halbe Bildschirmbreite
  ist der Normalfall, nicht der Rand. Unter 720 px füllt der Inhalt die Breite
  mit 16 px Rand; unter 640 px gilt L1: eine Spalte, Tabellen werden
  Zeilenkarten (`priority`: Mandant und Status `primary`, Zeitraum `meta`),
  Knöpfe stehen untereinander in voller Breite, die drei Reiter bleiben (drei
  kurze Wörter passen auf 320 px).
- Popup: 320 px fest, eine Spalte, ein Knopf in voller Breite. Nichts
  scrollt im Popup; was nicht passt, gehört auf die Hauptseite.

## Mehr als hundert Mandanten

- Auswahl: `Combobox` mit Suche nach Name **oder** DATEV-Mandantennummer,
  erste Option „Alle Mandanten (140)“. Keine Ausklappliste mit 140 Einträgen.
- Übersicht (A6): eingeklappt mit Zahl; aufgeklappt zwei Gruppen „Werden
  abgeglichen (133)“ und „Werden übersprungen (7)“, Suche über der Tabelle,
  „Alle auswählen“ mit Zahl.
- Durchgang (A8): Die Liste behält ihre Reihenfolge, Zeilen springen nicht.
  Der laufende Mandant steht zusätzlich oben im Block „Jetzt“, damit niemand
  scrollen muss. Schnellfilter „Probleme · Übersprungen · Alle“ mit Zahlen.
  Bei 140 Zeilen keine Virtualisierung, Kopf bleibt stehen.
- Ergebnis (A13): Probleme zuerst, aufgeklappt; die übrigen eingeklappt mit
  Zahl („129 Mandanten fertig“).
- Verlauf: Suche und Sortierung nach letztem Abgleich; nach 90 Tagen fallen
  Protokolle weg (C2), das steht im Leertext.

## UX-Einwände und Vorschläge

| # | Einwand | Vorschlag | Job bleibt |
|---|---|---|---|
| U1 | „Übersicht vor dem Durchgang“ als eigener Schritt bricht „ein Klick startet“ (C2 Bereit) | Übersicht ist eingeklappt Teil von „Bereit · alle“ (A5/A6). Wer nichts abwählen will, klickt einmal | ja |
| U2 | „Wartet auf DATEV-Anmeldung“ ist keine eigene Seite | Variante von Läuft: Hinweisfläche oben, Schritt zeigt „wartet auf Anmeldung“ | ja |
| U3 | Hinweis beim ersten Belegabruf darf den Durchgang nicht anhalten | nicht blockierend, mit „Belegabruf abbrechen“; der Abgleich läuft weiter | ja |
| U4 | Nach dem Abgleich muss man für „was war zuletzt“ nicht in den Verlauf | Zeile „Zuletzt: …“ unter dem Knopf; ~~das Ergebnis bleibt stehen, bis der nächste Abgleich startet~~ (abgelöst durch Nachtrag 9: das Ergebnis ist eine eigene Ansicht, „Ergebnis ansehen“ an der Zeile „Zuletzt“ führt hin) | ja |
| U5 | Ein waagerechter Balken mit vier Abschnitten trägt die Anwendertexte nicht („Neue Belege aus DATEV holen“) und bricht unter 640 px | Schritte als Zeilen untereinander, je mit Zustand und Zähler; der Balken nur in der laufenden Zeile und als Gesamtbalken im Durchgang | ja |
| U6 | Ausgeschaltete Belegübergabe erscheint sonst als ewig „offener“ Schritt | nur eingeschaltete Schritte zeigen; die Bereit-Zeile nennt sie, „Schritte ändern“ führt in die Einstellungen | ja |
| U7 | Ein Problem der stillen Prüfung muss dort stehen, wo man abgleichen wollte | Problemkarte an der Stelle des Knopfs, Link „Alle Prüfpunkte ansehen“ | ja |
| U8 | Version an zwei Stellen | Fußzeile und Prüfpunkt 1; keine eigene Karte | ja |
| U9 | Ergebnisansicht und Abgleich im Verlauf sind dieselbe Frage | eine Form für beide | ja |
| U10 | Drei Reiter geprüft: Verlauf in den Abgleich zu legen, mischt „jetzt abgleichen“ mit „im Zweifel nachsehen“ | Aufteilung bleibt | ja |
| U11 | Popup kennt keinen Problemfall | vierter Zustand „letzter Abgleich mit Problemen“ mit **Ergebnis ansehen** | ja |
| U12 | Knopftexte ohne Objekt („Abgleichen“, „Anhalten“, „Trennen“) | **Mandant abgleichen** · **Alle Mandanten abgleichen** · **Durchgang anhalten** · **Verbindung trennen** (T-Regel: Imperativ mit Objekt) | ja |
| U13 | Rückfrage „Durchgang anhalten?“ (Liste in spec-bausteine) — Anhalten ist umkehrbar | keine Rückfrage, sondern „Doch weitermachen“, solange der laufende Mandant fertig wird; Rückfragen nur bei „Verbindung trennen“, „Gespeicherte Daten löschen“ (U16) und „Alle Protokolle löschen“ | ja |
| U14 | Nach „Fertig“ fehlt der nächste Schritt | Link **Belege in Ludwig ansehen** (Eingang des Mandanten in Ludwig) | ja |
| U15 | Die Einrichtung kennt den Zustand nach dem Klick nicht (Tab offen, Bestätigung aussteht, Link in anderem Browser) | Zustand A1b mit **Ludwig-Tab zeigen** und **Erneut verbinden** | ja |
| U16 | „Verbindung zurücksetzen“ (Token + Einstellungen + Stand + Widerruf) deckt sich zu vier Fünfteln mit „Verbindung trennen“ und nennt sein Objekt nicht — zwei Knöpfe für fast dasselbe werden verwechselt | jede Handlung tut eine Sache und nennt sie: **Verbindung trennen** (Karte Verbindung: Token löschen und in Ludwig widerrufen) und **Gespeicherte Daten löschen** (Diagnose: Einstellungen von Ludwig und gemerkter Stand, Token bleibt). Wer alles will, tut beides. Hält der Owner am Gesamtknopf fest: nur in der Diagnose, Wortlaut **Verbindung trennen und gespeicherte Daten löschen**, nie „zurücksetzen“ | ja |

## Was hier nicht hingehört

- Zeitraum, Schritte, Umgebung auf der Hauptseite (nur Diagnose).
- „Sync“, „Lauf“, „DUO“, „BEDI“, „Export“ in Nutzertexten (`begriffe.md`).
- DATEV-Marken, -Farben oder -Logos.
- Ein dunkler Modus (Simon 2026-11-27: helle Darstellung).

## Entschieden (Owner 2026-11-27: wie entworfen)

1. U1 und U5: Übersicht eingeklappt in „Bereit · alle“ statt eigenem Schritt;
   Schritte als Zeilen statt waagerechtem Abschnittsbalken. Ohne Antwort: so
   wie hier entworfen.
2. U13: kein Rückfrage-Dialog beim Anhalten. Ohne Antwort: kein Dialog.
3. U11 und U14: vierter Popup-Zustand und Link „Belege in Ludwig ansehen“
   (braucht eine Ludwig-Adresse je Mandant). Ohne Antwort: beides im Entwurf,
   der Link entfällt, solange es keine Adresse gibt.

## Zweifel am heutigen Format

Keine Route, keine App-Entität: Die Kopfzeilen „Route“ und „Entitäten“ passen
nur halb. Das Profil beschreibt zwei Flächen einer Erweiterung statt einer
App-Seite; die Fragen-Tabelle steht deshalb nur für den Reiter Abgleich, die
anderen Reiter haben je eine Zustandstabelle.
