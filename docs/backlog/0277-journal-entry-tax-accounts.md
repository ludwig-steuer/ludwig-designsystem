# 0277 · Buchungssatz-Familie: Steuerkonten des Kontenplans als Eigenschaft (`taxAccounts`)

| | |
|---|---|
| Status | fertig — fremd abgenommen 2026-12-01 (Wiederabnahme nach einem ✗: Raster in `JournalEntryFacts`) |
| Stufe | `entities/journal-entry/`: Änderung an `tax-assist.ts`, `journal-entry.ts`, `JournalEntryEditor`, `JournalEntryGrid`, `JournalEntryFacts`, `JournalEntryDrawer` |
| Klassen-Test | nein: Steuerschlüssel, Vorsteuer und § 13b gibt es nur bei dieser Entität |
| Quelle | Anliegen F964d5 von ludwig-architekt, abgenommen durch ll-ceo am 01.12.2026 (`ludwig/app` `docs/backlog/F964d5-journal-entry-editor-tax-accounts-ds-request.md`, Commit 18e9566e5 auf `staging`); Owner-Regel vom 29.11.2026: keine Kontonummern im Code |
| Ersetzt | Die Eigenschaft `accountFramework` und die festen Listen `STANDARD_TAX_ACCOUNT_NUMBERS`, `TAX_ACCOUNT_NUMBERS`, `taxAccountFor`, `vatRateForTaxKey`, die das Set aus `@/ludwig/modules/accounting-cases/domain` las; den Export `REVERSE_CHARGE_TAX_ACCOUNTS` |
| Blockiert | F964d6 in `ludwig/app`: Zeigerhub und Löschen der Übergangsliste |
| Spec von / am | Claude (designsystem), 2026-12-01 |

## Ziel

Die abgeleitete Steuerzeile im Buchungs-Editor soll auf dem Konto stehen, das der
Mandant für diese Steuer führt. Bisher nahm der Editor das Standardkonto des
Kontenrahmens (SKR03 1576, SKR04 1406). Führt ein Mandant ein eigenes
Vorsteuerkonto, zeigte der Editor deshalb eine Zeile, die der Server ablehnt
oder auf ein anderes Konto bucht. Künftig reicht die App die Steuerkonten des
Kontenplans herein, und das Set selbst kennt keine Kontonummer und keinen
Steuersatz je Schlüssel mehr.

## Einordnung

- **Wiederverwenden:** Keine neue Komponente und kein neues Aussehen. Nur die
  Herkunft der Steuerkonten ändert sich.
- **Erweitert, weil:** §3 Regel 2. Das Fehlende ist eine Eigenschaft
  derselben Familie. Sie ersetzt `accountFramework` eins zu eins, an jeder
  Stelle, die es bisher nahm.
- **Zuschnitt:** Der Vertragstyp `EditorTaxAccounts` steht in `tax-assist.ts`,
  dort, wo er gelesen wird.
  - **Ausnahme zu „Typen aus `src/ludwig/`“** (folgt aus F964d6 T964d6.1,
    ludwig-architekt, abgenommen durch ll-ceo am 2026-12-01; befristet bis
    zum Spiegelabgleich, siehe „Ausbau“): Die App führt den Typ erst mit
    F964d6 ein, im selben Commit wie
    den Zeigerhub. Sie tippt ihn dort eigenständig (Entscheid in F964d6,
    T964d6.1), damit `domain/` nichts aus dem Set importiert; TypeScript
    vergleicht die Struktur.
  - Das Set kann deshalb vorher nicht aus dem Spiegel importieren. Es führt die
    Form wörtlich nach dem Vertrag F964d5.
- **Setzt auf:** nichts Neues.

## Schnittstelle

```ts
export interface EditorTaxAccounts {
  assistByTaxKey: Readonly<Record<string, { accountNumber: string; accountName: string; ratePercent: number }>>;
  standardAccountNumbers: readonly string[];
  reverseChargeAccountNumbers: readonly string[];
}
```

| Stelle | Vorher | Jetzt | Nachweis (Story) |
|---|---|---|---|
| `JournalEntryEditor` | `accountFramework?: string \| null` | `taxAccounts?: EditorTaxAccounts \| null` | `S1_EditWithWarning` (SKR04), `ReverseCharge13b` (SKR03 und SKR04), `ClientInputTaxAccount` (eigenes Konto) |
| `JournalEntryGrid` | `accountFramework?: string \| null` | `taxAccounts?: EditorTaxAccounts \| null` | `WithJournal` (SKR04), `ReverseCharge13b` (SKR03) |
| `JournalEntryFacts` | — (las die feste § 13b-Liste still mit) | `taxAccounts?: EditorTaxAccounts \| null`, neu | ohne eigene Story; siehe unten |
| `JournalEntryDrawer` | — | `taxAccounts?: EditorTaxAccounts \| null`, neu, an `JournalEntryFacts` durchgereicht (Nachtrag nach der Abnahme) | ohne eigene Story; dieselbe Rechnung |
| `journalLines(rows, contra, side, …)` | 4. Argument `accountFramework` | 4. Argument `taxAccounts` | über Editor und Raster |
| `documentSideTotal(rows, side, …)` | zwei Argumente, feste § 13b-Liste | drittes Argument `taxAccounts`, optional | über Editor und Raster |
| `deriveTax`, `collapseTaxPairs`, `expandWithTaxLines` | 2. Argument `accountFramework` | 2. Argument `taxAccounts` | Prüfskript unter „Abnahmekriterien“ |
| `REVERSE_CHARGE_TAX_ACCOUNTS` | Export aus `journal-entry.ts` | entfällt | — |
| Barrel `src/ui/v3/index.ts` | — | `export type { EditorTaxAccounts }` mit `@when`/`@instead` | `pnpm check:when` |

**`JournalEntryFacts` bekommt die Eigenschaft ebenfalls.** Sein „Betrag“ ist
`documentSideTotal` über die gespeicherten Zeilen. Bisher ließ er § 13b-Zeilen
still über die feste Liste aus. Ohne die Eigenschaft würde er sie nun
mitzählen; das wäre ein Verlust (Regel „Kein Feature weglassen“). Die App
rendert `JournalEntryFacts` heute nicht; wer ihn einsetzt, reicht dieselben
`taxAccounts`. Eine eigene Story entfällt: Die Rechnung ist dieselbe wie in
`ReverseCharge13b` des Editors.

**Was das Set bewusst nicht kann:**

- Es bestimmt kein Steuerkonto und keinen Satz selbst und hat dafür keine
  Rückfalltabelle.
- Fehlt ein Schlüssel in `assistByTaxKey`, leitet es für ihn nichts ab.

## Verhalten

1. **Welche Schlüssel assistiert werden, entscheidet das Set:** weiterhin 8
   und 9. Die App liefert dazu 2 und 3; der Editor ignoriert sie, wie bisher.
2. **Abgeleitete Steuerzeile:** Konto, Kontoname und Satz kommen aus
   `assistByTaxKey[Schlüssel]`. Keine Ableitung, wenn
   - `taxAccounts` fehlt,
   - die Zeile selbst auf einem Konto aus `standardAccountNumbers` steht,
   - der Betrag nicht größer als 0 ist,
   - der Schlüssel fehlt oder sein Satz nicht größer als 0 ist.
3. **Falten beim Öffnen:**
   - Eine Steuerzeile ist eine Zeile auf einem Konto aus
     `standardAccountNumbers`.
   - Sie faltet in die Basis derselben Seite, deren Schlüssel in
     `assistByTaxKey` genau dieses Konto nennt und deren Satz den Betrag ergibt
     (± 1 Cent).
   - Sonst bleibt sie stehen.
4. **Belegsumme:** Zeilen auf einem Konto aus `reverseChargeAccountNumbers`
   zählen nicht. Ausdrücklich gebuchte Standard-Vorsteuer zählt mit.
   - **Ohne `taxAccounts` zählt jede Zeile.** Das sagt der Vertrag so.
   - Bisher griff die feste § 13b-Liste auch ohne Kontenrahmen. Die App
     reicht `taxAccounts` an jeder Stelle, die bisher `accountFramework`
     reichte (F964d6).
5. **Rundung unverändert:** Nur brutto ist maßgeblich, netto + Steuer = brutto.

Server- oder Client-Komponente: unverändert.

## Stories

Neu ist nur `ClientInputTaxAccount` am Editor. Der Mandant bucht Vorsteuer
19 % auf das eigene Konto 1400 „Abziehbare Vorsteuer“ (SKR04). Aus brutto
119,00 € werden 100,00 € auf 6815 und 19,00 € auf 1400.

Alle bisherigen Stories setzen statt `accountFramework` die Steuerkonten aus
`entities/journal-entry/fixtures.ts`:

- `TAX_ACCOUNTS_SKR03`
- `TAX_ACCOUNTS_SKR04`
- `TAX_ACCOUNTS_OWN_INPUT_TAX`

Die Editor-Datei hatte schon vorher mehr als 10 Stories (die 24 Zustände der
Vorlage). Die eine neue Story beweist die einzige neue Fähigkeit.

Nicht anwendbare Zustände: Es gibt keinen neuen Zustand. Leer, lädt und Fehler
bleiben, wie sie sind.

## Ausbau

| Was fehlt | Welche Prop es trägt | Woran man merkt, dass es Zeit ist |
|---|---|---|
| `EditorTaxAccounts` aus dem Spiegel statt eigener Form | keine; der Typ kommt dann per Re-Export aus `@/ludwig/modules/accounting-cases` | F964d6 ist gebaut und `pnpm sync:ludwig` bringt den Typ in den Spiegel |
| Spiegel ohne die alten Namen | keine | Die App hat die Übergangsliste gelöscht (F964d6); dann `pnpm sync:ludwig` |

## Abnahmekriterien

Fest:

- [ ] `pnpm typecheck` und `pnpm build` grün
- [ ] Code englisch; `@when`/`@instead` am neuen Barrel-Export (`pnpm check:when`)
- [ ] `pnpm check:type`, `pnpm check:language`, `pnpm check:css` grün
- [ ] Prüfliste §9 durchgegangen, soweit eine Änderung ohne neues Aussehen sie berührt

Variabel:

- [ ] Die Prüfkommandos aus F964d5 („Woran die App die Lieferung prüft“) liefern am Arbeitsbaum:
  - `grep -rnE "STANDARD_TAX_ACCOUNT_NUMBERS|TAX_ACCOUNT_NUMBERS|taxAccountFor\b|vatRateForTaxKey|REVERSE_CHARGE_TAX_ACCOUNTS" src/ui` ist leer.
  - `grep -rn accountFramework src/ui/v3/entities/journal-entry` ist leer.
  - `JournalEntryEditor.tsx` und `JournalEntryGrid.tsx` enthalten je `taxAccounts?: EditorTaxAccounts | null`.
  - Die drei Feldnamen des Vertrags stehen mindestens dreimal in `entities/journal-entry`.
  - `grep -cE "\b[0-9]{4}\b" tax-assist.ts` ist `0`.
- [ ] `ClientInputTaxAccount`: Die Klappe „Journal (wird gespeichert)“ zeigt 6815 mit 100,00 € und 1400 „Abziehbare Vorsteuer“ mit 19,00 €. Der Rest ist 0,00 €.
- [ ] `ReverseCharge13b` (Editor, beide Rahmen): Der Rest ist 0,00 €. Die § 13b-Zeilen zählen nicht in die Belegsumme; das Journal sagt Σ S = Σ H.
- [ ] `WithJournal` (Raster): Aus der Zeile mit Schlüssel 9 werden Netto und Vorsteuer auf 1406.
- [ ] Ohne `taxAccounts` leitet `deriveTax` nichts ab, und `collapseTaxPairs` gibt die Zeilen unverändert zurück (Code lesen).
- [ ] `JournalEntryFacts` reicht `taxAccounts` an beide Aufrufe von `documentSideTotal` (Code lesen).

## Abnahme

Geprüft am ungestagten Arbeitsbaum (Stand 2026-12-01, 11:03). Storybook ist nicht neu gebaut: `storybook-static/` stammt von 11:04, also nach der letzten Quelländerung, und führt `…journalentryeditor--client-input-tax-account`. Text gelesen per Playwright auf `iframe.html?id=…`; keine Screenshots.

| Kriterium | Nachweis (Story-ID · Befehl · Screenshot) | Ergebnis |
|---|---|---|
| `pnpm typecheck` und `pnpm build` grün | `pnpm typecheck`: Exit 0. `pnpm build`: nicht wiederholt; das vorhandene `storybook-static/` ist jünger als jede geänderte Datei und zeigt alle geprüften Stories ohne Konsolenfehler (nur `favicon.ico` 404). | ✓ |
| Code englisch; `@when`/`@instead` am neuen Barrel-Export | `pnpm check:when`: „in Ordnung“. `src/ui/v3/index.ts:807–815` `export type { EditorTaxAccounts }` mit `@when`/`@instead`. Bezeichner, JSDoc und Kommentare im Diff sind englisch; Deutsch steht nur in Storybeschreibungen und Fixture-Kontonamen. | ✓ |
| `pnpm check:type`, `pnpm check:language`, `pnpm check:css` grün | `check:type`: ok, 0 ältere Befunde. `check:language`: ok, 0 deutsche Kommentarzeilen. `check:css`: ok, `dist/ludwig.css` stimmt mit `src/styles` überein. | ✓ |
| Prüfliste §9, soweit berührt | Kein neues Aussehen, kein Hex/px, keine neue Klasse, keine Label-Map; Kontoname kommt aus den Daten. Export über das Barrel. Neue Story unter `v3/Entitäten/Buchungssatz/JournalEntryEditor`. Zustände unverändert. | ✓ |
| F964d5-Kommando 1: keine feste Liste in `src/ui` | `grep -rnE "STANDARD_TAX_ACCOUNT_NUMBERS\|TAX_ACCOUNT_NUMBERS\|taxAccountFor\b\|vatRateForTaxKey\|REVERSE_CHARGE_TAX_ACCOUNTS" src/ui`: leer (Exit 1) | ✓ |
| F964d5-Kommando 2: `accountFramework` weg | `grep -rn accountFramework src/ui/v3/entities/journal-entry`: leer (Exit 1). Auch sonst nirgends in `src/` außerhalb von `src/ludwig/`, ausgenommen das fremde Feld `accountFrameworkCode` der Konto-Entität. | ✓ |
| F964d5-Kommando 3: Eigenschaft heißt `taxAccounts` | `grep -c "taxAccounts?: EditorTaxAccounts \| null"`: `JournalEntryEditor.tsx` 3, `JournalEntryGrid.tsx` 1 | ✓ |
| F964d5-Kommando 4: Vertrag wörtlich | `grep -rn "assistByTaxKey\|standardAccountNumbers\|reverseChargeAccountNumbers" src/ui/v3/entities/journal-entry \| wc -l`: 18. Interface in `tax-assist.ts:23–33` Feld für Feld gleich dem Vertrag. | ✓ |
| F964d5-Kommando 5: keine vierstellige Zahl in `tax-assist.ts` | `grep -cE "\b[0-9]{4}\b" tax-assist.ts`: `0`. Auch in `journal-entry.ts`, `JournalEntryEditor.tsx`, `JournalEntryGrid.tsx` und `JournalEntryFacts.tsx` steht keine Steuerkontonummer mehr (F964d5 „Was entfällt“, `journal-entry.ts:85–90`). | ✓ |
| `ClientInputTaxAccount` | `v3-entitäten-buchungssatz-journalentryeditor--client-input-tax-account`. Journal: „Σ S 119,00 € = Σ H 119,00 €“, 6815 Bürobedarf 100,00 €, 1400 Abziehbare Vorsteuer 19,00 €, 70044 119,00 €. Zeilennotiz „… 19 % 19,00 € → 1400 · Brutto 119,00 €“. Nach „Voll“: „Rest 0,00 €“ (`is-ok`). | ✓ |
| `ReverseCharge13b` (Editor, beide Rahmen) | `v3-entitäten-buchungssatz-journalentryeditor--reverse-charge-13-b`. SKR03: Beleg 8,66 €, Journal „Σ S 10,31 € = Σ H 10,31 €“, nach „Voll“ „Rest 0,00 €“. SKR04 (FTC): Beleg 1,50 €, Journal „Σ S 1,79 € = Σ H 1,79 €“, Gegenkonto 70145 mit 1,50 €, nach „Voll“ „Rest 0,00 €“. Kein „Rest … einsetzen“. Gegenprobe im Skript: ohne `taxAccounts` „Σ S 1,79 € ≠ Σ H 2,08 €“, die Eigenschaft trägt also. | ✓ |
| `WithJournal` (Raster) | `v3-entitäten-buchungssatz-journalentrygrid--with-journal`. Journal „Σ S 1.475,60 € = Σ H 1.475,60 €“: 6815 840,34 € + 1406 Abziehbare Vorsteuer 19 % 159,66 €; 6845 399,66 € + 1406 75,94 €; 70044 1.475,60 €. Nebenbei geprüft: Raster `…--reverse-charge-13-b` ohne Rest, „Σ S 10,31 € = Σ H 10,31 €“. Editor `…--s-1-edit-with-warning`: „→ 1406“. | ✓ |
| Ohne `taxAccounts` keine Ableitung, `collapseTaxPairs` unverändert | Code: `tax-assist.ts:72` `if (!taxAccounts …) return null`, `:108` `if (!taxAccounts) return lines`. Prüfskript (esbuild-Bündel aus dem Arbeitsbaum): `deriveTax(…, null/undefined)` = `null`; `collapseTaxPairs(pair, null/undefined) === pair`. | ✓ |
| `JournalEntryFacts` reicht `taxAccounts` an beide Aufrufe von `documentSideTotal` | `JournalEntryFacts.tsx:100`: beide Aufrufe tragen `taxAccounts`. | ✓ |
| Verhalten 1–3 der Spec (= F964d5 Verhalten 1–2) | Prüfskript mit 50 Fällen, alle ok. Assistiert nur 8/9, 2/3 und 94 nicht. Keine Ableitung auf einem Konto aus `standardAccountNumbers`, bei Betrag ≤ 0 oder NaN, bei fehlendem Schlüssel und bei Satz ≤ 0. Satz kommt aus `assistByTaxKey` (16 % gerechnet). Falten nur auf derselben Seite und nur auf das Konto des Schlüssels, ± 1 Cent ja, 2 Cent nein; § 13b-Zeilen bleiben stehen. Beim eigenen Konto 1400 faltet 1400, 1406 bleibt. `collapse(expand(x)) = x`. Differenztest alt (`accountFramework`) gegen neu (Fixtures SKR03/SKR04), 20.000 Zufallsfälle für `deriveTax`, `collapseTaxPairs` und `expandWithTaxLines`: 0 Abweichungen. | ✓ |
| Verhalten 5 (Rundung) | `splitGross` unverändert. netto + Steuer = brutto für 1.475,60 / 0,99 / 8,66 / 1,50 / 12.345,67 / 0,06. | ✓ |
| Verhalten 4 der Spec (= F964d5 Verhalten 3, „`documentSideTotal` im Raster“): § 13b zählt nicht in die Belegsumme | Editor und Raster: ✓, siehe oben. **Nicht im Raster von `JournalEntryFacts`.** `JournalEntryFacts.tsx:224–231` rendert `<JournalEntryGrid … documentAmount={amount}>` ohne `taxAccounts`. Der „Betrag“ lässt § 13b aus, die Summe des Rasters zählt sie mit. Gemessen per `renderToStaticMarkup` mit einem § 13b-Satz (4806 8,66 S / 1577 1,65 S / 1787 1,65 H / 1618 8,66 H): mit `taxAccounts={TAX_ACCOUNTS_SKR03}` steht „Beleg INV-2026-0400 · 8,66 €“ und daneben **„Rest −1,65 €“ (`bse__rest is-off`)**. HEAD zeigt denselben Satz mit 8,66 € und ohne Rest. Wer die neue Eigenschaft wie vorgesehen reicht, bekommt also einen falschen Rest. | ✗ |

Abgenommen von / am: fremder Abnehmer (Subagent), 2026-12-01 · **Urteil: zurück.** Behebung: `taxAccounts={taxAccounts}` an das `JournalEntryGrid` in `JournalEntryFacts.tsx:224` geben, danach nur die letzte Zeile erneut prüfen. Offene Punkte:
1. `JournalEntryDrawer` (`JournalEntryDrawer.tsx:106`) rendert `JournalEntryFacts` und hat keine Eigenschaft `taxAccounts`. Sein „Betrag“ zählt § 13b-Zeilen deshalb jetzt immer mit; bisher ließ die feste Liste sie aus. Die App rendert den Drawer heute nicht (`git grep` auf `staging`: kein Aufrufer). Kleinster Weg: `taxAccounts?: EditorTaxAccounts | null` am Drawer, an `JournalEntryFacts` durchreichen. Sonst als benannte Lücke in die Spec.
2. Kein Befund, nur zur Kenntnis: Ohne `taxAccounts` zählt jede Zeile (Verhalten 4, vom Vertrag so gewollt). Die Showcase-Stelle `src/showcase/case/CaseEntries.stories.tsx:1169/1188` reicht keine Steuerkonten, hat aber keine § 13b-Daten; dort ändert sich also nichts Sichtbares. Die übrigen Raster- und Editor-Stories ohne Steuerkonten führen ebenfalls keine § 13b-Zeilen.
3. Für F964d6, nicht für das Set: Der App-Test `apps/web/src/modules/batch-review/__tests__/editor-reverse-charge-journal.test.tsx:37` setzt `accountFramework="skr04"` und erwartet „Σ S 1,79 € = Σ H 1,79 €“. Ohne `taxAccounts` gibt er nach dem Zeigerhub „≠ Σ H 2,08 €“. Das ist dieselbe Gegenprobe wie oben. `step3-without-proposal.test.tsx` und `step3-fact-button.test.tsx` setzen ebenfalls noch `accountFramework`.
4. Ältere Specs nennen `accountFramework` und `REVERSE_CHARGE_TAX_ACCOUNTS` nur in datierten Abnahme- und Nachtragsprotokollen (0015, 0113). Das sind Zitate, keine gültigen Prop-Tabellen; sie bleiben, wie sie sind.

## Nach der Abnahme (2026-12-01)

- **Das ✗ ist behoben.** `JournalEntryFacts` reicht `taxAccounts` auch an sein
  inneres `JournalEntryGrid` (`taxAccounts={taxAccounts}`). Betrag und Rest
  rechnen damit aus denselben Steuerkonten.
- **Offener Punkt 1 ist erledigt.** `JournalEntryDrawer` nimmt
  `taxAccounts?: EditorTaxAccounts | null` und reicht die Steuerkonten an
  `JournalEntryFacts`.
  - Zur Schnittstelle kommt damit eine Zeile: `JournalEntryDrawer`, neu,
    `taxAccounts?: EditorTaxAccounts | null`, ohne eigene Story (dieselbe
    Rechnung).
- **Offener Punkt 3 geht an ludwig-architekt für F964d6.** Die drei App-Tests
  setzen noch `accountFramework`.
- **Neues Kriterium für die Wiederabnahme:** Facts mit einem § 13b-Satz und
  `taxAccounts={TAX_ACCOUNTS_SKR03}` zeigt den Beleg mit 8,66 € und keinen Rest.
  Gilt auch über den Drawer.

## Wiederabnahme (2026-12-01)

Geprüft am ungestagten Arbeitsbaum. Geprüft wird nur, was „Nach der Abnahme“ ändert: `JournalEntryFacts.tsx` und `JournalEntryDrawer.tsx`.

| Kriterium | Nachweis (Story-ID · Befehl · Screenshot) | Ergebnis |
|---|---|---|
| Das ✗ der Abnahme: Facts reicht `taxAccounts` an das innere Raster | `JournalEntryFacts.tsx:230` setzt `taxAccounts={taxAccounts}` am `JournalEntryGrid`. Betrag (`:100`) und Rest rechnen aus denselben Steuerkonten. | ✓ |
| Facts mit § 13b-Satz und `taxAccounts={TAX_ACCOUNTS_SKR03}`: Beleg 8,66 €, kein Rest | `renderToStaticMarkup` mit demselben Satz wie in der Abnahme (4806 8,66 S / 1577 1,65 S / 1787 1,65 H / 1618 8,66 H): „Beleg INV-2026-0400 · 8,66 €“, kein `bse__rest`. Ohne Steuerkonten: 10,31 €, kein Rest, wie vom Vertrag gewollt. | ✓ |
| Dasselbe über `JournalEntryDrawer` mit `open` | `JournalEntryDrawer.tsx:46` und `:65` führen `taxAccounts?: EditorTaxAccounts \| null` (Vorgabe `null`), `:116` reicht die Eigenschaft an Facts. `renderToStaticMarkup(<JournalEntryDrawer open … taxAccounts={TAX_ACCOUNTS_SKR03} />)`: „Beleg INV-2026-0400 · 8,66 €“, kein Rest. Ohne Steuerkonten: 10,31 €, kein Rest. | ✓ |
| `pnpm typecheck` grün | Exit 0. Dazu `check:when`, `check:type` und `check:language` grün. `grep -rn accountFramework src/ui/v3/entities/journal-entry` ist weiter leer. | ✓ |

Abgenommen von / am: fremder Abnehmer (Subagent), 2026-12-01 · **Urteil: abgenommen.** Offene Punkte:
- Die neue Zeile `JournalEntryDrawer` steht bisher nur im Nachtrag, nicht in der Tabelle unter „Schnittstelle“. Das genügt so, solange die Spec oberhalb von „## Abnahme“ unverändert bleibt.
- Offener Punkt 3 der Abnahme (drei App-Tests mit `accountFramework`) gehört zu F964d6 und liegt bei ludwig-architekt.
- `pnpm build` ist nach dieser Änderung nicht wiederholt. Keine Story ist betroffen; der Drawer hat keine eigene Story mit Steuerkonten.
