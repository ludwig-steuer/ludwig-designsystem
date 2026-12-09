import { Fragment } from "react";
import type { CSSProperties, ReactElement, ReactNode } from "react";

/**
 * Text we did not write (0022).
 *
 * Taken over from `ludwig/app` (`ui/Markdown.tsx`) and put on the v3 rules:
 * classes instead of inline pixels, links added, and the pixel sizes of the
 * headings gone. What stayed is the important part — it renders **React
 * elements only**, never `dangerouslySetInnerHTML`. React escapes text nodes,
 * so no agent text can carry markup into the page.
 *
 * ponytail: a deliberately small subset — paragraph, emphasis, code, list,
 * heading, rule, table, quote, fenced code, link. No nested lists, no images,
 * no footnotes, no raw HTML, and **no emphasis across a line break** (the
 * regexes stop at `\n` on purpose, otherwise `lifecycle_status` swallows half
 * a paragraph). Should that ever be too little, this is the file to replace
 * with `react-markdown`, and nothing else changes.
 */

type InlineTok =
  | { t: "text" | "b" | "i" | "code"; v: string }
  | { t: "link"; v: string; href: string };

type Block =
  | { type: "p"; lines: InlineTok[][] }
  | { type: "list"; ordered: boolean; items: InlineTok[][] }
  | { type: "h"; level: number; toks: InlineTok[] }
  | { type: "quote"; lines: InlineTok[][] }
  | { type: "fence"; code: string }
  | { type: "hr" }
  | { type: "table"; header: InlineTok[][]; rows: InlineTok[][][]; right: boolean[] };

// Order is priority: **bold** · `code` · ![alt](src) · [text](href) · *italic*
// · _italic_. The image form is matched only to swallow it — see below.
// `_italic_` only at word boundaries — agent texts are full of
// `lifecycle_status`, and without the lookarounds the regex ate everything
// between two underscores.
const INLINE_RE =
  /(\*\*[^*]+\*\*|`[^`]+`|!\[[^\]\n]*\]\([^)\s]+\)|\[[^\]\n]+\]\([^)\s]+\)|\*[^*\n]+\*|(?<![\w`])_[^_\n]+_(?![\w`]))/g;

/**
 * Only `http`, `https`, `mailto` and the relative forms `/…`, `#…` and `?…`
 * survive — a relative one cannot carry a scheme (0281: `?ref=…` opens a
 * drawer). `//host` and `/\host` are not relative: the browser reads them as
 * another host, so they stay out (0281 H1). A `javascript:` link is dropped
 * silently and the text stays — a rejected link is no reason for a red
 * message to the accountant.
 */
function safeHref(href: string): string | null {
  // The browser drops tab, LF and CR while reading a URL: `/\t/evil.com` would
  // become `//evil.com` after the check (0281 H11). They go first.
  const clean = href.replace(/[\t\n\r]/g, "").trim();
  return /^(https?:\/\/|mailto:|\/(?![/\\])|#|\?)/i.test(clean) ? clean : null;
}

/** A target inside the app — it opens in the same tab, where the app can catch it. */
const isLocal = (href: string) => /^[/#?]/.test(href);

/**
 * Keys in a text that become links (0281) — the pattern and the target come
 * from the app; the set knows no keys. Not serialisable (a function, a
 * RegExp): hand it on where callbacks are handed on.
 */
export interface TextRefs {
  /** What a key is. Its flags stay, `g` is added; an empty match is skipped. */
  pattern: RegExp;
  /** The target of one key (the whole match). Goes through `safeHref`. */
  href: (key: string) => string;
}

/**
 * Plain text with its keys as links. Each match of `refs.pattern` becomes an
 * `<a>` in the same tab — no `target`, so the app can catch it and open its
 * drawer beside the work. A target `safeHref` rejects leaves the key as text.
 *
 * @when    Text that may name a record by its key — inside Markdown, LongText
 *          and TextBody; a caller with a plain string of its own.
 * @instead A whole foreign text → TextBody.
 */
export function linkRefs(text: string, refs?: TextRefs): ReactNode {
  if (!refs || !text) return text;
  // `g` to find every key; `y` would find only keys that follow each other.
  const flags = `${refs.pattern.flags.replace(/[gy]/g, "")}g`;
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(new RegExp(refs.pattern.source, flags))) {
    const key = m[0];
    const idx = m.index ?? 0;
    if (!key) continue;
    if (idx > last) out.push(text.slice(last, idx));
    const href = safeHref(refs.href(key));
    out.push(
      href ? (
        // The one form of keys (0283): mono, never wrapped — also in a sentence.
        <a className="v2link v3key" href={href} key={idx}>
          {key}
        </a>
      ) : (
        key
      ),
    );
    last = idx + key.length;
  }
  if (last === 0) return text;
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/**
 * One line of Markdown into tokens — bold, code, link, plain text.
 *
 * Exported because the parser is the interesting half: whoever wants to know
 * what a text will become, without rendering it, asks here. The renderer is
 * `Markdown`; this is what it reads.
 *
 * @when    Reading a Markdown line without drawing it — a preview, a length
 *          check, a test of what a text contains.
 * @instead Drawing it → Markdown. A whole document → parseMarkdown.
 */
export function parseInline(text: string): InlineTok[] {
  const out: InlineTok[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push({ t: "text", v: text.slice(last, idx) });
    const tok = m[0];
    if (tok.startsWith("**")) out.push({ t: "b", v: tok.slice(2, -2) });
    // An image is dropped, its alt text stays — we render no remote images.
    else if (tok.startsWith("![")) out.push({ t: "text", v: tok.slice(2, tok.indexOf("](")) });
    else if (tok.startsWith("`")) out.push({ t: "code", v: tok.slice(1, -1) });
    else if (tok.startsWith("[")) {
      const cut = tok.indexOf("](");
      const label = tok.slice(1, cut);
      const href = safeHref(tok.slice(cut + 2, -1));
      out.push(href ? { t: "link", v: label, href } : { t: "text", v: label });
    } else out.push({ t: "i", v: tok.slice(1, -1) });
    last = idx + tok.length;
  }
  if (last < text.length) out.push({ t: "text", v: text.slice(last) });
  return out;
}

const LIST_RE = /^\s*(?:[-*]|\d+\.)\s+(.*)$/;
const ORDERED_RE = /^\s*\d+\.\s+/;
const HEADING_RE = /^(#{1,6})\s+(.*)$/;
const QUOTE_RE = /^\s*>\s?(.*)$/;
const FENCE_RE = /^\s*```/;
/** Separator row of a GFM table: `|---|:--:|`. */
const TABLE_SEP_RE = /^\s*\|?[\s:|-]*-[\s:|-]*\|[\s:|-]*$/;

// A row splits at the **unescaped** `|` only, as in GFM: `\|` is a pipe in
// the cell, inside inline code too (`grep -rnE "a\|b"` in a spec's acceptance
// table, 0233). The trailing pipe goes only when it is not escaped.
function splitRow(line: string): InlineTok[][] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/(?<!\\)\|$/, "")
    .split(/(?<!\\)\|/)
    .map((c) => parseInline(c.trim().replace(/\\\|/g, "|")));
}

/**
 * A whole Markdown document into blocks — headings, paragraphs, lists,
 * tables, code.
 *
 * @when    Reading a Markdown document without drawing it.
 * @instead Drawing it → Markdown. A single line → parseInline.
 */
export function parseMarkdown(src: string): Block[] {
  const blocks: Block[] = [];
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  let para: string[] = [];

  const flush = (): void => {
    if (para.length === 0) return;
    if (LIST_RE.test(para[0] ?? "")) {
      const items: string[] = [];
      for (const line of para) {
        const m = line.match(LIST_RE);
        if (m) items.push(m[1] ?? "");
        else items[items.length - 1] += ` ${line.trim()}`;
      }
      blocks.push({
        type: "list",
        ordered: ORDERED_RE.test(para[0] ?? ""),
        items: items.map(parseInline),
      });
    } else {
      blocks.push({ type: "p", lines: para.map((l) => parseInline(l)) });
    }
    para = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (!line.trim()) {
      flush();
      continue;
    }
    if (FENCE_RE.test(line)) {
      flush();
      const code: string[] = [];
      i++;
      while (i < lines.length && !FENCE_RE.test(lines[i] ?? "")) {
        code.push(lines[i] ?? "");
        i++;
      }
      blocks.push({ type: "fence", code: code.join("\n") });
      continue;
    }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      flush();
      blocks.push({ type: "hr" });
      continue;
    }
    if (QUOTE_RE.test(line)) {
      flush();
      const quoted: string[] = [];
      while (i < lines.length && QUOTE_RE.test(lines[i] ?? "")) {
        quoted.push((lines[i] ?? "").match(QUOTE_RE)?.[1] ?? "");
        i++;
      }
      i--;
      blocks.push({ type: "quote", lines: quoted.map(parseInline) });
      continue;
    }
    const h = HEADING_RE.exec(line);
    if (h) {
      flush();
      blocks.push({ type: "h", level: h[1]!.length, toks: parseInline(h[2] ?? "") });
      continue;
    }
    if (line.trimStart().startsWith("|") && TABLE_SEP_RE.test(lines[i + 1] ?? "")) {
      flush();
      const header = splitRow(line);
      // `---:` sets a column right — amounts stand right (V3). Centre is read
      // as left: nothing is centred.
      const right = (lines[i + 1] ?? "")
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((c) => /^\s*-+:\s*$/.test(c));
      const rows: InlineTok[][][] = [];
      i += 2;
      while (i < lines.length && (lines[i] ?? "").trimStart().startsWith("|")) {
        rows.push(splitRow(lines[i] ?? ""));
        i++;
      }
      i--;
      blocks.push({ type: "table", header, rows, right });
      continue;
    }
    // A list that follows an intro line without a blank line between them —
    // agent reports are written exactly like that.
    if (LIST_RE.test(line) && para.length > 0 && !LIST_RE.test(para[0] ?? "")) flush();
    para.push(line);
  }
  flush();
  return blocks;
}

// Keys become links in text, bold and italic — never in code or in a link
// the text already has (0281).
function Inline({ toks, refs }: { toks: InlineTok[]; refs?: TextRefs | undefined }): ReactElement {
  return (
    <>
      {toks.map((t, i) =>
        t.t === "b" ? (
          <strong key={i}>{linkRefs(t.v, refs)}</strong>
        ) : t.t === "i" ? (
          <em key={i}>{linkRefs(t.v, refs)}</em>
        ) : t.t === "code" ? (
          <code className="v2mk__code" key={i}>
            {t.v}
          </code>
        ) : t.t === "link" ? (
          // Away from the app: new tab and the target in the tooltip — the text
          // is not ours, so nobody should follow one of its links without
          // seeing where to. Inside the app (`/`, `#`, `?`): same tab, so the
          // app can open its drawer (0281 H8).
          <a
            className="v2link"
            key={i}
            href={t.href}
            {...(isLocal(t.href) ? {} : { title: t.href, target: "_blank", rel: "noopener noreferrer" })}
          >
            {t.v}
          </a>
        ) : (
          <Fragment key={i}>{linkRefs(t.v, refs)}</Fragment>
        ),
      )}
    </>
  );
}

/**
 * @when    A Markdown document someone else wrote, held to a height — with
 *          `maxHeight` clamped („Ganz lesen") or, with `overflow="scroll"`, a
 *          reader of fixed height; a raw record's long text.
 * @instead Foreign text in a surface, with or without Markdown, keys as links,
 *          at the reading measure → TextBody. Text we write ourselves → plain
 *          JSX. A value with a label → FieldList. A table of data → Table.
 */
export function Markdown({
  text,
  variant = "full",
  maxHeight,
  overflow = "clamp",
  className,
  flow,
  refs,
}: {
  /** `null` renders nothing — no empty box, no em dash. */
  text: string | null;
  /** `inline` allows emphasis, code and links only — for a cell or a row. */
  variant?: "full" | "inline";
  /** Above this height it fades out and offers „Ganz lesen". */
  maxHeight?: number;
  /**
   * What happens at `maxHeight`, and only there: `clamp` fades out and offers
   * „Ganz lesen", `scroll` keeps the height and scrolls inside — the reader in
   * a drawer or a detail pane, where the head stays put.
   */
  overflow?: "clamp" | "scroll";
  className?: string;
  /**
   * Ignore hard line breaks of the source (running text). For documents that
   * are wrapped at 80 characters in the repo.
   */
  flow?: boolean;
  /** Keys that become links (0281) — not in code, not in a link of the text. */
  refs?: TextRefs;
}) {
  if (!text || !text.trim()) return null;

  if (variant === "inline") {
    return (
      <span className={`v2mk v2mk--inline${className ? ` ${className}` : ""}`}>
        <Inline toks={parseInline(text.replace(/\s*\n\s*/g, " "))} refs={refs} />
      </span>
    );
  }

  const body = <div className="v2mk__body">{parseMarkdown(text).map(renderBlock(flow, refs))}</div>;

  if (maxHeight && overflow === "scroll") {
    // The reader: the height holds, the text scrolls inside. `tabIndex` so the
    // arrow keys reach it — a block of text nobody can focus cannot be read
    // with the keyboard (V10, V11).
    return (
      <div
        className={`v2mk v2mk--scroll${className ? ` ${className}` : ""}`}
        style={{ "--v2mk-max": `${maxHeight}px` } as CSSProperties}
        tabIndex={0}
      >
        {body}
      </div>
    );
  }

  if (maxHeight) {
    // Native `<details>`: fading and „Ganz lesen" without a single line of
    // state, so this stays a server component.
    return (
      <details
        className={`v2mk v2mk--clamp${className ? ` ${className}` : ""}`}
        style={{ "--v2mk-max": `${maxHeight}px` } as CSSProperties}
      >
        <summary className="v2mk__more">Ganz lesen</summary>
        {body}
      </details>
    );
  }
  return <div className={`v2mk${className ? ` ${className}` : ""}`}>{body}</div>;
}

function renderBlock(flow?: boolean, refs?: TextRefs) {
  return function block(b: Block, i: number) {
    if (b.type === "hr") return <hr className="v2mk__hr" key={i} />;
    if (b.type === "h") {
      // Headings always render below the surface the text sits in — no agent
      // text may produce an `h1`, and nothing goes deeper than `h4` (0220 §2).
      const H = b.level <= 2 ? "h3" : "h4";
      return (
        <H className={`v2mk__h v2mk__h--${H === "h3" ? 3 : 4}`} key={i}>
          <Inline toks={b.toks} refs={refs} />
        </H>
      );
    }
    if (b.type === "quote") {
      return (
        <blockquote className="v2mk__quote" key={i}>
          {b.lines.map((ln, j) => (
            <Fragment key={j}>
              {j > 0 ? <br /> : null}
              <Inline toks={ln} refs={refs} />
            </Fragment>
          ))}
        </blockquote>
      );
    }
    if (b.type === "fence") {
      return (
        <pre className="v2mk__pre" key={i}>
          <code>{b.code}</code>
        </pre>
      );
    }
    if (b.type === "table") {
      return (
        <div className="v2mk__tblwrap" key={i}>
          <table className="v2mk__tbl">
            <thead>
              <tr>
                {b.header.map((c, j) => (
                  <th key={j} className={b.right[j] ? "v2mk__r" : undefined}>
                    <Inline toks={c} refs={refs} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, j) => (
                <tr key={j}>
                  {row.map((c, k) => (
                    <td key={k} className={b.right[k] ? "v2mk__r" : undefined}>
                      <Inline toks={c} refs={refs} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if (b.type === "list") {
      const items = b.items.map((it, j) => (
        <li key={j}>
          <Inline toks={it} refs={refs} />
        </li>
      ));
      return b.ordered ? (
        <ol className="v2mk__list" key={i}>
          {items}
        </ol>
      ) : (
        <ul className="v2mk__list" key={i}>
          {items}
        </ul>
      );
    }
    return (
      <p className="v2mk__p" key={i}>
        {b.lines.map((ln, j) => (
          <Fragment key={j}>
            {j > 0 ? flow ? " " : <br /> : null}
            <Inline toks={ln} refs={refs} />
          </Fragment>
        ))}
      </p>
    );
  };
}
