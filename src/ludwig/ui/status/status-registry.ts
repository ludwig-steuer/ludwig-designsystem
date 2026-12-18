/**
 * # Zentrale Status-Registry
 *
 * EINE Quelle für die Darstellung jedes Status in der App: Label, Badge-Farbe
 * (`kind`) und Erklärtext. Wer irgendwo einen Status anzeigt, holt ihn hier —
 * keine lokalen `STATUS_LABEL`/`STATUS_KIND`-Maps, keine Hex-Farben in
 * Feature-Komponenten. Das garantiert, dass derselbe Zustand überall gleich
 * heißt und gleich aussieht.
 *
 * ## Was hier hingehört
 * Achsen, die als **farbiger Status** in der UI auftauchen. Reines Vokabular
 * ohne Statuscharakter (Belegarten, Intervalle, Case-Kinds) bleibt in den
 * Domain-Modulen — das hier ist keine Sammelstelle für alle Label-Maps.
 *
 * ## Wertebereich vs. Darstellung
 * Die Registry ist NICHT die Wertebereich-Quelle. Der Wertebereich lebt im
 * DB-CHECK und (wo vorhanden) im Domain-Enum; hier kommt nur die Darstellung
 * dazu. `__tests__/status-registry.test.ts` prüft, dass beide Seiten
 * deckungsgleich sind — ein neuer Enum-Wert ohne Eintrag hier lässt den Test
 * rot werden.
 *
 * ## Warum nach Achse getrennt und nicht ein flacher Status-Topf
 * Dieselben Strings bedeuten je nach Achse etwas völlig anderes:
 *   `failed`    → Pipeline-Abbruch (beleg) vs. Job endgültig aufgegeben (job)
 *                 vs. HTTP-Trigger kam nicht durch (dispatch)
 *   `queued`    → durable Job wartet (job) vs. Browser-Upload wartet (upload)
 *   `proposed`  → Buchungsvorschlag (buchung) vs. Pipeline-Stufe (beleg_stage)
 *                 vs. Geschäftspartner-Vorschlag (partner)
 *   `pending`   → Beleg wird eingeordnet (document_status) vs. Ablage steht aus
 *                 (document_filing)
 * Ein flacher Lookup würde diese Werte stillschweigend vermischen.
 *
 * ## Sprache
 * **Technischer Name englisch, Anzeige deutsch** (AGENTS.md → Naming). Die
 * Status-*Werte*, die Auslöser der Übergänge und seit F210 auch die
 * *Achsen-Keys* halten sich daran (bis dahin waren 54 von 72 deutsch, weil
 * die Datei sich einmal auf „bewusst und dokumentiert" berufen hatte). Der
 * Registry-Test „Achsen-Schlüssel sind englisch" hält das fest.
 *
 * ## Neue Achse hinzufügen
 * 1. Map mit Block-Kommentar anlegen: DB-Spalte (oder „ephemer"), wer den Wert
 *    schreibt, Übergänge, Fallstricke. Der Kommentar ist der Zweck dieser
 *    Datei — jemand, der den Status in sechs Monaten sieht, muss hier
 *    nachlesen können, was er bedeutet.
 * 2. In `STATUS_REGISTRY` eintragen.
 * 3. Optional Icon in `entity-icons.ts`.
 * 4. Test in `__tests__/status-registry.test.ts` ergänzen, wenn ein
 *    Domain-Enum existiert.
 */
// Relativ statt `@/…`: das Design-System spiegelt diese Datei. Die Domain-
// Datei ist selbst importfrei (F289: die Übergänge stehen dort EINMAL).
import { SOURCE_DOC_STATUS_TRANSITIONS } from "../../modules/source-docs/domain/source-doc-status";
import { CLIENT_LIFECYCLE_TRANSITIONS } from "../../core/accounting/client-lifecycle";
import { TENANT_LIFECYCLE_TRANSITIONS } from "../../core/tenant/tenant-setup";

/**
 * Status-Achsen der App. Namensschema: Entität, bei mehreren Achsen an
 * derselben Entität mit Suffix (`document_status` / `document_stage` / `document_filing`).
 */
export type StatusAxis =
  // — Beleg & Pipeline —
  | "document_status"
  | "document_review_reason"
  | "document_stage"
  | "document_character"
  | "document_done_via"
  | "document_filing"
  | "document_duo_upload"
  | "document_booking"
  | "document_stuck"
  | "file_basket"
  | "file_basket_warning"
  | "document_category"
  | "collection_kind"
  | "document_direction"
  | "job"
  | "upload"
  | "dispatch"
  // — Sachverhalt —
  | "accounting_case"
  | "event_kind"
  | "document_number_mode"
  | "event_booking"
  | "disposition"
  | "clarification_severity"
  | "clarification"
  | "clarification_type"
  | "expectation_maturity"
  | "expectation_kind"
  | "case_account_balance"
  | "review_tab"
  | "review_reason"
  // — Buchung & Export —
  | "journal_entry"
  | "export_batch"
  | "journal_entry_datev_stage"
  | "journal_entry_origin"
  | "confidence"
  | "judge"
  | "export_case"
  | "export_bucket"
  // — Fakten —
  | "fact_certainty"
  | "fact_group"
  | "fact_open_point_reason"
  | "fact_source_kind"
  | "journal_entry_origin_method"
  // — Buchungslauf —
  | "run_outcome"
  | "agent_run_step_outcome"
  | "agent_run_banner"
  | "agent_run_step_end_cause"
  | "agent_run_state"
  | "agent_run_phase"
  | "agent_run_stop_reason"
  | "run_gate"
  // — Stammdaten —
  | "business_partner"
  | "ledger_account"
  | "ledger_account_datev_sync"
  | "ledger_account_type"
  | "clearing_account_type"
  | "user"
  | "user_kind"
  | "staff_role"
  | "role"
  | "booking_cycle"
  | "payment_method"
  | "client_operation"
  | "client_lifecycle"
  | "tenant_lifecycle"
  | "recurring_case_adoption"
  | "token"
  | "rule_mode"
  | "integration"
  | "client_onboarding"
  | "client_onboarding_verdict"
  // — Wissen —
  | "convention"
  | "convention_origin"
  | "product_finding"
  | "product_finding_priority"
  | "product_finding_document_kind"
  // — DATEV-Abgleich —
  | "statement_expectation"
  | "payment_account_standing"
  | "open_item_settlement"
  | "open_item_line_kind"
  | "datev_link"
  | "plausibility"
  | "document_number_source"
  | "bank_match_stage"
  | "mirror_match"
  | "reconciliation_run"
  | "batch_commit"
  | "datev_check"
  // — Betrieb —
  | "actor_kind"
  | "bridge_datev"
  | "duo_sync"
  | "input_tax_fact"
  | "input_tax_rule"
  | "input_tax_verdict"
  | "vat_treatment"
  | "vat_assessment_status"
  | "log_level"
  | "health"
  | "readiness";

/**
 * Die drei Haupt-Entitäten der Datenmodell-Kette (Beleg → Sachverhalt →
 * Buchung). Nur sie haben ein Icon und ein Flow-Modal. Bleibt als eigener
 * Typ erhalten, weil `EntityStatusBadgeButton` genau diese drei bedient.
 */
export type EntityType = "document_status" | "accounting_case" | "journal_entry";

/**
 * Die fünf Farbrollen, die ein Status tragen kann. Hier definiert und nicht
 * importiert: die Registry muss importfrei bleiben, damit das Design-System
 * sie spiegeln kann (`sync-ludwig.sh`, Spec 0080). `Badge` zieht den Typ von
 * hier und führt `BadgeKind` nur noch als Alias weiter.
 *
 * Die Skala kodiert **Kritikalität**, nie Wert oder Vorzeichen (V6):
 * `danger` ist ein Fehler, `warning` eine Warnung, `info` ein Hinweis,
 * `success` ein erreichter Sollzustand, `neutral` eine Feststellung ohne
 * Bewertung.
 */
export type StatusKind = "info" | "success" | "warning" | "danger" | "neutral";

/** Ton des Punkts, der einen Zustand in Listen und Zeilen ohne Wort zeigt (F1047). */
export type StatusDotTone = "info" | "success" | "success_strong" | "danger" | "neutral";

export interface StatusDescriptor {
  /** Anzeigetext. Deutsch, knapp, ohne Satzzeichen. */
  label: string;
  /** Badge-Farbe. Einziger Weg zu Farbe — nie Hex in Komponenten. */
  kind: StatusKind;
  /**
   * Erklärung für den Nutzer (Tooltip / `title`). Beantwortet „was heißt
   * das und was folgt daraus", nicht „wie heißt die Spalte".
   */
  description?: string;
  /**
   * Ton des Punkts, der den Zustand in Listen und Zeilen ohne Wort zeigt (F1047, Owner 2026-12-06). Nur an Achsen, die
   * als Punkt erscheinen; `success_strong` ist das Dunkelgrün für ‚in DATEV‘, eine benannte Ausnahme von A7.
   */
  dot?: StatusDotTone;
}

// ══════════════════════════════════════════════════════════════════════
// BELEG & PIPELINE
// ══════════════════════════════════════════════════════════════════════

/**
 * `client_source_docs.status` — der Belegstatus, EINE State-Machine für jede
 * Belegart (F289, belege.md R14). Wertebereich: DB-CHECK
 * `client_source_docs_status_check`, gespiegelt in `SOURCE_DOC_STATUSES`
 * (`modules/source-docs/domain/source-doc-status.ts`) und
 * `ludwig.shared.source_doc_status.SourceDocStatus`.
 *
 * Schreiber: TS nur über `transitionSourceDoc` (Routing nach der Einordnung,
 * Eingang, Retry, Erledigung, Reopen, Eskalation/Rückgabe, Korb-Freigabe,
 * Job-Endfehler), Python über `begin/finish/fail_extraction` und
 * `revalidated`, dazu die Erledigungs-Trigger (Buchung, Verzicht,
 * Case-Close, Supersede). Der DB-Wächter `zz_guard_source_doc_status` weist
 * jeden Übergang außerhalb der Paarmenge ab.
 *
 * Fallstricke:
 *  - **Zwei Prüfstufen.** Scheitern unsere Verfahren, ist zuerst immer der
 *    Agent dran (`agent_review`); an die Kanzlei (`human_review`) gibt nur der
 *    Agent — oder ein benannter System-Sonderfall (`statement_*`).
 *  - `review_reason` ist gesetzt genau in `agent_review`/`human_review`.
 *  - **Kein Retry an `done`.** Zurück in die Arbeit geht es nur über
 *    `reopened` (done → bookable).
 *  - `processing_stage` (Achse `document_stage`) ist die technische
 *    Unterstufe von `extracting` und der Resume-Anker der Rechnungs-Pipeline.
 */
const DOCUMENT_STATUS: Record<string, StatusDescriptor> = {
  pending: { label: "Wird eingeordnet", kind: "neutral", description: "Der Beleg ist angelegt; die Einordnung läuft oder steht an. Das System ist dran." },
  extracting: { label: "Wird ausgelesen", kind: "info", description: "Die Auslese läuft (Rechnungs-Pipeline oder Zerlegung eines Sammel-PDFs). Das System ist dran." },
  agent_review: { label: "Ludwig prüft", kind: "warning", description: "Unsere Verfahren sind an diesem Beleg gescheitert — Ludwig bessert nach. Woran es hängt, sagt der Prüfgrund." },
  human_review: { label: "Kanzlei prüft", kind: "warning", description: "Ludwig kann den Beleg nicht lösen, oder ein Sonderfall braucht einen Menschen (z. B. das Bankkonto eines Kontoauszugs). Die Kanzlei ist dran." },
  bookable: { label: "Bereit zur Buchung", kind: "info", description: "Fertig verarbeitet — Ludwig ordnet ihn einem Sachverhalt zu und bucht." },
  done: { label: "Erledigt", kind: "success", description: "An diesem Beleg ist nichts mehr zu tun. Wodurch er erledigt wurde, steht daneben." },
  deleted: { label: "Gelöscht", kind: "neutral", description: "Aus der Liste entfernt. Datei und Historie bleiben erhalten." },
};

/**
 * `client_source_docs.review_reason` — woran unsere Verfahren gescheitert
 * sind (F289, belege.md R14). Gesetzt genau dann, wenn der Beleg auf
 * `agent_review` oder `human_review` steht. Wertebereich: DB-CHECK
 * `client_source_docs_review_reason_check`, gespiegelt in
 * `SOURCE_DOC_REVIEW_REASONS`.
 *
 * `statement_account_missing`, `statement_check_failed`, `not_bookkeeping`
 * (F438) und `file_unreadable` (F439) sind die benannten System-Sonderfälle,
 * die direkt an die Kanzlei gehen; alle anderen landen zuerst beim Agenten.
 */
const DOCUMENT_REVIEW_REASON: Record<string, StatusDescriptor> = {
  classification_error: { label: "Einordnung gescheitert", kind: "danger", description: "Der Klassifikator ist gescheitert oder die Datei ist nicht lesbar. Ludwig korrigiert die Belegform oder stößt die Einordnung neu an." },
  unknown_form: { label: "Belegart unbekannt", kind: "warning", description: "Die Verarbeitung erkennt nicht, was das für ein Dokument ist. Ludwig ordnet es ein oder erledigt es mit Grund." },
  unsplit_collection: { label: "Sammel-PDF nicht zerlegt", kind: "warning", description: "Ein Sammel-PDF, das die automatische Zerlegung nicht schneidet. Ludwig zerlegt es in Teilbelege." },
  manual_extraction: { label: "Keine automatische Auslese", kind: "warning", description: "Für diese Belegart gibt es keine automatische Auslese (z. B. Kontoauszug als PDF). Ludwig verarbeitet ihn von Hand." },
  extraction_error: { label: "Auslese abgebrochen", kind: "danger", description: "Die Rechnungs-Pipeline ist abgebrochen (Crash, Timeout, kritischer Befund). Ludwig stößt sie neu an oder trägt die Werte nach." },
  open_findings: { label: "Werte fehlen", kind: "warning", description: "Ausgelesen, aber reparierbare Befunde sind offen (z. B. ein Pflichtfeld). Ludwig trägt die Werte nach — das System prüft dann selbst nach, kein Neustart nötig." },
  job_failed: { label: "Verarbeitung gescheitert", kind: "danger", description: "Der Verarbeitungs-Auftrag ist endgültig gescheitert. Ludwig stößt ihn neu an." },
  processing_stuck: { label: "Verarbeitung hing", kind: "warning", description: "Beim Freigeben des Dateikorbs war der Beleg noch nicht durch. Ludwig bessert nach." },
  statement_account_missing: { label: "Bankkonto fehlt", kind: "warning", description: "Ein Kontoauszug, dessen Bankkonto nicht in der Datei steht. Die Kanzlei wählt das Konto am Beleg." },
  statement_check_failed: { label: "Kontoauszug geht nicht auf", kind: "danger", description: "Die Salden des Kontoauszugs gehen nicht auf. Die Kanzlei entscheidet: neue Datei anfordern, trotzdem importieren oder ablehnen." },
  not_bookkeeping: { label: "Kein Buchhaltungsbeleg", kind: "warning", description: "Laut Einordnung gehört der Beleg nicht in die laufende Buchhaltung (z. B. private Unterlage, Unterlage zur privaten Steuererklärung, Werbung). Die Kanzlei entscheidet: zurück an Ludwig mit Kommentar, private Steuerunterlage, Jahresabschluss-Ablage oder irrelevant." },
  file_unreadable: { label: "Datei nicht lesbar", kind: "danger", description: "Die Datei selbst ist nicht lesbar: beschädigt oder kennwortgeschützt (der genaue Grund steht in der Notiz). Ludwig hat dafür kein Werkzeug. Ausweg: die Datei neu anfordern bzw. das Kennwort entfernen lassen und neu hochladen." },
};

/**
 * `client_source_docs_invoices.processing_stage` — erreichte Pipeline-Stufe,
 * Detail zum Processing-Status. Wertebereich: DB-CHECK aus Migration
 * `20260511100000_creditor_observed_vendor_names.sql`.
 *
 * Schreiber: ausschließlich `invoice_ingest_workflow.py`, jeweils nach der
 * entsprechenden Stufe.
 *
 * Fallstricke:
 *  - **`stage` ist Resume-Anker, nicht nur Anzeige.** Die Resumability-Matrix
 *    des Workflows entscheidet daran, ob ein erneuter Lauf fortsetzt oder als
 *    `skipped_duplicate` abbricht. Ein von Hand gesetzter Wert kann Belege
 *    dauerhaft überspringen lassen.
 *  - Bei Fehlern wird `stage` NICHT zurückgesetzt — ein `failed`-Beleg trägt
 *    die zuletzt erreichte Stufe weiter.
 *  - `proposed` hat seit dem Ausbau des Booking-Steps (2026-07-06) keinen
 *    Schreiber mehr; Buchungsvorschläge entstehen on-demand am Sachverhalt.
 *    Wert bleibt gelistet, damit Altdaten korrekt anzeigen.
 */
const DOCUMENT_STAGE: Record<string, StatusDescriptor> = {
  classified: { label: "Klassifiziert", kind: "neutral", description: "Belegart erkannt (Cheap-Classifier)." },
  // Zwischenstufe des BEDI-Sampling-Light-Passes (Classifier + Preprocessor
  // ohne Interpreter) — Cutoff beim Onboarding. Fehlte hier bis 2026-07-20,
  // wodurch Fortschrittsbalken null erreichte Stufen anzeigten.
  extracted: { label: "Extrahiert", kind: "neutral", description: "Grunddaten ausgelesen (Onboarding-Schnelldurchlauf, ohne Interpretation)." },
  preprocessed: { label: "Vorverarbeitet", kind: "neutral", description: "OCR und Strukturierung durch." },
  interpreted: { label: "Interpretiert", kind: "neutral", description: "Fachliche Bedeutung ermittelt (Rolle, Positionen, Lieferant)." },
  proposed: { label: "Buchungsvorschlag", kind: "neutral", description: "Historische Stufe — Vorschläge entstehen heute am Sachverhalt." },
};

/**
 * `client_file_baskets.state` — der Dateikorb (F280, belege.md R38): die
 * Anlieferungsmenge eines Mandanten zwischen zwei Freigaben. Genau ein offener
 * Korb je Mandant; jeder neue Beleg landet bei Anlage darin (DB-Trigger
 * `assign_open_file_basket`). Wertebereich: DB-CHECK, gespiegelt in
 * `FILE_BASKET_STATE` (`modules/document-inbox/domain/file-basket.ts`).
 *
 * Schreiber: `submitFileBasket` (open → submitted), `tryReleaseFileBasket`
 * (submitted → released, sofort oder im Job `file_basket_release`), der
 * DB-Trigger `complete_file_basket_if_done` (released → completed).
 *
 * Der Korb ist die Anlieferung, der Stapel der Buchungszeitraum — nicht
 * verwechseln mit dem F265-„Korb" im Buchungslauf.
 */
const FILE_BASKET: Record<string, StatusDescriptor> = {
  open: {
    label: "Offen — sammelt",
    kind: "info",
    description:
      "Neue Belege landen in diesem Korb. „Korb verarbeiten\" schickt ihn ab. Der Korb ist die Anlieferung, der Stapel der Buchungszeitraum.",
  },
  submitted: {
    label: "Abgeschickt — wird verarbeitet",
    kind: "info",
    description:
      "Die Anlieferung ist komplett; die Pipeline arbeitet die letzten Belege ab. Danach gehen die Stapel von selbst an Ludwig. Der Korb ist die Anlieferung, der Stapel der Buchungszeitraum.",
  },
  released: {
    label: "Freigegeben — bei Ludwig/der Kanzlei",
    kind: "info",
    description:
      "Die Stapel sind freigegeben. Belege, die dabei nicht fertig waren, bessert Ludwig nach. Der Korb ist die Anlieferung, der Stapel der Buchungszeitraum.",
  },
  completed: {
    label: "Erledigt",
    kind: "success",
    description: "Jeder Beleg dieses Korbs ist erledigt. Der Korb ist die Anlieferung, der Stapel der Buchungszeitraum.",
  },
};

/**
 * Hinweise beim Abschicken eines Dateikorbs (F280) — ephemer, als Snapshot in
 * `client_file_baskets.warnings` (jsonb). Wertebereich:
 * `FILE_BASKET_WARNING_CODE`. Keiner blockiert; der Korb wird trotzdem
 * verarbeitet.
 */
const FILE_BASKET_WARNING: Record<string, StatusDescriptor> = {
  processing_pending: { label: "Noch in Verarbeitung", kind: "warning", description: "Die Pipeline arbeitet noch an diesen Belegen — die Freigabe wartet auf sie." },
  classification_failed: { label: "Einordnung gescheitert", kind: "warning", description: "Die Dokumentart ist nicht erkannt. Ludwig bessert nach." },
  extraction_failed: { label: "Auslesen gescheitert", kind: "warning", description: "Die Extraktion ist abgebrochen. Ludwig bessert nach." },
  review_needed: { label: "Prüfung nötig", kind: "warning", description: "Ausgelesen, aber es fehlt ein Wert — Ludwig ergänzt ihn." },
  awaiting_input: { label: "Angabe fehlt", kind: "warning", description: "Zum Beispiel das Bankkonto eines Kontoauszugs — ohne sie wird nichts importiert." },
  unsplit_collection: { label: "Sammel-PDF nicht zerlegt", kind: "warning", description: "Ein Sammel-PDF hat noch keine Teilbelege." },
  partner_not_found: { label: "Partner unbekannt", kind: "warning", description: "Zum Absender oder Empfänger gibt es noch keinen Geschäftspartner." },
  date_outside_open_batch: { label: "Datum außerhalb des Stapels", kind: "warning", description: "Das Belegdatum liegt nach dem offenen Buchungszeitraum oder vor dessen Wirtschaftsjahr." },
  client_batch_ambiguous: { label: "Zuordnung zum Mandantenstapel offen", kind: "warning", description: "Der Beleg passt zu mehreren Sätzen des Mandantenstapels, oder die Summe geht nicht auf — Ludwig ordnet zu." },
};

/**
 * `client_source_docs.doc_category` — die Belegkategorie (F87). Vierte,
 * orthogonale Achse neben `document_form` / `document_kind` / `doc_direction`.
 * Wertebereich: DB-CHECK `client_source_docs_doc_category_check`, gespiegelt
 * in `DOC_CATEGORIES` (`modules/source-docs/domain/document-form-mapping.ts`)
 * und `ludwig.shared.document_category.DocCategory`.
 *
 * Schreiber: ausschließlich `processSourceDoc` — abgeleitet aus
 * `class_document_form` über die EINE Mapping-Tabelle. Nie vom LLM, nie
 * händisch. Ein Override der Belegform zieht die Kategorie automatisch nach.
 *
 * Sie sagt, was mit dem Beleg als Nächstes passiert:
 *   performance → Rechnungs-Pipeline (sofern die Form ein Rechnungsdokument ist)
 *   payment     → Agent-Bucket (Zahlungsabgleich)
 *   foundation  → Kontext-Zweig (Verträge werden extrahiert)
 *   internal    → Agent-Bucket
 *   report      → sofort erledigt, gar kein Beleg
 *
 * Fallstricke:
 *  - **NULL ist kein Wert dieser Achse, sondern ihr Fehlen**: Auffang
 *    (`other`/`unknown`), Container (`document_collection`) oder noch nicht
 *    klassifiziert. Nie „stilles Raten" — der Beleg geht an den Agenten.
 *  - **`performance` heißt nicht „hat eine Rechnungszeile".** Lieferschein und
 *    Mahnung sind Leistungsbelege ohne Invoice-Subtyp. Wer die Rechnungs-
 *    daten braucht, prüft den Subtyp, nicht die Kategorie.
 *  - `report`-Belege gehen nach der Einordnung auf `bookable`; erledigt
 *    werden sie per `document_transition(to=done)` (F144).
 */
/**
 * `client_source_docs.collection_kind` — der Typ einer **Dokumentgruppe**
 * (F104), gesetzt am Sammeldokument, NULL bei allem anderen.
 *
 * Er ist keine Beschriftung: aus ihm folgt, WIE die Gruppe gebucht wird — ein
 * Sachverhalt am Sammeldokument, je Einzelbeleg eine eigene Buchung, geklammert
 * durch ein Verrechnungskonto (`collectionFamily`). Nur `not_connected` hat
 * kein Verfahren.
 *
 * Schreiber: der `document-simple-classifier` beim Klassifizieren; korrigiert
 * wird über `document_classify`. **Nie vom Agenten gesetzt.**
 *
 * Fallstricke:
 *  - **NULL heißt „kein Sammeldokument"**, nicht „Typ unbekannt". Ein Kind
 *    trägt nie einen Gruppentyp.
 *  - Drei Werte stehen im CHECK, damit der Classifier sie benennen kann, ihr
 *    Sonderverfahren fehlt aber noch (Kassenbericht, Gateway-Auszahlung,
 *    Sammelrechnung). Sie verhalten sich wie `not_connected` — mit sichtbarem
 *    Hinweis, nicht stillschweigend (`COLLECTION_KINDS_WITHOUT_PROCEDURE`).
 *  - `other` gibt es nicht mehr: der Wert heißt `not_connected` (gleiche
 *    Bedeutung, klarerer Name) und wurde beim Anlegen der Spalte migriert.
 *  - Reisekosten sind kein eigener Typ — sie laufen als `expense_report`. Der
 *    Unterschied (Pauschalen, Bewirtung) wirkt am Einzelbeleg, nicht an der
 *    Gruppe.
 */
const COLLECTION_KIND: Record<string, StatusDescriptor> = {
  expense_report: {
    label: "Auslagenabrechnung",
    kind: "info",
    description:
      "Ein Mitarbeiter hat privat verauslagt und rechnet ab. Deckblatt plus die Belege dahinter; gebucht wird jeder Beleg einzeln gegen sein Verrechnungskonto, die Erstattung läuft über dasselbe Konto.",
  },
  credit_card_statement: {
    label: "Kreditkartenabrechnung",
    kind: "info",
    description:
      "Kartenabrechnung plus die Einzelbelege dazu. Gebucht wird jeder Beleg gegen das Kartenkonto; die Lastschrift der Bank gleicht es wieder aus.",
  },
  cash_register_report: {
    label: "Kassenbericht",
    kind: "neutral",
    description:
      "Kassenbericht mit den Bons dazu. Der Gruppentyp ist erkennbar, das eigene Buchungsverfahren dafür noch nicht gebaut — die Belege werden vorerst einzeln behandelt.",
  },
  payment_gateway_payout: {
    label: "Auszahlung Zahlungsdienstleister",
    kind: "neutral",
    description:
      "Eine PayPal-/Stripe-Auszahlung sammelt viele Einzelumsätze. Der Gruppentyp ist erkennbar, das eigene Buchungsverfahren dafür noch nicht gebaut.",
  },
  vendor_collective_invoice: {
    label: "Sammelrechnung",
    kind: "neutral",
    description:
      "Ein Lieferant rechnet mehrere Vorgänge in einem Dokument ab. Klammer ist sein Kreditorenkonto; das eigene Verfahren dafür ist noch nicht gebaut.",
  },
  document_with_annexes: {
    label: "Beleg mit Anlagen",
    kind: "info",
    description:
      "Ein Hauptbeleg plus Nachweise (Lieferschein, Stundenzettel, AGB). Nur der Hauptbeleg wird gebucht, die Anlagen sind Nachweis.",
  },
  not_connected: {
    label: "Unabhängige Belege",
    kind: "neutral",
    description:
      "Ein Stapelscan ohne inneren Zusammenhang. Jeder Beleg bekommt seinen eigenen Sachverhalt, als wäre er einzeln hochgeladen — der einzige Gruppentyp ohne besonderes Verfahren.",
  },
};

const DOCUMENT_CATEGORY: Record<string, StatusDescriptor> = {
  performance: { label: "Leistungsbeleg", kind: "info", description: "Belegt eine Leistung oder Lieferung samt Zahlungsaufforderung oder Gutschrift — Rechnungen, Bons, Lieferscheine, Mahnungen. Grundlage für Aufwand, Ertrag, Forderung, Verbindlichkeit." },
  payment: { label: "Zahlungsbeleg", kind: "info", description: "Belegt den tatsächlichen Geldfluss auf einem Geldkonto — Kontoauszug, Kreditkartenabrechnung, eigener Kassenabschluss. Wird gegen die Einzelbelege abgeglichen, nicht selbst als Rechnung gebucht." },
  foundation: { label: "Nachweisbeleg", kind: "info", description: "Rechts- & Basisbeleg: rechtliche Nachweis- oder Berechnungsgrundlage ohne eigene Rechnungsstellung — Verträge, Bescheide, Versicherungsscheine. Dient oft als Dauerbeleg für wiederkehrende Abbuchungen." },
  internal: { label: "Interner Beleg", kind: "info", description: "Vom Mandanten selbst erstellt, weil es keinen externen Beleg gibt (GoBD-Eigenbelegprinzip) — Eigenbelege, Reisekostenabrechnungen, Lohn-Sammelbelege, Umbuchungen." },
  report: { label: "Auswertung", kind: "neutral", description: "Kein Beleg, sondern ein Bericht über bereits gebuchte Vorgänge (USt-Werteblatt, SuSa, BWA, Kontennachweis). Wird automatisch erledigt — der Inhalt liegt strukturiert im DATEV-Spiegel." },
};

/**
 * `client_source_docs_invoices.doc_direction` — Belegrichtung aus
 * Mandantensicht. Hieß bis F87 `accounting_role`; umbenannt, weil
 * `client_ledger_accounts.accounting_role` (Kontenrolle) etwas völlig anderes
 * bedeutet und die Homonymie regelmäßig für Verwechslungen sorgte (P11/O8).
 *
 * Schreiber: **eine Stelle** — die deterministische Kaskade
 * `InterpretationContextLoader.resolve_doc_direction` im Workflow. Nicht der
 * Classifier (entfernt 2026-05-18, der LLM-Direction-Hint war unzuverlässig).
 *
 * Beweislast liegt allein auf `outbound`: die einzige Frage ist, ob der
 * Mandant den Beleg selbst ausgestellt hat. Lautet die Antwort nicht
 * nachweislich ja, ist es ein Eingangsbeleg.
 *
 * Fallstricke:
 *  - **NULL heißt „nicht anwendbar", nie „unbekannt".** Belege, die keine
 *    Umsatzbelege sind, haben seit F87 gar keine Invoice-Zeile mehr — die
 *    Frage stellt sich dort nicht. `renderDocDirectionLine` gibt dann keine
 *    Zeile aus (lieber nichts als geraten).
 *  - **Konfidenz mitlesen.** `inbound` mit Signal `default_incoming` (0.5) ist
 *    angenommen, nicht belegt — für den Judge ist genau das der Unterschied.
 *  - `internal` steht im CHECK, hat aber heute **keinen Schreiber**: interne
 *    Belege bekommen keinen Invoice-Subtyp. Bewusste Lücke, siehe
 *    `docs/topics/belege.md` R10.
 */
const DOCUMENT_DIRECTION: Record<string, StatusDescriptor> = {
  inbound: { label: "Eingangsrechnung", kind: "info", description: "Der Mandant ist Leistungsempfänger — ein Lieferant stellt ihm etwas in Rechnung. Bucht Aufwand und zieht Vorsteuer." },
  outbound: { label: "Ausgangsrechnung", kind: "info", description: "Der Mandant hat den Beleg selbst ausgestellt — nachgewiesen über eigene USt-IdNr. oder Firmierung. Bucht Erlös und schuldet Umsatzsteuer." },
  internal: { label: "Interner Vorgang", kind: "neutral", description: "Weder Ein- noch Ausgang — ein rein interner Vorgang. Der Werteraum kennt den Wert, vergeben wird er heute noch nicht." },
};

/**
 * `ops_jobs.status` — durable Job-Queue (Postgres als Bus). NOT NULL,
 * Default `queued`. Wertebereich: DB-CHECK aus `20260603120000_ops_jobs.sql`,
 * TS-Typ `JobStatus` in `modules/document-inbox/ui/JobStatusMonitor.tsx`.
 *
 * Schreiber: **Das Web schreibt ausschließlich den Insert (`queued`).** Alle
 * Übergänge macht der Python-Worker (`worker.py`); die RLS-Policy ist bewusst
 * nur `for select`. Ohne laufenden Worker (`make run-worker`) bleibt alles auf
 * `queued` und kein Beleg wird verarbeitet.
 *
 * Übergänge:
 *   queued → running → succeeded                    (terminal)
 *                    → queued    (Retry, +60s)
 *                    → failed    (Versuche erschöpft, terminal)
 *   running → queued|failed      (Reaper, wenn `locked_at` zu alt)
 *   queued  → failed             (unbekannter job_type — SOFORT, ohne Retry)
 *
 * Fallstricke:
 *  - **Job-Erfolg ≠ Beleg-Erfolg.** Der Ingest-Handler wirft nicht; der Job
 *    wird `succeeded`, auch wenn der Beleg intern auf `agent_review` landete.
 *    Diese Achse und `document_status` sind entkoppelt.
 *  - `attempts` zählt beim Claim hoch, nicht beim Fehler — `max_attempts=3`
 *    bedeutet 3 Läufe, nicht 4.
 *  - Der Reaper schreibt beim Requeue eine `error`-Message. Ein Job in
 *    `queued` kann also einen Fehlertext tragen, ohne gescheitert zu sein.
 *  - `failed` ist terminal, blockiert aber nichts: der Dedup-Index greift nur
 *    für `queued|running`, ein erneutes Enqueue funktioniert.
 */
const JOB_STATUS: Record<string, StatusDescriptor> = {
  queued: { label: "Eingereiht", kind: "neutral", description: "Auftrag wartet auf einen freien Verarbeiter." },
  running: { label: "Läuft", kind: "info", description: "Auftrag wird gerade abgearbeitet." },
  succeeded: { label: "Fertig", kind: "success", description: "Auftrag durchgelaufen. Ob der Beleg selbst fehlerfrei ist, zeigt der Beleg-Status." },
  failed: { label: "Fehlgeschlagen", kind: "danger", description: "Auftrag endgültig aufgegeben — alle Wiederholungen sind aufgebraucht." },
};

/**
 * Upload-Phase im Browser. **Ephemer** — reiner React-State
 * (`DocumentInbox.tsx`), überlebt keinen Reload. Keine DB-Spalte.
 *
 * Übergänge: queued → uploading → finalizing → done; aus jedem Schritt
 * heraus → error. Kein Retry, kein Weg aus einem Endzustand heraus.
 *
 * Fallstricke:
 *  - **`done` heißt nur „Datei ist angekommen".** Ob Klassifizierung und
 *    Ingest gestartet sind, steht in einem separaten Warnfeld am Job. Deshalb
 *    hier bewusst „Hochgeladen" statt „Fertig" — sonst liest sich der Zustand
 *    wie „ist verarbeitet".
 *  - Ein Duplikat ist `done`, kein Fehler (SHA-256-Dedupe gegen bestehende
 *    Dateien).
 */
const UPLOAD_PHASE: Record<string, StatusDescriptor> = {
  queued: { label: "Wartet", kind: "neutral", description: "Datei ist eingereiht und wartet auf den Upload." },
  uploading: { label: "Wird übertragen", kind: "info", description: "Datei wird gerade hochgeladen." },
  finalizing: { label: "Wird abgeschlossen", kind: "info", description: "Upload fertig, Eintrag wird angelegt." },
  done: { label: "Hochgeladen", kind: "success", description: "Datei ist angekommen. Die Verarbeitung läuft separat — siehe Beleg-Status." },
  error: { label: "Fehlgeschlagen", kind: "danger", description: "Der Upload ist fehlgeschlagen. Die Datei ist nicht angekommen." },
};

/**
 * Dispatch-Status eines Stapellaufs im Verarbeitungs-Panel. **Ephemer** —
 * React-State (`closing/ui/ProcessingPanel.tsx`), pro Beleg-ID, reload-flüchtig.
 *
 * Der Browser stößt die Verarbeitung an und pollt danach den echten
 * Beleg-Status. Übergänge: queued → starting → running → done | stuck;
 * starting → failed.
 *
 * Fallstricke:
 *  - **`failed` heißt hier „Start misslungen", nicht „Beleg gescheitert".**
 *    Der Beleg steht danach unverändert auf `pending`. Nicht mit
 *    `beleg.failed` verwechseln.
 *  - **`stuck` ist Browser-Ungeduld, kein Abbruch.** Nach 5 Minuten hört der
 *    Browser auf zu warten; serverseitig läuft die Verarbeitung weiter.
 *  - `done` bedeutet nur „nicht mehr pending/in_progress" — das schließt
 *    `failed` und `review_needed` mit ein. Deshalb hier `neutral` statt
 *    `success`: ein gescheiterter Beleg darf nicht grün erscheinen.
 */
const DISPATCH_STATE: Record<string, StatusDescriptor> = {
  queued: { label: "Eingereiht", kind: "neutral", description: "Beleg gehört zum Stapel und wartet auf den Start." },
  starting: { label: "Wird gestartet", kind: "info", description: "Verarbeitung wird angestoßen." },
  running: { label: "Läuft", kind: "info", description: "Verarbeitung läuft — der Browser wartet auf das Ergebnis." },
  done: { label: "Durchgelaufen", kind: "neutral", description: "Verarbeitung beendet. Ob erfolgreich, zeigt der Beleg-Status — auch Fehler landen hier." },
  stuck: { label: "Dauert an", kind: "warning", description: "Nach 5 Minuten ohne Ergebnis hat der Browser aufgehört zu warten. Die Verarbeitung läuft im Hintergrund weiter." },
  failed: { label: "Start-Fehler", kind: "danger", description: "Die Verarbeitung ließ sich nicht anstoßen. Der Beleg ist unverändert und kann neu gestartet werden." },
};

/**
 * `client_source_docs.class_document_kind` — der **Charakter** eines Belegs:
 * ob er eine Leistung berechnet oder eine frühere Rechnung zurücknimmt.
 * Wertebereich `DOCUMENT_KINDS`
 * (`modules/source-docs/domain/document-form-labels.ts`), gleiche Quelle wie
 * das Python-Enum.
 *
 * Vierte und letzte Einordnungs-Achse des Belegs neben `document_category`
 * (was als Nächstes passiert), `document_direction` (ein- oder ausgehend) und
 * `collection_kind` (einzeln oder Sammel-PDF). Sie stand als Einzige nicht in
 * der Registry — die Belegliste zeigte den Wert als Abzeichen ohne Achse
 * (L-37).
 *
 * Fallstricke:
 *  - **`credit_note` und `self_billing` sind nicht dasselbe.** Das eine nimmt
 *    zurück, das andere rechnet ab: bei der Gutschrift nach §14 UStG stellt
 *    der Leistungsempfänger die Rechnung. Vorzeichen und Steuerbehandlung
 *    unterscheiden sich.
 *  - `original` ist mit 83 % der Normalfall und wird in Listen bewusst nicht
 *    gezeigt — der Normalfall ist keine Nachricht.
 */
const DOCUMENT_CHARACTER: Record<string, StatusDescriptor> = {
  original: { label: "Normal-Beleg", kind: "neutral", description: "Berechnet eine Leistung — der Normalfall." },
  credit_note: { label: "Stornogutschrift", kind: "info", description: "Nimmt eine frühere Rechnung ganz oder teilweise zurück." },
  self_billing: { label: "§14-UStG-Gutschrift", kind: "info", description: "Der Leistungsempfänger rechnet ab — keine Rücknahme, sondern eine Rechnung aus der anderen Richtung." },
  refund: { label: "Erstattung", kind: "info", description: "Rückzahlung ohne eigene Leistung." },
  unknown: { label: "Unbekannt", kind: "neutral", description: "Der Klassifikator hat den Charakter nicht bestimmt." },
};

/**
 * Wodurch ein Beleg erledigt wurde — `client_source_docs.done_via` (F289,
 * belege.md R14). Gesetzt genau bei `status='done'`, zusammen mit `done_at`
 * (Trigger-Stempel) und `done_reason` (Freitext, Tooltip daneben).
 * Wertebereich: DB-CHECK `client_source_docs_done_via_check`, gespiegelt in
 * `SOURCE_DOC_DONE_VIA`.
 *
 * Schreiber: `document_transition(to=done)`/`DocCompletionActions` im ⋯-Menü der Belegseite (`manual`), die Trigger
 * (`booking`, `no_booking_required`, `case_closed`, `superseded`), der Import
 * (`import`), die Entscheidung über einen nicht aufgehenden Kontoauszug
 * (`replaced`, `rejected`, F288).
 *
 * Fallstrick: `booking`/`no_booking_required` nimmt der jeweilige Trigger
 * selbst zurück (done → bookable), wenn die Ursache fällt.
 */
const DOCUMENT_DONE_VIA: Record<string, StatusDescriptor> = {
  booking: {
    label: "Gebucht",
    kind: "success",
    description: "Der Beleg ist gebucht — die Buchung hat ihn beim Abschluss mit erledigt.",
  },
  case_closed: {
    label: "Sachverhalt geschlossen",
    kind: "success",
    description:
      "Der Sachverhalt, an dem der Beleg hängt, wurde geschlossen. Der Beleg selbst wurde nicht einzeln abgehakt.",
  },
  import: {
    label: "Über Import erledigt",
    kind: "success",
    description:
      "Der Beleg kam aus DATEV und war dort bereits gebucht — er ist mit dem Import erledigt, ohne eigenen Buchungslauf.",
  },
  superseded: {
    label: "Ersetzt",
    kind: "neutral",
    description:
      "Ein neuer Beleg hat diesen abgelöst (Korrektur, zweiter Scan). Ersetzt heißt nicht gelöscht: Datei und Historie bleiben, gebucht wird der Nachfolger.",
  },
  manual: {
    label: "Von Hand erledigt",
    kind: "success",
    description:
      "Jemand aus der Kanzlei hat den Beleg abgehakt. Der Grund steht als Freitext daneben.",
  },
  no_booking_required: {
    label: "Keine Buchung nötig",
    kind: "success",
    description:
      "Der Beleg wird nicht gebucht — Auswertung, Doppel oder ein Dokument ohne Geldfluss. Er ist damit fertig, nicht übersprungen.",
  },
  replaced: {
    label: "Neue Datei angefordert",
    kind: "neutral",
    description:
      "Ein Kontoauszug, dessen Prüfkette nicht aufging: die Kanzlei hat eine neue Datei angefordert. Nichts wurde importiert; die korrigierte Datei kommt als eigener Beleg.",
  },
  rejected: {
    label: "Abgelehnt",
    kind: "neutral",
    description:
      "Ein Kontoauszug, dessen Prüfkette nicht aufging, wurde von der Kanzlei abgelehnt. Nichts wurde importiert; der Grund steht daneben.",
  },
};

/**
 * DUO-Ablage eines Belegs (F216) — abgeleitet aus `client_source_docs.filed_at`
 * und `filing_failed_at`: `filed_at` gesetzt → `filed`, sonst
 * `filing_failed_at` gesetzt → `failed`, sonst `pending`.
 *
 * Schreiber: ausschließlich das DUO-Sync-Werkzeug über
 * `POST /api/intake/v2/clients/{id}/filing-results`. Ludwig legt nichts
 * selbst ab; die Achse zeigt, was das Werkzeug gemeldet hat.
 *
 * Fallstricke:
 *  - Die Achse hat nur Sinn, wenn der Beleg einen Stapel trägt
 *    (`export_batch_id`) UND der Stapel quittiert ist (`filing_path`
 *    eingefroren). Davor steht „Ablage steht aus" — das ist kein Fehler.
 *  - `failed` ist nicht endgültig: der Beleg bleibt in der Queue, das
 *    Werkzeug versucht es beim nächsten Lauf erneut. `filed` dagegen bleibt
 *    auch nach einem späteren `failed`.
 *  - Farben nach A7: `failed` = Fehler, `pending` = Hinweis, `filed` = neutral
 *    (ein abgelegter Beleg verlangt nichts mehr).
 */
const DOCUMENT_FILING: Record<string, StatusDescriptor> = {
  pending: {
    label: "Ablage steht aus",
    kind: "info",
    description:
      "Der Beleg wartet darauf, dass das DUO-Werkzeug ihn nach dem DATEV-Push in Unternehmen Online einsortiert.",
  },
  filed: {
    label: "In DUO abgelegt",
    kind: "neutral",
    description: "Das DUO-Werkzeug hat den Beleg an seinem Ablageort abgelegt — oder gemeldet, dass er dort schon liegt.",
  },
  failed: {
    label: "Ablage gescheitert",
    kind: "danger",
    description:
      "Der letzte Ablage-Versuch des DUO-Werkzeugs ist gescheitert; die Meldung steht daneben. Der Beleg bleibt in der Warteschlange.",
  },
};

/**
 * Upload nach DUO (F547) — abgeleitet (`documentDuoUploadState`) aus
 * `client_source_docs.ludwig_bedi_guid`, `datev_ref_*`, `duo_uploaded_at` und
 * `duo_upload_failed_at`. `null` = für diesen Beleg ist kein Upload vorgesehen.
 *
 * Schreiber: die Vergabe (Trigger `issue_ludwig_bedi_guid` beim ersten
 * Buchungssatz eines Belegs ohne DATEV-Referenz) und das DUO-Werkzeug über
 * `POST /api/intake/v2/clients/{id}/duo-upload-results`.
 *
 * Fallstricke:
 *  - `failed` ist nicht endgültig: der Beleg bleibt in der Upload-Queue, das
 *    Werkzeug versucht es beim nächsten Lauf unter derselben GUID erneut.
 *  - Ersetzt ein anderer Weg die datev_ref (PATCH, Agent, Bridge), fällt der
 *    Beleg aus der Achse — er liegt nicht mehr unter Ludwigs GUID.
 *  - Farben nach A7: `failed` = Fehler, `pending` = Hinweis, `uploaded` = neutral.
 */
const DOCUMENT_DUO_UPLOAD: Record<string, StatusDescriptor> = {
  pending: {
    label: "Upload nach DUO steht aus",
    kind: "info",
    description:
      "Ludwig hat dem Beleg eine BEDI-ID gegeben; das DUO-Werkzeug lädt ihn beim nächsten Lauf in den Posteingang von DUO.",
  },
  uploaded: {
    label: "In DUO",
    kind: "neutral",
    description: "Das DUO-Werkzeug hat den Beleg unter der BEDI-ID von Ludwig nach DUO hochgeladen.",
  },
  failed: {
    label: "Upload gescheitert",
    kind: "danger",
    description:
      "Der letzte Upload-Versuch des DUO-Werkzeugs ist gescheitert; die Meldung steht daneben. Der Beleg bleibt in der Warteschlange.",
  },
};

/**
 * Hängt am Beleg ein lebender Buchungssatz? — **berechnet**, keine Spalte
 * (F236). `booked`, wenn ein Satz mit `status <> 'reversed'` am Beleg hängt,
 * über sein Ereignis oder über `journal_entry.source_doc_id` (F163); sonst
 * `unbooked`, wenn der Beleg `done` ist; sonst `open`. Das ist das
 * Prädikat von `listUnbookedDocuments`, nur dreiwertig. Schreiber: keiner —
 * der Wert folgt aus Buchung und Erledigung.
 *
 * Fallstrick: nicht `document_done_via`. Die spiegelt `done_via`, den
 * Weg der Erledigung; ein erledigter Beleg kann ohne Buchung sein.
 */
const DOCUMENT_BOOKING: Record<string, StatusDescriptor> = {
  booked: {
    label: "gebucht",
    kind: "neutral",
    description: "Am Beleg hängt ein Buchungssatz, der nicht storniert ist — Vorschlag oder freigegeben.",
  },
  unbooked: {
    label: "ohne Buchung",
    kind: "warning",
    description:
      "Der Beleg ist erledigt, ohne dass ein Buchungssatz an ihm hängt — Ludwig oder die Kanzlei hat entschieden, ihn nicht zu buchen. Die Begründung steht am Beleg.",
  },
  open: {
    label: "offen",
    kind: "info",
    description: "Der Beleg ist noch nicht erledigt und trägt keinen Buchungssatz — er ist noch in Arbeit.",
  },
};

/**
 * Warum ein Beleg in der Hänger-Liste steht — **berechnet, ephemer** aus
 * zwei Angaben: ob es eine Invoice-Zeile gibt (`hasInvoiceRow`) und ob die
 * Liste die noch laufenden oder die steckengebliebenen zeigt.
 *
 * Die Achse trägt beide Sichten, weil es dieselbe Frage ist: wie weit ist der
 * Beleg gekommen. Der Unterschied ist nur, ob man ihn noch erwartet.
 *
 * Fallstrick: `datum_fehlt` heißt, die Extraktion lief — sie hat nur kein
 * Belegdatum gefunden. Das ist ein fachlicher Mangel, kein technischer
 * Abbruch, und deshalb `warning` und nicht `danger`.
 */
const DOCUMENT_STUCK: Record<string, StatusDescriptor> = {
  wird_klassifiziert: { label: "wird klassifiziert", kind: "info", description: "Der Beleg wird gerade klassifiziert — es gibt noch keine Invoice-Zeile." },
  wird_extrahiert: { label: "wird extrahiert", kind: "info", description: "Die Grunddaten werden gerade extrahiert." },
  nicht_extrahiert: { label: "nicht extrahiert", kind: "danger", description: "Keine Extraktion vorhanden — es gibt keine Invoice-Zeile." },
  datum_fehlt: { label: "Datum fehlt", kind: "warning", description: "Extrahiert, aber ohne Belegdatum. Fachlicher Mangel, kein technischer Abbruch." },
};

// ══════════════════════════════════════════════════════════════════════
// SACHVERHALT
// ══════════════════════════════════════════════════════════════════════

/**
 * `client_accounting_case.lifecycle_status` — fachliche Reviewer-Achse.
 * Nullable (NULL = Case noch in Pipeline-Bearbeitung; alle Filter müssen das
 * behandeln). Wertebereich: `CASE_LIFECYCLE`
 * (`modules/accounting-cases/domain/case.ts`), DB-CHECK zuletzt in
 * `20260721130000_case_waiting_for_documents.sql`.
 *
 * Schreiber: Reviewer-Klick (`journal-entry-review-core.ts`, `case-acceptance-core.ts`),
 * MCP-Agent (`clarification_raise`, `expectation_create`, `case_merge`) und die
 * eine Neuberechnung `recomputeCaseLifecycle` (`expectation-core.ts`) nach
 * jeder Änderung an Klärungen oder Erwartungen.
 *
 * Fallstricke:
 *  - **`needs_clarification` sticht `waiting_for_documents`.** Wer eine echte
 *    Rückfrage offen hat, zeigt das — auch wenn zusätzlich Unterlagen fehlen.
 *  - `waiting_for_documents` wird seit F125 aus der **Erwartung** abgeleitet
 *    (`client_accounting_case_expectation`, kind=document), nicht mehr aus
 *    einer Klärung: fehlender Beleg ist keine Frage.
 *  - Der Übergang in ein `closed_*` löst einen Trigger aus, der die
 *    zugehörigen Quelldokumente auf „erledigt" stempelt. **Ein Wieder-Öffnen
 *    nimmt das nicht zurück** (bewusster Verzicht).
 *  - `closed_at` wird nicht von allen Schreibern mitgesetzt — für „wann
 *    geschlossen" ist die Spalte nicht verlässlich.
 *  - Legacy-Werte (`pending_review`/`accepted`/`rejected`/`archived`) sind
 *    seit `20260705113000` weg. Alter Code, der darauf filtert, matcht still
 *    nichts.
 */
const ACCOUNTING_CASE_LIFECYCLE: Record<string, StatusDescriptor> = {
  // Pseudowert, KEIN DB-Wert: der Sachverhalt existiert noch nicht, weil der
  // Beleg noch in der Pipeline steckt (`lifecycle_status IS NULL`). Kommt aus
  // dem Dashboard-KPI `countInPipeline` (`dashboard-queries.ts`) und wird dort
  // in derselben Zeile wie die echten Lifecycle-Werte gerendert. Nicht in
  // `CASE_LIFECYCLE` aufnehmen — die Achse bleibt der DB-Wertebereich.
  in_pipeline: { label: "In Bearbeitung", kind: "neutral", description: "Der Beleg steckt noch in der Verarbeitung — es gibt noch nichts zu prüfen." },
  open: { label: "Zur Prüfung", kind: "info", description: "Sachverhalt liegt vor und wartet auf eine Entscheidung." },
  needs_clarification: { label: "Klärung offen", kind: "warning", description: "Eine Rückfrage muss beantwortet werden, bevor gebucht werden kann." },
  waiting_for_documents: { label: "Wartet auf Unterlagen", kind: "neutral", description: "Es fehlt eine Unterlage. Welche, bis wann und wer sie besorgt, steht an der Beleg-Erwartung des Sachverhalts." },
  closed_accepted: { label: "Verbucht", kind: "success", description: "Vorschlag angenommen und abgeschlossen." },
  // Pseudowert, KEIN DB-Wert (P18): `closed_accepted` ohne angenommenen Satz —
  // jedes Ereignis wurde begründet ohne Buchung erledigt. Abgeleitet an der
  // Anzeigestelle (`caseLifecycleDisplayStatus`), keine eigene Achse.
  closed_without_booking: { label: "Erledigt ohne Buchung", kind: "success", description: "Abgeschlossen, ohne dass eine Buchung entstand: jedes Ereignis wurde begründet als „keine Buchung nötig“ erledigt." },
  closed_rejected: { label: "Abgelehnt", kind: "neutral", description: "Vorschlag abgelehnt, Sachverhalt abgeschlossen." },
  closed_superseded: { label: "Veraltet", kind: "neutral", description: "Durch einen anderen Sachverhalt ersetzt (z.B. beim Zusammenführen)." },
};

/**
 * `client_accounting_case.document_number_mode` (F100) — wie viele
 * Belegnummern erwartet dieser Vorgang?
 *
 * Wertebereich: `CASE_DOCUMENT_NUMBER_MODES`
 * (`modules/accounting-cases/domain/case.ts`), DB-CHECK in
 * `20260823110000_case_document_number_mode.sql`.
 *
 * Schreiber: die elf TS-Anlagepfade über `accountingCaseInsert` (Pflichtfeld,
 * kein Default) und die Umstufung (`setCaseDocumentNumberMode`, MCP
 * `case_update` bzw. die Sachverhaltsansicht).
 *
 * Warum hier und nicht bei `CASE_KIND_LABEL`: die Achse hat Übergänge
 * (single → multiple, begründungspflichtig) und braucht einen
 * Legenden-Dialog — genau wofür die Registry da ist. Der
 * Deckungsgleichheits-Test gegen den DB-CHECK kommt damit gratis mit.
 *
 * Fallstricke:
 *  - `single` heißt EINE Nummer über den ganzen Vorgang, nicht „ein Beleg":
 *    Anlagen und Korrekturbelege mit derselben Nummer sind erlaubt.
 *  - Zwei SCHREIBWEISEN derselben Nummer sind auch bei `single` normal
 *    (`2024/07` vs. `2024-07`) — welche gilt, entscheidet
 *    `case_update(decided_document_number)`, nicht der Modus.
 *  - Bestandsfälle wurden auf `single`/`multiple` zurückgesetzt;
 *    `per_period` entsteht nur vorwärts.
 */
const DOCUMENT_NUMBER_MODE: Record<string, StatusDescriptor> = {
  single: { label: "Eine Belegnummer", kind: "info", description: "Genau EINE Nummer über den ganzen Vorgang — Einzelrechnung oder Dauersachverhalt mit Dauerrechnung. Ein zweiter Beleg mit abweichender Nummer wird abgelehnt." },
  per_period: { label: "Je Periode eine", kind: "info", description: "Dauersachverhalt ohne Dauerrechnung: jede Periode bringt eine eigene Rechnung mit eigener Nummer. Jede Zahlung braucht die entschiedene Nummer ihrer Periode." },
  multiple: { label: "Mehrere Belegnummern", kind: "warning", description: "Sammelzahlung oder OPOS-Pool — mehrere Nummern nebeneinander, Ziel ist der Split in Einzelsachverhalte. Beim Mandantenstapel (Art „Mandantenstapel“) ist das der Dauerzustand: die Sätze sind fertig gebucht, es wird nicht gesplittet." },
  none: { label: "Ohne Beleg", kind: "neutral", description: "Umbuchung oder reine Korrektur — kein Beleg, keine Nummer. Ludwig vergibt beim Buchen ein synthetisches Belegfeld; das ist hier richtig, nicht auffällig." },
};

/**
 * Buchungs-Zustand eines **Ereignisses** (`client_accounting_event`) —
 * **rein abgeleitet**, es gibt bewusst keine Status-Spalte am Event.
 *
 * Ableitungsregel (in dieser Reihenfolge, `deriveEventBookingState`):
 * `superseded_by_event_id` gesetzt → `superseded`; `no_booking_required_reason`
 * gesetzt → `no_booking_required`; jüngster journal_entry in
 * (proposed|accepted|posted) → dessen Status; sonst → `open`.
 *
 * ## Warum eine eigene Achse neben `accounting_case` und `journal_entry`
 * Ein Sachverhalt kann mehrere Ereignisse tragen (Beleg UND Zahlung), und
 * im Buchungsstil `creditor` braucht **jedes** seinen eigenen Satz. Der
 * Sachverhalts-Status sagt deshalb nichts darüber, ob eine bestimmte Zahlung
 * gebucht ist — steht derselbe Sachverhalt zweimal im Kontoauszug, ist unter
 * Umständen nur eine der beiden Zahlungen verbucht. Wo eine Zeile ein
 * Ereignis IST (Kontoauszug, Timeline), gehört diese Achse hin, nicht
 * `accounting_case`.
 *
 * Von `journal_entry` unterscheidet sie sich am unteren Ende: dort gibt es kein
 * „es existiert noch gar kein Satz", genau der Zustand ist hier der wichtige.
 *
 * Fallstrick: **`open` heißt fehlende Arbeit, nicht „in Ordnung".** Wer
 * absichtlich nicht bucht (Vertrag, Steuerbescheid), setzt
 * `no_booking_required_reason` — sonst zählt das Ereignis dauerhaft als
 * unvollständig (Gate 3f, `unbooked_events` im Lauf-Abschluss).
 */
const EVENT_BOOKING: Record<string, StatusDescriptor> = {
  open: {
    label: "Buchung fehlt",
    kind: "warning",
    description:
      "Für dieses Ereignis liegt Evidenz vor (Beleg oder Bank-Transaktion), aber es gibt noch keinen Buchungssatz.",
  },
  proposed: {
    label: "Vorschlag",
    kind: "info",
    description: "Buchung vorgeschlagen — wartet auf Freigabe, geht so noch nicht nach DATEV.",
  },
  accepted: {
    label: "Freigegeben",
    kind: "success",
    description: "Freigegeben und bereit für den DATEV-Export.",
  },
  posted: {
    label: "Gebucht",
    kind: "success",
    description: "In DATEV festgeschrieben — nur noch stornierbar.",
  },
  no_booking_required: {
    label: "Keine Buchung nötig",
    kind: "neutral",
    description:
      "Für dieses Ereignis entsteht absichtlich keine Buchung. Die hinterlegte Begründung steht am Ereignis.",
  },
  superseded: {
    label: "Ersetzt",
    kind: "neutral",
    description: "Durch ein neueres Ereignis abgelöst (Korrekturbeleg/Doublette).",
  },
  blocked: {
    label: "Benötigt Antwort",
    kind: "warning",
    description: "Eine Rückfrage muss beantwortet werden, bevor hier gebucht werden kann.",
  },
  planned: {
    label: "Geplant",
    kind: "neutral",
    description: "Aus einer Wiederkehr-Regel vorausgeplant — die Evidenz steht noch aus.",
  },
};

/**
 * `client_accounting_case.disposition` — Zuständigkeits-Achse des agentic
 * booking loop: wer ist am Zug? Nullable. Orthogonal zum Lifecycle:
 * ein Sachverhalt kann gleichzeitig `open` und beim Mandanten liegen.
 * Wertebereich: `CASE_DISPOSITION` (`domain/case.ts`), DB-CHECK inline in
 * `20260701120000_agentic_booking_loop.sql`.
 *
 * NULL heißt „in Pipeline-Bearbeitung ODER abgeschlossen" — also nicht
 * „niemand zuständig", sondern „keine Warteschlange".
 *
 * Schreiber: MCP-Agent (Rückfrage → Zielgruppe), Mensch über die
 * Routing-Aktion, Neuberechnung nach beantworteter Klärung. Geschrieben werden
 * seit F128 nur noch `agent` und `accounting` (`CASE_DISPOSITION_WRITABLE`):
 * `client` bleibt als Spaltenwert zulässig, entsteht aber nicht mehr — auch
 * eine Beleg-Erwartung gibt den Sachverhalt nicht mehr ab.
 *
 * Fallstrick: **Nur der Accept-Pfad räumt `disposition` beim Schließen auf.**
 * Der Bulk-Abschluss tut es nicht — geschlossene Sachverhalte können mit
 * gesetzter Zuständigkeit zurückbleiben. Queue-Queries müssen deshalb IMMER
 * zusätzlich auf „nicht abgeschlossen" filtern, sonst tauchen Karteileichen
 * in der Arbeitsliste auf.
 */
const DISPOSITION: Record<string, StatusDescriptor> = {
  agent: { label: "Ludwig", kind: "info", description: "Ludwig ist am Zug und arbeitet den Sachverhalt auf." },
  accounting: { label: "Kanzlei", kind: "warning", description: "Die Kanzlei ist am Zug — hier wartet Arbeit." },
  client: { label: "Mandant", kind: "neutral", description: "Der Mandant ist am Zug (Rückfrage oder fehlende Unterlage) — derzeit stillgelegt: kein Portal-Betrieb; Fälle liegen bei Ludwig oder der Kanzlei." },
};

/**
 * `client_accounting_case_clarification.severity` — blockiert die Rückfrage
 * die Buchung? NOT NULL. Wertebereich: DB-CHECK in
 * `20260527140000_accounting_data_model.sql`; TS existiert nur als inline
 * `z.enum` an zwei Stellen (kein Domain-Enum).
 *
 * „Beantwortet" ist KEIN eigener Status: offen = `answered_at IS NULL`.
 * Ein zweites Beantworten wirft (Idempotenz-Guard).
 */
/**
 * Zustand einer Klärungsfrage (F105) — **berechnet** aus `answered_at` und
 * `deferred_until` (`clarificationState` in `domain/case.ts`).
 *
 * Nicht zu verwechseln mit der Achse `clarification_severity`: die sagt, ob eine Frage die
 * Buchung blockiert (required/optional), diese sagt, wo die Frage steht.
 *
 * Fallstricke:
 *  - `deferred` ist KEIN sanftes „erledigt". Die Frage kommt am
 *    Wiedervorlage-Tag von selbst zurück, und beim Schließen eines
 *    Sachverhalts zählt sie wie offen (R-C) — sonst liefe die Wiedervorlage
 *    hinter einem geschlossenen Fall ins Leere.
 *  - Sie endet auch vorzeitig: wartet die Frage auf eine Gegenfrage
 *    (`deferred_by_clarification_id`), macht deren Antwort sie sofort wieder
 *    offen. Der Termin ist dann nur Sicherheitsnetz.
 *  - Ab der dritten Verschiebung darf nur noch ein Mensch verschieben.
 */
const CLARIFICATION_STATUS: Record<string, StatusDescriptor> = {
  open: { label: "Offen", kind: "info", description: "Wartet auf eine Antwort und steht auf der Arbeitsliste." },
  deferred: { label: "Zurückgestellt", kind: "neutral", description: "Bewusst nicht jetzt dran — kommt am Wiedervorlage-Tag von selbst zurück. Nicht erledigt." },
  answered: { label: "Beantwortet", kind: "success", description: "Beantwortet oder anderweitig geklärt." },
};

/**
 * `client_accounting_case_clarification.type` — welche Sorte Eintrag in der
 * Historie des Sachverhalts steht. NOT NULL, Default `question`. Wertebereich:
 * DB-CHECK `client_accounting_case_clarification_type_check`, Domain-Enum
 * `CLARIFICATION_TYPES`.
 *
 * Fallstrick: „offen" heißt seitdem `answered_at is null` UND
 * `type='question'`. Die Bedingung wohnt an genau einer Stelle
 * (`core/db/clarification-open.ts`) — wer sie in einer Query selbst schreibt,
 * zählt Notizen als offene Fragen.
 */
const CLARIFICATION_TYPE: Record<string, StatusDescriptor> = {
  question: { label: "Frage", kind: "info", description: "Erwartet eine Reaktion. Steht auf der Arbeitsliste, solange sie unbeantwortet und nicht zurückgestellt ist." },
  comment: { label: "Notiz", kind: "neutral", description: "Notiz: Kontext ohne Aktion — Merkposten, Begründung, Zwischenstand. Blockiert nichts und wird nie beantwortet." },
};

const CLARIFICATION_SEVERITY: Record<string, StatusDescriptor> = {
  required: { label: "Blockierend", kind: "warning", description: "Muss beantwortet werden, bevor gebucht werden kann." },
  optional: { label: "Optional", kind: "neutral", description: "Hilfreich, aber die Buchung kann auch ohne Antwort erfolgen." },
};

/**
 * Reife einer Erwartung (`client_accounting_case_expectation`, W2a) — wie
 * lange wird schon gewartet? **Berechnet, nicht gespeichert**: `due_date`
 * gegen heute, dazu `escalation_level` und `resolved_at`
 * (`expectationMaturity` in `domain/case.ts`).
 *
 * Genau diese Achse fehlte vor W2a, und ihr Fehlen war der Befund: eine
 * Beleg-Nachforderung war am ersten Tag so dringend wie im dritten Monat
 * (`sachverhalt-offen.md` P4).
 *
 * Fallstricke:
 *  - `escalated` ist LUDWIGS Reife, nicht die DATEV-Mahnstufe. Das Mahnwesen
 *    führt DATEV (205 Mahnstufen, alle auf Debitoren); hier wird nur gelesen.
 *    Eine zweite Wahrheit wäre ab Tag eins widersprüchlich.
 *  - Eskaliert heißt: ein Vorbereitungslauf hat hochgestuft ODER die Frist ist
 *    seit 30 Kalendertagen verstrichen (`EXPECTATION_ESCALATION_DAYS`, F318).
 *    Die gespeicherte Stufe zählt weiter Läufe.
 *  - `pending` entlastet das Buch-Gate, `due` und `escalated` nicht mehr.
 */
const EXPECTATION_MATURITY: Record<string, StatusDescriptor> = {
  pending: { label: "Läuft", kind: "neutral", description: "Die Frist läuft noch — normaler Lauf der Dinge, keine Arbeit." },
  due: { label: "Fällig", kind: "warning", description: "Die Frist ist verstrichen. Der Sachverhalt zählt wieder als offene Arbeit." },
  escalated: { label: "Eskaliert", kind: "danger", description: "Seit 30 Tagen oder länger überfällig — oder von einem Vorbereitungslauf hochgestuft." },
  resolved: { label: "Erledigt", kind: "success", description: "Durch ein Ereignis aufgelöst: der Beleg kam an bzw. die Zahlung ging ein." },
};

/**
 * Was ein Konto im Sachverhalt tun muss (F257) — Reiter Plausibilität, Karte
 * „Saldo & Konten". **Berechnet, nicht gespeichert**: gate/stay-Einstufung
 * des Kontos und sein Saldo im Fall (`caseAccountBalance` in `domain/case.ts`).
 *
 * Fallstrick: die gate/stay-Einstufung ist heuristisch, bis
 * `client_ledger_accounts.role` bzw. das SKR-Mapping steht
 * (`domain/overview-vm.ts`, bewusste Lücken).
 */
const CASE_ACCOUNT_BALANCE: Record<string, StatusDescriptor> = {
  must_clear: { label: "Muss auf 0", kind: "warning", description: "Bestands- oder Durchlaufkonto mit Saldo — der Sachverhalt schließt erst, wenn es auf 0 steht." },
  cleared: { label: "Auf 0", kind: "success", description: "Bestands- oder Durchlaufkonto, das im Fall aufgeht." },
  stays: { label: "Bleibt", kind: "neutral", description: "Erfolgs- oder Geldkonto — sein Saldo bleibt stehen und muss nicht aufgehen." },
};

/**
 * `client_accounting_case_expectation.kind` — worauf gewartet wird. NOT NULL.
 * Wertebereich: DB-CHECK `client_accounting_case_expectation_kind_check`,
 * Domain-Enum `EXPECTATION_KINDS`.
 *
 * Beide Richtungen wohnen bewusst in derselben Tabelle: erwarteter Beleg und
 * erwartete Zahlung sind dieselbe Liste, nur andersherum — und genau diese
 * Liste braucht der Kontoauszugs-Abgleich zum Matching.
 */
const EXPECTATION_KIND: Record<string, StatusDescriptor> = {
  document: { label: "Beleg fehlt", kind: "warning", description: "Zu diesem Sachverhalt fehlt noch ein Beleg." },
  payment: { label: "Zahlung offen", kind: "info", description: "Die Buchung steht, die Zahlung ist noch nicht eingegangen bzw. geleistet." },
};

/**
 * Reiter der Abnahme nach Prüfbedarf (F232) — **rein abgeleitet**, keine
 * DB-Spalte, kein LLM (`domain/review-score.ts`). Summiert Tragweite,
 * Judge-Urteil samt Konfidenz (nur wo ein Judge erwartet wird), den
 * schlechtesten Prüfpunkt und die Präzedenz zu einem Score; ab der Schwelle
 * (`REVIEW_SCORING.threshold`) „Bitte anschauen". Auf Sachverhalts-Ebene gilt
 * der höchste Score seiner Sätze.
 *
 * Fallstrick: **bewusst nicht gejudgt ist nicht ungeprüft.** Ein Regel-Satz
 * hat nie ein Verdikt und zählt dafür nichts; ein Agent-Vorschlag ohne
 * Verdikt dagegen schon. Ein importierter Mandantenstapel
 * (`origin='client_import'`) bekommt den eigenen Reiter.
 */
/**
 * Prüfgrund (F355/F357) — der stärkste Grund aus dem Prüfbedarf-Score als ein
 * Wort in der Zeile; Codes und Rangfolge `REVIEW_REASON_CODES`
 * (`accounting-cases/domain/review-reason.ts`). Abgeleitet, keine Spalte.
 *
 * Ton nach A7: Warnung nur, wo der Score allein die Schwelle reißt (roter
 * Prüfpunkt, Judge beanstandet oder fehlt, Ludwig unsicher, Generalumkehr) — nie die
 * Fehlerfarbe, die bleibt dem, was die Freigabe sperrt. Alles andere ist
 * Hinweis. Bei `check_*` und `tax_sensitive` steht in der Zeile das Kurzwort
 * des Prüfpunkts (`PRUEFPUNKT_KURZWORT`), nicht das Label hier.
 */
const REVIEW_REASON: Record<string, StatusDescriptor> = {
  check_red: { label: "Prüfung rot", kind: "warning", description: "Eine Prüfung ist rot — der Satz ist so nicht richtig. Das Wort in der Zeile nennt die Prüfung." },
  general_reversal: { label: "Generalumkehr", kind: "warning", description: "Hebt eine Buchung auf, die schon in DATEV steht. Wird mit dem Sachverhalt freigegeben; ein Fall mit Generalumkehr steht immer in „Bitte anschauen“ (F348)." },
  judge_flag: { label: "Beanstandet", kind: "warning", description: "Die Prüf-KI hält die Buchung für falsch. Geben Sie sie an Ludwig zurück oder korrigieren Sie sie selbst." },
  judge_missing: { label: "Nicht gegengeprüft", kind: "warning", description: "Für diesen Vorschlag gibt es noch kein Urteil der Prüf-KI." },
  confidence_red: { label: "Ludwig unsicher", kind: "warning", description: "Ludwig ist sich bei diesem Vorschlag unsicher (Konfidenz rot)." },
  reverse_charge: { label: "§13b", kind: "info", description: "Umkehr der Steuerschuld — Schlüssel und Sachverhalt wollen geprüft sein." },
  special_tax_key: { label: "Sonderschlüssel", kind: "info", description: "Ein besonderer Steuerschlüssel (z. B. innergemeinschaftlicher Erwerb) ist gesetzt." },
  tax_sensitive: { label: "Steuerlich heikel", kind: "info", description: "Eine steuerlich heikle Prüfung (GWG, Privatanteil, USt-IdNr.) ist auffällig. Das Wort in der Zeile nennt sie." },
  judge_adjust: { label: "Korrigiert", kind: "info", description: "Die Prüf-KI hat Buchungstext, Belegfeld oder Kostenstelle geändert; fachlich ist die Buchung in Ordnung." },
  check_yellow: { label: "Prüfung gelb", kind: "info", description: "Eine Prüfung ist auffällig. Das Wort in der Zeile nennt die Prüfung." },
  confidence_low: { label: "Ludwig nicht ganz sicher", kind: "info", description: "Ludwig ist sich nicht ganz sicher (Konfidenz gelb oder orange)." },
  judge_note: { label: "Hinweis der Prüf-KI", kind: "info", description: "Richtig gebucht. Ein Punkt ist zu prüfen; zählt er für diesen Mandanten nicht, übernehmen Sie die Buchung." },
  first_time: { label: "Erstmals so gebucht", kind: "info", description: "Noch keine gleiche Buchung bei dieser Gegenpartei. Steht nur, wenn sonst kein Grund vorliegt — dann erklärt er „Bitte anschauen“." },
};

const REVIEW_TAB: Record<string, StatusDescriptor> = {
  needs_review: { label: "Bitte anschauen", kind: "warning", description: "Score ab 50: beanstandet, unsicher oder steuerlich heikel." },
  likely_correct: { label: "Wahrscheinlich richtig", kind: "success", description: "Bestätigt, unauffällig oder schon mehrfach so gebucht." },
  parked: { label: "Geparkt (Klärung)", kind: "info", description: "Auf dem Klärungskonto des Mandanten geparkt (Einstellung „Umgang mit Klärungsfällen“) — Konto und Steuer sind offen; übernehmen, wenn Betrag, Datum und Gegenkonto stimmen." },
  client_batch: { label: "Mandantenstapel", kind: "info", description: "Vom Mandanten selbst gebucht (Stapel-Import) — nicht von Ludwig vorgeschlagen, kein Urteil der Prüf-KI." },
};

/**
 * `client_accounting_event.kind` — was an einem Sachverhalt passiert ist.
 * NOT NULL, DB-CHECK `client_accounting_event_kind_check`; Wertebereich
 * `EVENT_KINDS` (`modules/accounting-cases/domain/case.ts`).
 *
 * Keine Schwere und keine Reihenfolge: die Art sagt, **was** passiert ist,
 * nicht wie gut oder wie weit. Deshalb tragen alle Werte `neutral` (V6). Die
 * zeitliche Ordnung steckt im Datum, nicht in der Art.
 *
 * Fallstricke:
 *  - `internal_transfer` ist eine Bewegung zwischen zwei eigenen Konten, kein
 *    Zahlungsein- oder -ausgang — sie taucht auf beiden Kontoauszügen auf und
 *    darf nur einmal gebucht werden.
 *  - `open_item_carryover` ist kein Vorgang des Jahres, sondern ein
 *    übernommener offener Posten aus DATEV. Er trägt kein eigenes Dokument.
 */
const EVENT_KIND: Record<string, StatusDescriptor> = {
  document_received: { label: "Beleg eingegangen", kind: "neutral", description: "Ein Dokument ist dem Sachverhalt zugeordnet worden." },
  payment_in: { label: "Zahlungseingang", kind: "neutral", description: "Geld ist auf einem Konto des Mandanten eingegangen." },
  payment_out: { label: "Zahlungsausgang", kind: "neutral", description: "Geld hat ein Konto des Mandanten verlassen." },
  internal_transfer: { label: "Umbuchung", kind: "neutral", description: "Bewegung zwischen zwei eigenen Konten — steht auf beiden Auszügen, wird einmal gebucht." },
  adjustment: { label: "Korrektur", kind: "neutral", description: "Nachträgliche Richtigstellung am Sachverhalt." },
  accrual: { label: "Abgrenzung", kind: "neutral", description: "Periodengerechte Zuordnung über den Zeitraum hinweg." },
  open_item_carryover: { label: "Offener Posten (Vortrag)", kind: "neutral", description: "Aus DATEV übernommener offener Posten — kein Vorgang dieses Jahres, ohne eigenes Dokument." },
};

// ══════════════════════════════════════════════════════════════════════
// BUCHUNG & EXPORT
// ══════════════════════════════════════════════════════════════════════

/**
 * `client_journal_entry.status` — Audit-Achse der Buchung. NOT NULL.
 * Wertebereich: `ENTRY_STATUS` (`modules/entries/domain/entry.ts`), DB-CHECK
 * in `20260527140000_accounting_data_model.sql`.
 *
 * Die zwei nicht-offensichtlichen Punkte:
 *  - **Exportiert wird ausschließlich `accepted`**, NICHT `posted` (siehe
 *    GLOSSARY.md „Buchungsstapel"). Daher das Label „Freigegeben": der
 *    Reviewer gibt für DATEV frei, er schreibt nicht fest.
 *  - **`posted` ist reserviert** für eine künftige EIGENE Festschreibung
 *    (Owner-Entscheidung 2026-07-04). Heute entsteht der Wert im Normalbetrieb
 *    nur über den DATEV-Import und heißt dort „ist in DATEV bereits Ist".
 *    Wer `posted` als „vom Nutzer gebucht" liest, liegt falsch.
 *
 * Immutabilität: Ist `exported_at` gesetzt oder `is_locked` wahr, ist die
 * Buchung nur noch stornierbar — kein Edit, kein Reject, kein Delete. Sonst
 * driftet Ludwig gegen DATEV (Variante A). **Diese Guards leben im
 * Application-Layer, nicht in der DB** — direkter SQL-Zugriff umgeht sie.
 *
 * Nicht verwechseln mit `acceptance_quality` (wie wurde angenommen) und
 * `origin` (woher kam die Zeile) — eigene Achsen an derselben Tabelle.
 */
const JOURNAL_ENTRY_STATUS: Record<string, StatusDescriptor> = {
  proposed: { label: "Vorschlag", kind: "info", dot: "info", description: "Buchungsvorschlag von Ludwig — wartet auf Freigabe, geht so noch nicht nach DATEV." },
  accepted: { label: "Freigegeben", kind: "success", dot: "success", description: "Vom Reviewer freigegeben und bereit für den DATEV-Export." },
  posted: { label: "Gebucht", kind: "success", dot: "success_strong", description: "In DATEV festgeschrieben — nur noch stornierbar, nicht mehr änderbar." },
  reversed: { label: "Zurückgezogen", kind: "neutral", dot: "neutral", description: "Gilt nicht mehr. Meist hat Ludwig den Vorschlag zurückgezogen oder die Kanzlei ihn abgelehnt; seltener wurde eine freigegebene Buchung vor der Festschreibung storniert." },
};

/**
 * Abgeleitete Achse „Weg nach DATEV" (2026-08-14) — **keine Spalte**, sondern
 * `deriveEntryDatevStage` (`modules/entries/domain/entry.ts`) aus `status` +
 * `exported_at` + Spiegel-Kante (`entryMirroredSql`: 1:1 oder Rückkante bei
 * Aufteilung). Linearisiert den eindeutigen Weg
 * Vorschlag → Freigegeben → Exportiert → In DATEV bestätigt fürs UI.
 * Seit F158 liefert `case_context` die Stufe je Satz als `datevStage`.
 *
 * Fallstricke:
 *  - **Exportiert ≠ angekommen** (Live-Learning: DATEV-Push antwortet 204,
 *    ohne dass der Stapel ankommt). Erst der Spiegel-Match
 *    (Spiegel-Kante, `entryMirroredSql`) ist der Beweis — deshalb zwei Stufen.
 *  - `posted` (Status-Achse) zählt als `in_datev`: der Wert entsteht heute
 *    nur über den DATEV-Import und heißt „ist in DATEV bereits Ist".
 *  - F603: `not_in_datev` — übergeben, ohne Spiegel-Treffer, und der Spiegel
 *    deckt Tag und Übergabe ab (`ludwig.mirror_supersedes_line`, Abdeckungsdatum
 *    F600, `datev.md` R3). Davor bleibt der Satz `exported` (unterwegs).
 *    `replaced_in_datev` — die Kanzlei hat ihn als „in DATEV ersetzt" markiert
 *    (`datev_replaced_at`); der Status bleibt, kein Storno.
 */
const JOURNAL_ENTRY_DATEV_STAGE: Record<string, StatusDescriptor> = {
  proposed: { label: "Vorschlag", kind: "info", dot: "info", description: "Buchungsvorschlag — wartet auf Freigabe durch die Kanzlei." },
  accepted: { label: "Freigegeben", kind: "success", dot: "success", description: "Von der Kanzlei freigegeben — steht für den nächsten DATEV-Export bereit." },
  exported: { label: "Exportiert", kind: "success", dot: "success", description: "An DATEV übergeben, aber dort noch nicht wiedergefunden. Export ist eine Behauptung — bestätigt ist die Buchung erst mit dem Abgleich." },
  not_in_datev: { label: "In DATEV nicht wiedergefunden", kind: "danger", dot: "danger", description: "An DATEV übergeben, aber im Spiegel nicht wiedergefunden, obwohl er diesen Tag abdeckt und nach der Übergabe abgerufen wurde. Die Kanzlei prüft: in DATEV nachbuchen oder als ‚in DATEV ersetzt‘ markieren." },
  in_datev: { label: "In DATEV bestätigt", kind: "success", dot: "success_strong", description: "Im DATEV-Bestand wiedergefunden (Rückspiegelung) — der finale Zustand." },
  replaced_in_datev: { label: "In DATEV ersetzt", kind: "neutral", dot: "neutral", description: "Die Kanzlei hat bestätigt, dass DATEV den Vorgang anders gebucht hat. Zählt nicht mehr; der Grund steht am Satz." },
  reversed: { label: "Storniert", kind: "neutral", dot: "neutral", description: "Durch eine Storno-Buchung aufgehoben." },
};

/**
 * `client_journal_entry.origin` — woher die Buchung stammt. NOT NULL.
 * Wertebereich: `ENTRY_ORIGIN` (`modules/entries/domain/entry.ts`), DB-CHECK
 * zuletzt in `20260716170000_journal_entry_origin_recurring_rule_created_by.sql`.
 *
 * Fallstricke:
 *  - **`origin` ist nicht stabil.** Korrigiert ein Mensch einen Agent- oder
 *    Regelwerk-Vorschlag, flippt der Wert auf `manual`. Wer Agent-Metriken
 *    baut, darf nicht auf `origin` allein zählen — die Historie steckt danach
 *    in `acceptance_quality` (`ai_edited`).
 *  - `recurring_rule`-Sätze werden vom DATEV-Export ausgeschlossen und bleiben
 *    unmarkiert.
 *  - `system_reversal` — Generalumkehr eines exportierten Satzes oder eines
 *    DATEV-Spiegel-Satzes (F263/F268), Freigabe mit dem Sachverhalt (F348).
 */
const JOURNAL_ENTRY_ORIGIN: Record<string, StatusDescriptor> = {
  ai_proposed: { label: "Vorschlag von Ludwig", kind: "info", description: "Von Ludwig vorgeschlagen und unverändert übernommen." },
  manual: { label: "Manuell", kind: "neutral", description: "Von Hand erfasst — oder ein Vorschlag, den jemand korrigiert hat." },
  recurring_rule: { label: "Regelwerk", kind: "info", description: "Vom Regelwerk wiederkehrender Buchungen erzeugt. Wird nicht nach DATEV exportiert." },
  system_reversal: { label: "Generalumkehr", kind: "neutral", description: "Vom Server abgeleitete Gegenbuchung, die eine bereits an DATEV übergebene Buchung aufhebt (F263/F268). Wird mit dem Sachverhalt freigegeben und als DATEV-Generalumkehr exportiert." },
  client_import: { label: "Mandantenstapel", kind: "info", description: "Aus dem Buchungsstapel des Mandanten importiert (F69) — er hat in seiner eigenen Software gebucht, die Kanzlei nimmt ab. Kein Vorschlag von Ludwig, kein Urteil der Prüf-KI." },
};

/**
 * Ampel je **Buchungssatz** — **keine Spalte**, sondern gebandet aus
 * `client_journal_entry.proposal_confidence` (`entryConfLevel` in
 * `ui/booking/format.ts`: ≥85 grün, ≥70 gelb, ≥50 orange, <50 rot; manuell
 * gebucht = grün). Dieselbe Ableitung speist Abnahme-UI und Prüfbedarf.
 *
 * Owner-Entscheid 2026-08-29: Bewertung nur auf Satzebene, der Mensch liest
 * den Satz ohnehin ganz. Die frühere Zeilen-Ampel
 * `client_journal_entry_line.confidence` (DB-CHECK in
 * `20260705130000_journal_line_confidence.sql`) ist **tot** — wird weder vom
 * Agenten noch vom Judge geschrieben und von niemandem gelesen; Altwerte
 * bleiben stehen.
 */
const CONFIDENCE: Record<string, StatusDescriptor> = {
  green: { label: "Sicher", kind: "success", description: "Eindeutig belegt (Historie oder Vertrag)." },
  yellow: { label: "Plausibel", kind: "info", description: "Gut gestützt, aber nicht durch Historie oder Vertrag bestätigt." },
  orange: { label: "Unsicher", kind: "warning", description: "Bitte Konto und Steuerschlüssel prüfen." },
  red: { label: "Geraten", kind: "danger", description: "Belastbare Grundlage fehlt. Nicht ungeprüft freigeben." },
};

/**
 * Judge-Verdikt zu einem Buchungsvorschlag. Seit F540 eine Zeile je Urteil in
 * `client_judge_reviews` (Vokabular `confirmed`/`note`/`returned`); die Leser
 * übersetzen über `LEGACY_JUDGE_VERDICT` in die Werte hier.
 *
 * Fallstricke:
 *  - Urteile werden **angehängt, nie ersetzt** — mehrere Verdikte pro Satz
 *    sind der Normalfall.
 *  - Die bestehenden Lese-Queries filtern auf `verdict = 'flag'`; der so
 *    gelesene Wert ist also nur `flag` oder NULL, NICHT das letzte Verdikt.
 *    Wer „letztes Verdikt" braucht, muss anders lesen.
 */
const JUDGE_VERDICT: Record<string, StatusDescriptor> = {
  confirm: { label: "Bestätigt", kind: "success", description: "Die Prüf-KI hält den Vorschlag für richtig." },
  confirm_with_note: { label: "Bestätigt mit Hinweis", kind: "info", description: "Richtig gebucht, aber die Abnahme soll einen Punkt prüfen — keine Reparaturpflicht." },
  adjust: { label: "Angepasst", kind: "info", description: "Die Prüf-KI hat Buchungstext, Belegfeld oder Kostenstelle korrigiert — fachlich ist der Satz in Ordnung." },
  flag: { label: "Beanstandet", kind: "warning", description: "Die Prüf-KI hat Zweifel — bitte selbst prüfen." },
};

/**
 * Export-Stand je Sachverhalt — **abgeleitet**, keine Spalte
 * (`deriveCaseExportStatus` in `domain/case.ts`) aus der Zahl freigegebener
 * gegenüber exportierter Buchungen. `null` (nichts freigegeben) hat bewusst
 * keinen Eintrag: dann wird gar kein Chip gezeigt.
 */
const EXPORT_CASE: Record<string, StatusDescriptor> = {
  exported: { label: "Exportiert", kind: "success", description: "Alle freigegebenen Buchungen sind in einem DATEV-Stapel." },
  partial: { label: "Teilweise", kind: "warning", description: "Ein Teil der freigegebenen Buchungen wartet noch auf den Export." },
  open: { label: "Nicht exportiert", kind: "info", description: "Freigegeben, aber noch in keinem DATEV-Stapel." },
};

/**
 * Bucket je Buchungssatz im DATEV-Export-Panel — **abgeleitet**
 * (`bucketOf` in `datev-export/application/export-status-core.ts`).
 * Präzedenz strikt: storniert → exportiert → exportierbar → offen → importiert.
 *
 * Basis sind `exported_at`/`export_batch_id`; der Export-Lauf stempelt nur
 * Sätze mit `status='accepted' AND exported_at IS NULL`.
 *
 * Fallstricke:
 *  - **Kein Un-Export.** Ein Fehl-Export wird storniert und neu gestapelt.
 *  - Ein `posted`-Satz ohne DATEV-Herkunft fällt aus allen Buckets und
 *    verschwindet aus dem Panel.
 *  - Export ist bewusst kein Agenten-Werkzeug — er bleibt menschlich.
 */
const EXPORT_BUCKET: Record<string, StatusDescriptor> = {
  exported: { label: "Exportiert", kind: "success", description: "In einem DATEV-Stapel übergeben — nur noch stornierbar." },
  exportable: { label: "Exportierbar", kind: "info", description: "Freigegeben und wartet auf den nächsten Export-Lauf." },
  pending: { label: "Offen", kind: "warning", description: "Noch ein Vorschlag — muss erst freigegeben werden." },
  reversed: { label: "Storniert", kind: "neutral", description: "Storno oder stornierter Satz." },
  imported: { label: "Aus DATEV", kind: "neutral", description: "Bestand aus DATEV — nur zur Information, wird nicht erneut exportiert." },
};

// ══════════════════════════════════════════════════════════════════════
// FAKTEN
// ══════════════════════════════════════════════════════════════════════

/**
 * Sicherheit eines Fakts (F681) — Feld `certainty` je Fakt im JSON von
 * `client_fact_record.facts` und `client_long_lived_fact.fact`, keine eigene
 * Spalte. Wertebereich: `CERTAINTIES` (`modules/fact-records/domain/fact.ts`).
 * Schreiber: wer den Faktensatz speichert (`saveFactRecord`,
 * `setLongLivedFact`); die Sicherheit legt fest, welche Quellen mindestens
 * dabei sein müssen (`checkCertainty`).
 *
 * Fallstricke:
 *  - Eine Kategorie, keine Zahl und keine Ampel: alle Stufen sind `neutral`.
 *    Die Ampel `confidence` am Buchungssatz ist eine andere Achse.
 *  - `unknown` trägt immer den Wert `null`; jede andere Stufe braucht einen Wert.
 *  - Ein übertragener Vorzeitraum-Wert kommt als `assumed` zurück
 *    (`getLongLivedFactsAt`, `carriedOver`), gespeichert ist er anders.
 */
const FACT_CERTAINTY: Record<string, StatusDescriptor> = {
  confirmed: { label: "bestätigt", kind: "neutral", description: "Ein Mensch oder eine Behörde hat es bestätigt." },
  explicit: { label: "belegt", kind: "neutral", description: "Steht wörtlich in einer Quelle." },
  inferred: { label: "erschlossen", kind: "neutral", description: "Aus anderen Angaben geschlossen, durch Regel oder Ludwig." },
  assumed: { label: "angenommen", kind: "neutral", description: "Standardwert; nichts spricht dafür oder dagegen." },
  unknown: { label: "unbekannt", kind: "neutral", description: "Kein Wert." },
};

/**
 * Gruppe eines Fakts (F681) — **keine Spalte**. Wertebereich: `FACT_GROUPS`
 * (`modules/fact-records/domain/fact-record.ts`); die Zuordnung je Schlüssel
 * steht in `FACT_GROUP_BY_KEY`, bei langlebigen Fakten ergibt sie sich aus dem
 * Gegenstand (`longLivedFactGroup`). Die Faktenansicht gliedert danach.
 *
 * Fallstrick: `payment` und `series` haben heute noch keinen Fakt im Katalog.
 */
const FACT_GROUP: Record<string, StatusDescriptor> = {
  document: { label: "Beleg", kind: "neutral", description: "Was für den ganzen Beleg gilt: Richtung, Länder, Leistungsdatum, Hinweise und Sonderregelungen." },
  line: { label: "Rechnungsposition", kind: "neutral", description: "Was je Position gilt: was geliefert oder geleistet wurde, wofür es verwendet wird und die ausgewiesene Steuer." },
  counterparty: { label: "Geschäftspartner", kind: "neutral", description: "Was über den Geschäftspartner gilt, etwa ob er Unternehmer ist und seine USt-IdNr." },
  client: { label: "Mandant", kind: "neutral", description: "Was über den Mandanten gilt, etwa Kleinunternehmer und Besteuerungsart." },
  payment: { label: "Zahlung", kind: "neutral", description: "Was über die Zahlung zum Vorgang gilt." },
  series: { label: "Serie", kind: "neutral", description: "Was für eine Serie gilt: sie hat kein Ende und erzeugt je Periode einen Sachverhalt." },
};

/**
 * `client_fact_open_point.reason` — warum ein Fakt offen ist (F668).
 * Wertebereich: `OPEN_POINT_REASONS`
 * (`modules/fact-records/domain/open-point.ts`). Schreiber: `openFactOpenPoint`.
 *
 * Fallstrick: `contradictory` braucht mindestens zwei Nachweise
 * (`OpenPointInputSchema`).
 */
const FACT_OPEN_POINT_REASON: Record<string, StatusDescriptor> = {
  missing: { label: "fehlt", kind: "neutral", description: "Für den Fakt gibt es keinen Wert." },
  contradictory: { label: "widersprüchlich", kind: "neutral", description: "Mindestens zwei Quellen nennen verschiedene Werte." },
  uncertain: { label: "unsicher", kind: "neutral", description: "Es gibt einen Wert, er ist aber nicht gut genug gestützt." },
};

/**
 * Art der Quelle eines Fakts (F681) — Feld `kind` je Quelle im JSON eines
 * Fakts, keine eigene Spalte. Wertebereich: `FACT_SOURCE_KINDS`
 * (`modules/fact-records/domain/fact-source.ts`): die Arten der
 * Buchungsbegründung (`RATIONALE_SOURCE_KINDS`) plus `business_partner`,
 * `client_profile`, `external_service`, `default`, `accounting_review`, `model`.
 *
 * Fallstricke:
 *  - `Kontoauszug` und `Bisherige Buchungen` sind die Wörter, die das
 *    Designsystem seit 2026-09-10 unter „Quellen“ zeigt; sie bleiben, damit
 *    sich bestehende Buchungsbegründungen nicht ändern.
 *  - `accounting_review`: die Buchhaltung hat den Wert in der Abnahme
 *    festgestellt; die Person steht im `label` der Quelle.
 */
const FACT_SOURCE_KIND: Record<string, StatusDescriptor> = {
  source_doc: { label: "Beleg", kind: "neutral", description: "Der Wert steht auf einem Beleg des Mandanten." },
  contract: { label: "Vertrag", kind: "neutral", description: "Der Wert steht in einem Vertrag des Mandanten." },
  bank_transaction: { label: "Kontoauszug", kind: "neutral", description: "Der Wert stammt aus einem Umsatz auf dem Kontoauszug." },
  clarification: { label: "Rückfrage", kind: "neutral", description: "Jemand hat den Wert in einer Rückfrage beantwortet." },
  vendor_history: { label: "Bisherige Buchungen", kind: "neutral", description: "Der Wert stammt aus den bisherigen Buchungen zu diesem Geschäftspartner." },
  ledger_account: { label: "Konto", kind: "neutral", description: "Der Wert stammt aus einem Konto des Mandanten." },
  rule: { label: "Regel", kind: "neutral", description: "Eine Regel hat den Wert ergeben." },
  law: { label: "Gesetz", kind: "neutral", description: "Der Wert folgt aus einer Vorschrift; die Fundstelle steht an der Quelle." },
  web: { label: "Webseite", kind: "neutral", description: "Der Wert stammt von einer Webseite; die Adresse steht an der Quelle." },
  business_partner: { label: "Geschäftspartner", kind: "neutral", description: "Der Wert stammt aus den Stammdaten des Geschäftspartners." },
  client_profile: { label: "Mandant", kind: "neutral", description: "Der Wert stammt aus den Stammdaten des Mandanten." },
  external_service: { label: "Externe Prüfung", kind: "neutral", description: "Eine externe Stelle hat den Wert geprüft, etwa eine Behörde." },
  default: { label: "Standardwert", kind: "neutral", description: "Ein Standardwert, weil nichts dafür oder dagegen spricht." },
  accounting_review: { label: "Kanzlei", kind: "neutral", description: "Die Kanzlei hat den Wert in der Abnahme festgestellt." },
  model: { label: "Ludwig", kind: "neutral", description: "Ludwig hat den Wert aus dem Beleg geschlossen; wofür, steht an der Quelle." },
};

/**
 * `client_journal_entry.origin_method` — wie der Buchungssatz entschieden
 * wurde (buchung.md R37). Wertebereich: `ORIGIN_METHODS`
 * (`modules/entries/domain/entry.ts`), DB-CHECK
 * `client_journal_entry_origin_method_check`.
 *
 * Fallstricke:
 *  - Nicht dasselbe wie `origin` (Achse `journal_entry_origin`): `origin` sagt
 *    den Kanal, das hier die Entscheidung.
 *  - `model_call` und `model_agent` tragen dasselbe Wort: für die Kanzlei ist
 *    beides ein Vorschlag von Ludwig.
 *  - `derivation` ist „vom Programm aus Fakten abgeleitet“ — dafür gibt es
 *    keinen eigenen Wert in `origin`.
 */
const JOURNAL_ENTRY_ORIGIN_METHOD: Record<string, StatusDescriptor> = {
  rule: { label: "Regel", kind: "info", description: "Eine Regel hat den Buchungssatz bestimmt." },
  derivation: { label: "Aus Fakten abgeleitet", kind: "info", description: "Das Programm hat den Buchungssatz aus den Fakten abgeleitet." },
  model_call: { label: "Vorschlag von Ludwig", kind: "info", description: "Ludwig hat den Buchungssatz mit einem einzelnen Modellaufruf vorgeschlagen." },
  model_agent: { label: "Vorschlag von Ludwig", kind: "info", description: "Ludwig hat den Buchungssatz im Buchungslauf vorgeschlagen." },
  human: { label: "Manuell", kind: "neutral", description: "Ein Mensch hat den Buchungssatz entschieden." },
  import: { label: "Importiert", kind: "info", description: "Der Buchungssatz wurde importiert." },
};

// ══════════════════════════════════════════════════════════════════════
// BUCHUNGSLAUF
// ══════════════════════════════════════════════════════════════════════

/**
 * Ausgang eines Buchungslaufs — **rein abgeleitet, keine Spalte**
 * (`runOutcome` in `accounting-cases/application/agent-runs-view.ts`).
 * Gespeichert werden nur `started_at`, `finished_at`, `current_gate_code`
 * und das Step-Log; der Ausgang wird daraus pro Anzeige frisch gerechnet.
 *
 * Ableitung (in dieser Reihenfolge): `finished_at` + Abschluss-Spuren
 * (Handover-Stats bzw. 4a grün) → `completed`, mit offenen Teilschritten →
 * `incomplete`; `finished_at` ohne Abschluss-Spuren → `superseded`
 * (Zwangsschluss beim Start des Folgelaufs); letzte Log-Zeile `blocked` →
 * `blocked`; sonst offen: < 30 min Step-Aktivität → `running`, darüber →
 * `abandoned`.
 *
 * Fallstricke:
 *  - **`abandoned` ist reine Anzeige, kein Timeout-Schreiber.** Ein still
 *    gewordener Lauf darf jederzeit am selben Schritt weitermachen (Gates
 *    sind zustandsbasiert); erst der Start des Folgelaufs schließt ihn
 *    dauerhaft (→ `superseded`, mit Audit-Event).
 *  - Die Aktivitätsmessung schaut nur aufs Step-Log — Subagenten, die
 *    Ereignisse/Buchungen schreiben, zählen (noch) nicht als Aktivität. Ein
 *    „abgebrochener" Lauf kann also gerade arbeiten.
 *  - `blocked` heißt „der letzte Übergangsversuch wurde abgelehnt", nicht
 *    „für immer fest": wird das Gate grün, geht es genau dort weiter.
 */
const RUN_OUTCOME: Record<string, StatusDescriptor> = {
  completed: { label: "Durchgelaufen", kind: "success", description: "Alle Teilschritte bis 4a grün — der Lauf wurde regulär abgeschlossen und hat einen Übergabebericht hinterlassen." },
  incomplete: { label: "Unvollständig abgeschlossen", kind: "warning", description: "Abgeschlossen, aber mindestens ein Teilschritt trägt kein grünes Ergebnis — Arbeit für den nächsten Lauf oder einen Menschen." },
  superseded: { label: "Abgebrochen (Folgelauf)", kind: "warning", description: "Nie abgeschlossen; der Start des nächsten Laufs hat den Lauf automatisch geschlossen. Kein Bericht, keine Kennzahlen." },
  blocked: { label: "Steckengeblieben", kind: "danger", description: "Der letzte Übergangsversuch scheiterte an einem roten Gate. Sobald die offenen Posten aufgelöst sind, geht es genau dort weiter." },
  running: { label: "Läuft", kind: "info", description: "Offen und vor Kurzem noch aktiv." },
  abandoned: { label: "Abgebrochen", kind: "warning", description: "Offen und seit über 30 Minuten ohne Schritt-Aktivität — die Agent-Session ist vermutlich weg. Ein neuer Lauf steigt am letzten Schritt wieder ein." },
};

/**
 * `client_agent_run_steps.outcome` (F284, F474) — wie ein Agent-Schritt
 * endete, gespeichert statt abgeleitet. NULL = offen oder Altbestand vor F284.
 * Wertebereich: `AGENT_RUN_ENDS` (`accounting-cases/domain/agent-run-end.ts`),
 * DB-CHECK `client_agent_run_steps_outcome_check`.
 *
 * Schreiber: `step_finish` (complete | incomplete), das Auto-Ende nach
 * Stille `closeStalledAgentRuns` (incomplete), `takeOverBatchReview`
 * (taken_over), ein direkter Start (superseded), der Claim ohne bereiten
 * Stapel und der Token-Ablauf-Reaper (failed, F426).
 */
const AGENT_RUN_STEP_OUTCOME: Record<string, StatusDescriptor> = {
  complete: { label: "Abgeschlossen", kind: "success", description: "Ludwig hat den Schritt regulär beendet; der Stapel ist bereit für die Kanzlei." },
  incomplete: { label: "Unvollständig beendet", kind: "warning", description: "Ludwig hat abgebrochen (technisches Hindernis, mit Begründung) oder war zwei Stunden still. Der Stapel liegt zur Prüfung bei der Kanzlei: übernehmen oder mit Notiz zurück an Ludwig. Nach Stille bleibt er für die eine Wiederholung bei Ludwig und geht erst an die Kanzlei, wenn keine mehr folgt." },
  taken_over: { label: "Von der Kanzlei übernommen", kind: "warning", description: "Die Kanzlei hat die Prüfung übernommen, weil Ludwig still war; sein Schritt wurde dabei beendet." },
  superseded: { label: "Durch Direktstart geschlossen", kind: "neutral", description: "Nie abgeschlossen; ein direkter Start am Mandanten hat den Schritt geschlossen." },
  failed: { label: "Fehlgeschlagen", kind: "danger", description: "Bei der Übernahme gab es nichts zu tun (kein Buchungszyklus bei Ludwig), das Token lief ab, bevor eine Session den Schritt übernahm, der Versand an den Runner scheiterte, oder der Runner meldete einen Absturz bzw. das Zeitlimit. Die Ursache steht am Schritt (Spalte Ursache auf der Lauf-Seite)." },
};

/**
 * E14 (Owner 2026-10-28, DS 0225 Variante B) — der Zustand der Lauf-Leiste über der Abnahme. Reine UI-Achse ohne
 * Spalte und ohne DB-CHECK; Wertebereich `AGENT_RUN_BANNER_STATES` (`batch-review/domain/close-run-banner.ts`).
 *
 * Zuordnung `agentRunBannerState` aus Lauf-Auslauf (`run_outcome`) und Schritt-Ende (`agent_run_step_outcome`):
 * complete/completed → done · incomplete/abandoned/superseded → stopped · taken_over → taken_over ·
 * blocked/failed → failed · running → running. Endet der letzte Schritt mit `taken_over`, gilt „übernommen",
 * was immer der Lauf-Auslauf sagt.
 */
const AGENT_RUN_BANNER: Record<string, StatusDescriptor> = {
  running: { label: "läuft", kind: "info", description: "Ludwig arbeitet am Stapel; die Leiste zeigt, seit wann und wie lange es meist dauert." },
  done: { label: "fertig", kind: "neutral", description: "Ludwig ist mit dem Lauf durch; die Leiste nennt den nächsten Schritt in der Abnahme." },
  stopped: { label: "abgebrochen", kind: "warning", description: "Ludwig hat vor dem Ende aufgehört (unvollständig beendet, still geworden oder durch einen neuen Start geschlossen). Der Stapel liegt bei der Kanzlei." },
  taken_over: { label: "übernommen", kind: "neutral", description: "Die Kanzlei hat die Prüfung übernommen, während Ludwig noch dran war; sein Schritt wurde dabei beendet." },
  failed: { label: "Fehler", kind: "danger", description: "Der Lauf ist an einem roten Gate steckengeblieben oder technisch gescheitert. Der Support ist informiert." },
};

/**
 * F477 — `client_agent_run_steps.end_cause`: warum ein Agent-Schritt endete —
 * fachlich (Ludwig hat ihn mit `step_finish` beendet) oder technisch. NULL =
 * Altbestand oder ein Ende ohne eigene Ursache (Claim ohne Stapel, Ablösung,
 * Übernahme). Wertebereich: DB-CHECK `client_agent_run_steps_end_cause_check`,
 * gespiegelt in `AGENT_RUN_STEP_END_CAUSES`.
 *
 * Schreiber: `step_finish` (agent), Runner-Meldung `step_usage_report`
 * (harness_exit, timeout), Token-Ablauf-Reaper (never_claimed), Stille-Reaper
 * (stalled), Versand (dispatch_failed). Technische Ursachen lösen einmal je
 * Phase einen Wiederholungs-Schritt aus.
 */
const AGENT_RUN_STEP_END_CAUSE: Record<string, StatusDescriptor> = {
  agent: { label: "von Ludwig beendet", kind: "neutral", description: "Ludwig hat den Schritt selbst abgeschlossen (step_finish) — fachliches Ende, keine Wiederholung." },
  harness_exit: { label: "Agent-Prozess abgebrochen", kind: "danger", description: "Der Prozess im Runner endete mit einem Fehler-Code, bevor Ludwig den Schritt abschloss. Der Schritt wird einmal wiederholt." },
  timeout: { label: "Zeitlimit erreicht", kind: "danger", description: "Der Runner hat den Prozess nach dem Zeitlimit beendet. Der Schritt wird einmal wiederholt." },
  never_claimed: { label: "nie gestartet", kind: "warning", description: "Kein Runner hat den Schritt übernommen, bevor sein Token ablief. Der Schritt wird einmal wiederholt." },
  stalled: { label: "ohne Fortschritt beendet", kind: "warning", description: "Ludwig war zwei Stunden still; der Server hat den Schritt geschlossen. Der Schritt wird einmal wiederholt." },
  dispatch_failed: { label: "Versand gescheitert", kind: "danger", description: "Der Schritt ließ sich nicht an den Runner zustellen. Der Schritt wird einmal wiederholt." },
};

/**
 * F473/F474 — `client_agent_runs.state`: der Lauf (Belege → Buchen →
 * Prüfung → Reparatur → Nachprüfung) als eigene Entität. Wertebereich:
 * DB-CHECK `client_agent_runs_state_check`, gespiegelt in `AGENT_RUN_STATES`
 * (`accounting-cases/domain/agent-run.ts`).
 *
 * Schreiber: `requestAgentRun` legt den Lauf an (`running`), der
 * Fortschalt-Kern `advanceAgentRun` (booking-v2) beendet ihn — nach jedem
 * terminalen Schritt-Ende, als Netz auch aus dem Worker-Sweep. Kein „wartet":
 * ein Schritt-Ende legt sofort den nächsten Schritt an oder beendet den Lauf.
 */
const AGENT_RUN_STATE: Record<string, StatusDescriptor> = {
  running: { label: "Läuft", kind: "info", description: "Ein Agent-Schritt des Laufs ist angelegt, übernommen oder aktiv. Endet er, legt der Server sofort den nächsten an oder beendet den Lauf mit Grund." },
  done: { label: "Durchgelaufen", kind: "success", description: "Der Lauf ist von selbst zu Ende: der letzte Schritt endete regulär und es gab nichts mehr zu tun." },
  stopped: { label: "Angehalten", kind: "neutral", description: "Beendet mit Grund (Spalte Grund) — keine Arbeit, Reparatur-Zyklus verbraucht, Runner-Queue fehlt, abgelöst, Wiederholung gescheitert. Ein neuer Anstoß oder „Erneut versuchen\" startet einen neuen Lauf." },
  failed: { label: "Fehlgeschlagen", kind: "danger", description: "Ein Schritt des Laufs ist gescheitert, er kann nicht weiter. Was schiefging, steht am Schritt (Schritt-Ende und Zusammenfassung)." },
};

/**
 * F473/F474 — `client_agent_runs.phase`: wo der Lauf steht bzw. zuletzt
 * stand (Belege → Buchen → Prüfung → Reparatur → Nachprüfung). NULL = der
 * Lauf endete vor seinem ersten Schritt (z. B. keine Arbeit). Wertebereich:
 * DB-CHECK `client_agent_runs_phase_check`, gespiegelt in
 * `AGENT_RUN_PHASES`. Die Phase eines Schritts leitet `phaseOfStep` aus
 * Rolle und Trigger ab (Reparatur und Nachprüfung tragen trigger 'repair').
 */
const AGENT_RUN_PHASE: Record<string, StatusDescriptor> = {
  documents: { label: "Belege", kind: "neutral", description: "Beleg-Schritt: Ludwig liest und repariert die Belege im Reparatur-Korb, bevor gebucht wird." },
  booking: { label: "Buchen", kind: "neutral", description: "Buchungs-Schritt: Ludwig bildet Sachverhalte und schlägt Buchungen für den Stapel des Laufs vor." },
  review: { label: "Prüfung", kind: "neutral", description: "Zweitprüfung: die Prüf-KI urteilt über jeden Vorschlag, bevor die Kanzlei abnimmt." },
  repair: { label: "Reparatur", kind: "neutral", description: "Ludwig schlägt die von der Prüf-KI zurückgegebenen Sätze neu vor — höchstens einmal je Lauf." },
  review_after_repair: { label: "Nachprüfung", kind: "neutral", description: "Die Prüf-KI prüft die reparierten Sätze. Bleiben Rückgaben offen, endet der Lauf (Reparatur-Zyklus verbraucht)." },
  final_review: { label: "End-Gate", kind: "neutral", description: "Die zweite Prüf-KI der Kanzlei prüft alle Sätze des Laufs blind als letzte Prüfung. Ihre Rückgaben repariert der nächste Lauf." },
};

/**
 * F473/F474 — `client_agent_runs.stop_reason`: warum ein Lauf endete.
 * NULL bei `done` und bei aus dem Altbestand übernommenen Läufen.
 * Wertebereich: DB-CHECK `client_agent_runs_stop_reason_check`,
 * gespiegelt in `AGENT_RUN_STOP_REASONS`; neue Gründe nur per Migration.
 */
const AGENT_RUN_STOP_REASON: Record<string, StatusDescriptor> = {
  no_work: { label: "Keine Arbeit", kind: "neutral", description: "Kein Beleg im Reparatur-Korb und kein Stapel bei Ludwig mit offenen Aufgaben — bewusst kein Leerlauf. Auch: Rückgaben offen, aber der Stapel liegt zur Prüfung bei der Kanzlei." },
  repair_cycle_done: { label: "Reparatur verbraucht", kind: "warning", description: "Nach der Nachprüfung sind noch Rückgaben offen; der eine Reparatur-Zyklus je Lauf ist verbraucht. Der Rest wartet auf den nächsten Anstoß." },
  queue_not_configured: { label: "Runner-Queue fehlt", kind: "warning", description: "In dieser Umgebung ist die Runner-Queue nicht konfiguriert (AGENT_RUNNER_QUEUE_CONNECTION, AGENT_MCP_PUBLIC_URL) — es wurde kein Schritt gestartet." },
  dispatch_failed: { label: "Nicht zugestellt", kind: "danger", description: "Der Schritt ließ sich nicht an den Runner zustellen; er wurde sofort als fehlgeschlagen geschlossen." },
  run_failed: { label: "Schritt gescheitert", kind: "danger", description: "Ein Schritt des Laufs ist fehlgeschlagen, z. B. weil bei der Übernahme kein Stapel bei Ludwig lag." },
  superseded: { label: "Abgelöst", kind: "neutral", description: "Ein direkter Start (run_start) oder die Übernahme durch die Kanzlei hat den Lauf beendet." },
  stalled: { label: "Nie übernommen", kind: "warning", description: "Ein Schritt wurde nie gestartet — sein Token lief ab, bevor der Runner ihn übernahm." },
  no_judge_model: { label: "Kein Modell für die Prüf-KI", kind: "warning", description: "Keine Zweitprüfung: der Prüf-KI ist kein Modell zugeordnet (Admin → Agentenläufe → Einstellungen)." },
  judge_not_allowed: { label: "Prüf-KI nicht freigegeben", kind: "warning", description: "Keine Zweitprüfung: das Backend der Prüf-KI ist für diesen Mandanten nicht freigegeben (externe Backends nur für Testmandanten)." },
  retry_exhausted: { label: "Wiederholung gescheitert", kind: "danger", description: "Technischer Abbruch, auch die Wiederholung scheiterte: ein Schritt brach technisch ab und sein Wiederholungs-Schritt in derselben Phase ebenfalls. Die Admins haben eine Mail; „Erneut versuchen\" startet einen neuen Lauf am Datenstand." },
};

/**
 * `client_agent_run_step_gates.gate_result` — wie eine Step-Log-Zeile ausging.
 * NULL = Schritt betreten und noch offen (genau eine Zeile pro Lauf darf so
 * stehen). Wertebereich: die Schreiber in `agent-run-steps.ts` /
 * `agent-run-core.ts` (kein DB-CHECK, kein Domain-Enum).
 *
 * Schreiber: `gate_enter` schreibt `blocked` (abgelehnter Übergang) und
 * `overridden` (begründete Ausnahme) sofort komplett; beim Verlassen wird die
 * offene Zeile auf `passed` gestempelt; `step_finish` stempelt nie
 * betretene grüne Schritte `auto_passed` und beim Abschluss noch rote
 * `unresolved` (lückenloses Step-Log, 2026-08-15). 4a/4b eines
 * Orchestrator-Schritts mit Judge-Schritt stempelt der Server beim Weitergehen
 * und beim Abschluss `auto_passed` mit Übergabe-Notiz (F500).
 *
 * Fallstricke:
 *  - **`blocked` ist kein Endzustand des Laufs**, sondern ein Protokolleintrag:
 *    derselbe Schritt kann später `passed` sein (Gates sind zustandsbasiert).
 *  - `running` ist ein Pseudowert der UI für die offene Zeile — kein DB-Wert.
 */
const RUN_GATE: Record<string, StatusDescriptor> = {
  passed: { label: "Bestanden", kind: "success", description: "Ludwig hat im Schritt gearbeitet und ihn grün verlassen." },
  auto_passed: { label: "Automatisch grün", kind: "success", description: "Vom Server abgehakt, ohne Arbeit in diesem Schritt: aus den Daten erfüllt, durch eine Ausnahme am Stapel gedeckt oder — 4a/4b im Buchen- und Reparatur-Schritt — an die Prüf-KI des Laufs übergeben. Die Notiz sagt, welches." },
  blocked: { label: "Blockiert", kind: "danger", description: "Übergang abgelehnt — das Gate war zu diesem Zeitpunkt rot. Zweimal dasselbe Gate = Eskalation an den Menschen. Kein Endzustand: wird das Gate grün, geht es weiter." },
  overridden: { label: "Ausnahme", kind: "warning", description: "Mit begründeter Ausnahme passiert; jeder offene Fall musste exakt benannt werden." },
  unresolved: { label: "Beim Abschluss rot", kind: "danger", description: "Beim Lauf-Abschluss war das Gate noch rot — der Lauf ist ein unvollständiger Abschluss, kein Durchlauf." },
  running: { label: "Läuft", kind: "info", description: "Schritt betreten und noch offen (DB-Wert: NULL)." },
};

/**
 * F500 — Variante von `auto_passed`: 4a/4b, die der Server im Buchen- oder Reparatur-Schritt an den Judge-Schritt
 * des Laufs übergeben hat. Erkannt an der Notiz (Schreiber `judgeStepNote` in `agent-run-steps.ts`); der DB-Wert
 * bleibt `auto_passed`, ein eigener Gate-Status ist Ausblick.
 */
const JUDGE_STEP_HANDOVER_NOTE = "Übergabe an den Judge-Schritt";
const RUN_GATE_JUDGE_STEP_HANDOVER: StatusDescriptor = {
  label: "An die Prüf-KI übergeben",
  kind: "success",
  description: "Kein Arbeits-Gate in diesem Schritt: die Prüf-KI des Laufs prüft die offenen Sätze nach step_finish.",
};

/** F500 — ist diese Step-Log-Zeile die Übergabe an den Judge-Schritt? */
export function isJudgeStepHandover(gateResult: string | null, gateNote: string | null): boolean {
  return gateResult === "auto_passed" && gateNote?.startsWith(JUDGE_STEP_HANDOVER_NOTE) === true;
}

/** Gate-Ergebnis einer Step-Log-Zeile für die Anzeige — mit der Übergabe-Variante (F500). */
export function resolveRunGateStatus(gateResult: string | null, gateNote: string | null): StatusDescriptor {
  if (isJudgeStepHandover(gateResult, gateNote)) return RUN_GATE_JUDGE_STEP_HANDOVER;
  return resolveStatus("run_gate", gateResult ?? "running");
}

/** F500 — Tooltip der Übergabe-Zeile mit der offenen Zahl. */
export function judgeStepHandoverHint(openCount: number | null | undefined): string {
  return `${openCount ?? "?"} Sätze offen — die Prüf-KI dieses Laufs prüft sie nach step_finish.`;
}

// ══════════════════════════════════════════════════════════════════════
// STAMMDATEN
// ══════════════════════════════════════════════════════════════════════

/**
 * `client_business_partners.onboarding_state` — Reifegrad eines Geschäftspartners. NOT NULL,
 * Default `draft`. Wertebereich: `ONBOARDING_STATE`
 * (`modules/business-partners/domain/business-partner.ts`), DB-CHECK aus
 * `20260424100000_creditor_profiling.sql`.
 *
 * Schreiber (2026-08-14): der DATEV-Onboarding-Import schreibt direkt
 * `confirmed` (Stammsatz ist vom Mandanten bestätigt; das LLM-Enrichment
 * ändert NUR Profil-Felder, nicht den Status). Agent-Neuanlage
 * (`create-partner-core`) und manuelle Neuanlage schreiben `proposed`;
 * der Bestätigen-Klick hebt `proposed` → `confirmed`.
 *
 * Fallstricke:
 *  - **`draft` hat keinen Schreiber mehr** — nur DB-Default; Bestände aus
 *    Importen vor 2026-08-14 können noch draft/proposed tragen.
 *  - `proposed → confirmed` ist der einzige implementierte Übergang, und er
 *    ist einbahnig.
 */
const BUSINESS_PARTNER_STATE: Record<string, StatusDescriptor> = {
  draft: { label: "Entwurf", kind: "neutral", description: "Angelegt, aber noch nicht ausgearbeitet." },
  proposed: { label: "Vorgeschlagen", kind: "warning", description: "Automatisch erkannt oder neu angelegt — wartet auf Bestätigung durch die Kanzlei." },
  confirmed: { label: "Bestätigt", kind: "success", description: "Geprüft und bebuchbar." },
};

/**
 * `client_ledger_accounts.status` — NOT NULL, Default `inactive`.
 * Wertebereich: `ACCOUNT_STATUSES` (`modules/accounts/domain/account.ts`),
 * DB-CHECK aus `20260508120001_ledger_accounts_status_inactive.sql`.
 *
 * Fallstricke:
 *  - **`active` heißt real „importiert ODER bebucht".** Der DATEV-Import
 *    setzt pauschal `active`, die Aggregation setzt `active` ab der ersten
 *    Buchung. Der Spalten-Default ist trotzdem `inactive`.
 *  - Die Aggregation stuft nie zurück: einmal `active`, immer `active` —
 *    auch wenn alle Buchungen storniert werden.
 *  - `archived` gibt es seit dem Rename NICHT mehr. Code, der es schreibt,
 *    läuft in eine Constraint-Verletzung; Filter darauf sind No-ops.
 */
const LEDGER_ACCOUNT_STATUS: Record<string, StatusDescriptor> = {
  active: { label: "Aktiv", kind: "success", description: "Importiert oder bereits bebucht — steht für Buchungen bereit." },
  inactive: { label: "Inaktiv", kind: "neutral", description: "Angelegt, aber noch nie bebucht." },
};

/**
 * `client_ledger_accounts.datev_sync_state` — Sync-Zustandsmaschine des
 * Kontos gegenüber DATEV (F76; ersetzt `needs_datev_creation` + den
 * impliziten 89xxxx-Platzhalter-Test). NOT NULL, Default `synced`.
 * DB-CHECK aus `20260821150000_business_partner_merge.sql`.
 *
 * Fallstricke:
 *  - Orthogonal zu `status` (aktiv/inaktiv): das ist eine fachliche
 *    Aussage, keine Sync-Aussage.
 *  - `local_only` heißt bei `source='system_allocated'` zusätzlich:
 *    die Nummer ist ein Ludwig-Platzhalter (89xxxx) — DATEV vergibt beim
 *    Anlegen eine echte.
 *  - Der Bridge-Writeback (`setPersonalAccountDatev`) stellt auf `synced`.
 */
const LEDGER_ACCOUNT_DATEV_SYNC: Record<string, StatusDescriptor> = {
  local_only: { label: "Nur in Ludwig", kind: "warning", description: "Ludwig kennt das Konto, DATEV noch nicht — der nächste Export legt es an (ggf. 89xxxx-Platzhalter)." },
  creation_pending: { label: "Anlage läuft", kind: "info", description: "Anlage an die DATEV-Bridge übergeben, Antwort steht aus." },
  synced: { label: "In DATEV", kind: "success", description: "Nummer (und ggf. DATEV-GUID) stehen — Writeback erledigt." },
  disappeared: { label: "Verschwunden", kind: "danger", description: "Ein DATEV-Re-Import kennt dieses Konto nicht mehr." },
};

/**
 * `client_ledger_accounts.accounting_role` — fachliche Rolle des Kontos.
 * Wertebereich: `ACCOUNT_TYPES` (`domain/account.ts`), DB-CHECK aus
 * `20260509130000_rename_account_role_skr_class.sql`. Kein Status im engeren
 * Sinn, wird aber überall als farbiger Chip neben dem Status gezeigt.
 */
const LEDGER_ACCOUNT_TYPE: Record<string, StatusDescriptor> = {
  general_ledger: { label: "Sachkonto", kind: "neutral", description: "Normales Sachkonto des Kontenrahmens." },
  creditor: { label: "Kreditor", kind: "info", description: "Personenkonto eines Lieferanten." },
  debtor: { label: "Debitor", kind: "info", description: "Personenkonto eines Kunden." },
  revenue: { label: "Erlöskonto", kind: "success", description: "Konto für Erlöse." },
  other: { label: "Sonstiges", kind: "neutral", description: "Keiner der übrigen Rollen zugeordnet." },
};

/**
 * `client_ledger_accounts.clearing_account_type` — Verrechnungskonto-Kategorie
 * (F103). NULL = kein Verrechnungskonto und deshalb hier ohne Eintrag; die
 * Spalte trägt also KEINEN Wert „normal". Wertebereich: `CLEARING_ACCOUNT_TYPES`
 * (`modules/accounts/domain/clearing-account.ts`), DB-CHECK
 * `client_ledger_accounts_clearing_account_type_check`.
 *
 * Geschrieben wird ausschließlich von `confirmClearingAccounts` — Onboarding-
 * Review und Mandanteneinstellungen sind Caller, der Agent schreibt nie.
 *
 * Zwei Achsen hängen an der Kategorie und stehen in den Erklärtexten, weil sie
 * das Verhalten steuern: **Zielsaldo null** (geht in die Verprobung des
 * Buchungslaufs) und **zahlungsfähig** (darf ein Zahlungskonto werden).
 * `shareholder` und `payroll_liability` tragen zulässig einen Saldo — sie
 * bewusst nicht als „Fehler" färben.
 */
const CLEARING_ACCOUNT_TYPE: Record<string, StatusDescriptor> = {
  credit_card: {
    label: "Kreditkarte",
    kind: "info",
    description:
      "Firmenkarte: Umsätze im Haben, Sammellastschrift im Soll. Zielsaldo null je Abrechnung. Zahlungsfähig — bekommt ein Zahlungskonto.",
  },
  employee_expense: {
    label: "Spesen",
    kind: "info",
    description:
      "Mitarbeiterauslagen: privat verauslagt, per Überweisung erstattet. Zielsaldo null je Abrechnung. Zahlungsfähig — bekommt ein Zahlungskonto.",
  },
  payment_gateway: {
    label: "Zahlungsdienstleister",
    kind: "info",
    description:
      "PayPal, Stripe, Klarna: eine Auszahlung sammelt viele Einzelumsätze. Zielsaldo null je Auszahlung. Zahlungsfähig — bekommt ein Zahlungskonto.",
  },
  payroll: {
    label: "Lohnverrechnung",
    kind: "warning",
    description:
      "Lohnjournal gegen Netto/SV/LSt. Muss dauerhaft auf null stehen — ein Saldo heißt, der Lohnlauf ist unvollständig gebucht. Kein Zahlungskonto.",
  },
  payroll_liability: {
    label: "Lohn-Zahlungskreis (offene Posten)",
    kind: "neutral",
    description:
      "Offene Posten rund um den Lohn bis zur Zahlung: Netto-Löhne, Lohnsteuer, SV — und Erstattungsforderungen an die Krankenkasse (AAG, U1/U2). Trägt zwischen Entstehung und Zahlung zu Recht einen Saldo — keine Verprobung. Kein Zahlungskonto.",
  },
  shareholder: {
    label: "Gesellschafter",
    kind: "neutral",
    description:
      "Verrechnung mit Gesellschafter/Geschäftsführer. Saldo erlaubt, keine Verprobung. Kein Zahlungskonto. Wird nicht automatisch erkannt — nur manuell zuweisbar.",
  },
  suspense: {
    label: "Klärung",
    kind: "warning",
    description:
      "Durchlaufende Posten: Unklares, bis der Sachverhalt geklärt ist. Muss vor dem Abschluss leer sein. Kein Zahlungskonto.",
  },
  money_transit: {
    label: "Geldtransit",
    kind: "warning",
    description:
      "Umbuchung zwischen zwei eigenen Geldkonten. Muss auf null stehen. Trotz DATEV-Kontenfunktion 10 KEIN Zahlungskonto — niemand zahlt „per Geldtransit\".",
  },  central_settlement: {
    label: "Zentralregulierung",
    kind: "warning",
    description:
      "Zentralregulierer (DZB, ZEG …): die Lieferantenrechnungen laufen einzeln auf die Kreditoren, die Sammellastschrift geht gegen dieses Konto, die Abrechnung löst es je Position auf. Muss je Abrechnung auf null stehen. Kein Zahlungskonto.",
  },
};

/**
 * Mitgliedschafts-/Account-Status. Gilt gleichlautend für
 * `platform_tenant_users.status`, `platform_client_users.status` und
 * `platform_users.status`. Wertebereich: `MEMBERSHIP_STATUS`
 * (`modules/auth/domain/role.ts`), DB-CHECKs je Tabelle.
 *
 * Fallstrick: **Es gibt zwei unabhängige Status-Spalten pro Person** — den
 * Account (`platform_users`) und die Mitgliedschaft (`platform_tenant_users`).
 * Sie werden NIE synchronisiert. Die Einladung setzt bewusst asymmetrisch:
 * Account `invited`, Mitgliedschaft schon `active` — sonst greift die
 * RLS-Prüfung nach dem Annehmen der Einladung nicht. Die Autorisierung liest
 * die Mitgliedschaft; wer den Account-Status prüft, prüft das Falsche.
 */
const USER_STATUS: Record<string, StatusDescriptor> = {
  active: { label: "Aktiv", kind: "success", description: "Zugang eingerichtet und nutzbar." },
  invited: { label: "Eingeladen", kind: "warning", description: "Einladung verschickt, aber noch nicht angenommen." },
  disabled: { label: "Deaktiviert", kind: "neutral", description: "Zugang gesperrt." },
};

/**
 * `platform_users.kind` — Art des Benutzerkontos. Wertebereich: `USER_KINDS`
 * (`modules/auth/domain/role.ts`), DB-CHECK `platform_users_kind_check`.
 */
const USER_KIND: Record<string, StatusDescriptor> = {
  tenant_user: { label: "Steuerberater", kind: "info", description: "Mitarbeiter der Kanzlei." },
  client_user: { label: "Mandant", kind: "neutral", description: "Zugang auf Mandantenseite — sieht nur das Mandantenportal." },
  platform_staff: { label: "Ludwig-Team", kind: "warning", description: "Mitarbeiter von Ludwig; Rechte ergeben sich aus der Team-Rolle." },
};

/**
 * `platform_users.staff_role` — Team-Rolle des Ludwig-Personals (F148).
 * Pflicht bei `kind = platform_staff`, sonst NULL. Wertebereich: `STAFF_ROLES`
 * (`modules/auth/domain/role.ts`, Reihenfolge = Rang), DB-CHECK
 * `platform_users_staff_role_check`. Die höhere Rolle hält alle Rechte der
 * niedrigeren; welches Recht welche Rolle braucht, steht in
 * `modules/auth/domain/permissions.ts`.
 */
const STAFF_ROLE: Record<string, StatusDescriptor> = {
  support: { label: "Support", kind: "info", description: "Betreut Kanzleien: anlegen, einladen, onboarden." },
  technical: { label: "Technik", kind: "info", description: "Zusätzlich plattformweit: löschen, User, Agent-Verbindungen." },
  admin: { label: "Admin", kind: "warning", description: "Zusätzlich: Team-Rollen vergeben." },
};

/**
 * `DisplayRole` — **berechnet, keine Spalte** (`modules/auth/domain/role.ts`).
 * Die Rolle, die im UI-Chrome angezeigt wird.
 *
 * Fallstrick: `pending` heißt „angemeldet, aber weder Benutzer-Zeile noch
 * Mitgliedschaft vorhanden" — ein unfertiger Zustand, kein Wartezustand mit
 * Selbstheilung. Fehlt in manchen älteren Label-Maps, weshalb dort still
 * „unbekannt" erschien.
 */
const ROLE: Record<string, StatusDescriptor> = {
  platform_staff: { label: "Ludwig-Team", kind: "warning", description: "Mitarbeiter von Ludwig; Rechte ergeben sich aus der Team-Rolle." },
  tenant_user: { label: "Steuerberater", kind: "info", description: "Mitarbeiter der Kanzlei." },
  client_user: { label: "Mandant", kind: "neutral", description: "Zugang auf Mandantenseite." },
  pending: { label: "Ohne Zuordnung", kind: "danger", description: "Angemeldet, aber keiner Kanzlei und keinem Mandanten zugeordnet — der Zugang ist unvollständig." },
};

/**
 * `client_fiscal_years.status` — Buchungsjahr offen oder geschlossen.
 * NOT NULL, Default `open`. Wertebereich: `CYCLE_STATUS`
 * (`modules/cycles/domain/cycle.ts`), DB-CHECK aus
 * `20260422140000_buchassi_onboarding_schema.sql`.
 *
 * Fallstricke:
 *  - **Es gibt keinen Schließen-Pfad in der App.** `closed` entsteht
 *    ausschließlich beim Import historischer Jahre.
 *  - `closed` blockiert Buchungen; das Onboarding umgeht das bewusst über
 *    einen expliziten Schalter.
 *  - Lesende Pfade filtern hart auf `open` und liefern ohne offenen Zyklus
 *    LEER statt zu fehlern — eine häufige Ursache für „alles weg".
 */
const BOOKING_CYCLE: Record<string, StatusDescriptor> = {
  open: { label: "Offen", kind: "success", description: "Buchungsjahr ist offen — es kann gebucht werden." },
  closed: { label: "Geschlossen", kind: "neutral", description: "Abgeschlossenes Jahr, in der Regel importierter Bestand. Buchungen sind gesperrt." },
};

/**
 * `client_external_integrations.status` — Zustand einer Bank-Anbindung.
 * NOT NULL, Default `active`. Wertebereich: DB-CHECK aus
 * `20260512100400_client_external_integrations.sql`.
 *
 * Selbstheilend: jeder erfolgreiche Sync setzt zurück auf `active`, jeder
 * fehlgeschlagene auf `error`. Kein Endzustand.
 *
 * Fallstricke:
 *  - **`disabled` hat keinen Schreiber** — der Wert existiert nur im Typ.
 *  - NULL an der projizierten Spalte heißt „Zahlungskonto ohne Anbindung",
 *    NICHT „Status unbekannt".
 */
const INTEGRATION: Record<string, StatusDescriptor> = {
  active: { label: "Aktiv", kind: "success", description: "Anbindung funktioniert — der letzte Abruf war erfolgreich." },
  error: { label: "Fehler", kind: "danger", description: "Der letzte Abruf ist fehlgeschlagen. Repariert sich beim nächsten erfolgreichen Abruf von selbst." },
  disabled: { label: "Deaktiviert", kind: "neutral", description: "Anbindung ist abgeschaltet." },
};

/**
 * `client_accounting_case_rule.booking_mode` — was beim Zahlungs-Treffer
 * passieren soll. NOT NULL, Default `book_on_payment`. Wertebereich:
 * `RuleBookingMode` (`modules/recurring-rules/domain/rule.ts`), DB-CHECK
 * zuletzt in `20260713180000_rule_booking_mode_match_only.sql`.
 *
 * Streng genommen Konfiguration, keine Zustandsmaschine — steht hier, weil
 * der Modus überall als farbiger Chip erscheint und die beiden früheren
 * lokalen Kopien bereits unterschiedliche Labels trugen.
 *
 * Fallstrick: `match_only` ist jünger als die anderen beiden. Code, der
 * `booking_mode` als binär behandelt („bucht bei Zahlung, sonst Sollstellung"),
 * ist ein stiller Bug — bei `match_only` entsteht GAR KEIN Vorschlag.
 */
const RULE_MODE: Record<string, StatusDescriptor> = {
  book_on_payment: { label: "Bei Zahlung", kind: "success", description: "Gebucht wird erst, wenn die Zahlung eintrifft — Aufwand/Erlös direkt gegen die Bank." },
  accrue_then_settle: { label: "Sollstellung", kind: "info", description: "Zur Fälligkeit wird sollgestellt; die Zahlung gleicht später das Personenkonto aus." },
  match_only: { label: "Nur zuordnen", kind: "neutral", description: "Die Zahlung wird nur dem Sachverhalt zugeordnet — es entsteht KEIN Buchungsvorschlag." },
};

/**
 * `client_agent_notes.status` — Lebenszyklus einer Konvention. NOT NULL,
 * Default `active`. Wertebereich: DB-CHECK `client_agent_notes_status_check`,
 * Domain-Enum `CONVENTION_STATUSES`.
 *
 * Die Freigabe hängt an der Ebene (F106 §3): eine Mandantenregel gilt sofort,
 * eine Kanzleiregel wirkt auf ALLE Mandanten der Kanzlei und wartet deshalb auf
 * einen Menschen. `pending_approval` kann es deshalb nur bei `scope='tenant'`
 * geben — der DB-CHECK erzwingt das.
 *
 * Fallstricke:
 *  - **Archiviert ist nicht gelöscht.** `archived` ist der Endzustand, den es
 *    vorher nicht gab; ohne ihn hat der Agent inhaltliche Notizen als
 *    superseded markiert und leere Platzhalter als gültig gesetzt (drei
 *    Grabsteine im Bestand). Gelöscht wird über `deleted_at`, und nur von
 *    einem Menschen.
 *  - **Abgelöst ist kein Status.** Kondensierung läuft über `superseded_by`:
 *    eine neue Konvention zum selben Thema ersetzt die alte, beide bleiben
 *    `active`, aber nur die neue ist die gültige.
 */
const CONVENTION_STATUS: Record<string, StatusDescriptor> = {
  pending_approval: { label: "Wartet auf Freigabe", kind: "warning", description: "Kanzlei-Konvention: gilt für alle Mandanten der Kanzlei und wirkt erst, wenn ein Mensch sie freigibt. Ludwig sieht sie, wendet sie aber nicht an." },
  active: { label: "Gilt", kind: "success", description: "Wird beim Buchen angewendet — es sei denn, eine Mandantenregel zum selben Thema sticht sie." },
  archived: { label: "Archiviert", kind: "neutral", description: "Erledigt: auffindbar, aber außerhalb dessen, was Ludwig beim Buchen liest." },
};

/**
 * `client_agent_notes.origin` — woher eine Konvention kommt und wie belastbar
 * sie ist. NOT NULL, Default `agent_observed`. Wertebereich: DB-CHECK
 * `client_agent_notes_origin_check`, Domain-Enum `CONVENTION_ORIGINS`.
 *
 * Die Achse trägt zugleich „bestätigt": alles außer `agent_observed` ist
 * belastbar, weil ein Mensch geantwortet hat oder eine Menge dahinter steht.
 * Es gibt bewusst KEINE zweite `confirmed`-Spalte — wer bestätigt, setzt die
 * Herkunft auf `tenant_confirmed`, sonst liefen zwei Felder auseinander.
 *
 * Fallstrick: `derived_from_bookings` ohne N ist wertlos; der DB-CHECK
 * verlangt `derived_from_count` genau dort.
 */
const CONVENTION_ORIGIN: Record<string, StatusDescriptor> = {
  onboarding: { label: "Im Onboarding erfasst", kind: "success", description: "Ein Mensch hat die Frage im Onboarding beantwortet — der primäre Erfassungsort." },
  tenant_confirmed: { label: "Von der Kanzlei bestätigt", kind: "success", description: "Aus einer beantworteten Klärung destilliert oder ausdrücklich freigegeben." },
  derived_from_bookings: { label: "Aus Buchungen abgeleitet", kind: "info", description: "Aus einer Menge gleichartiger Buchungen erschlossen; die Anzahl steht daneben." },
  agent_observed: { label: "Von Ludwig beobachtet", kind: "warning", description: "Vermutung, bis ein Mensch sie bestätigt. Gilt trotzdem — der Status ist eine Qualitätsangabe, kein Gate." },
};

/**
 * `platform_product_feedback.status` — was aus einem Produktbefund des Agenten
 * geworden ist. NOT NULL, Default `open`. Wertebereich: DB-CHECK
 * `platform_product_feedback_status_check`, Domain-Enum
 * `PRODUCT_FEEDBACK_STATUSES`.
 *
 * Der Agent erfährt das Ergebnis NICHT (F106 §6, kein Rückkanal) — er bekommt
 * es irgendwann als neues Tool oder geänderten Ablauf. `prepared` = Spec `F<n>`
 * oder `P<n>` geschrieben; `accepted` = umgesetzt, gesetzt von dem, der umsetzt.
 */
const PRODUCT_FINDING: Record<string, StatusDescriptor> = {
  open: { label: "Offen", kind: "info", description: "Eingereicht, noch nicht gesichtet." },
  backlog: { label: "Im Backlog", kind: "warning", description: "Gesichtet und angenommen, aber noch nicht umgesetzt. Wann er drankommt, sagt die Dringlichkeit — nicht der Status." },
  prepared: { label: "Vorbereitet für Entwicklung", kind: "info", description: "Spec (F<n>) oder P-Eintrag geschrieben, Entscheidungen getroffen — wartet auf die Umsetzung. Übernommen setzt, wer sie umsetzt." },
  accepted: { label: "Übernommen", kind: "success", description: "Umgesetzt und committet, oder direkt behoben." },
  rejected: { label: "Abgelehnt", kind: "neutral", description: "Angesehen und abgelehnt — kein Produktmangel." },
};

/**
 * `platform_product_feedback.priority` — wie dringend der Befund ist. NULL, bis
 * ein Mensch draufgeschaut hat; der meldende Agent setzt sie nie (F106 §6).
 * `immediate` („Sofort“) setzt und ändert nur der Mensch im Admin-UI (F565).
 *
 * Zusammen mit `status = backlog` ist sie die Arbeitsreihenfolge: `critical` und
 * `high` sind das, was als nächstes drankommt, `low` das Zurückgestellte. Genau
 * deshalb gibt es keine Status „up next" / „postponed" — das wäre dieselbe
 * Achse ein zweites Mal, nur widersprüchlich pflegbar.
 *
 * Farbe kodiert die Kritikalität, nicht die Reihenfolge — dieselbe Skala wie
 * überall sonst (Fehler → Warnung → Hinweis → beiläufig).
 */
const PRODUCT_FINDING_PRIORITY: Record<string, StatusDescriptor> = {
  immediate: { label: "Sofort", kind: "danger", description: "Vom Menschen gesetzt: vor allem anderen. Nur im Admin-UI wählbar." },
  critical: { label: "Sehr hoch", kind: "danger", description: "Blockiert den Buchungslauf oder erzeugt falsche Buchungen — vor allem anderen." },
  high: { label: "Hoch", kind: "warning", description: "Kostet in jedem Lauf Zeit oder Genauigkeit — kommt als nächstes dran." },
  medium: { label: "Mittel", kind: "info", description: "Echter Mangel, aber mit Umweg lebbar." },
  low: { label: "Niedrig", kind: "neutral", description: "Zurückgestellt — irgendwann, nicht bald." },
};

/**
 * `platform_product_feedback_documents.kind` (F567): was ein am Befund abgelegtes Dokument ist. Wertebereich
 * des DB-CHECK `platform_product_feedback_documents_kind_check`, Enum `PRODUCT_FEEDBACK_DOCUMENT_KINDS`.
 * Keine Kritikalität — die Art ist eine Einordnung, deshalb überall `neutral` (A7).
 */
const PRODUCT_FINDING_DOCUMENT_KIND: Record<string, StatusDescriptor> = {
  spec: { label: "Spec", kind: "neutral", description: "Die Umsetzungs-Spec (F<n>) zum Befund — Lesefassung über den technischen Zugang; die Repo-Datei bleibt die Arbeitsfassung." },
  source: { label: "Quelle", kind: "neutral", description: "Partner- oder Owner-Vorlage, aus der der Befund stammt (Vorschlag, Mail, Konzept)." },
  note: { label: "Notiz", kind: "neutral", description: "Eine Notiz zum Befund, die nicht in den Bericht gehört." },
};

/**
 * `platform_clients.onboarding_state` — wie weit ein Mandant im Onboarding
 * ist. NOT NULL, Default `created`. Wertebereich: DB-CHECK
 * `platform_clients_onboarding_state_check`, zuletzt
 * `20260806120000_onboarding_review_and_datev_bank_accounts.sql` (`review`).
 * Kein TS-Enum — der Test spiegelt den CHECK.
 *
 * Schreiber: `client_create` legt `created` an, der Bridge-Poll setzt
 * `importing`, die Onboarding-Pipeline `processing` → `review`, der
 * Review-Abschluss `ready`, „Review erneut öffnen" (Admin, F359) `ready` →
 * `review`, jeder Abbruch `failed`.
 *
 * Fallstricke:
 *  - **Nicht mit dem Verdict verwechseln** (`client_onboarding_verdict`):
 *    der ist die abgeleitete Agenten-Sicht inkl. Readiness, das hier der rohe
 *    Fortschritt.
 *  - **Kein Auto-Retry.** Weder `failed` noch ein in `processing` hängen
 *    gebliebener Lauf laufen von selbst weiter — deshalb bietet die Admin-UI
 *    für BEIDE Zustände „Erneut versuchen" an.
 *  - `review` blockiert das Buchen (`assertCtxOnboardingReady` lässt nur
 *    `ready` durch), sieht aber wie ein Erfolg aus. Deshalb `warning`.
 *  - `ready` ⇄ `review`: ein Re-Onboarding oder „Review erneut öffnen" wirft
 *    den Mandanten zurück in den Review, der Zustand ist also nicht terminal.
 */
const CLIENT_ONBOARDING: Record<string, StatusDescriptor> = {
  created: { label: "Angelegt", kind: "neutral", description: "Mandant existiert in Ludwig, das Onboarding hat noch nicht begonnen — wartet auf den nächsten Bridge-Poll." },
  importing: { label: "Daten werden geholt", kind: "info", description: "Die Bridge lädt Stammdaten, Konten und Buchungshistorie aus DATEV." },
  processing: { label: "Wird aufbereitet", kind: "info", description: "Die Onboarding-Pipeline verarbeitet die geladenen Daten. Bleibt sie hängen, hilft nur ein manueller Neustart — von selbst läuft nichts weiter." },
  review: { label: "Freigabe nötig", kind: "warning", description: "Aufbereitung durch, die Kanzlei muss den Review abschließen (Bankverbindungen, Buchungsbeginn). Bis dahin ist der Mandant NICHT buchbar." },
  ready: { label: "Onboardet", kind: "success", description: "Onboarding abgeschlossen — der Mandant ist buchbar." },
  failed: { label: "Fehlgeschlagen", kind: "danger", description: "Der Onboarding-Lauf ist abgebrochen. Kein automatischer Wiederholungslauf — jemand muss ihn bewusst neu anstoßen." },
};

/**
 * `platform_clients.lifecycle_state` — wo der Mandant in Ludwig steht, von der Anlage über Einrichtung und Analyse bis
 * zum Buchen, Pausieren oder Beenden (F1202). NOT NULL, Default `created`. Wertebereich: `CLIENT_LIFECYCLE_STATES`
 * (`core/accounting/client-lifecycle.ts`) und der DB-CHECK `platform_clients_lifecycle_state_check`; der Test bindet
 * die Achse an beide.
 *
 * Schreiber: nur `transitionClientLifecycle` (`modules/clients`), über die Tabelle `CLIENT_LIFECYCLE_TRANSITIONS`;
 * dazu der DB-Trigger für hart abgebrochene Läufe (`importing`/`processing` → `failed`). Bis F1202 hieß die Spalte
 * `onboarding_state`, `setup_review` hieß `review`, `active` hieß `ready`.
 *
 * Fallstricke:
 *  - **Nicht mit dem Verdict verwechseln** (`client_onboarding_verdict`):
 *    der ist die abgeleitete Agenten-Sicht inkl. Readiness, das hier der rohe
 *    Fortschritt.
 *  - **Kein Auto-Retry.** Weder `failed` noch ein in `processing` hängen
 *    gebliebener Lauf laufen von selbst weiter — deshalb bietet die Admin-UI
 *    für BEIDE Zustände „Erneut versuchen" an.
 *  - Gebucht wird nur `active`. `setup_review` sieht wie ein Erfolg aus, blockiert aber das Buchen — deshalb
 *    `warning`.
 *  - `evaluating`, `analyzing` und `analysis_review` erreicht noch kein Mandant; das Verhalten bauen F1208ff. und
 *    F1212. `paused` und `closed` tragen seit F1203 ihren Grund (`client_pause_reason`, `client_close_reason`);
 *    `is_active = false` heißt genau `closed`.
 */
const CLIENT_LIFECYCLE: Record<string, StatusDescriptor> = {
  created: { label: "Angelegt", kind: "neutral", description: "Mandant existiert in Ludwig, das Onboarding hat noch nicht begonnen — wartet auf den nächsten Bridge-Poll." },
  importing: { label: "Daten werden geholt", kind: "info", description: "Die Bridge lädt Stammdaten, Konten und Buchungshistorie aus DATEV." },
  processing: { label: "Wird aufbereitet", kind: "info", description: "Die Onboarding-Pipeline verarbeitet die geladenen Daten. Bleibt sie hängen, hilft nur ein manueller Neustart — von selbst läuft nichts weiter." },
  evaluating: { label: "Historie wird ausgewertet", kind: "info", description: "Der Booker wertet die DATEV-Historie aus. Danach wartet die Einrichtung auf die Kanzlei." },
  setup_review: { label: "Einrichtung prüfen", kind: "warning", description: "Aufbereitung durch, die Kanzlei muss die Einrichtung prüfen (Bankverbindungen, Buchungsbeginn). Bis dahin wird für den Mandanten NICHT gebucht." },
  analyzing: { label: "Analyse läuft", kind: "info", description: "Ludwig bucht einen zurückliegenden Zeitraum zur Probe und vergleicht mit DATEV." },
  analysis_review: { label: "Analyse-Ergebnis prüfen", kind: "warning", description: "Die Analyse ist fertig; die Kanzlei prüft das Ergebnis, bevor der Mandant gestartet wird." },
  active: { label: "Aktiv", kind: "success", description: "Der Mandant ist eingerichtet und wird gebucht." },
  paused: { label: "Pausiert", kind: "neutral", description: "Für den Mandanten wird gerade nicht gebucht; die Einrichtung bleibt, er lässt sich fortsetzen." },
  closed: { label: "Beendet", kind: "neutral", description: "Die Zusammenarbeit ist beendet; es wird nicht mehr gebucht. Er lässt sich wieder öffnen." },
  failed: { label: "Fehlgeschlagen", kind: "danger", description: "Ein Lauf ist abgebrochen. Kein automatischer Wiederholungslauf — jemand muss ihn bewusst neu anstoßen." },
};

/**
 * `platform_tenants.lifecycle_state` — wo die Kanzlei in Ludwig steht (F1271). NOT NULL, Default `onboarding`.
 * Wertebereich: `TENANT_LIFECYCLE_STATES` (`core/tenant/tenant-setup.ts`) und der DB-CHECK
 * `platform_tenants_lifecycle_state_check`. Schreiber: nur `transitionTenantLifecycle` (`modules/admin`);
 * nach `active` nur, wenn alle Punkte der Setup-Checkliste erledigt sind. Nur Anzeige: kein Zustand sperrt etwas.
 */
const TENANT_LIFECYCLE: Record<string, StatusDescriptor> = {
  onboarding: { label: "Im Onboarding", kind: "info", description: "Die Kanzlei wird eingerichtet; freigeschaltet wird, wenn alle Punkte des Setups erledigt sind." },
  active: { label: "Aktiv", kind: "success", description: "Die Kanzlei arbeitet mit Ludwig." },
  closed: { label: "Beendet", kind: "neutral", description: "Die Zusammenarbeit ist beendet; der Zustand sperrt nichts." },
};

/**
 * Verdict aus `onboarding_status` — **abgeleitet, keine Spalte**
 * (`onboarding/application/get-onboarding-status-core.ts`). Die pollbare
 * Agenten-Sicht: „darf ich mit dem Mandanten arbeiten, und wenn nein, woran
 * liegt es?" Wertebereich: `OnboardingStatusVerdict`.
 *
 * Ableitung (in dieser Reihenfolge): `onboarding_completed_at` gesetzt →
 * `onboarded`; `onboarding_state` `importing`/`processing` → `running`; offene
 * Bridge-Störung oder abgebrochener Pipeline-Job → `failed`; Readiness
 * `blocked` → `blocked`; sonst → `needs_human`.
 *
 * Fallstricke:
 *  - **`needs_human` fasst zwei Fälle zusammen**: ausstehende Review-Freigabe
 *    und Readiness-Warnungen. Welcher es ist, sagt nur `onboarding_state`.
 *  - `failed` sticht `blocked`: fehlende Stammdaten sind nach einem Abbruch
 *    die Folge, nicht die Ursache.
 *  - `running` sticht beides: während des eigenen Imports ist ein leerer
 *    Kontenplan kein Befund, sondern der Zwischenstand. Blocker und Warnungen
 *    reisen trotzdem mit — sie sind nur noch kein Endergebnis.
 */
const CLIENT_ONBOARDING_VERDICT: Record<string, StatusDescriptor> = {
  onboarded: { label: "Onboardet", kind: "success", description: "Onboarding abgeschlossen — der Mandant ist buchbar." },
  running: { label: "Läuft gerade", kind: "info", description: "Der Onboarding-Lauf ist unterwegs (Import oder Verarbeitung). Blocker und Warnungen sind ein Zwischenstand, kein Ergebnis — später nochmal fragen." },
  needs_human: { label: "Mensch nötig", kind: "warning", description: "Kein Fehler, aber jemand muss draufschauen: entweder steht die Review-Freigabe aus oder die Konfiguration hat Hinweise." },
  blocked: { label: "Blockiert", kind: "danger", description: "Eine Pflichtangabe fehlt — siehe Blocker-Liste. Vorher geht es nicht weiter." },
  failed: { label: "Fehlgeschlagen", kind: "danger", description: "Der Onboarding-Lauf ist abgebrochen (Bridge-Störung oder Pipeline-Fehler). Die Ursache steht in der letzten Störungsmeldung." },
  not_found: { label: "Nicht gefunden", kind: "neutral", description: "Zu dieser Mandanten-ID gibt es keinen Datensatz." },
};

/**
 * Zustand eines Zahlungswegs (Bank-/Kassenkonto) im Buchungslauf — **berechnet**
 * aus `client_payment_accounts.valid_until`: gesetzt heißt abgeschaltet.
 *
 * Fallstrick: „abgeschaltet" löscht nichts und ändert keine Vergangenheit —
 * es beendet nur die Kontoauszugs-Anforderung ab dem Stichtag. Alte Auszüge
 * und Buchungen des Kontos bleiben vollständig zählbar.
 */
const PAYMENT_METHOD: Record<string, StatusDescriptor> = {
  aktiv: { label: "aktiv", kind: "success", description: "Konto zählt für die Bankdeckung, Auszüge werden angefordert." },
  abgeschaltet: { label: "abgeschaltet", kind: "neutral", description: "`valid_until` abgelaufen — keine Kontoauszugs-Anforderung mehr." },
};

/**
 * Betriebszustand eines Mandanten — **berechnet** aus
 * `platform_clients.is_active` und `replay_cutoff_date`.
 *
 * Nur aktive Mandanten sind für den Buchungsagenten sichtbar und werden von
 * der DATEV-Bridge synchronisiert. Pro DATEV-Nummer/-GUID darf genau einer
 * aktiv sein — ein Replay-Stand ist deshalb immer der stillgelegte Zwilling.
 *
 * Fallstrick: `replay` ist kein Unterfall von `stillgelegt`, sondern die
 * Antwort auf „warum ist der hier zweimal": derselbe DATEV-Mandant mit
 * Stichtag, Export gesperrt.
 */
const CLIENT_OPERATION: Record<string, StatusDescriptor> = {
  aktiv: { label: "aktiv", kind: "success", description: "Ludwig und Bridge-Sync laufen normal." },
  stillgelegt: { label: "stillgelegt", kind: "neutral", description: "Daten bleiben erhalten, aber Ludwig arbeitet nicht und die Bridge synchronisiert nicht." },
  replay: { label: "Replay", kind: "info", description: "Experiment-Stand desselben DATEV-Mandanten mit Stichtag — Export gesperrt." },
};

/**
 * Klassifikation eines Dauersachverhalt-Kandidaten beim Onboarding (F91) —
 * **berechnet**, `RecurringCandidateClass`
 * (`modules/recurring-rules/domain/derive-recurring-candidates.ts`), abgeleitet
 * aus der DATEV-Buchungshistorie. Keine Spalte.
 *
 * Fallstricke:
 *  - `bereits_angelegt` ist ein Pseudowert der Oberfläche: er kommt nicht aus
 *    `klass`, sondern aus dem separaten Flag `alreadyExists` (Re-Onboarding).
 *    Er überstimmt die Klasse in der Anzeige, weil „wird übersprungen" die
 *    Information ist, die zählt.
 *  - `nicht_uebernehmbar` heißt nicht „kommt nie" — der Fall kann später über
 *    den Beleg-Weg als Dauerrechnung entstehen.
 */
const RECURRING_CASE_ADOPTION: Record<string, StatusDescriptor> = {
  uebernehmen: { label: "übernehmen", kind: "success", description: "Vorselektiert — die Freigabe legt Dauersachverhalt und Regel an." },
  bereits_angelegt: { label: "bereits angelegt", kind: "info", description: "Eine Regel zu dieser Vorlage (Belegnummer oder Reihe) existiert schon (Re-Onboarding) — wird übersprungen." },
  beendet_erkannt: { label: "beendet erkannt", kind: "neutral", description: "Lücke von drei Intervallen oder mehr zum jüngsten festgeschriebenen Monat — wird nicht angelegt." },
  nicht_uebernehmbar: { label: "nicht übernehmbar", kind: "warning", description: "Kein Template ableitbar oder WK ohne Personenkonto (`buchung-offen` P48) — kommt gegebenenfalls später über den Beleg-Weg." },
};

/**
 * Gültigkeit eines Agenten-Zugangstokens — **berechnet** aus
 * `platform_agent_tokens.revoked_at` und `expires_at`, pro Render geprüft.
 *
 * Rangfolge: widerrufen schlägt abgelaufen. Ein Token ohne `expires_at` läuft
 * nie ab und bleibt aktiv, bis es jemand widerruft.
 */
const TOKEN: Record<string, StatusDescriptor> = {
  aktiv: { label: "aktiv", kind: "success", description: "Nicht widerrufen und, falls ein Ablauf gesetzt ist, noch nicht abgelaufen." },
  abgelaufen: { label: "abgelaufen", kind: "warning", description: "Das Ablaufdatum ist überschritten." },
  widerrufen: { label: "widerrufen", kind: "danger", description: "Manuell widerrufen — gilt sofort, unabhängig vom Ablauf." },
};

/**
 * Auszugserwartung eines Zahlungskontos (F235, `bank.md` R15a/R15b) — drei
 * Stufen, die Werte spiegeln den DB-CHECK (`STATEMENT_EXPECTATION_LEVELS`).
 * Effektiv in `client_payment_accounts.statement_expectation`, die
 * Hand-Entscheidung daneben in `statement_expectation_manual`.
 *
 * Die Ableitung kennt nur Pflicht oder Keine; „Sollte kommen" setzt ein
 * Mensch. Die Herkunft steht nicht im Wert, sondern als „von Hand" daneben —
 * nur die Hand-Entscheidung überlebt den nächsten DATEV-Abgleich.
 *
 * Fallstrick: an dieser Achse hängt Gate 1a des Buchungslaufs. Dieselbe Lücke
 * ist bei Pflicht ein Blocker, bei „Sollte kommen" ein Hinweis und bei Keine
 * eine Warnung „ruht".
 */
const STATEMENT_EXPECTATION: Record<string, StatusDescriptor> = {
  required: { label: "Pflicht", kind: "success", description: "Fehlt der Auszug im Zeitraum, blockt Gate 1a den Buchungslauf (mit Begründung überspringbar) und die Abnahme zeigt rot. Die Ableitung setzt Pflicht, wenn das Konto bebucht ist und seine IBAN als Bankverbindung in den DATEV-Stammdaten steht." },
  expected: { label: "Sollte kommen", kind: "info", description: "Auszüge kommen, oft verspätet. Fehlt einer, ist das ein gelber Hinweis in der Abnahme und eine Zeile im Block „Kontoauszüge“ der Belegnachforderung; der Buchungslauf blockt nicht. Setzt nur ein Mensch." },
  none: { label: "Keine", kind: "neutral", description: "Kein Auszug erwartet — Verrechnungs-, Geldtransit- und Kassenkonten, ruhende Konten. In Schritt 1 der Abnahme eingeklappt unter „Weitere Zahlungskonten“." },
};

/**
 * Kontozustand eines bestätigten Zahlungskontos (F372, `bank.md` R15g) —
 * berechnet zum Stichtag der Zahlungskonten-Liste, keine Spalte.
 */
const PAYMENT_ACCOUNT_STANDING: Record<string, StatusDescriptor> = {
  current: { label: "aktuell", kind: "success", description: "In den letzten drei Monaten bewegt. Ein geschuldeter Kontoauszug reicht bis zum Ende des letzten vollen Monats; bei Kreditkarten fehlt nach einer Abbuchung keine Abrechnung." },
  statement_overdue: { label: "Auszug ausstehend", kind: "warning", description: "Das Konto steht auf „Sollte kommen“, der Auszug reicht aber nicht bis zum Ende des letzten vollen Monats. Der Buchungslauf läuft weiter, der fehlende Auszug steht in der Belegnachforderung." },
  statement_missing: { label: "Auszug fehlt", kind: "danger", description: "Das Konto steht auf „Pflicht“, der Auszug reicht aber nicht bis zum Ende des letzten vollen Monats (bei Kreditkarten: die Abrechnung des Vormonats fehlt, obwohl die Abbuchung gebucht ist). Der nächste Buchungslauf hält hier an. Wird nie ausgeblendet." },
  dormant: { label: "ruht", kind: "neutral", description: "Seit drei Monaten weder eine Buchung auf dem Sachkonto noch eine Auszugszeile, oder das Konto ist abgeschaltet. Saldovorträge zählen nicht als Bewegung. In der Liste standardmäßig ausgeblendet." },
};

/**
 * Ausgleichs-Stand eines offenen Postens **zum gewählten Stichtag** —
 * berechnet, ephemer.
 *
 * Fallstrick: die Achse ist stichtagsbezogen, nicht absolut. „Nach Stichtag
 * ausgeglichen" heißt, dass der Posten am Stichtag offen war und es heute
 * nicht mehr ist — beim Blättern auf einen anderen Stichtag wechselt
 * derselbe Posten die Stufe, ohne dass sich etwas geändert hat.
 */
const OPEN_ITEM_SETTLEMENT: Record<string, StatusDescriptor> = {
  offen: { label: "offen", kind: "warning", description: "Bis heute nicht ausgeglichen." },
  spaeter_ausgeglichen: { label: "nach Stichtag ausgeglichen", kind: "neutral", description: "Zum Stichtag offen, inzwischen ausgeglichen." },
};

/**
 * Rolle einer Zeile in der Ausgleichs-Klammer eines offenen Postens (F77) —
 * berechnet aus der Klammer, ephemer.
 *
 * Getilgt wird älteste Sollstellung zuerst; `sollstellung_offen` ist deshalb
 * kein eigener Zustand der Buchung, sondern das Ergebnis dieser Reihenfolge.
 * Dieselbe Rechnung ist in einer anderen Klammer gedeckt.
 */
const OPEN_ITEM_LINE_KIND: Record<string, StatusDescriptor> = {
  sollstellung: { label: "Sollstellung", kind: "neutral", description: "Rechnung oder Rate — erhöht den offenen Rest; bereits getilgt." },
  sollstellung_offen: { label: "Sollstellung offen", kind: "warning", description: "Rechnung oder Rate, die durch die bisherigen Zahlungen der Klammer noch nicht gedeckt ist (älteste zuerst getilgt)." },
  zahlung: { label: "Zahlung", kind: "success", description: "Ausgleich oder Zahlung der Kanzlei — mindert den offenen Rest." },
};

/**
 * Warum eine DATEV-Buchung an einem Sachverhalt hängt — berechnet, ephemer
 * (`VIA_LABEL` in `modules/datev-truth`).
 *
 * Keine Rangfolge und keine Schwere: die Achse sagt, über welchen Weg die
 * Verbindung entstand, nicht wie sicher sie ist. Deshalb tragen alle Werte
 * `neutral` (V6).
 *
 * Fallstrick: `matched` ist der Abgleich (Ludwig hat gebucht, DATEV
 * bestätigt), `ludwig_ref` dagegen nur DATEVs Zusatzinfo mit der
 * Sachverhalts-Nummer — die kann auch an einer Buchung stehen, die Ludwig nie
 * geschrieben hat.
 */
const DATEV_LINK: Record<string, StatusDescriptor> = {
  opos_source: { label: "Quelle OPOS-Vortrag", kind: "neutral", description: "Diese Spiegel-Buchung ist die Sollstellung des offenen Postens." },
  corrected_mirror: { label: "Korrigierter DATEV-Satz", kind: "neutral", description: "Diesen DATEV-Satz korrigiert der Sachverhalt — angelegt auf Anweisung der Kanzlei (F344)." },
  link_invoice: { label: "Klammer: Rechnung", kind: "neutral", description: "Rechnungsseite der Ausgleichs-Zuordnung (F77)." },
  link_payment: { label: "Klammer: Zahlung", kind: "neutral", description: "Zahlungsseite der Ausgleichs-Zuordnung (F77)." },
  ludwig_ref: { label: "DATEV-Rückverweis", kind: "neutral", description: "DATEV führt die Buchung mit dieser Sachverhalts-Nummer (LudwigAI-Zusatzinfo)." },
  matched: { label: "Abgleich-Match", kind: "neutral", description: "Der DATEV-Abgleich hat die Buchung einer Ludwig-Buchung dieses Falls zugeordnet." },
  rule_document: { label: "DATEV-Historie", kind: "neutral", description: "Wiederkehrende Buchung derselben DATEV-Belegnummer auf dem Personenkonto des Dauersachverhalts — die Historie, aus der er entstand (F91)." },
};

/**
 * Ergebnis eines Plausibilitäts-Checks am Sachverhalt — berechnet, ephemer.
 *
 * Fallstrick: der DB-nahe Wert heißt `info`, angezeigt wird „nicht
 * anwendbar". Das ist kein Hinweis im Sinne der Skala, sondern die Aussage
 * „für diesen Sachverhalt fehlt die Grundlage" — deshalb `neutral` und nicht
 * `info`. Kein Check ist ein Blocker; auch `warn` hält nichts auf.
 */
const PLAUSIBILITY: Record<string, StatusDescriptor> = {
  ok: { label: "in Ordnung", kind: "success", description: "Der Check greift und findet nichts zu beanstanden." },
  warn: { label: "prüfen", kind: "warning", description: "Befund — kein Blocker, aber jemand sollte hinschauen." },
  info: { label: "nicht anwendbar", kind: "neutral", description: "Für diesen Sachverhalt fehlt die Grundlage, etwa ein Personenkonto oder ein OPOS-Anker." },
};

/**
 * Woher die Belegnummer eines Sachverhalts stammt — berechnet, ephemer.
 *
 * Die Reihenfolge der Werte **ist** die Dominanz-Rangfolge: was weiter oben
 * steht, gewinnt. `datev_correction` schlägt alles, weil eine Korrektur in
 * DATEV die letzte menschliche Aussage ist; `bank_purpose` steht unten, weil
 * eine im Betreff erkannte Nummer die schwächste Grundlage hat.
 *
 * Alle Werte tragen `neutral`: die Quelle sagt, woher die Nummer kommt, nicht
 * ob sie richtig ist (V6).
 */
const DOCUMENT_NUMBER_SOURCE: Record<string, StatusDescriptor> = {
  datev_correction: { label: "in DATEV korrigiert", kind: "neutral", description: "Jemand hat die Nummer in DATEV richtiggestellt — die stärkste Quelle." },
  opos_anchor: { label: "OPOS-Anker (DATEV)", kind: "neutral", description: "Aus dem offenen Posten in DATEV übernommen." },
  mirror_ref: { label: "DATEV-Spiegel", kind: "neutral", description: "Aus einer gespiegelten DATEV-Buchung." },
  case_decision: { label: "entschieden", kind: "neutral", description: "Am Sachverhalt festgelegt." },
  link: { label: "Ausgleichs-Klammer", kind: "neutral", description: "Über die Ausgleichs-Zuordnung geerbt (F77)." },
  invoice_number: { label: "Rechnungsnummer des Belegs", kind: "neutral", description: "Aus dem Beleg selbst gelesen." },
  journal_line: { label: "eigene Buchung", kind: "neutral", description: "Aus einer Ludwig-Buchung des Sachverhalts." },
  bank_purpose: { label: "im Betreff erkannt", kind: "neutral", description: "Im Verwendungszweck einer Kontoauszugszeile gefunden — die schwächste Grundlage." },
};

// ══════════════════════════════════════════════════════════════════════
// BETRIEB
// ══════════════════════════════════════════════════════════════════════

/**
 * Klassifizierter DATEV-Zustand der on-prem Bridge — **berechnet, ephemer**;
 * `DatevApiStatus` (`modules/bridge/contract.ts`), von der Bridge gemeldet und
 * pro Health-Abruf frisch.
 *
 * Fallstricke:
 *  - `no_clients` ist der teuerste Fehlschluss der Skala: die Bridge ist
 *    erreichbar und meldet Erfolg, sieht aber null Mandanten — meist ein
 *    Rechteproblem des DATEV-Benutzers, kein Netzproblem. Am 31.07.2026 stand
 *    genau dieser Fall stundenlang als „läuft" im Dashboard.
 *  - `unreachable` und `server_error` trennen Netz von Gegenstelle: das eine
 *    ist VPN/URL/Port, das andere ein Fehler in DATEVconnect selbst.
 *  - `flow_error` ist der einzige Wert, der **nicht** aus `DatevApiStatus`
 *    kommt: `faultReportRequest.status` ist `datevApiStatus | "flow_error"`.
 *    Er sagt, dass die Bridge selbst gestolpert ist, nicht DATEV — und er
 *    kann gemeldet werden, bevor überhaupt ein Lauf angefangen hat.
 */
/**
 * Owner 2026-11-27 — `duo_sync`: der Zustand eines Abgleichs je Mandant im DUO-Sync-Plugin. Keine Spalte in Ludwig;
 * das Plugin schreibt und zeigt ihn mit `StatusBadge` aus dem DS. Wertebereich `DUO_SYNC_STATES`
 * (`intake/domain/duo-sync-states.ts`), Wörter und Stufen vom Owner freigegeben (ludwig-plugin `docs/spec-bausteine.md`).
 *
 * Fallstricke:
 *  - `cancelled` entsteht durch einen Fehler, eine geschlossene Seite oder den Knopf „Abgleich abbrechen“ an einem
 *    einzelnen Mandanten. Hält der Nutzer dagegen einen Durchgang über mehrere Mandanten an, läuft der laufende
 *    Mandant zu Ende, die übrigen stehen auf `skipped` mit dem Grund „angehalten“.
 *  - `skipped` steht nie allein: das Plugin zeigt den Grund als Text daneben.
 */
const DUO_SYNC: Record<string, StatusDescriptor> = {
  queued: { label: "Wartet", kind: "neutral", description: "Der Mandant gehört zum Durchgang, sein Abgleich hat noch nicht begonnen." },
  running: { label: "Läuft", kind: "info", description: "Das Plugin gleicht diesen Mandanten gerade mit DATEV Unternehmen online ab." },
  succeeded: { label: "Fertig", kind: "success", description: "Der Abgleich ist ohne Probleme durchgelaufen." },
  succeeded_with_issues: { label: "Fertig mit Problemen", kind: "warning", description: "Der Abgleich ist zu Ende gelaufen, aber nicht alles ist gelungen. Was fehlt, zeigt das Plugin am Mandanten." },
  cancelled: { label: "Abgebrochen", kind: "warning", description: "Der Abgleich endete vor dem Ziel: durch einen Fehler, weil die Seite geschlossen wurde, oder weil jemand ihn abgebrochen hat." },
  skipped: { label: "Übersprungen", kind: "neutral", description: "Dieser Mandant wurde im Durchgang nicht abgeglichen, etwa weil der Durchgang angehalten wurde. Der Grund steht daneben." },
};

const BRIDGE_DATEV: Record<string, StatusDescriptor> = {
  ok: { label: "DATEV in Ordnung", kind: "success", description: "Die Bridge erreicht DATEV und sieht Mandanten." },
  no_clients: { label: "Keine Mandanten sichtbar", kind: "warning", description: "Erreichbar, aber null Mandanten — meist ein Rechteproblem." },
  unreachable: { label: "DATEV nicht erreichbar", kind: "warning", description: "Der Host antwortet nicht — Netz, VPN, URL und Port prüfen." },
  server_error: { label: "DATEV-Serverfehler", kind: "danger", description: "DATEVconnect meldet einen Serverfehler." },
  unauthorized: { label: "Zugangsdaten abgelehnt", kind: "danger", description: "Benutzer oder Passwort abgelehnt, oder das Windows-Konto ist gesperrt." },
  flow_error: { label: "Ablauf gescheitert", kind: "danger", description: "Die Bridge hat den Vorgang begonnen und ihn nicht zu Ende gebracht — kein DATEV-Problem, sondern eines im Ablauf selbst." },
};

/**
 * Einzelfakt der Vorsteuer-Beurteilung — **am Beleg persistiert
 * (`client_source_docs.vat_facts`)** seit F264, geschrieben von
 * `refreshSourceDocVatAssessment` (`vat-assessment-core.ts`). Die Karte
 * „Einzelfakten" im Reiter „Vorsteuer" rechnet `VatFact.value` weiter je
 * Abruf aus den Belegdaten (`getInvoiceVatAssessment`).
 *
 * Fallstrick: `unknown` und `not_applicable` sehen beide harmlos aus, meinen
 * aber Gegenteiliges — „noch nicht ermittelt" ist eine offene Aufgabe,
 * „für diesen Beleg ohne Bedeutung" ist erledigt. Nur `unknown` blockiert
 * eine Regel, die den Fakt braucht.
 */
const INPUT_TAX_FACT: Record<string, StatusDescriptor> = {
  yes: { label: "Ja", kind: "success", description: "Der Fakt liegt vor." },
  no: { label: "Nein", kind: "danger", description: "Der Fakt liegt nicht vor." },
  uncertain: { label: "Unsicher", kind: "warning", description: "Widersprüchliche Signale — ein Mensch klärt." },
  unknown: { label: "Unbekannt", kind: "neutral", description: "Noch nicht ermittelt." },
  not_applicable: { label: "Nicht relevant", kind: "info", description: "Für diesen Beleg ohne Bedeutung." },
};

/**
 * `client_source_docs.vat_treatment` (F264) — die umsatzsteuerliche
 * Behandlung eines Belegs, maßgeblich für die Buchung. NULL = nicht
 * entschieden; gesetzt genau dann, wenn `vat_assessment_status = 'decided'`
 * (DB-CHECK). Wertebereich `VAT_TREATMENTS`
 * (`modules/accounting-cases/domain/vat-treatment.ts`).
 *
 * Schreiber: `refreshSourceDocVatAssessment` (Worker `doc_partner_link`,
 * Extraktions-Korrektur, Backfill). Ein von Agent oder Mensch gesetzter Wert
 * wird vom Server nie überschrieben.
 *
 * Keine Schwere: die Behandlung ist eine Einordnung, kein Befund — alle Werte
 * tragen `info` (Farbe bleibt der Kritikalität vorbehalten, V6).
 */
const VAT_TREATMENT: Record<string, StatusDescriptor> = {
  domestic_taxed: { label: "Inland mit USt", kind: "info", description: "Aussteller im Inland, Umsatzsteuer ausgewiesen — Vorsteuer nach den Regeln der Vorsteuer-Beurteilung." },
  domestic_no_vat: { label: "Inland ohne USt", kind: "info", description: "Aussteller im Inland, keine Umsatzsteuer ausgewiesen (z. B. Kleinunternehmer, steuerfreie Leistung)." },
  reverse_charge: { label: "§ 13b Reverse Charge", kind: "info", description: "Sonstige Leistung eines ausländischen Unternehmers ohne ausgewiesene Steuer — der Mandant schuldet die Steuer (§ 13b UStG)." },
  intra_eu_acquisition: { label: "Innergem. Erwerb", kind: "info", description: "Warenlieferung aus dem EU-Ausland ohne ausgewiesene Steuer — innergemeinschaftlicher Erwerb (§ 1a UStG)." },
};

/**
 * `client_source_docs.vat_assessment_status` (F264) — Stand der
 * USt-Einschätzung. NOT NULL, DB-CHECK `not_assessed · decided ·
 * needs_agent`; Wertebereich `VAT_ASSESSMENT_STATUSES`.
 *
 * Übergänge: `not_assessed` → (Worker nach dem Partner-Link bzw. Korrektur
 * der Extraktion) → `decided` oder `needs_agent`. Ausgangsbelege und
 * `internal` bleiben `not_assessed`.
 *
 * Fallstrick: `needs_agent` ist kein Fehler — die Signale (Sitzland,
 * Steuerausweis, Ware/Leistung) reichen nur nicht für eine sichere Ableitung.
 */
const VAT_ASSESSMENT_STATUS: Record<string, StatusDescriptor> = {
  not_assessed: { label: "Nicht eingeschätzt", kind: "neutral", description: "Noch nicht eingeschätzt — oder kein Eingangsbeleg." },
  decided: { label: "Entschieden", kind: "success", description: "Die Behandlung steht fest und gilt für die Buchung." },
  needs_agent: { label: "Ludwig prüft", kind: "warning", description: "Die Signale reichen nicht für eine sichere Ableitung — Ludwig prüft den Beleg." },
};

/**
 * Ergebnis einer Katalog-Regel der Vorsteuer-Beurteilung — **berechnet,
 * ephemer**, maschinelle Auswertung über den Einzelfakten (`INPUT_TAX_FACT`).
 *
 * Fallstrick: `unknown` heißt hier „nicht ermittelbar", nicht „egal" — ein
 * Pflicht-Fakt fehlt, und die Regel ist vor dem Vorsteuerabzug zu klären.
 * Nur `fail` sperrt den Steuerschlüssel und blockt den Submit.
 */
const INPUT_TAX_RULE: Record<string, StatusDescriptor> = {
  pass: { label: "Bestanden", kind: "success", description: "Regel erfüllt — kein Hindernis." },
  fail: { label: "Verletzt", kind: "danger", description: "Vorsteuer-Schlüssel gesperrt, der Submit blockt." },
  unknown: { label: "Nicht ermittelbar", kind: "warning", description: "Ein Pflicht-Fakt fehlt — vor dem Vorsteuerabzug klären." },
};

/**
 * Verdikt der Vorsteuer-Beurteilung eines Belegs — **berechnet, ephemer**,
 * die Summe der Regelergebnisse (`INPUT_TAX_RULE`). Wertebereich `VatVerdict`
 * (`modules/accounting-cases/domain/vat-rules.ts`).
 *
 * Fallstrick: `allowed` heißt nur „maschinell nichts dagegen" — betriebliche
 * Veranlassung und Pflichtangaben im Detail prüft keine Regel.
 */
const INPUT_TAX_VERDICT: Record<string, StatusDescriptor> = {
  allowed: { label: "Abzug möglich", kind: "success", description: "Alle aus den Belegdaten prüfbaren Regeln sind bestanden; betriebliche Veranlassung und Pflichtangaben im Detail bleiben Sache von Playbook, Prüf-KI und Abnahme." },
  needs_facts: { label: "Fakten klären", kind: "warning", description: "Mindestens ein Pflicht-Fakt ist nicht ermittelbar; vor einer Vorsteuer-Zeile klären, im Zweifel keine Vorsteuer ziehen." },
  forbidden: { label: "Abzug gesperrt", kind: "danger", description: "Mindestens eine Regel ist verletzt; der Buchungs-Submit blockt vorsteuerwirksame Schlüssel für diesen Beleg." },
};

/**
 * `platform_audit_events.actor_kind` — wer ein Ereignis ausgelöst hat.
 * NOT NULL, DB-CHECK `user · system · api · cli · agent`; Wertebereich
 * `ActorKind` (`modules/audit-log/domain/types.ts`).
 *
 * Keine Schwere und keine Rangfolge: der Akteur sagt, **wer** gehandelt hat,
 * nicht wie schlimm es war. Deshalb tragen alle fünf Werte `neutral` — Farbe
 * bleibt der Kritikalität vorbehalten (V6).
 *
 * Fallstrick: `user` heißt „ein Mensch war es", nicht „ein angemeldeter
 * Benutzer der Kanzlei" — ein CLI-Aufruf mit Dienstkonto schreibt `cli`.
 */
const ACTOR_KIND: Record<string, StatusDescriptor> = {
  user: { label: "Nutzer", kind: "neutral", description: "Ein Mensch hat es ausgelöst — über die Oberfläche angemeldet." },
  system: { label: "System", kind: "neutral", description: "Ein Hintergrundprozess ohne Auftraggeber: Zeitplan, Trigger, Aufräumlauf." },
  api: { label: "API", kind: "neutral", description: "Ein Aufruf von außen über die Schnittstelle." },
  cli: { label: "CLI", kind: "neutral", description: "Ein Kommandozeilen-Aufruf, meist mit Dienstkonto." },
  agent: { label: "Ludwig", kind: "neutral", description: "Ludwig hat gehandelt — kein Mensch hat es entschieden." },
};

/**
 * `client_invoice_traces.level` — Trace-Level der Beleg-Verarbeitung.
 * NOT NULL, Default `info`. Geordnet: debug < verbose < info < warning < error.
 * Wertebereich: `InvoiceTraceLevel` (`modules/invoices/domain/invoice.ts`),
 * DB-CHECK aus `20260509140000_client_invoice_traces_level.sql`.
 *
 * Fallstrick: **`debug` und `verbose` stehen im Normalbetrieb gar nicht in der
 * DB.** Der Schreib-Schwellwert liegt bei `info`; darunterliegende Zeilen
 * werden nicht geschrieben, nicht bloß ausgeblendet. Wer sie sucht, muss den
 * Lauf mit gesenktem Schwellwert wiederholen (`--full-trace`) — nachträgliches
 * Filtern in der UI holt nichts nach.
 *
 * Nicht verwechseln mit `ops_extraction_logs.level` (andere Tabelle,
 * ungetypt, eigener Wertebereich).
 */
const LOG_LEVEL: Record<string, StatusDescriptor> = {
  debug: { label: "Debug", kind: "neutral", description: "Feinste Detailstufe. Nur vorhanden, wenn der Lauf gezielt mit gesenktem Schwellwert lief." },
  verbose: { label: "Ausführlich", kind: "neutral", description: "Zusatzdetails. Nur bei gesenktem Schwellwert vorhanden." },
  info: { label: "Info", kind: "info", description: "Normaler Verarbeitungsschritt." },
  warning: { label: "Warnung", kind: "warning", description: "Auffälligkeit, die die Verarbeitung nicht gestoppt hat." },
  error: { label: "Fehler", kind: "danger", description: "Fehler in der Verarbeitung." },
};

/**
 * Health-Check-Status — **berechnet, ephemer** (`modules/health/aggregate.ts`),
 * pro Aufruf frisch geprüft.
 *
 * Fallstricke:
 *  - **Das ist keine Schweregrad-Skala.** `degraded` heißt „Funktion bewusst
 *    nicht konfiguriert", `error` heißt „soll da sein, antwortet aber nicht".
 *  - Fällt der Workflows-Dienst auf `error`, brechen die nachgelagerten
 *    Prüfungen ab und FEHLEN in der Liste. Ein fehlender Check ist kein
 *    bestandener Check.
 */
const HEALTH: Record<string, StatusDescriptor> = {
  ok: { label: "OK", kind: "success", description: "Prüfung bestanden." },
  degraded: { label: "Eingeschränkt", kind: "warning", description: "Funktion ist nicht konfiguriert und damit inaktiv — kein Defekt." },
  error: { label: "Fehler", kind: "danger", description: "Der Dienst sollte erreichbar sein, antwortet aber nicht." },
};

/**
 * Readiness-Status der Mandanten-Konfiguration — **berechnet, ephemer**
 * (`modules/clients/ui/configuration`), pro Render aus dem Onboarding-Aggregat.
 *
 * Fallstricke:
 *  - Die Checklisten-Ableitungen der Konfigurationsseite enden nur in
 *    `ok`/`warn`. `missing` entsteht ausschließlich im `ReadinessBanner`, der
 *    den Aggregat-Wert `ClientReadiness.status='blocked'` hierher abbildet —
 *    ein eigener Wertebereich (`ready`/`ready_with_warnings`/`blocked`), der
 *    bewusst nicht als weitere Achse geführt wird.
 *  - Der Status ist **entkoppelt** vom „Onboarding abgeschlossen"-Häkchen:
 *    man kann abschließen, während Prüfungen auf `warn` stehen. Kein Gate.
 *  - Nicht verwechseln mit der zweiten, unabhängigen Readiness auf
 *    Python-Seite (`client_readiness_service.py`) — andere Werte, anderer
 *    Konsument.
 */
const READINESS: Record<string, StatusDescriptor> = {
  ok: { label: "Vollständig", kind: "success", description: "Nichts zu tun." },
  warn: { label: "Hinweis", kind: "warning", description: "Nutzbar, aber es fehlt etwas, das später Arbeit macht." },
  missing: { label: "Fehlt", kind: "danger", description: "Pflichtangabe fehlt." },
};

// ══════════════════════════════════════════════════════════════════════

/**
 * `client_bank_transactions.match_stage` — wie eine Auszugszeile gegen die
 * DATEV-Buchungshistorie eingeordnet wurde (F63). NULL erlaubt (noch nicht
 * gelaufen). DB-CHECK `client_bank_transactions_match_stage_check`, zwölf
 * Werte; die Kaskade schreibt sie (`modules/bank-match/application/cascade.ts`).
 *
 * Acht Stufen heißen „in DATEV wiedergefunden", vier heißen „offen" — und
 * die vier waren bis 2026-09-06 unsichtbar: die Oberfläche zeigte nur ein
 * grünes Häkchen für die acht und schwieg über den Rest, obwohl allein
 * `beyond_bookings` 328 von 1281 Zeilen trägt (L-57).
 *
 * Die acht Treffer-Stufen sind nach fallender Sicherheit geordnet: `document_processing`
 * ist ein Treffer über die Belegnummer, `residual` ein Rest, der nach Abzug
 * aller anderen übrig blieb. Sie tragen trotzdem alle `success` — getroffen
 * ist getroffen; wie schwierig es war, sagt das Label.
 *
 * Nicht zu verwechseln mit `mirror_match`: das ist
 * `client_datev_mirror_entries.match_state` und beschreibt eine gespiegelte
 * DATEV-Buchung, nicht eine Auszugszeile.
 */
const BANK_MATCH_STAGE: Record<string, StatusDescriptor> = {
  beleg: { label: "über Belegnummer", kind: "success", description: "Die Belegnummer der Zeile steht so in der DATEV-Historie — der sicherste Treffer." },
  exact: { label: "exakt", kind: "success", description: "Betrag, Datum und Gegenpart stimmen genau überein." },
  pair: { label: "als Paar", kind: "success", description: "Zwei Zeilen bilden zusammen eine DATEV-Buchung, etwa Zahlung und Rücklastschrift." },
  near: { label: "nah", kind: "success", description: "Übereinstimmung mit kleiner Abweichung in Betrag oder Datum." },
  alias: { label: "über Namensvariante", kind: "success", description: "Der Gegenpart trägt in DATEV einen anderen Namen, der als Variante hinterlegt ist." },
  split: { label: "aufgeteilt", kind: "success", description: "Eine Zeile deckt mehrere DATEV-Buchungen ab." },
  residual: { label: "als Rest", kind: "success", description: "Blieb nach Abzug aller anderen Zuordnungen übrig — der schwächste der Treffer." },
  manual: { label: "von Hand", kind: "success", description: "Ein Mensch hat die Verknüpfung gesetzt. Überlebt jeden Neulauf der Kaskade." },
  unclear_multi: { label: "mehrdeutig", kind: "warning", description: "Mehrere DATEV-Buchungen kommen infrage — die Kaskade entscheidet nicht selbst." },
  unclear_none: { label: "kein Kandidat", kind: "warning", description: "Keine DATEV-Buchung passt zu dieser Zeile." },
  beyond_bookings: { label: "außerhalb des Bestands", kind: "info", description: "Die Zeile liegt außerhalb des Zeitraums, den die DATEV-Historie abdeckt — kein Befund, nur keine Vergleichsgrundlage." },
  no_account: { label: "ohne Konto", kind: "warning", description: "Das Zahlungskonto der Zeile ist in den Stammdaten nicht zugeordnet." },
  // L-218: „nicht gelaufen" ist etwas anderes als „nichts gefunden". Vorher
  // stand hier NULL, und jede Anzeige erfand ihr eigenes Wort dafür — die
  // Detailsicht des Auszugs schrieb „kein Treffer" und behauptete damit ein
  // Ergebnis, wo noch nicht gesucht worden war.
  not_run: { label: "nicht geprüft", kind: "neutral", description: "Für diese Zeile ist der Abgleich mit der DATEV-Historie nie gelaufen — es liegt kein Ergebnis vor, weder ein Treffer noch ein Fehlschlag." },
};

// ══════════════════════════════════════════════════════════════════════
// DATEV-ABGLEICH
// ══════════════════════════════════════════════════════════════════════

/**
 * `client_datev_mirror_entries.match_state` — wie eine gespiegelte
 * DATEV-Buchung zu Ludwig steht. Geschrieben vom Reconcile-Schritt nach jedem
 * Snapshot-Import (`datev-mirror/application/reconcile`).
 * Wertebereich: DB-CHECK aus `20260729...` (NULL erlaubt → `unreconciled`).
 *
 * Fallstricke:
 *  - `unreconciled` ist KEIN DB-Wert, sondern die UI-Lesart von NULL.
 *  - `disappeared*` heißt „im letzten Snapshot nicht mehr enthalten" — das
 *    passiert auch, wenn sich der `content_hash` durch eine Parser-Änderung
 *    verschiebt (BL-109: Kontonummern-Kanonisierung). Dann ist die Buchung
 *    nicht weg, sondern steht korrigiert daneben.
 *  - `disappeared_committed` ist die Anomalie: festgeschriebene Stapel können
 *    in DATEV eigentlich nicht verschwinden.
 */
const MIRROR_MATCH: Record<string, StatusDescriptor> = {
  matched_ludwig: {
    label: "mit Ludwig gematcht",
    kind: "success",
    description: "DATEV-Buchung eindeutig einer Ludwig-Buchung zugeordnet.",
  },
  matched_split: {
    label: "aufgeteilt (Kanzlei)",
    kind: "success",
    description:
      "Die Kanzlei hat eine Ludwig-Buchung in DATEV in mehrere Buchungen aufgeteilt — die Summe der Teile entspricht dem Ludwig-Betrag.",
  },
  matched_corrected: {
    label: "von der Kanzlei geändert",
    kind: "info",
    description:
      "DATEV-Satz gehört zu einer Ludwig-Buchung (Export-Referenz), die Kanzlei hat Betrag oder Steuerschlüssel in DATEV verändert — DATEV gilt.",
  },
  new_unprocessed: {
    label: "DATEV-Fremdbuchung",
    kind: "info",
    description: "In DATEV gebucht, (noch) nicht in Ludwig — z.B. von der Kanzlei direkt erfasst.",
  },
  unclear: {
    label: "unklar",
    kind: "warning",
    description: "Zuordnung nicht eindeutig (mehrere Kandidaten oder Betragsabweichung) — Klärung nötig.",
  },
  disappeared: {
    label: "in DATEV verschwunden",
    kind: "neutral",
    description:
      "War im Spiegel, im letzten Snapshot nicht mehr enthalten. Bei offenen Stapeln normal; nach einer Parser-Änderung steht die Buchung korrigiert daneben.",
  },
  disappeared_committed: {
    label: "festgeschrieben & weg",
    kind: "danger",
    description:
      "Festgeschriebene Buchung fehlt im neuen Snapshot — sollte nicht vorkommen. Ausnahme: der Spiegel wurde nach einer Parser-Änderung neu aufgebaut.",
  },
  unreconciled: {
    label: "nicht abgeglichen",
    kind: "neutral",
    description: "Noch kein Abgleich über diesen Eintrag gelaufen (DB-Wert: NULL).",
  },
};

/**
 * Zustand eines Abgleich-Laufs (`ops_datev_sync_runs.status` + das
 * Anforderungs-Flag `client_fiscal_years.datev_resync_requested_at`).
 * `requested` ist abgeleitet: Flag gesetzt, aber noch kein Lauf gestartet.
 */
const RECONCILIATION_RUN: Record<string, StatusDescriptor> = {
  requested: {
    label: "angefordert",
    kind: "info",
    description: "Wartet auf die Bridge — der nächste Poll (~30 s) zieht den Abgleich.",
  },
  running: {
    label: "läuft",
    kind: "warning",
    description: "Die Bridge hat den Start gemeldet und zieht gerade die DATEV-Daten.",
  },
  succeeded: {
    label: "abgeschlossen",
    kind: "success",
    description: "DATEV-Snapshot importiert und abgeglichen.",
  },
  failed: {
    label: "gescheitert",
    kind: "danger",
    description: "Lauf mit Fehler beendet — nach 3 Versuchen pausiert die Worklist, ein Admin löst.",
  },
};

/**
 * Lebenslauf eines Buchungszyklus (`client_datev_export_batches.state`, F114).
 *
 * Der Stapel ist nicht die Hülle um einen Export, sondern die Klammer um die
 * Bearbeitung eines Zeitraums: er entsteht beim Eröffnen, trägt die Durchgänge
 * des Agenten und die Arbeit der Kanzlei, wird freigegeben und endet, wenn er
 * in DATEV wiedergefunden ist. Wer gerade dran ist, IST der Zustand.
 *
 * Der Übergang zum Agenten ist eine **Freigabe** (F177): seit F280 die Freigabe
 * des Dateikorbs, sobald die Pipeline ihn durch hat — kein Lauf greift den
 * Zyklus von selbst auf.
 */
const EXPORT_BATCH: Record<string, StatusDescriptor> = {
  agent: {
    label: "Bei Ludwig",
    kind: "info",
    description:
      "Freigegeben — Ludwig ist dran. Ob gerade ein Durchgang läuft, sagt der offene Lauf, " +
      "nicht dieser Zustand.",
  },
  prepared: {
    label: "Vorbereitet",
    kind: "info",
    description:
      "Eröffnet, aber noch nicht freigegeben: Belege dürfen weiter kommen, Ludwig sieht den " +
      "Zyklus nicht. Die Freigabe des Dateikorbs („Korb verarbeiten\" auf der Eingangsseite oder die " +
      "Intake-API) übergibt ihn an Ludwig; die Kanzlei kann stattdessen die Prüfung übernehmen. " +
      "Ein neuer Dateikorb hebt ihn nicht — erst dessen Freigabe. Mit offenen Nachforderungen heißt " +
      "das „wartet auf Mandant\". Bis zur Übernahme landen nachgereichte Belege im selben Stapel — " +
      "der nächste Durchgang von Ludwig nimmt sie mit.",
  },
  review: {
    label: "Kanzlei prüft",
    kind: "warning",
    description:
      "Der Durchgang ist abgeschlossen, die Kanzlei nimmt ab. Sie gibt frei oder gibt zurück an Ludwig.",
  },
  ready: {
    label: "freigegeben (Bridge)",
    kind: "info",
    description:
      "Abgenommen und geschnitten: die Sätze sind geclaimt und gesperrt, die Bridge holt den Stapel beim nächsten Poll.",
  },
  exporting: {
    label: "wird übertragen",
    kind: "info",
    description: "Die Bridge überträgt den Stapel gerade nach DATEV.",
  },
  inspection: {
    label: "DATEV-Prüfung",
    kind: "warning",
    description: "DATEV prüft den Stapel — noch keine Quittung, aber auch keine Ablehnung.",
  },
  confirmed: {
    label: "exportiert",
    kind: "success",
    description:
      "DATEV hat quittiert. Der Folge-Zyklus ist eröffnet; wiedergefunden im Spiegel ist dieser aber noch nicht.",
  },
  mirrored: {
    label: "in DATEV angekommen",
    kind: "success",
    description:
      "Im DATEV-Spiegel wiedergefunden (ID-Kante). Es gibt Abweichungen — die Nachlese steht aus.",
  },
  closed: {
    label: "abgeschlossen",
    kind: "neutral",
    description:
      "Wiedergefunden und abgeglichen — der Zyklus ist zu Ende, es gibt nichts mehr zu tun. " +
      "Änderungen gehen nur noch über Storno im Folgestapel.",
  },
  failed: {
    label: "fehlgeschlagen",
    kind: "danger",
    description:
      "DATEV hat den Stapel abgelehnt. Der Claim bleibt (human-hold): erneut freigeben oder Freigabe zurücknehmen.",
  },
  cancelled: {
    label: "abgebrochen",
    kind: "neutral",
    description:
      "Terminal abgebrochen; die Buchungen sind wieder frei. Nur für Bestand ohne Zyklus — ein lebender Zyklus geht zurück in die Prüfung.",
  },
};

/**
 * Festschreibungs-Zustand eines DATEV-Buchungsstapels.
 * `client_datev_sequences.is_committed` ist ein **Boolean** — die Keys sind
 * deshalb `true`/`false`, damit die technische Anzeige am Chip dem DB-Wert
 * entspricht. Aufrufer übergeben `String(isCommitted)`.
 */
const BATCH_COMMIT: Record<string, StatusDescriptor> = {
  false: {
    label: "offen",
    kind: "info",
    description: "Stapel noch nicht festgeschrieben — Buchungen sind in DATEV änderbar.",
  },
  true: {
    label: "festgeschrieben",
    kind: "success",
    description: "In DATEV festgeschrieben — unveränderlich.",
  },
};

/**
 * DATEV-`inspection_status` je Stapel (Prüfungsergebnis aus
 * `accounting-sequences`). `not_specified`/NULL = keine Angabe.
 */
const DATEV_CHECK: Record<string, StatusDescriptor> = {
  not_specified: {
    label: "keine Angabe",
    kind: "neutral",
    description:
      "DATEV liefert kein Prüfungsergebnis. Der Normalfall — auf 61015 tragen 241 von 242 Stapeln diesen Wert.",
  },
  record_with_error: {
    label: "Satzfehler",
    kind: "danger",
    description: "Mindestens ein Satz im Stapel ist fehlerhaft.",
  },
  checked: {
    label: "geprüft",
    kind: "success",
    description: "Stapel von DATEV geprüft, keine Fehler gemeldet.",
  },
  checked_and_error_free: {
    label: "geprüft, fehlerfrei",
    kind: "success",
    description: "Stapel geprüft und ausdrücklich als fehlerfrei markiert.",
  },
  checked_with_error: {
    label: "geprüft, mit Fehler",
    kind: "warning",
    description: "Stapel geprüft, DATEV meldet Fehler.",
  },
};

export const STATUS_REGISTRY: Record<StatusAxis, Record<string, StatusDescriptor>> = {
  document_status: DOCUMENT_STATUS,
  document_review_reason: DOCUMENT_REVIEW_REASON,
  document_stage: DOCUMENT_STAGE,
  document_character: DOCUMENT_CHARACTER,
  document_done_via: DOCUMENT_DONE_VIA,
  document_filing: DOCUMENT_FILING,
  document_duo_upload: DOCUMENT_DUO_UPLOAD,
  document_booking: DOCUMENT_BOOKING,
  document_stuck: DOCUMENT_STUCK,
  file_basket: FILE_BASKET,
  file_basket_warning: FILE_BASKET_WARNING,
  document_category: DOCUMENT_CATEGORY,
  collection_kind: COLLECTION_KIND,
  document_direction: DOCUMENT_DIRECTION,
  job: JOB_STATUS,
  upload: UPLOAD_PHASE,
  dispatch: DISPATCH_STATE,
  accounting_case: ACCOUNTING_CASE_LIFECYCLE,
  event_kind: EVENT_KIND,
  document_number_mode: DOCUMENT_NUMBER_MODE,
  event_booking: EVENT_BOOKING,
  disposition: DISPOSITION,
  clarification_severity: CLARIFICATION_SEVERITY,
  clarification: CLARIFICATION_STATUS,
  clarification_type: CLARIFICATION_TYPE,
  expectation_maturity: EXPECTATION_MATURITY,
  case_account_balance: CASE_ACCOUNT_BALANCE,
  expectation_kind: EXPECTATION_KIND,
  review_tab: REVIEW_TAB,
  review_reason: REVIEW_REASON,
  journal_entry: JOURNAL_ENTRY_STATUS,
  journal_entry_datev_stage: JOURNAL_ENTRY_DATEV_STAGE,
  journal_entry_origin: JOURNAL_ENTRY_ORIGIN,
  confidence: CONFIDENCE,
  judge: JUDGE_VERDICT,
  export_case: EXPORT_CASE,
  export_bucket: EXPORT_BUCKET,
  export_batch: EXPORT_BATCH,
  // — Fakten —
  fact_certainty: FACT_CERTAINTY,
  fact_group: FACT_GROUP,
  fact_open_point_reason: FACT_OPEN_POINT_REASON,
  fact_source_kind: FACT_SOURCE_KIND,
  journal_entry_origin_method: JOURNAL_ENTRY_ORIGIN_METHOD,
  run_outcome: RUN_OUTCOME,
  agent_run_step_outcome: AGENT_RUN_STEP_OUTCOME,
  agent_run_banner: AGENT_RUN_BANNER,
  agent_run_step_end_cause: AGENT_RUN_STEP_END_CAUSE,
  agent_run_state: AGENT_RUN_STATE,
  agent_run_phase: AGENT_RUN_PHASE,
  agent_run_stop_reason: AGENT_RUN_STOP_REASON,
  run_gate: RUN_GATE,
  business_partner: BUSINESS_PARTNER_STATE,
  ledger_account: LEDGER_ACCOUNT_STATUS,
  ledger_account_datev_sync: LEDGER_ACCOUNT_DATEV_SYNC,
  ledger_account_type: LEDGER_ACCOUNT_TYPE,
  clearing_account_type: CLEARING_ACCOUNT_TYPE,
  user: USER_STATUS,
  user_kind: USER_KIND,
  staff_role: STAFF_ROLE,
  role: ROLE,
  booking_cycle: BOOKING_CYCLE,
  rule_mode: RULE_MODE,
  integration: INTEGRATION,
  convention: CONVENTION_STATUS,
  convention_origin: CONVENTION_ORIGIN,
  product_finding: PRODUCT_FINDING,
  product_finding_priority: PRODUCT_FINDING_PRIORITY,
  product_finding_document_kind: PRODUCT_FINDING_DOCUMENT_KIND,
  client_onboarding: CLIENT_ONBOARDING,
  client_lifecycle: CLIENT_LIFECYCLE,
  tenant_lifecycle: TENANT_LIFECYCLE,
  client_onboarding_verdict: CLIENT_ONBOARDING_VERDICT,
  bank_match_stage: BANK_MATCH_STAGE,
  mirror_match: MIRROR_MATCH,
  reconciliation_run: RECONCILIATION_RUN,
  batch_commit: BATCH_COMMIT,
  datev_check: DATEV_CHECK,
  statement_expectation: STATEMENT_EXPECTATION,
  payment_account_standing: PAYMENT_ACCOUNT_STANDING,
  open_item_settlement: OPEN_ITEM_SETTLEMENT,
  open_item_line_kind: OPEN_ITEM_LINE_KIND,
  datev_link: DATEV_LINK,
  plausibility: PLAUSIBILITY,
  document_number_source: DOCUMENT_NUMBER_SOURCE,
  payment_method: PAYMENT_METHOD,
  client_operation: CLIENT_OPERATION,
  recurring_case_adoption: RECURRING_CASE_ADOPTION,
  token: TOKEN,
  actor_kind: ACTOR_KIND,
  bridge_datev: BRIDGE_DATEV,
  duo_sync: DUO_SYNC,
  input_tax_fact: INPUT_TAX_FACT,
  input_tax_rule: INPUT_TAX_RULE,
  input_tax_verdict: INPUT_TAX_VERDICT,
  vat_treatment: VAT_TREATMENT,
  vat_assessment_status: VAT_ASSESSMENT_STATUS,
  log_level: LOG_LEVEL,
  health: HEALTH,
  readiness: READINESS,
};

const UNKNOWN: StatusDescriptor = { label: "—", kind: "neutral" };

/**
 * Status-Wert einer Achse in Label + Badge-Farbe auflösen.
 *
 * Leerer Wert → neutraler Platzhalter. Unbekannter Wert → der Rohwert als
 * Label, damit ein neu eingeführter DB-Wert sichtbar auffällt statt still zu
 * verschwinden. Der Registry-Test fängt genau diesen Fall vorher ab.
 */
export function resolveStatus(
  axis: StatusAxis,
  value: string | null | undefined,
): StatusDescriptor {
  if (!value) return UNKNOWN;
  return STATUS_REGISTRY[axis][value] ?? { label: value, kind: "neutral" };
}

/**
 * Legende einer Achse für `StatusHeader`: alle möglichen Zustände als
 * {label, kind, meaning}, gespeist aus der Registry (SSOT). So bleiben die
 * Erklärungen in den Spaltenköpfen synchron mit Labels/Farben. `only`
 * schränkt auf eine Reihenfolge/Teilmenge ein (unbekannte Keys werden still
 * übersprungen).
 */
export function axisLegend(
  axis: StatusAxis,
  only?: readonly string[],
): Array<{ value: string; label: string; kind: StatusKind; meaning: string }> {
  const map = STATUS_REGISTRY[axis];
  const keys = only ?? Object.keys(map);
  return keys
    .map((k) => [k, map[k]] as const)
    .filter((e): e is readonly [string, StatusDescriptor] => Boolean(e[1]))
    .map(([value, d]) => ({ value, label: d.label, kind: d.kind, meaning: d.description ?? "" }));
}

/** Erreichte Pipeline-Stufe (`processing_stage`) auflösen — nur Beleg. */
export function resolveStage(stage: string | null | undefined): StatusDescriptor | null {
  if (!stage) return null;
  return resolveStatus("document_stage", stage);
}

/**
 * Die Stufen, die ein Fortschrittsbalken als Knoten zeigt. Bewusst NICHT alle
 * Werte von `document_stage`: `extracted` ist eine Onboarding-Zwischenstufe des
 * Light-Passes und `proposed` eine historische Endstufe — beide bekommen
 * keinen eigenen Knoten, sonst zeigt der normale Beleg-Flow Phasen, die er
 * nie durchläuft.
 */
export const BELEG_STAGE_FLOW = ["classified", "preprocessed", "interpreted"] as const;

/**
 * Index der erreichten Stufe in `BELEG_STAGE_FLOW`; -1 = noch keine.
 *
 * Existiert, weil `indexOf` auf der rohen Stufe für jeden Wert außerhalb des
 * Flows -1 liefert — ein Beleg auf `extracted` sah dadurch in allen drei
 * Fortschrittsanzeigen aus, als hätte er NICHTS erreicht. Die Zuordnung der
 * Sonderfälle steht deshalb hier und nicht dreimal in der UI:
 *  - `extracted` → wie `classified`. Bewusst konservativ: der Light-Pass
 *    (Classifier + Preprocessor ohne Interpreter) garantiert die volle
 *    Vorverarbeitung nicht, und zu viel Grün wäre die teurere Falschaussage.
 *  - `proposed`  → letzte Stufe; Altdaten aus der Zeit, als das Booking-Modul
 *    noch Teil der Pipeline war.
 */
export function reachedStageIndex(stage: string | null | undefined): number {
  if (!stage) return -1;
  if (stage === "extracted") return 0;
  if (stage === "proposed") return BELEG_STAGE_FLOW.length - 1;
  return (BELEG_STAGE_FLOW as readonly string[]).indexOf(stage);
}

/** Eingangsgrößen der Ereignis-Ableitung — alles, was am Event persistiert ist. */
export interface EventBookingStateInput {
  /** Status des jüngsten journal_entry an DIESEM Event, null = kein Satz. */
  proposalStatus?: string | null;
  /** `client_accounting_event.no_booking_required_reason` */
  noBookingRequiredReason?: string | null;
  /** `client_accounting_event.superseded_by_event_id != null` */
  superseded?: boolean;
  /** Eine blockierende Rückfrage hängt an diesem Ereignis. */
  blocked?: boolean;
  /** Vorausgeplantes Ereignis aus einer Wiederkehr-Regel, Evidenz fehlt noch. */
  planned?: boolean;
}

/**
 * Buchungs-Zustand eines Ereignisses ableiten — die EINE Regel, damit
 * Kontoauszug und Sachverhalts-Timeline denselben Zustand gleich benennen.
 * Vorher hieß derselbe Fall im Auszug „ohne Buchung" und in der Timeline
 * „Offen", was wie zwei verschiedene Zustände aussah.
 *
 * `value` kommt mit zurück, weil Aufrufer daran verzweigen (z.B. den
 * Begründungstext statt der generischen Beschreibung in den Tooltip legen).
 */
export function resolveEventBookingState(
  input: EventBookingStateInput,
): StatusDescriptor & { value: string } {
  const value = input.superseded
    ? "superseded"
    : input.noBookingRequiredReason
      ? "no_booking_required"
      : input.blocked
        ? "blocked"
        : input.proposalStatus
          ? input.proposalStatus
          : input.planned
            ? "planned"
            : "open";
  const desc = resolveStatus("event_booking", value);
  // Die hinterlegte Begründung schlägt den generischen Erklärtext — sie ist
  // die eigentliche Antwort auf „warum wird hier nicht gebucht?".
  return value === "no_booking_required" && input.noBookingRequiredReason
    ? { ...desc, value, description: input.noBookingRequiredReason }
    : { ...desc, value };
}

/* ══════════════════════════════════════════════════════════════════════
   ÜBERGÄNGE
   ══════════════════════════════════════════════════════════════════════ */

/**
 * Ein Übergang zwischen zwei Zuständen.
 *
 * `from: null` ist der Eintritt — wie ein Ding in die Achse hineinkommt.
 * `to: null` gibt es nicht: wer die Achse verlässt, tut das über einen
 * Endzustand, und der steht in der Descriptor-Map.
 *
 * **`trigger` ist technisch und englisch, `label` ist die Anzeige.** Bis
 * 2026-09-07 trug `trigger` beides in einem deutschen Satz — damit gab es
 * keinen stabilen Schlüssel, den ein State-Machine-Log speichern könnte, und
 * eine umformulierte Beschriftung hätte still die Log-Historie zerschnitten
 * (F150 T150.1).
 */
export interface StateTransition {
  /**
   * Nur setzen, wenn der Übergang **nicht** auf der Standardachse der Maschine
   * liegt. Ein Prozess darf mehrere Achsen schreiben (siehe
   * `document_status`), ohne dass die Achsen ihren eigenen Wertebereich
   * und ihren Deckungstest verlieren.
   */
  axis?: StatusAxis;
  /** Ausgangszustand, oder `null` für den Eintritt in die Achse. */
  from: string | null;
  to: string;
  /**
   * Technischer Name des Übergangs — englisch, `snake_case`. Das ist der
   * Wert, den das spätere State-Machine-Log schreibt. Er darf sich innerhalb
   * einer Maschine wiederholen: derselbe Auslöser kann aus mehreren
   * Zuständen feuern.
   */
  trigger: string;
  /** Deutsche Beschriftung — was ein Mensch liest. */
  label: string;
  /** Wer ihn auslöst: ein Wert der Achse `actor_kind`, oder „system". */
  by?: string;
}

/**
 * Ein Prozess und die Übergänge, die er schreibt.
 *
 * Der Schlüssel in `STATE_MACHINES` ist der **Prozess**, nicht die Spalte —
 * englisch, weil ihn Maschinen lesen. Meist deckt sich beides, dann steht in
 * `axis` genau eine Achse und kein Übergang setzt seine eigene.
 */
export interface StateMachine {
  /** Achse, auf die sich Übergänge ohne eigenes `axis` beziehen. */
  axis: StatusAxis;
  description: string;
  transitions: StateTransition[];
}

/**
 * Die Zustandsmaschinen, soweit sie aufgeschrieben sind.
 *
 * Bis 2026-09-07 standen Übergänge als **Prosa im Kommentar** — vier Achsen
 * hatten einen „Übergänge:"-Block, ein Dutzend weitere Pfeile im Fließtext.
 * Zwei Tabellen lagen in der Doku, eine dritte Form im Code
 * (`CASE_DOCUMENT_NUMBER_MODE_TRANSITIONS`, vollvermascht und anders
 * geschnitten). Nichts davon war abfragbar, nichts prüfbar (L-74).
 *
 * Hier stehen sie als Daten. Der Registry-Test prüft, dass jedes `from` und
 * `to` ein Schlüssel seiner Achse ist — ein umbenannter Zustand macht die
 * Maschine rot, statt sie still falsch werden zu lassen.
 *
 * ## Was hier NICHT steht
 * Die 45 Achsen, die keinen Prozess abbilden. Sie sagen, *was* etwas ist
 * (`document_category`, `actor_kind`) oder werden bei jedem Aufruf neu gerechnet
 * (`confidence`, `mahnstufe`) — beides hat keine Übergänge, weil sich nichts
 * bewegt. Sie werden Klassen und ziehen in eine eigene Datei um (F151).
 * Eine fehlende Maschine ist deshalb **keine** automatische Lücke; offen sind
 * heute nur die dreizehn kurzen Achsen aus Rang 3 (Owner 2026-09-07:
 * zurückgestellt, „fast nur zwei Zustände").
 */
export const STATE_MACHINES: Record<string, StateMachine> = {
  /* ── Beleg ──────────────────────────────────────────────────────────── */

  document_status: {
    axis: "document_status",
    description:
      "Der Weg eines Belegs bis „erledigt\" — EINE State-Machine am Beleg (F289, belege.md R14). " +
      "Übergänge aus `SOURCE_DOC_STATUS_TRANSITIONS` (dieselbe Paarmenge erzwingt die DB); " +
      "`document_stage` ist die Position *innerhalb* von `extracting`, kein eigener Weg.",
    transitions: [
      ...SOURCE_DOC_STATUS_TRANSITIONS.flatMap((t) =>
        (t.from ?? [null]).map((from) => ({ from, to: t.to, trigger: t.trigger, label: t.by })),
      ),

      // — Stufen innerhalb von `extracting`, `…invoices.processing_stage`.
      //   Resume-Anker des Workflows, nicht nur Anzeige: ein von Hand
      //   gesetzter Wert kann Belege dauerhaft überspringen lassen. —
      { axis: "document_stage", from: null, to: "classified", trigger: "stage_classified", label: "Belegart erkannt (Cheap-Classifier)", by: "system" },
      { axis: "document_stage", from: "classified", to: "extracted", trigger: "stage_extracted", label: "Grunddaten ausgelesen — Schnelldurchlauf des Onboardings, hier endet er", by: "system" },
      { axis: "document_stage", from: "classified", to: "preprocessed", trigger: "stage_preprocessed", label: "OCR und Strukturierung durch", by: "system" },
      { axis: "document_stage", from: "preprocessed", to: "interpreted", trigger: "stage_interpreted", label: "fachliche Bedeutung ermittelt (Rolle, Positionen, Lieferant)", by: "system" },
      { axis: "document_stage", from: "interpreted", to: "proposed", trigger: "stage_proposed", label: "historisch — seit 2026-07-06 entstehen Vorschläge am Sachverhalt", by: "system" },
    ],
  },

  document_filing: {
    axis: "document_filing",
    description:
      "Ob das DUO-Werkzeug den Beleg nach dem DATEV-Push in Unternehmen Online einsortiert hat (F216). " +
      "Dritte, parallele Achse des Belegs: sie beginnt erst, wenn der Beleg einen Stapel trägt und der " +
      "Stapel quittiert ist. `failed` ist kein Endzustand — der Beleg bleibt in der Queue.",
    transitions: [
      { from: null, to: "pending", trigger: "batch_confirmed", label: "der Stapel des Belegs ist quittiert, der Ablageort steht fest", by: "system" },
      { from: "pending", to: "filed", trigger: "filing_reported", label: "das Werkzeug meldet filed oder skipped", by: "api" },
      { from: "pending", to: "failed", trigger: "filing_failed", label: "das Werkzeug meldet failed mit Grund", by: "api" },
      { from: "failed", to: "filed", trigger: "filing_reported", label: "erneuter Versuch gelungen", by: "api" },
    ],
  },

  document_duo_upload: {
    axis: "document_duo_upload",
    description:
      "Ob ein Beleg, dem Ludwig eine BEDI-ID gegeben hat, schon in DUO liegt (F547). Die Achse beginnt mit dem " +
      "ersten Buchungssatz eines Belegs ohne DATEV-Referenz; die BEDI-ID ist ab da Beleglink im DATEV-Export. " +
      "`failed` ist kein Endzustand — der Beleg bleibt in der Upload-Queue.",
    transitions: [
      { from: null, to: "pending", trigger: "bedi_guid_issued", label: "erster Buchungssatz des Belegs, Ludwig vergibt die BEDI-GUID", by: "system" },
      { from: "pending", to: "uploaded", trigger: "duo_upload_reported", label: "das Werkzeug meldet uploaded", by: "api" },
      { from: "pending", to: "failed", trigger: "duo_upload_failed", label: "das Werkzeug meldet failed mit Grund", by: "api" },
      { from: "failed", to: "uploaded", trigger: "duo_upload_reported", label: "erneuter Versuch gelungen", by: "api" },
    ],
  },

  /* ── Sachverhalt und Buchung ────────────────────────────────────────── */

  accounting_case: {
    axis: "accounting_case",
    description:
      "Der fachliche Weg eines Sachverhalts durch den Review. `needs_clarification` sticht " +
      "`waiting_for_documents`: wer eine echte Rückfrage offen hat, zeigt das, auch wenn " +
      "zusätzlich Unterlagen fehlen.",
    transitions: [
      { from: null, to: "in_pipeline", trigger: "case_created", label: "Sachverhalt entsteht am Beleg-Ereignis", by: "system" },
      { from: "in_pipeline", to: "open", trigger: "pipeline_completed", label: "Verarbeitung durch — der Sachverhalt liegt zur Bearbeitung", by: "system" },
      { from: "open", to: "needs_clarification", trigger: "clarification_raised", label: "eine Rückfrage wurde gestellt", by: "agent" },
      { from: "waiting_for_documents", to: "needs_clarification", trigger: "clarification_raised", label: "eine Rückfrage kommt dazu und sticht die fehlende Unterlage", by: "agent" },
      { from: "needs_clarification", to: "open", trigger: "clarification_answered", label: "die Rückfrage ist beantwortet", by: "user" },
      { from: "open", to: "waiting_for_documents", trigger: "document_expected", label: "eine Unterlage wird erwartet — fehlender Beleg ist keine Frage", by: "agent" },
      { from: "waiting_for_documents", to: "open", trigger: "expected_document_arrived", label: "die erwartete Unterlage ist da", by: "system" },
      { from: "open", to: "closed_accepted", trigger: "case_accepted", label: "abgenommen — der Trigger stempelt die Quelldokumente auf „erledigt\"", by: "user" },
      // P18: DB-Wert bleibt closed_accepted, angezeigt wird der abgeleitete Pseudowert.
      { from: "open", to: "closed_without_booking", trigger: "all_events_waived", label: "letztes Ereignis „keine Buchung nötig“ — schließt als closed_accepted ohne Satz", by: "agent" },
      { from: "open", to: "closed_rejected", trigger: "case_rejected", label: "verworfen", by: "user" },
      { from: "open", to: "closed_superseded", trigger: "case_merged", label: "durch einen anderen Sachverhalt abgelöst (Zusammenführung)", by: "agent" },
      { from: "closed_accepted", to: "open", trigger: "case_reopened", label: "wieder geöffnet — die Erledigt-Stempel an den Belegen bleiben bewusst stehen", by: "user" },
    ],
  },

  journal_entry: {
    axis: "journal_entry",
    description:
      "Die Audit-Achse der Buchung. Exportiert wird ausschließlich `accepted`, nicht `posted` — " +
      "der Reviewer gibt für DATEV frei, er schreibt nicht fest. `posted` ist für eine künftige " +
      "eigene Festschreibung reserviert und entsteht heute nur über den DATEV-Import.",
    transitions: [
      { from: null, to: "proposed", trigger: "booking_proposed", label: "Vorschlag am Sachverhalt entstanden", by: "agent" },
      { from: "proposed", to: "reversed", trigger: "proposal_withdrawn", label: "zurückgezogen — meist von Ludwig (proposal_rationale.withdrawn_by_agent), sonst von der Kanzlei abgelehnt (review_reject_reason)", by: "agent" },
      { from: "proposed", to: "accepted", trigger: "booking_released", label: "für DATEV freigegeben", by: "user" },
      { from: "accepted", to: "proposed", trigger: "release_withdrawn", label: "Freigabe zurückgenommen — nur solange nicht exportiert", by: "user" },
      { from: "accepted", to: "posted", trigger: "found_posted_in_datev", label: "der DATEV-Import meldet den Satz als dort bereits Ist", by: "system" },
      { from: "accepted", to: "reversed", trigger: "booking_reversed", label: "storniert — nach dem Export der einzige verbliebene Weg", by: "user" },
      { from: "posted", to: "reversed", trigger: "booking_reversed", label: "storniert", by: "user" },
    ],
  },

  agent_run: {
    axis: "agent_run_state",
    description:
      "Der Lauf (F473/F474): ein „Lauf starten\"-Anstoß legt ihn an, der Fortschalt-Kern beendet ihn. " +
      "Dazwischen gibt es keinen Wartezustand — jedes Schritt-Ende legt sofort den nächsten Agent-Schritt an oder beendet den Lauf.",
    transitions: [
      { from: null, to: "running", trigger: "run_started", label: "Anstoß (Korb-Freigabe, Admin, Rückgabe an Ludwig, vorgemerkter Anstoß) oder direkter Start", by: "system" },
      { from: "running", to: "done", trigger: "run_finished", label: "letzter Schritt regulär beendet, nichts mehr zu tun", by: "system" },
      { from: "running", to: "running", trigger: "step_retried", label: "Schritt technisch abgebrochen — einmal je Phase ein Wiederholungs-Schritt, zugestellt nach 10 Minuten", by: "system" },
      { from: "running", to: "stopped", trigger: "run_stopped", label: "beendet mit Grund — keine Arbeit, Reparatur verbraucht, Queue fehlt, abgelöst, nie übernommen, Wiederholung gescheitert", by: "system" },
      { from: "running", to: "failed", trigger: "run_failed", label: "ein Schritt des Laufs ist gescheitert", by: "system" },
    ],
  },
  export_batch: {
    axis: "export_batch",
    description:
      "Der Buchungszyklus: die Klammer um die Bearbeitung eines Zeitraums, vom Eröffnen bis " +
      "zum Wiederfinden in DATEV. Wer gerade dran ist, IST der Zustand. Die längste Kette im " +
      "System — elf Zustände über Agent, Kanzlei, Bridge und DATEV.",
    transitions: [
      { from: null, to: "prepared", trigger: "cycle_opened", label: "Zyklus eröffnet — von Hand (Kanzlei) oder über Kette, Onboarding und Freigabe (System)", by: "system" },
      { from: "prepared", to: "agent", trigger: "released_to_agent", label: "Dateikorb freigegeben (sofort beim Abschicken oder nach der Pipeline) — der Zyklus ist bei Ludwig. Dieselbe Kante nimmt die Rückgabe durch die Kanzlei (returned_to_agent)", by: "system" },
      { from: "agent", to: "prepared", trigger: "agent_run_finished", label: "Durchgang beendet — der Zyklus liegt wieder bereit. Dieselbe Kante nimmt das Zurücksetzen durch die Kanzlei (reset)", by: "agent" },
      { from: "agent", to: "review", trigger: "taken_over_after_idle", label: "die Kanzlei übernimmt, weil Ludwig seit zwei Stunden still ist", by: "user" },
      { from: "agent", to: "ready", trigger: "export_created", label: "freigegeben und geschnitten, ohne dass die Kanzlei vorher übernahm", by: "user" },
      { from: "prepared", to: "review", trigger: "review_started", label: "nur manuell buchen — die Kanzlei übernimmt die Abnahme statt des nächsten Durchgangs", by: "user" },
      { from: "review", to: "agent", trigger: "returned_to_agent", label: "die Kanzlei gibt an Ludwig zurück", by: "user" },
      { from: "prepared", to: "prepared", trigger: "reset", label: "Zyklus zurückgesetzt", by: "user" },
      { from: "review", to: "prepared", trigger: "reset", label: "Zyklus zurückgesetzt", by: "user" },
      { from: "review", to: "ready", trigger: "batch_released", label: "abgenommen und geschnitten — die Sätze sind geclaimt und gesperrt", by: "user" },
      { from: "ready", to: "review", trigger: "export_cancelled", label: "Export zurückgenommen, bevor die Bridge ihn holte", by: "user" },
      { from: "ready", to: "exporting", trigger: "bridge_picked_up", label: "die Bridge holt den Stapel beim nächsten Poll", by: "system" },
      { from: "exporting", to: "inspection", trigger: "datev_received", label: "übertragen — DATEV prüft, noch keine Quittung", by: "system" },
      { from: "inspection", to: "confirmed", trigger: "datev_acknowledged", label: "DATEV hat quittiert; der Folge-Zyklus ist eröffnet", by: "system" },
      { from: "inspection", to: "failed", trigger: "datev_rejected", label: "DATEV hat den Stapel abgelehnt — der Claim bleibt (human-hold)", by: "system" },
      { from: "failed", to: "ready", trigger: "released_again", label: "erneut freigegeben", by: "user" },
      { from: "failed", to: "review", trigger: "release_withdrawn", label: "Freigabe zurückgenommen", by: "user" },
      { from: "confirmed", to: "mirrored", trigger: "found_in_mirror", label: "im DATEV-Spiegel wiedergefunden (ID-Kante) — die Nachlese steht aus", by: "system" },
      { from: "mirrored", to: "closed", trigger: "reconciled", label: "abgeglichen — es gibt nichts mehr zu tun", by: "system" },
      { from: "prepared", to: "cancelled", trigger: "discarded", label: "verworfen — die Buchungen sind wieder frei", by: "user" },
      { from: "agent", to: "cancelled", trigger: "discarded", label: "verworfen — die Buchungen sind wieder frei", by: "user" },
      { from: "review", to: "cancelled", trigger: "discarded", label: "verworfen — die Buchungen sind wieder frei", by: "user" },
    ],
  },

  file_basket: {
    axis: "file_basket",
    description:
      "Der Dateikorb (F280): die Anlieferung eines Mandanten zwischen zwei Freigaben. Der Korb ist " +
      "die Anlieferung, der Stapel der Buchungszeitraum.",
    transitions: [
      { from: null, to: "open", trigger: "basket_opened", label: "erster Beleg ohne offenen Korb — der Korb entsteht", by: "system" },
      { from: "open", to: "submitted", trigger: "basket_submitted", label: "„Korb verarbeiten\" auf der Eingangsseite oder POST /release der Intake-API", by: "user" },
      { from: "submitted", to: "released", trigger: "basket_released", label: "die Pipeline ist durch (oder 24 h vorbei) — die Stapel gehen an Ludwig", by: "system" },
      { from: "released", to: "completed", trigger: "basket_completed", label: "der letzte Beleg ist erledigt", by: "system" },
    ],
  },

  /* ── Wer am Zug ist, Mandant, Partner, Lauf ─────────────────────────── */

  disposition: {
    axis: "disposition",
    description:
      "Wer am Zug ist. Kurze Kette, hohe Sichtbarkeit — sie beantwortet „warum liegt der Fall\". " +
      "`client` ist derzeit stillgelegt: ohne Portal-Betrieb liegen Fälle bei Agent oder Kanzlei.",
    transitions: [
      { from: null, to: "agent", trigger: "case_created", label: "ein neuer Sachverhalt landet bei Ludwig", by: "system" },
      { from: "agent", to: "accounting", trigger: "handed_to_accounting", label: "Ludwig kommt nicht weiter — die Kanzlei ist am Zug", by: "agent" },
      { from: "accounting", to: "agent", trigger: "handed_back_to_agent", label: "die Kanzlei gibt zurück an Ludwig", by: "user" },
      { from: "agent", to: "client", trigger: "question_to_client", label: "Rückfrage an den Mandanten", by: "agent" },
      { from: "client", to: "accounting", trigger: "client_answered", label: "der Mandant hat geantwortet", by: "user" },
    ],
  },

  client_lifecycle: {
    axis: "client_lifecycle",
    description:
      "Der Weg eines Mandanten von der Anlage über die Einrichtung bis zum Buchen, Pausieren oder Beenden. " +
      "Nichts läuft von selbst weiter: weder `processing` noch `failed` haben einen automatischen Wiederholungslauf. " +
      "Die Übergänge stehen einmal in `CLIENT_LIFECYCLE_TRANSITIONS`.",
    transitions: [...CLIENT_LIFECYCLE_TRANSITIONS],
  },

  tenant_lifecycle: {
    axis: "tenant_lifecycle",
    description:
      "Der Weg einer Kanzlei vom Anlegen über das Setup bis zur Freischaltung oder zum Ende. Freigeschaltet wird von " +
      "Hand, wenn alle Punkte der Setup-Checkliste erledigt sind; kein Zustand sperrt etwas. Die Übergänge stehen " +
      "einmal in `TENANT_LIFECYCLE_TRANSITIONS`.",
    transitions: [...TENANT_LIFECYCLE_TRANSITIONS],
  },
  client_onboarding: {
    axis: "client_onboarding",
    description:
      "Der Weg eines Mandanten bis zur Buchbarkeit. Wird selten durchlaufen, dann aber von " +
      "jemandem, der nicht weiß, was noch fehlt. Nichts läuft von selbst weiter: weder " +
      "`processing` noch `failed` haben einen automatischen Wiederholungslauf.",
    transitions: [
      { from: null, to: "created", trigger: "client_created", label: "Mandant in Ludwig angelegt", by: "user" },
      { from: "created", to: "importing", trigger: "bridge_poll_started", label: "die Bridge lädt Stammdaten, Konten und Buchungshistorie aus DATEV", by: "system" },
      { from: "importing", to: "processing", trigger: "import_finished", label: "Daten geladen — die Pipeline bereitet sie auf", by: "system" },
      { from: "processing", to: "review", trigger: "preparation_finished", label: "Aufbereitung durch — bis zur Freigabe ist der Mandant NICHT buchbar", by: "system" },
      { from: "review", to: "ready", trigger: "review_completed", label: "Bankverbindungen und Buchungsbeginn bestätigt — der Mandant ist buchbar", by: "user" },
      { from: "importing", to: "failed", trigger: "onboarding_aborted", label: "der Import ist abgebrochen", by: "system" },
      { from: "processing", to: "failed", trigger: "onboarding_aborted", label: "die Aufbereitung ist abgebrochen", by: "system" },
      { from: "failed", to: "importing", trigger: "onboarding_restarted", label: "bewusst neu angestoßen", by: "user" },
    ],
  },

  business_partner: {
    axis: "business_partner",
    description:
      "Vom erkannten Namen zum bebuchbaren Geschäftspartner. Der Weg ist kurz, die Frage " +
      "„warum hängt der noch\" häufig — sie beantwortet sich mit `proposed`.",
    transitions: [
      { from: null, to: "proposed", trigger: "partner_detected", label: "aus einem Beleg automatisch erkannt", by: "system" },
      { from: null, to: "draft", trigger: "partner_drafted", label: "angelegt, aber noch nicht ausgearbeitet", by: "user" },
      { from: "draft", to: "proposed", trigger: "partner_submitted", label: "zur Bestätigung vorgelegt", by: "user" },
      { from: "proposed", to: "confirmed", trigger: "partner_confirmed", label: "die Kanzlei bestätigt — ab jetzt bebuchbar", by: "user" },
      { from: "confirmed", to: "proposed", trigger: "partner_reopened", label: "Bestätigung zurückgenommen", by: "user" },
    ],
  },

  run_gate: {
    axis: "run_gate",
    description:
      "Die Tore eines Agentenlaufs. `running` ist der DB-Wert NULL — der Schritt ist betreten " +
      "und noch offen. `blocked` ist kein Endzustand: wird das Gate grün, geht es weiter; " +
      "zweimal dasselbe Gate eskaliert an den Menschen.",
    transitions: [
      { from: null, to: "running", trigger: "step_entered", label: "Schritt betreten, Gate noch offen", by: "agent" },
      { from: "running", to: "passed", trigger: "gate_passed", label: "Ludwig hat im Schritt gearbeitet und ihn grün verlassen", by: "agent" },
      { from: "running", to: "auto_passed", trigger: "gate_auto_passed", label: "der Server hat das Gate aus den Daten heraus als erfüllt gerechnet — erledigt, nicht übersprungen", by: "system" },
      { from: "running", to: "blocked", trigger: "gate_blocked", label: "Übergang abgelehnt, das Gate war rot", by: "system" },
      { from: "blocked", to: "running", trigger: "gate_retried", label: "erneuter Anlauf, nachdem sich etwas geändert hat", by: "agent" },
      { from: "blocked", to: "overridden", trigger: "gate_overridden", label: "mit begründeter Ausnahme passiert — jeder offene Fall musste benannt werden", by: "user" },
      { from: "blocked", to: "unresolved", trigger: "run_closed_while_red", label: "beim Lauf-Abschluss war das Gate noch rot — unvollständiger Abschluss, kein Durchlauf", by: "system" },
    ],
  },

  /* ── Technische Läufe ───────────────────────────────────────────────── */

  ops_job: {
    axis: "job",
    description:
      "Der durable Job in `ops_jobs`. Job-Erfolg ist nicht Beleg-Erfolg: der Ingest-Handler wirft nicht, der Job wird auch dann `succeeded`, wenn der Beleg intern scheiterte.",
    transitions: [
      { from: null, to: "queued", trigger: "job_enqueued", label: "eingereiht", by: "system" },
      { from: "queued", to: "running", trigger: "job_claimed", label: "Worker greift ihn (zählt `attempts` hoch)", by: "system" },
      { from: "running", to: "succeeded", trigger: "job_succeeded", label: "durchgelaufen", by: "system" },
      { from: "running", to: "queued", trigger: "job_retried", label: "Fehler — Wiederholung nach 60 s; der Reaper requeued zusätzlich, wenn `locked_at` zu alt ist", by: "system" },
      { from: "running", to: "failed", trigger: "job_attempts_exhausted", label: "Versuche erschöpft", by: "system" },
      { from: "queued", to: "failed", trigger: "job_type_unknown", label: "unbekannter `job_type` — sofort, ohne Wiederholung", by: "system" },
    ],
  },

  browser_upload: {
    axis: "upload",
    description:
      "Der Browser-Upload einer Datei. Reiner Client-Zustand, überlebt keinen Reload. `done` heißt nur „Datei ist angekommen\" — ob Klassifizierung und Ingest starteten, steht daneben.",
    transitions: [
      { from: null, to: "queued", trigger: "file_selected", label: "Datei ausgewählt oder abgelegt", by: "user" },
      { from: "queued", to: "uploading", trigger: "transfer_started", label: "Übertragung beginnt", by: "system" },
      { from: "uploading", to: "finalizing", trigger: "transfer_finished", label: "Datei liegt im Speicher, Eintrag wird angelegt", by: "system" },
      { from: "finalizing", to: "done", trigger: "entry_created", label: "Eintrag steht", by: "system" },
      { from: "queued", to: "error", trigger: "upload_aborted", label: "Abbruch vor der Übertragung", by: "system" },
      { from: "uploading", to: "error", trigger: "upload_aborted", label: "Abbruch während der Übertragung", by: "system" },
      { from: "finalizing", to: "error", trigger: "upload_aborted", label: "Abbruch beim Anlegen des Eintrags", by: "system" },
    ],
  },

  processing_dispatch: {
    axis: "dispatch",
    description:
      "Der Anstoß der Verarbeitung aus dem Browser. `failed` heißt „Start misslungen\", nicht „Beleg gescheitert\" — der Beleg steht danach unverändert auf `pending`.",
    transitions: [
      { from: null, to: "queued", trigger: "dispatch_requested", label: "Verarbeitung angestoßen", by: "user" },
      { from: "queued", to: "starting", trigger: "dispatch_sent", label: "Aufruf abgesetzt", by: "system" },
      { from: "starting", to: "running", trigger: "dispatch_acknowledged", label: "Workflow bestätigt den Start", by: "system" },
      { from: "running", to: "done", trigger: "processing_finished", label: "der Beleg-Status meldet das Ende", by: "system" },
      { from: "running", to: "stuck", trigger: "dispatch_wait_timeout", label: "nach 5 Minuten hört der Browser auf zu warten — serverseitig läuft es weiter", by: "system" },
      { from: "starting", to: "failed", trigger: "dispatch_failed", label: "der Aufruf kam nicht durch", by: "system" },
    ],
  },
};

/**
 * Klartext-Name der Achse. Führt den Tooltip an („Sachverhalt · Klärung
 * offen · …"), damit ein Status nie ohne seinen Bezug dasteht — dieselbe
 * Farbe bedeutet je nach Achse etwas anderes.
 */
export const AXIS_LABEL: Record<StatusAxis, string> = {
  document_status: "Belegstatus",
  document_review_reason: "Prüfgrund",
  document_stage: "Verarbeitungsstufe",
  document_character: "Beleg-Charakter",
  document_done_via: "Erledigt durch",
  document_filing: "DUO-Ablage",
  document_duo_upload: "Upload nach DUO",
  document_booking: "Buchung am Beleg",
  document_stuck: "Beleg-Zustand",
  file_basket: "Dateikorb",
  file_basket_warning: "Hinweis",
  document_category: "Belegkategorie",
  collection_kind: "Art der Dokumentgruppe",
  document_direction: "Belegrichtung",
  job: "Auftrag",
  upload: "Upload",
  dispatch: "Stapellauf",
  accounting_case: "Sachverhalt",
  event_kind: "Ereignisart",
  document_number_mode: "Belegnummern-Modus",
  event_booking: "Buchung (Ereignis)",
  disposition: "Zuständig",
  clarification_severity: "Rückfrage",
  clarification: "Stand",
  clarification_type: "Art",
  expectation_maturity: "Reife",
  case_account_balance: "Kontostand",
  expectation_kind: "Erwartet",
  review_tab: "Prüfbedarf",
  review_reason: "Prüfgrund",
  journal_entry: "Buchung",
  journal_entry_datev_stage: "Weg nach DATEV",
  journal_entry_origin: "Herkunft",
  confidence: "Sicherheit",
  // — Fakten —
  fact_certainty: "Sicherheit des Fakts",
  fact_group: "Faktengruppe",
  fact_open_point_reason: "Offener Punkt",
  fact_source_kind: "Quellenart",
  journal_entry_origin_method: "Entscheidungsweg",
  judge: "Prüf-KI",
  export_case: "DATEV-Export",
  export_bucket: "DATEV-Export",
  run_outcome: "Buchungslauf",
  agent_run_step_outcome: "Schritt-Ende",
  agent_run_banner: "Lauf-Leiste",
  agent_run_step_end_cause: "Ursache",
  agent_run_state: "Lauf-Zustand",
  agent_run_phase: "Phase",
  agent_run_stop_reason: "Grund",
  run_gate: "Gate",
  business_partner: "Geschäftspartner",
  ledger_account: "Konto",
  ledger_account_datev_sync: "DATEV-Sync",
  ledger_account_type: "Kontoart",
  clearing_account_type: "Verrechnungskonto",
  user: "Zugang",
  user_kind: "Benutzerart",
  staff_role: "Team-Rolle",
  role: "Rolle",
  booking_cycle: "Buchungsjahr",
  rule_mode: "Buchungsweise",
  integration: "Bank-Anbindung",
  convention: "Konvention",
  convention_origin: "Herkunft",
  product_finding: "Produktbefund",
  product_finding_priority: "Dringlichkeit",
  product_finding_document_kind: "Dokumentart",
  client_onboarding: "Onboarding",
  client_lifecycle: "Mandant",
  tenant_lifecycle: "Kanzlei",
  client_onboarding_verdict: "Onboarding-Urteil",
  bank_match_stage: "DATEV-Historie",
  mirror_match: "DATEV-Abgleich",
  reconciliation_run: "Abgleich-Lauf",
  export_batch: "Buchungszyklus",
  batch_commit: "Festschreibung",
  datev_check: "DATEV-Prüfung",
  statement_expectation: "Kontoauszug",
  payment_account_standing: "Kontozustand",
  open_item_settlement: "Ausgleich",
  open_item_line_kind: "Zeilenart",
  datev_link: "Verknüpfung",
  plausibility: "Ergebnis",
  document_number_source: "Quelle",
  payment_method: "Zahlungsweg-Zustand",
  client_operation: "Betriebszustand",
  recurring_case_adoption: "Übernahme",
  token: "Token",
  actor_kind: "Akteur",
  bridge_datev: "Bridge",
  duo_sync: "DUO-Abgleich",
  input_tax_fact: "Vorsteuer-Fakt",
  input_tax_rule: "Vorsteuer-Regel",
  input_tax_verdict: "Vorsteuer-Verdikt",
  vat_treatment: "USt-Behandlung",
  vat_assessment_status: "Stand der USt-Einschätzung",
  log_level: "Level",
  health: "Systemcheck",
  readiness: "Konfiguration",
};

/**
 * Technische Herkunft der Achse — DB-Spalte oder „abgeleitet/ephemer".
 *
 * Steht im Status-Dialog unter dem Achsen-Namen, damit man von der Anzeige
 * zurück auf die Datenquelle kommt, ohne im Code zu suchen. Der Wert ist
 * bewusst der DB-Bezeichner, nicht die Übersetzung.
 */
export const AXIS_SOURCE: Record<StatusAxis, string> = {
  document_status: "client_source_docs.status",
  document_review_reason: "client_source_docs.review_reason (nur in agent_review/human_review)",
  document_stage: "client_source_docs_invoices.processing_stage",
  document_character: "client_source_docs.class_document_kind",
  document_done_via: "client_source_docs.done_via (+ done_at, done_reason)",
  document_filing: "client_source_docs.filed_at / filing_failed_at (F216)",
  document_duo_upload: "client_source_docs.ludwig_bedi_guid / duo_uploaded_at / duo_upload_failed_at (F547)",
  document_booking: "berechnet — lebender Satz über Ereignis oder journal_entry.source_doc_id, sonst status done (F236)",
  document_stuck: "berechnet — hasInvoiceRow + Listen-Variante (ephemer)",
  file_basket: "client_file_baskets.state",
  file_basket_warning: "client_file_baskets.warnings[].code (Snapshot beim Abschicken)",
  document_category: "client_source_docs.doc_category",
  collection_kind: "client_source_docs.collection_kind",
  document_direction: "client_source_docs_invoices.doc_direction",
  job: "ops_jobs.status",
  upload: "ephemer — React-State im Browser, keine DB-Spalte",
  dispatch: "ephemer — React-State im Verarbeitungs-Panel",
  accounting_case: "client_accounting_case.lifecycle_status",
  event_kind: "client_accounting_event.kind",
  document_number_mode: "client_accounting_case.document_number_mode",
  event_booking: "abgeleitet aus den Buchungen am Ereignis (keine Spalte)",
  disposition: "client_accounting_case.disposition",
  clarification_severity: "client_accounting_case_clarification.severity",
  clarification: "berechnet aus client_accounting_case_clarification.answered_at / deferred_until",
  clarification_type: "client_accounting_case_clarification.type",
  expectation_maturity: "berechnet aus client_accounting_case_expectation.due_date / escalation_level / resolved_at",
  case_account_balance: "abgeleitet — gate/stay-Einstufung des Kontos und sein Saldo im Sachverhalt (domain/case.ts caseAccountBalance, keine Spalte)",
  expectation_kind: "client_accounting_case_expectation.kind",
  review_tab: "abgeleitet — Summe aus Tragweite, Urteil der Prüf-KI, Konfidenz, schlechtester Prüfung und Präzedenz; ab 50 bitte anschauen (domain/review-score.ts, keine Spalte)",
  review_reason: "abgeleitet — stärkster Grund des Prüfbedarf-Scores, bei Gleichstand nach Rangfolge (domain/review-reason.ts topReviewReason, keine Spalte)",
  journal_entry: "client_journal_entry.status",
  journal_entry_datev_stage: "abgeleitet — status + exported_at + datev_mirror_entry_id (keine Spalte)",
  journal_entry_origin: "client_journal_entry.origin",
  // — Fakten —
  fact_certainty: "fact-records/domain/fact.ts (CERTAINTIES; Feld certainty in client_fact_record.facts und client_long_lived_fact.fact)",
  fact_group: "fact-records/domain/fact-record.ts (FACT_GROUPS, keine Spalte)",
  fact_open_point_reason: "fact-records/domain/open-point.ts (OPEN_POINT_REASONS; client_fact_open_point.reason)",
  fact_source_kind: "fact-records/domain/fact-source.ts (FACT_SOURCE_KINDS; Feld kind je Quelle eines Fakts)",
  journal_entry_origin_method: "client_journal_entry.origin_method",
  confidence: "abgeleitet — client_journal_entry.proposal_confidence gebandet (entryConfLevel); Zeilen-Spalte seit 2026-08-29 tot",
  judge: "client_journal_entry.proposal_rationale (JSON, keine Spalte)",
  export_case: "abgeleitet — deriveCaseExportStatus (keine Spalte)",
  export_bucket: "abgeleitet — bucketOf in export-status-core.ts",
  run_outcome: "abgeleitet — runOutcome in agent-runs-view.ts (keine Spalte)",
  agent_run_step_outcome: "client_agent_run_steps.outcome (NULL = offen/Altbestand)",
  agent_run_banner: "abgeleitet — agentRunBannerState in batch-review/domain/close-run-banner.ts (keine Spalte)",
  agent_run_step_end_cause: "client_agent_run_steps.end_cause (NULL = offen, Altbestand oder Ende ohne Ursache)",
  agent_run_state: "client_agent_runs.state",
  agent_run_phase: "client_agent_runs.phase (NULL = vor dem ersten Schritt beendet)",
  agent_run_stop_reason: "client_agent_runs.stop_reason (NULL = von selbst zu Ende oder Altbestand)",
  run_gate:"client_agent_run_step_gates.gate_result (NULL = Schritt noch offen)",
  business_partner: "client_business_partners.onboarding_state",
  ledger_account: "client_ledger_accounts.status",
  ledger_account_datev_sync: "client_ledger_accounts.datev_sync_state",
  ledger_account_type: "client_ledger_accounts.accounting_role",
  clearing_account_type: "client_ledger_accounts.clearing_account_type",
  user: "platform_tenant_users.status",
  user_kind: "platform_users.kind",
  staff_role: "platform_users.staff_role",
  role: "berechnet — modules/auth/domain/role.ts (keine Spalte)",
  booking_cycle: "client_fiscal_years.status",
  rule_mode: "client_accounting_case_rule.booking_mode",
  integration: "client_external_integrations.status",
  convention: "client_agent_notes.status",
  convention_origin: "client_agent_notes.origin",
  product_finding: "platform_product_feedback.status",
  product_finding_priority: "platform_product_feedback.priority (NULL = ungesichtet)",
  product_finding_document_kind: "platform_product_feedback_documents.kind",
  client_onboarding: "platform_clients.onboarding_state",
  client_lifecycle: "platform_clients.lifecycle_state",
  tenant_lifecycle: "platform_tenants.lifecycle_state",
  client_onboarding_verdict: "abgeleitet — get-onboarding-status-core.ts (keine Spalte)",
  bank_match_stage: "client_bank_transactions.match_stage (NULL = Kaskade nicht gelaufen)",
  mirror_match: "client_datev_mirror_entries.match_state (NULL = nicht abgeglichen)",
  reconciliation_run: "ops_datev_sync_runs.status + client_fiscal_years.datev_resync_requested_at",
  export_batch: "client_datev_export_batches.state",
  batch_commit: "client_datev_sequences.is_committed (boolean)",
  datev_check: "client_datev_sequences.inspection_status",
  statement_expectation: "client_payment_accounts.statement_expectation (Hand: statement_expectation_manual)",
  payment_account_standing: "berechnet — paymentAccountStanding in bank-transactions/domain/payment-account-standing.ts (keine Spalte)",
  open_item_settlement: "berechnet — OPOS-Bestand zum Stichtag (ephemer)",
  open_item_line_kind: "berechnet — Ausgleichs-Klammer F77 (ephemer)",
  datev_link: "berechnet — VIA_LABEL in modules/datev-truth (ephemer)",
  plausibility: "berechnet — PlausibilityCheck.verdict (ephemer)",
  document_number_source: "berechnet — Dominanz-Rangfolge der Belegnummern-Quellen (ephemer)",
  payment_method: "berechnet — client_payment_accounts.valid_until",
  client_operation: "berechnet — platform_clients.is_active + replay_cutoff_date",
  recurring_case_adoption: "berechnet — RecurringCandidateClass aus der DATEV-Buchungshistorie (F91)",
  token: "berechnet — platform_agent_tokens.revoked_at + expires_at",
  actor_kind: "platform_audit_events.actor_kind",
  bridge_datev: "berechnet — DatevApiStatus, von der on-prem Bridge gemeldet (ephemer)",
  duo_sync: "im DUO-Sync-Plugin — Zustand eines Abgleichs je Mandant, in Ludwig nicht gespeichert",
  input_tax_fact: "berechnet — VatFact.value aus den Belegdaten (ephemer)",
  input_tax_rule: "berechnet — Katalog-Regel über den Vorsteuer-Fakten (ephemer)",
  input_tax_verdict: "berechnet — VatVerdict über den Regelergebnissen (ephemer)",
  vat_treatment: "client_source_docs.vat_treatment (NULL = nicht entschieden)",
  vat_assessment_status: "client_source_docs.vat_assessment_status",
  log_level: "client_invoice_traces.level",
  health: "berechnet — modules/health/aggregate.ts (ephemer)",
  readiness: "berechnet — Onboarding-Aggregat (ephemer)",
};
