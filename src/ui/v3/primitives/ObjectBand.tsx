import type { ReactNode } from "react";
import { Link } from "./Link";
import { Time } from "./Time";

/**
 * The band above every page of one object — a client, a practice (0290).
 *
 * It says **who** this is, on every page alike: name, identifier, the state
 * of its lifecycle and since when. The `PageHeader` below says **which page**
 * — it does not repeat the name (D24). The look is the client band of 0253
 * (`.ludwig-client-band*`); in English „client" fits the practice too, it is
 * Ludwig's customer.
 *
 * What it deliberately does not carry: a main action (it belongs to the page
 * or to a row of „Zu tun"), a holder (tasks have one, the object has not),
 * entries to settings (they are a lasting way — the sidebar). One link at
 * most; a second change of area belongs in the menu.
 *
 * @when    Above all pages of one object with pages of its own: a client, a
 *          practice — whose name, identifier and lifecycle state hold for
 *          every page below.
 * @instead What this page is → PageHeader. The head of one record's detail
 *          page, with its figure and facts → EntityHeader. The marker of an
 *          experiment copy → its own strip below the band.
 */
export function ObjectBand({
  name,
  legalName,
  number,
  status,
  since,
  link,
  scope,
}: {
  /** Display name; the two initials of the mark come from it. */
  name: string;
  /** Second line — shown only where it differs from `name`. */
  legalName?: string;
  /** The identifier: the word in UI type, the value in mono („DATEV" · „10234"). */
  number?: { label: string; value: string };
  /** The lifecycle state — a `StatusBadge` of the registry, with its (i). */
  status?: ReactNode;
  /** Since when the state holds; shown as „seit TT.MM.JJJJ", only with `status`. */
  since?: string | Date;
  /** A word link into another area, e.g. „In der Kundenbetreuung öffnen". */
  link?: { href: string; label: string };
  /** A control at the right end that narrows every page below — the year. */
  scope?: ReactNode;
}) {
  return (
    <div className="ludwig-client-band">
      <span className="ludwig-client-band__avatar" aria-hidden="true">
        {initialsOf(name)}
      </span>
      <div className="ludwig-client-band__text">
        <div className="ludwig-client-band__line">
          <span className="ludwig-client-band__name" title={name}>
            {name}
          </span>
          {number ? (
            <span className="ludwig-client-band__num">
              <span className="ludwig-client-band__numlabel">{number.label}</span> {number.value}
            </span>
          ) : null}
          {status ? (
            <span className="ludwig-client-band__state">
              {status}
              {since ? (
                <span className="ludwig-client-band__since">
                  <Time value={since} format="date" prefix="seit" size="sm" />
                </span>
              ) : null}
            </span>
          ) : null}
        </div>
        {legalName && legalName !== name ? (
          <div className="ludwig-client-band__legal" title={legalName}>
            {legalName}
          </div>
        ) : null}
      </div>
      {link ? (
        <Link href={link.href} className="v2link ludwig-client-band__link">
          {link.label}
        </Link>
      ) : null}
      {scope ? <span className="ludwig-client-band__scope">{scope}</span> : null}
    </div>
  );
}

/** Two initials, as the sidebar shows them; a dash where the name has none. */
function initialsOf(name: string): string {
  return (
    name
      .split(/\s+/)
      // „Berger & Partner“ → „BP“: a part without a letter is no initial (0290 acceptance).
      .filter((part) => /^\p{L}/u.test(part))
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "—"
  );
}
