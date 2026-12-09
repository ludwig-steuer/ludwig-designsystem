"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { Button } from "../../primitives/Button";
import { Link } from "../../primitives/Link";

/**
 * When the frame has still not loaded, the hint appears (D1084.1). Measured on
 * staging: about 580 ms to the first byte of the blob, plus the start of the
 * browser's viewer — 1 to 1.5 s is normal, 8 s is not.
 */
const SLOW_MS = 8000;

/**
 * PDF Open Parameters: fit the page width, no thumbnail strip — Chrome's strip
 * took half of the drawer's width (llcto 2026-10-27, F783).
 */
const OPEN_PARAMS = "#view=FitH&navpanes=0";

const noSubscribe = () => () => {};

/**
 * The PDF of `SourceDocumentPreview` in its frame, with the state the frame
 * itself cannot show: a skeleton until `onLoad`, a hint with the way into a
 * window of its own after 8 s, and on the phone a button instead of the frame
 * (F783 — a mobile browser often shows only the first page in a frame).
 *
 * Internal to the preview, not in the barrel: it exists because the preview
 * is a server component and the load state needs the client.
 *
 * ponytail: an `<iframe>` reports no HTTP error — `onError` does not fire on
 * 403/404, and `onLoad` fires on the error page of an expired signature too.
 * The time limit is the honest error path; a real one would fetch the file
 * and hand a blob URL to the frame, which needs CORS at the blob host.
 *
 * @when    Inside `SourceDocumentPreview`, for an original of kind `pdf`.
 * @instead A document with its facts and the original → SourceDocumentPreview.
 */
export function OriginalFrame({ url, title }: { url: string; title: string }) {
  // Keyed on the URL: another document starts over, without an effect that
  // resets state after the fact.
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [slowUrl, setSlowUrl] = useState<string | null>(null);
  const loaded = loadedUrl === url;
  // Once shown, the way out stays: a `load` after the limit is mostly the
  // browser's own error page (measured at about 14 s on an address that does
  // not answer) — the moment the reader needs the link most (acceptance M1).
  const slow = slowUrl === url;
  // The frame only after hydration: a `load` that fires before React listens
  // is lost — React replays it for `<img>`, not for `<iframe>` — and the
  // skeleton would stay over the PDF for good (acceptance M2). On the server
  // only the skeleton stands.
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);

  useEffect(() => {
    if (loaded) return;
    const t = setTimeout(() => setSlowUrl(url), SLOW_MS);
    return () => clearTimeout(t);
  }, [url, loaded]);

  return (
    <>
      {/* Below 640 px the frame gives way to the button (`is-secondary` /
          `is-phone-only`, 0255); a frame hidden with `display: none` and
          `loading="lazy"` does not fetch the file at all. */}
      <div className="v2doc__phone is-phone-only">
        <Button href={url} target="_blank" variant="secondary">
          Beleg öffnen
        </Button>
      </div>
      <div className={`v2doc__frame is-secondary${loaded ? "" : " is-loading"}`} aria-busy={!loaded}>
        {mounted ? (
          <iframe
            className="v2doc__orig"
            src={url.includes("#") ? url : url + OPEN_PARAMS}
            loading="lazy"
            title={title}
            onLoad={() => setLoadedUrl(url)}
          />
        ) : null}
        {loaded ? null : (
          <>
            {/* The skeleton lies over the frame instead of replacing it: the
                frame has to exist to load. The browser's grey area underneath
                is what read as „lädt lange" (F1084). The word stands visibly —
                under reduced motion the surface does not pulse, and a still
                grey box says nothing (acceptance H2). */}
            <span className="v2skel v2doc__frameskel" aria-hidden="true" />
            <span className="v2doc__frameword">Vorschau wird geladen …</span>
          </>
        )}
      </div>
      {/* The live region stands from the start, so the hint is announced when
          it appears (I10); empty it takes no room. */}
      <p className="v2doc__slow is-secondary" role="status">
        {slow ? (
          <>
            {/* After a late `load` the sentence would be wrong — whether the
                frame shows the PDF or an error page, nobody can tell from
                here. The link stays either way. */}
            {loaded ? null : <>Die Vorschau lädt noch. </>}
            <Link className="v2link" href={url} target="_blank">
              In neuem Fenster öffnen
            </Link>
          </>
        ) : null}
      </p>
    </>
  );
}
