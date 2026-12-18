/**
 * `@/ui/v3` — the component set of the design system.
 *
 * Nothing here knows a domain module: data and loaders come in as props, no
 * server actions. Three tiers, imports only downward (R21): `primitives/` (no
 * domain word), `patterns/` (workspace patterns, know process terms),
 * `entities/<entity>/` (the forms of exactly one entity).
 *
 * The group comments below are also the Storybook folders
 * (`v3/<tier>/<group>/<Name>`). One file per family; every export carries
 * `@when`/`@instead`. Tokens live in `src/styles/tokens.css`, classes in
 * `src/styles/v3.css` — no hex value, no pixel size in a component (A5).
 *
 * `StatusBadge` and `StatusHeader` are patterns here (R1, Z4): what the barrel
 * does not export does not exist for a consumer.
 */

/* ── Primitives ── Aktion */
export {
  Button,
  KeyButton,
  type ButtonProps,
  type ButtonLinkProps,
  type ButtonSize,
  type ButtonVariant,
} from "./primitives/Button";
export {
  TextButton,
  type TextButtonProps,
  type TextButtonLinkProps,
  type TextButtonTone,
} from "./primitives/TextButton";
export {
  IconButton,
  type IconButtonProps,
  type IconButtonLinkProps,
  type IconButtonSize,
  type IconButtonTone,
} from "./primitives/IconButton";
export {
  ActionButton,
  type ActionResult,
  type AskSpec,
  type ConfirmSpec,
} from "./primitives/ActionButton";
export { CopyTextButton } from "./primitives/CopyTextButton";
export { Sparkline } from "./primitives/Sparkline";
export {
  OverflowMenu,
  MenuItem,
  type MenuItemTone,
} from "./primitives/OverflowMenu";
export { ActionBar, RowActions } from "./primitives/ActionBar";
export { Kbd } from "./primitives/Kbd";

/* Rahmen — the shell, outside the tiers (target catalogue §11.7) */
export { AppShell, TopBar } from "./primitives/AppShell";
export { ObjectBand } from "./primitives/ObjectBand";
export { ExtensionShell, ExtensionPopup } from "./primitives/ExtensionShell";

/* Navigation */
export {
  Tabs,
  Segmented,
  FilterChips,
  SearchInput,
  PageSizeSelect,
  type ChipOption,
  type SegmentOption,
  type TabItem,
} from "./primitives/Nav";
export { Link } from "./primitives/Link";
export { FilterBar, matchPreset, type FilterPreset, type FilterValue } from "./primitives/FilterBar";
export {
  NavList,
  activeHref,
  type NavItem,
  type NavSection,
} from "./primitives/NavList";

export { Pagination } from "./primitives/Pagination";
export { RecordPager } from "./primitives/RecordPager";
export { PeriodJump, periodPage, type PeriodCount } from "./primitives/PeriodJump";

/* Formular */
export { Field, Input, InputGroup, Textarea, Select, Checkbox } from "./primitives/Form";
export { Switch, type SwitchProps } from "./primitives/Switch";
export { RadioGroup, type RadioOption } from "./primitives/RadioGroup";
export { AmountInput, parseAmount, type ParsedAmount } from "./primitives/AmountInput";
export { InlineEdit, type InlineEditInputProps } from "./primitives/InlineEdit";
export { Combobox, type ComboboxOption } from "./primitives/Combobox";
export { MultiSelectFilter, type MultiSelectOption } from "./primitives/MultiSelectFilter";
export { DateField, DateRangeField, type DatePreset } from "./primitives/DateField";
export {
  PeriodField,
  PeriodPanel,
  periodOf,
  type PeriodUnit,
  type FiscalYearSpan,
} from "./primitives/PeriodField";
export { FileDrop, type DroppedFile } from "./primitives/FileDrop";

/* Dialog */
export { Dialog } from "./primitives/Dialog";
export { Drawer, DrawerFooter, DrawerFullView, type DrawerProps, type DrawerSize } from "./primitives/Drawer";
export { Popover, Tooltip, HoverCard } from "./primitives/Popover";
export { ReasonDialog } from "./primitives/ReasonDialog";

/* Fläche */
export { KpiTile, KpiGrid } from "./primitives/KpiTile";
export { FieldList, FieldListHead, FieldProse } from "./primitives/FieldList";
export { ProseCard } from "./primitives/ProseCard";
export { StatusCallout, type StatusCalloutLayout } from "./primitives/StatusCallout";
export { ProblemCard, type ProblemLevel, type ProblemResolution } from "./primitives/ProblemCard";
export { Badge, type BadgeTone, type BadgeProps } from "./primitives/Badge";
export { EmptyState, type EmptyStateProps } from "./primitives/EmptyState";
export { Callout } from "./primitives/Callout";
export { Banner, type BannerTone } from "./primitives/Banner";
export { Disclosure, type DisclosureTone } from "./primitives/Disclosure";
export { TechnicalFields, type TechnicalField } from "./primitives/TechnicalFields";
export { PageHeader } from "./primitives/PageHeader";
export { ToastHost, useToast, type Toast, type ToastTone } from "./primitives/Toast";
export { Skeleton, type SkeletonVariant } from "./primitives/Skeleton";
export { Spinner, type SpinnerProps, type SpinnerSize } from "./primitives/Spinner";
export { Markdown, linkRefs, parseInline, parseMarkdown, type TextRefs } from "./primitives/Markdown";
export { TextBody } from "./primitives/TextBody";

/* Werte — an amount, a point in time, a rule (P24) */
export { Amount, type AmountProps, type AmountSize } from "./primitives/Amount";
export { Time, Duration, DateRange, type TimeSize } from "./primitives/Time";
export { LongText } from "./primitives/LongText";
export {
  formatAmount,
  formatTime,
  formatTimeFull,
  formatTimeRange,
  formatDuration,
  formatBytes,
  formatCount,
  formatBoolean,
  formatPercent,
  formatIban,
  daysBetween,
  calendarDay,
  type TimeFormat,
  type TimeLength,
  type TimeRangeFormat,
} from "./format";

/* Daten — series and trends (0041, 0045) */
export { BarChart, type Bar, type BarLayout } from "./primitives/BarChart";
export { Progress, type ProgressPart } from "./primitives/Progress";

/* Tabelle */
export {
  Card,
  CardHead,
  CardFoot,
  CardSection,
  Table,
  HeadRow,
  Row,
  GroupRow,
  EmptyRow,
  type TableDensity,
  type ColumnPriority,
} from "./primitives/Table";
export {
  AmountCell,
  CountCell,
  DateRangeCell,
  BooleanCell,
  PercentCell,
  IbanCell,
  ValueHint,
  type CellHint,
  DotStatus,
  Timestamp,
  DeviationCell,
  TableLoading,
  ErrorRow,
  MonoCell,
  RecordKey,
  type CellTone,
} from "./primitives/Cells";
export { RawRecord, RawValue, type RawFormat } from "./primitives/RawRecord";
export { ClickRow, ExpandableRow } from "./primitives/ExpandableRow";
export {
  SelectionBar,
  SelectCell,
  SelectionScope,
  SelectAllCell,
  SelectRowCell,
  SelectionScopeBar,
  useSelection,
  bulkAction,
  type AnyBulkAction,
  type BulkAction,
  type SelectionApi,
} from "./primitives/Selection";

/* ── Patterns ── Arbeitsfläche */
export {
  DataTable,
  columnsMinWidth,
  rowAction,
  type AnyRowAction,
  type ColumnDef,
  amountColumn,
  countColumn,
  percentColumn,
  dateColumn,
  dateRangeColumn,
  type DataTableProps,
  type ListPatch,
  type RowAction,
} from "./patterns/DataTable";
export {
  MasterDetail,
  ListPane,
  DetailPane,
  type ListGroup,
  type ListItem,
} from "./patterns/MasterDetail";
export { DetailView } from "./patterns/DetailView";
export { OpenPoints, type OpenPoint } from "./patterns/OpenPoints";
export { NoteFeed, type Note } from "./patterns/NoteFeed";
export {
  Columns,
  type ColumnPattern,
  type ColumnWidth,
} from "./patterns/Columns";
export {
  TodoList,
  isOpen,
  nextOpen,
  type TodoGroup,
  type TodoItem,
} from "./patterns/TodoList";

/* Rahmen */
export { EntityHeader } from "./patterns/EntityHeader";
export {
  StepRail,
  StepHeader,
  ProgressBar,
  type RailItem,
  type RailTone,
} from "./patterns/StepRail";
export {
  Wizard,
  type WizardProps,
  type WizardStep,
  type WizardStepState,
} from "./patterns/Wizard";
export { useHotkeys, HotkeyLegend, type HotkeyBinding } from "./patterns/Hotkeys";
export {
  CommandPalette,
  type CommandGroup,
  type CommandItem,
} from "./patterns/CommandPalette";

/* Grundlagen — the vocabulary every building block shares (0087) */
export {
  EntityIcon,
  ActionIcon,
  LEVEL_ICON,
  type HintLevel,
  ENTITY_ICON,
  ACTION_ICON,
  CATEGORY_ICON,
  CategoryIcon,
  type DocCategoryKey,
  type EntityKey,
  type ActionKey,
  type IconEntry,
  type IconSize,
} from "./Icons";

/* Prüfen */
export {
  StateIcon,
  stateLabel,
  STATE_SIGNS,
  checkSummary,
  type CheckKind,
  Checklist,
  ChecklistItems,
  CheckItems,
  CheckResult,
  Messages,
  type ChecklistRow,
  type ChecklistItem,
  type Message,
  type CheckItem,
  type StateKind,
} from "./patterns/Review";
export { ComparisonTable, type ComparisonRow } from "./patterns/ComparisonTable";
export {
  ReconciliationTable,
  type PairKind,
  type ReconciliationPair,
} from "./patterns/ReconciliationTable";
export { PeriodGrid, type PeriodCell, type PeriodColumn, type PeriodRow } from "./patterns/PeriodGrid";
export {
  ProvenanceMark,
  ProvenanceNote,
  ProvenanceRows,
  ProvenanceSources,
  FactSourceKindMark,
  type Provenance,
  type ProvenanceSource,
} from "./patterns/Provenance";
export { FactTable, type FactTableRow } from "./patterns/FactTable";
export { Timeline, type TimelineItem } from "./patterns/Timeline";
export {
  ChoicePrompt,
  type ChoiceOption,
  type ChoiceAnswer,
} from "./patterns/ChoicePrompt";

/* Prozess */
export {
  StateMachine,
  machineForAxis,
  type StateTransition,
} from "./patterns/StateMachine";
export { LogList, type LogEntry, type LogLevel } from "./patterns/Log";
export { TaskList, type TaskGroup, type TaskRow } from "./patterns/TaskList";
export { ActiveFilters, type ActiveFilter } from "./primitives/ActiveFilters";
export { LogBrowser, type LogFilterState } from "./patterns/LogBrowser";
export {
  ProcessMini,
  ProcessStepper,
  STEP_STATE,
  STEP_ACTIVE_WORD,
  HOLDER_MEANING,
  Baton,
  BatonBar,
  type ProcessLoops,
  type ProcessPhase,
  type ProcessPhaseStatus,
  type BatonSegment,
  type BatonKey,
  type BatonMeta,
} from "./patterns/Process";
export {
  ProcessCell,
  ProcessBox,
  ProcessDialog,
  ProcessPictureTrigger,
  type ProcessPicture,
  type ProcessLevel,
  type ProcessStep,
  type ProcessDialogDetail,
} from "./patterns/ProcessPicture";
export {
  PhaseProgress,
  type PhaseProgressItem,
  type PhaseProgressProps,
  type PhaseProgressDensity,
  type PhaseCount,
} from "./patterns/PhaseProgress";

/* ── Entitäten ── Konto */
export {
  AccountField,
  ACCOUNT_GROUP_LABEL,
  type AccountGroup,
  type AccountCandidate,
} from "./entities/account/AccountField";
export { AccountCell, AccountFacts, type AccountFactsVM } from "./entities/account/Account";
export {
  AccountEntryList,
  accountEntryColumns,
  type AccountEntry,
  type AccountEntryOrigin,
  type AccountEntryColumnOptions,
  type AccountEntryColumn,
} from "./entities/account/AccountEntries";
export { AccountDrawer } from "./entities/account/AccountDrawer";

/* Beleg — the reading family, preview, facts per kind, lookup (0052, 0074–0076) */
export {
  ClassificationCell,
  ClassificationBox,
  ClassificationDialog,
  ClassificationTrigger,
  type ClassificationPicture,
  type ClassificationDialogDetail,
  type ClassificationSection,
  type ClassificationCorrection,
  type BundleRole,
} from "./entities/source-document/Classification";
export {
  FileName,
  SourceDocumentCell,
  SourceDocumentClass,
  SourceDocumentRow,
  SourceDocumentCompletion,
  sourceDocumentIdentifier,
  type SourceDocumentVM,
  type SourceDocDoneVia,
  type SourceDocReviewReason,
  type SourceDocStatus,
} from "./entities/source-document/SourceDocument";

export { SourceDocumentList, type SourceDocumentEmptyKind } from "./entities/source-document/SourceDocumentList";
export {
  sourceDocumentColumns,
  sourceDocumentTracks,
  sourceDocumentMinWidth,
  DOCUMENT_LIST_COLUMNS,
  INBOX_COLUMNS,
  SUBMIT_COLUMNS,
  STUCK_COLUMNS,
  INBOX_VIEW,
  DOCUMENT_LIST_VIEW,
  BATCH_DOCUMENTS_VIEW,
  PARTNER_DOCUMENTS_VIEW,
  UNBOOKED_VIEW,
  UNBOOKED_GROUPED_VIEW,
  DOCUMENT_REVIEW_VIEW,
  COMPACT_VIEW,
  NARROW_VIEW,
  type SourceDocumentColumn,
  type SourceDocumentColumnOptions,
  type StuckVariant,
  type DateSortAxis,
} from "./entities/source-document/source-document-columns";
export {
  SourceDocumentPreview,
  type SourceDocumentOriginal,
} from "./entities/source-document/SourceDocumentPreview";
export { SourceDocumentReview } from "./entities/source-document/SourceDocumentReview";
export {
  SourceDocumentCard,
  type SourceDocumentCardProps,
} from "./entities/source-document/SourceDocumentCard";
export {
  SourceDocumentDefects,
  SourceDocumentHistory,
  SourceDocumentVat,
  type SourceDocumentDefectsProps,
  type SourceDocumentHistoryProps,
  type SourceDocumentVatProps,
} from "./entities/source-document/SourceDocumentAside";
export {
  SourceDocumentMilestones,
  type DocumentMilestone,
  type MilestoneEntry,
  type UpcomingMilestone,
} from "./entities/source-document/SourceDocumentMilestones";
export { SourceDocumentView } from "./entities/source-document/SourceDocumentView";
export {
  SOURCE_DOCUMENT_DETAILS,
  resolveSourceDocumentDetail,
  type SourceDocumentDetail,
  type SourceDocumentDetailEntry,
  type SourceDocIdentifier,
  type SourceDocMeasure,
  type FactRow,
} from "./entities/source-document/source-document-detail";
export {
  SourceDocumentDrawer,
  type SourceDocumentQuickView,
} from "./entities/source-document/SourceDocumentDrawer";
export {
  SourceDocumentFacts,
  type SourceDocumentGap,
  type SourceDocumentGroup,
} from "./entities/source-document/SourceDocumentFacts";

/* Rechnungsposition — the line, its facts, a document's list (0072, 0114, 0115) */
export {
  InvoiceLineRow,
  invoiceLineTracks,
  invoiceLineTracksExpandable,
  invoiceLineMinWidth,
} from "./entities/invoice-line/InvoiceLineRow";
export { InvoiceLineFacts } from "./entities/invoice-line/InvoiceLineFacts";
export { InvoiceLineList } from "./entities/invoice-line/InvoiceLineList";
export {
  lineLabel,
  lineTitle,
  linesNetTotal,
  type InvoiceLineLabels,
} from "./entities/invoice-line/invoice-line";

/* Sachverhalt — the history across events, clarifications, expectations (0040) */
export {
  CaseTimeline,
  type CaseTimelineEntry,
  type CaseTimelineEvent,
  type CaseTimelineClarification,
  type CaseTimelineExpectation,
} from "./entities/accounting-case/CaseTimeline";

/* Sachverhalt — the cell, its name and its number (0095) */
export { CaseCell } from "./entities/accounting-case/CaseCell";
export { CaseFacts, type CaseFactsVM } from "./entities/accounting-case/CaseFacts";
export { CaseAmount } from "./entities/accounting-case/CaseAmount";
export { CaseDetailView } from "./entities/accounting-case/CaseDetailView";
export { CaseDrawer, type CaseQuickView } from "./entities/accounting-case/CaseDrawer";
export { CaseRow } from "./entities/accounting-case/CaseRow";
export { CaseList, type CaseListTab } from "./entities/accounting-case/CaseList";
/* `Ausgleichs-Klammer` — the row that holds an invoice and its payment together (0026) */
export {
  OpenItemLinkRow,
  openItemLinkTracks,
  type OpenItemSide,
} from "./entities/open-item-link/OpenItemLinkRow";

export { CaseCard, type CaseCardData } from "./entities/accounting-case/CaseCard";
export { CasePicker } from "./entities/accounting-case/CasePicker";
export {
  CaseDispositionEdit,
  CaseDocumentNumberModeEdit,
  CaseKindEdit,
} from "./entities/accounting-case/CaseEditor";
export {
  caseColumns,
  caseTracks,
  type CaseColumn,
  type CaseColumnOptions,
} from "./entities/accounting-case/case-columns";

/* Kontoauszugsposition */
export {
  type BankTransactionCellData,
  type BankTransactionRowData,
  type BankTransactionDetailData,
  type BankTransactionFactsData,
  type CaseAssignment,
} from "./entities/bank-transaction/bank-transaction";
export { BankTransactionPurpose } from "./entities/bank-transaction/BankTransactionPurpose";
export { BankTransactionCell } from "./entities/bank-transaction/BankTransactionCell";
export { BankTransactionRow } from "./entities/bank-transaction/BankTransactionRow";
export {
  BankTransactionFacts,
  BankTransactionFoldout,
  type BankTransactionFactBlock,
} from "./entities/bank-transaction/BankTransactionFacts";
export {
  BankTransactionDrawer,
  type BankTransactionExit,
} from "./entities/bank-transaction/BankTransactionDrawer";
export { BankTransactionList } from "./entities/bank-transaction/BankTransactionList";
export { BankTransactionExcerpt } from "./entities/bank-transaction/BankTransactionExcerpt";
export { BankTransactionWorklist } from "./entities/bank-transaction/BankTransactionWorklist";

/* Wiederkehr-Regel — Spaltensatz, Zeile, Listen, Fakten, Editor (0131–0135) */
export {
  recurringRuleColumns,
  recurringRuleColumnOrder,
  recurringRuleTracks,
  RECURRING_RULE_COLUMN_LABEL,
  RECURRING_RULE_ROW_COLUMNS,
  RECURRING_RULE_OVERDUE_COLUMNS,
  RECURRING_RULE_BOOK_COLUMNS,
  type RecurringRuleColumn,
  type RecurringRuleColumnOptions,
  type RecurringRuleRowData,
  type RecurringRuleListRow,
} from "./entities/recurring-rule/recurring-rule-columns";
export {
  RecurringRuleRow,
  type RecurringRuleRowProps,
} from "./entities/recurring-rule/RecurringRuleRow";
export {
  RecurringRuleList,
} from "./entities/recurring-rule/RecurringRuleList";
export { RecurringRuleOverview } from "./entities/recurring-rule/RecurringRuleOverview";
export {
  RecurringRuleFacts,
  type RecurringRulePreview,
} from "./entities/recurring-rule/RecurringRuleFacts";
export {
  RecurringRuleEditor,
  type RecurringRuleAccounts,
} from "./entities/recurring-rule/RecurringRuleEditor";

/* Geschäftspartner — Zelle (0139), Spaltensatz (0140), Auswahl (0141),
   Fakten (0142), Drawer (0143) */
export { BusinessPartnerCell } from "./entities/business-partner/BusinessPartner";
export { PaymentAccountCell, type PaymentAccountRef } from "./entities/payment-account/PaymentAccount";
export {
  PaymentAccountDrawer,
  PAYMENT_ACCOUNT_DRAWER_LINES,
} from "./entities/payment-account/PaymentAccountDrawer";
export { PaymentAccountRow } from "./entities/payment-account/PaymentAccountRow";
export { PaymentAccountList } from "./entities/payment-account/PaymentAccountList";
export { PaymentAccountSettingsList } from "./entities/payment-account/PaymentAccountSettingsList";
export { PaymentAccountEditor } from "./entities/payment-account/PaymentAccountEditor";
export {
  emptyPaymentAccountDraft,
  type PaymentAccountDraft,
} from "./entities/payment-account/payment-account";
export {
  paymentAccountColumns,
  paymentAccountTracks,
  MOVEMENT_COLUMNS,
  SETTINGS_COLUMNS,
  type PaymentAccountColumn,
  type PaymentAccountColumnOptions,
} from "./entities/payment-account/payment-account-columns";
export {
  statementExpectationOf,
  type PaymentAccountRowData,
} from "./entities/payment-account/payment-account";
export { BalanceCheck, type BalanceLine } from "./patterns/BalanceCheck";
export { DiffView, type DiffRow, type DiffSide } from "./patterns/DiffView";
export { JournalEntryRow } from "./entities/journal-entry/JournalEntryRow";
export {
  JournalEntryFacts,
  type JournalEntryFactsContext,
} from "./entities/journal-entry/JournalEntryFacts";
export { JournalEntryDrawer } from "./entities/journal-entry/JournalEntryDrawer";
export {
  JournalEntryList,
  journalEntriesByDocumentGroup,
  type JournalEntryListProps,
} from "./entities/journal-entry/JournalEntryList";
export {
  journalEntryColumns,
  journalEntryTracks,
  entryRowFromJournalEntry,
  entryRowFromMirror,
  type EntryRow,
  type EntryAccount,
  type EntrySource,
  type JournalEntryColumn,
  type JournalEntryColumnOptions,
} from "./entities/journal-entry/journal-entry-columns";
export { SourceDocumentRefCell } from "./entities/source-document/SourceDocumentRefCell";
export {
  JournalEntryReviewList,
  proposalReviewColumns,
  type ProposalRow,
  type ProposalColumn,
  type ProposalColumnOptions,
} from "./entities/journal-entry/JournalEntryReviewList";
export {
  BookingReview,
  type BookingReviewBlock,
  type BookingReviewEntry,
} from "./entities/journal-entry/BookingReview";
export { ReviewReasonCell, type ReviewReasonView } from "./entities/journal-entry/ReviewReasonCell";
export type { JournalEntryRowData } from "./entities/journal-entry/journal-entry";
export {
  businessPartnerColumns,
  businessPartnerColumnOrder,
  businessPartnerTracks,
  PARTNER_LIST_COLUMNS,
  PARTNER_COLUMN_LABEL,
  type BusinessPartnerColumn,
  type BusinessPartnerColumnOptions,
  type BusinessPartnerRowData,
} from "./entities/business-partner/business-partner-columns";
export {
  BusinessPartnerPicker,
  filterBusinessPartners,
  DIVERSE,
  type BusinessPartnerPickerItem,
} from "./entities/business-partner/BusinessPartnerPicker";
export { BusinessPartnerFacts } from "./entities/business-partner/BusinessPartnerFacts";
export {
  BusinessPartnerDrawer,
  type PartnerTab,
} from "./entities/business-partner/BusinessPartnerDrawer";

/* Konto — the page (0063) and the chart of accounts as a column set (0062) */
export { LedgerAccountView } from "./entities/account/LedgerAccountView";
export {
  PaymentAccountField,
  type PaymentAccountOption,
} from "./entities/account/PaymentAccountField";
export {
  accountColumns,
  accountTracks,
  ACCOUNT_LIST_COLUMNS,
  ACCOUNT_CATALOG_COLUMNS,
  type AccountColumn,
  type AccountColumnOptions,
} from "./entities/account/account-columns";

/* Offene Posten */
export { OpenItemRow, OpenItemAgeGroup } from "./entities/open-item/OpenItemRow";
export {
  OPEN_ITEM_AGE_LABEL,
  type OpenItem,
  type OpenItemAgeBucket,
  type OpenItemAgeGroupVM,
} from "./entities/open-item/open-item";

/* Belegnummer */
export {
  DocumentNumberField,
  DATEV_MAX_BELEGFELD1,
} from "./entities/document-number/DocumentNumberField";
export { DocumentNumberRegister } from "./entities/document-number/DocumentNumberRegister";

/* DATEV-Snapshot */
export { SnapshotCard } from "./entities/datev-snapshot/SnapshotCard";
export {
  SNAPSHOT_COUNT_LABEL,
  RECONCILE_AXIS,
  type DatevSnapshot,
} from "./entities/datev-snapshot/datev-snapshot";
export type {
  DocumentNumberSourceLabels,
  DocumentNumberStateLabels,
} from "./entities/document-number/document-number-labels";
export {
  bankTransactionColumns,
  bankTransactionTracks,
  COMPACT_COLUMNS,
  type BankTransactionColumn,
  type BankTransactionColumnOptions,
} from "./entities/bank-transaction/bank-transaction-columns";
export {
  caseTitle,
  caseIdentifier,
  type CaseLink,
} from "./entities/accounting-case/case-title";

/* Erwartung — what is still missing, as chip and row (0025) */
export {
  ExpectationChip,
  ExpectationRow,
  type ExpectationVM,
} from "./entities/expectation/Expectation";

/* DATEV-Spiegelbuchung — the reading family: preview, row, list (0191) */
export {
  MirrorEntryCell,
  MirrorEntryRow,
  MirrorEntryList,
  mirrorEntryAccounts,
  type MirrorEntryVM,
  type MirrorEntryLine,
} from "./entities/datev-mirror-entry/MirrorEntry";

/* Faktensatz — what an entry rests on, in the side panel of the review (0247) */
export { FactRecordView } from "./entities/fact-record/FactRecordView";
/* Lauf — Ludwig's run as a bar over the page and in a row (0225) */
export { AgentRunBanner, AgentRunCell, type AgentRunAction } from "./entities/agent-run/AgentRun";

/* Klärung — the reading family: preview, row, list (0059) */
export {
  ClarificationCell,
  ClarificationRow,
  ClarificationList,
  AUDIENCE_LABEL,
  sortForCase,
  toTodoItem,
  type ClarificationVM,
  type ClarificationAudience,
} from "./entities/clarification/Clarification";

export {
  ClarificationCard,
  actorName,
  type ClarificationDetailVM,
  type ClarificationEvent,
  type ClarificationEventKind,
  type ClarificationSource,
  type ClarificationFactSource,
  type ClarificationEvidence,
  type EvidenceDocument,
  type EvidenceAccount,
  type EvidencePayment,
  type EvidenceEntry,
  type EvidenceCase,
  type EvidenceStatement,
  type EvidenceKind,
} from "./entities/clarification/ClarificationCard";
export { ClarificationThread, type ThreadItem } from "./entities/clarification/ClarificationThread";

export {
  ClarificationEditor,
  type ClarificationDraft,
} from "./entities/clarification/ClarificationEditor";

/* Buchungssatz — the one booking surface */
export {
  JournalEntryEditor,
  type JournalEntryEditorProps,
  type EditorMessage,
  type EditorMode,
  type EditorRow,
  type EditorStatus,
  type Side,
} from "./entities/journal-entry/JournalEntryEditor";
export { TaxKeyField } from "./entities/journal-entry/TaxKeyField";
export { TaxKeyCell } from "./entities/journal-entry/TaxKey";
export { JournalEntryGrid, type JournalEntryGridProps, type JournalGridMessage } from "./entities/journal-entry/JournalEntryGrid";
export {
  journalLines,
  journalTotals,
  journalBalanceText,
  journalGridTracks,
  documentSideTotal,
  rowAmount,
  type JournalRow,
  type JournalBatchLine,
  type JournalMode,
  type JournalStatus,
  type ContraAccount,
} from "./entities/journal-entry/journal-entry";
/**
 * The tax accounts of the client's chart of accounts — what the journal
 * entry editor, grid and facts take as `taxAccounts` (F964d5).
 *
 * @when The app hands the tax accounts of the chart into the journal entry
 *   family, so the design system needs no account number of its own.
 * @instead `TaxKeyField`/`TaxKeyCell` for the words of a tax key.
 */
export type { EditorTaxAccounts } from "./entities/journal-entry/tax-assist";
export {
  JournalEntryCell,
  JournalEntryCard,
  type JournalLine,
} from "./entities/journal-entry/JournalEntryCompact";
export {
  AiBookingNotes,
  AiBookingNotesBody,
  AiBookingNotesCell,
  SOURCE_OPENABLE as QUELLE_AUFSCHLAGBAR,
  type JudgeVerdict,
  type AiSource,
  type SourceKind,
} from "./entities/journal-entry/AiBookingNotes";

/* Status — the one allowed status display (R1). */
export {
  Confidence,
  type ConfidenceLevel,
  type ConfidenceProps,
} from "./patterns/Confidence";
export { StatusBadge, StatusDotLegend, type StatusBadgeProps } from "./patterns/StatusBadge";
export { StatusHeader, type StatusHeaderProps } from "./patterns/StatusHeader";
export { StatusInfoButton, StatusLegendButton, type StatusLegendPart } from "./patterns/StatusInfoButton";
export { StatusInfoDialog } from "./patterns/StatusInfoDialog";
/**
 * Word and level of a state from the registry, for text the consumer writes
 * itself: a count line (`FilterChips`), a result sentence, a report.
 * `axisLegend` lists every state of an axis in a given order.
 *
 * @when The word or level of a state is needed outside a badge — so a
 *   consumer never keeps its own copy of the registry words.
 * @instead `StatusBadge` to show a state, `StatusHeader` for a column head
 *   with its legend.
 */
export {
  resolveStatus,
  axisLegend,
  type StatusAxis,
  type StatusKind,
  type StatusDescriptor,
} from "@/ludwig/ui/status/status-registry";
