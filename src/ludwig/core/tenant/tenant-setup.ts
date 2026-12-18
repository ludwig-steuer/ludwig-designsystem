/**
 * F1271 — Lebenszyklus und Setup-Checkliste der Kanzlei: die Werte von `platform_tenants.lifecycle_state`, die eine
 * Tabelle der erlaubten Übergänge und die Regeln der Checkliste. Geschrieben wird der Zustand nur über
 * `transitionTenantLifecycle` (`modules/admin`); die Checkliste wird abgeleitet, nur der Vertragshaken ist gespeichert.
 */

/**
 * Where a firm stands in Ludwig: being set up, working, or closed.
 * @valueSet
 * @glossary Tenant lifecycle state (Lebenszyklus der Kanzlei)
 */
export const TENANT_LIFECYCLE_STATES = ["onboarding", "active", "closed"] as const;
export type TenantLifecycleState = (typeof TENANT_LIFECYCLE_STATES)[number];

export interface TenantLifecycleTransition {
  from: TenantLifecycleState | null;
  to: TenantLifecycleState;
  trigger: string;
  label: string;
  by: "user";
}

export const TENANT_LIFECYCLE_TRANSITIONS: readonly TenantLifecycleTransition[] = [
  { from: null, to: "onboarding", trigger: "tenant_created", label: "Kanzlei in Ludwig angelegt", by: "user" },
  { from: "onboarding", to: "active", trigger: "tenant_activated", label: "Kanzlei freigeschaltet, alle Punkte des Setups erledigt", by: "user" },
  { from: "onboarding", to: "closed", trigger: "tenant_closed", label: "Onboarding abgebrochen", by: "user" },
  { from: "active", to: "closed", trigger: "tenant_closed", label: "Zusammenarbeit beendet", by: "user" },
];

export function canTransitionTenantLifecycle(from: TenantLifecycleState, to: TenantLifecycleState): boolean {
  return TENANT_LIFECYCLE_TRANSITIONS.some((t) => t.from === from && t.to === to);
}

/**
 * The items of the firm's setup checklist, in display order.
 * @valueSet
 * @glossary Tenant setup checklist (Setup-Checkliste der Kanzlei)
 */
export const TENANT_SETUP_ITEMS = ["master_data", "datev_bridge", "users", "contract"] as const;
export type TenantSetupItem = (typeof TENANT_SETUP_ITEMS)[number];

/** Die eine Quelle der deutschen Namen der Punkte (conventions R6). */
export const TENANT_SETUP_ITEM_LABELS: Record<TenantSetupItem, string> = {
  master_data: "Stammdaten vollständig",
  datev_bridge: "DATEV-Bridge meldet sich",
  users: "Mindestens ein Mitarbeiter",
  contract: "Vertrag unterzeichnet",
};

export interface TenantSetupFacts {
  legalName: string | null;
  street: string | null;
  datevConsultantNumber: string | null;
  bridgeLastHeartbeatAt: string | null;
  memberCount: number;
  contractSignedAt: string | null;
}

const filled = (v: string | null): boolean => (v ?? "").trim() !== "";

/** PLZ und Ort prüft `master_data` nicht: der CHECK `platform_tenants_address_complete_check` setzt sie mit der Straße. */
const SETUP_RULES: Record<TenantSetupItem, (f: TenantSetupFacts) => boolean> = {
  master_data: (f) => filled(f.legalName) && filled(f.street) && filled(f.datevConsultantNumber),
  datev_bridge: (f) => f.bridgeLastHeartbeatAt !== null,
  // Jede Zeile in platform_tenant_users zählt, auch invited und disabled („angelegt“, Owner).
  users: (f) => f.memberCount >= 1,
  contract: (f) => f.contractSignedAt !== null,
};

/** Ein Eintrag je `TENANT_SETUP_ITEMS`, in dieser Reihenfolge. */
export function tenantSetupChecklist(facts: TenantSetupFacts): Array<{ item: TenantSetupItem; done: boolean }> {
  return TENANT_SETUP_ITEMS.map((item) => ({ item, done: SETUP_RULES[item](facts) }));
}

export function isTenantSetupComplete(facts: TenantSetupFacts): boolean {
  return tenantSetupChecklist(facts).every((c) => c.done);
}

/** Slug aus dem Namen; `null`, wenn weniger als 2 Zeichen übrig bleiben. */
export function tenantSlugFromName(name: string): string | null {
  const slug = name
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
    .replace(/-+$/, "");
  return slug.length >= 2 ? slug : null;
}
