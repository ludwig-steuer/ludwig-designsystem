"use client";

import { ActionIcon } from "../Icons";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Button } from "./Button";
import { trapTab } from "./focus";
import { IconButton } from "./IconButton";

const noSubscribe = () => () => {};

/**
 * The slide-over from the right (0042) — the one drawer shell of the set.
 *
 * It is there for **looking something up next to the work**: the accountant
 * stands in a list and wants to see something existing about one row — the
 * account sheet, the open items — without leaving the list. When she comes
 * back, filter and row are still there.
 *
 * Taken from the app (`ui/components/primitives/Drawer.tsx`, 29 call sites)
 * with unchanged behaviour; new are tokens instead of hex, `IconButton`
 * instead of its own cross, and the focus handling.
 */

/** Width steps instead of ad-hoc CSS per caller. The values are in `tokens.css`. */
export type DrawerSize = "sm" | "md" | "lg";

export interface DrawerProps {
  open: boolean;
  /** Escape, a click on the scrim, the cross — all three report the same. */
  onClose: () => void;
  title: ReactNode;
  /** Second line below the title — balance, period, origin. */
  meta?: ReactNode;
  children: ReactNode;
  /**
   * Action bar. When the actions need the same state as the body (editor
   * forms), the body renders `<DrawerFooter>` instead — it lands in the same
   * bar through a portal.
   */
  footer?: ReactNode;
  /** Width step, default `md`. */
  size?: DrawerSize;
  /** Only needed when `title` is not a string. */
  ariaLabel?: string;
}

const DrawerFooterSlot = createContext<HTMLElement | null>(null);

/** How long the node stays after closing, for the movement out. */
const EXIT_MS = 300;

/**
 * @when    Looking at something existing next to a list — an account sheet, open items — without leaving the list.
 * @instead Decision with consequences → Dialog. Page built around a list and its detail → MasterDetail. One sentence or a small field → Popover, HoverCard.
 */
export function Drawer({
  open,
  onClose,
  title,
  meta,
  children,
  footer,
  size = "md",
  ariaLabel,
}: DrawerProps) {
  const [render, setRender] = useState(open);
  const browser = useSyncExternalStore(noSubscribe, () => true, () => false);
  const [shown, setShown] = useState(false);
  // Portal target for `<DrawerFooter>`; while empty it stays invisible via `:empty`.
  const [footerSlot, setFooterSlot] = useState<HTMLElement | null>(null);
  const panel = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  // Starts at `false`, not at `open`: a drawer that is already open in its
  // first render — the caller hooks it in instead of switching it on — would
  // otherwise never see a change and never remember its opener (M2).
  const wasOpen = useRef(false);

  // Who opened it, read while rendering — the same reason as in `Dialog`: a
  // child's `autoFocus` is applied in the commit, so an effect asks too late
  // and gets a field inside the panel. Here it worked by accident as long as
  // the panel appeared one frame later; a drawer that is open on mount had the
  // bug (M1 of the acceptance of 0092).
  if (open !== wasOpen.current) {
    if (open && typeof document !== "undefined") {
      opener.current = document.activeElement as HTMLElement | null;
    }
    wasOpen.current = open;
  }

  useEffect(() => {
    if (open) {
      // The focus goes into the drawer and comes back to the trigger on
      // closing; `trapTab` below keeps it inside in between (V10/V11).
      setRender(true);
      const raf = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(raf);
    }
    setShown(false);
    const t = setTimeout(() => setRender(false), EXIT_MS);
    return () => clearTimeout(t);
  }, [open]);

  // Giving the focus back belongs in a cleanup, not in the `else` branch above:
  // a caller who unhooks the drawer instead of setting `open` to false never
  // renders that branch and loses the focus silently (M2).
  useEffect(() => {
    if (!open) return;
    return () => {
      // Not cleared here: under `reactStrictMode` the mount effect runs twice,
      // and a cleanup that empties the marker would leave the second round
      // without a way back (B6 of the acceptance of 0092). The next opening
      // overwrites it.
      const back = opener.current;
      if (back?.isConnected) back.focus();
    };
  }, [open]);

  /**
   * The focus goes in once the panel exists. It used to sit in the
   * `requestAnimationFrame` above, where `panel.current` is still `null` —
   * React has not committed the render yet at that point, so the call did
   * nothing and the focus stayed on the trigger (found in the review of 0042,
   * fixed with 0092). Keyed on `render`, not on `open`, because that is when
   * the ref is filled. And **not** over a child that asked for the focus
   * itself.
   */
  useEffect(() => {
    if (!render || !open) return;
    const active = document.activeElement;
    if (!active || !panel.current?.contains(active)) panel.current?.focus();
    // `browser` too: once hydrated the panel moves into the portal and mounts
    // anew — a drawer open in the server render lost its focus there (0236, M1).
  }, [render, open, browser]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      // Until 0042 was accepted a second time, only the comment above claimed
      // this: twelve Tab presses left the drawer twice per round, once onto
      // `body` and once onto the trigger **behind** the scrim. The rule is the
      // same one `Dialog` follows, so it comes from the same place.
      if (e.key === "Tab") trapTab(panel.current, e);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!render) return null;

  const overlay = (
    <>
      <div
        className={`v2drawer__scrim${shown ? " is-open" : ""}`}
        onClick={onClose}
        aria-hidden
      />
      <aside
        ref={panel}
        className={`v2drawer v2drawer--${size}${shown ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : ariaLabel}
        tabIndex={-1}
      >
        <div className="v2drawer__h">
          <div className="v2drawer__titl">
            <h2 className="v2drawer__title">{title}</h2>
            {meta ? <div className="v2drawer__meta">{meta}</div> : null}
          </div>
          <IconButton
            label="Schließen"
            icon={<ActionIcon action="close" size={16} />}
            onClick={onClose}
          />
        </div>
        <DrawerFooterSlot.Provider value={footer === undefined ? footerSlot : null}>
          <div className="v2drawer__b">{children}</div>
          {footer === undefined ? (
            <div className="v2drawer__foot" ref={setFooterSlot} />
          ) : (
            <div className="v2drawer__foot">{footer}</div>
          )}
        </DrawerFooterSlot.Provider>
      </aside>
    </>
  );
  // Out of the flow it was opened from (0236): opened from a table row, the
  // panel sat inside the row's cell in the DOM, and the table's cell rules and
  // the cell's colour reached into it — a Markdown table fell apart into blocks.
  // On the server and during hydration it renders in place (no `document`),
  // then moves to the body.
  return browser ? createPortal(overlay, document.body) : overlay;
}

/**
 * @when    The footer actions need the same form state as the drawer body — render this inside the body.
 * @instead Actions that stand on their own → the `footer` prop of Drawer.
 */
export function DrawerFooter({ children }: { children: ReactNode }) {
  const slot = useContext(DrawerFooterSlot);
  return slot ? createPortal(children, slot) : null;
}

/**
 * The one button in zone 5 (A10, 0052): the way from the drawer into the full
 * view — same word, same look in every drawer (0187). `href` for a page,
 * `onClick` for a caller that routes itself.
 *
 * @when    The `footer` of an entity drawer — always, and as its only button.
 *          Named exception (F1084): `SourceDocumentDrawer` allows the caller's
 *          one action before it, and none for a user without access to the
 *          full view.
 * @instead An exit that is a different verb (assign, look up) → the same button with its own `children`. A writing action → none; the drawer looks up, it does not act.
 */
export function DrawerFullView({
  href,
  onClick,
  children = "Vollansicht öffnen",
}: { children?: ReactNode } & ({ href: string; onClick?: undefined } | { href?: undefined; onClick: () => void })) {
  const icon = <ActionIcon action="open" size={14} />;
  return href ? (
    <Button variant="secondary" size="sm" icon={icon} href={href}>
      {children}
    </Button>
  ) : (
    <Button variant="secondary" size="sm" icon={icon} onClick={onClick}>
      {children}
    </Button>
  );
}
