import { LongText } from "./LongText";
import { linkRefs, Markdown, type TextRefs } from "./Markdown";

/**
 * Text someone else wrote, through one door (0281): `markdown` switches the
 * reading of marks on, `refs` turns keys into links in both modes, `measure`
 * keeps running text at the reading measure. Plain text keeps its paragraphs
 * and line breaks and reads nothing as markup — a reason written by an agent
 * is not a document (owner P77, 2026-12-08).
 *
 * @when    Foreign text — an agent's reason, a judge's sentence, a question,
 *          a note — with or without Markdown, maybe naming records by key.
 * @instead Markdown with a height limit or a reader → Markdown. A short value
 *          in a cell, cut by characters → LongText. Text we write → plain JSX.
 */
export function TextBody({
  text,
  markdown = false,
  measure = false,
  refs,
  max,
  className,
}: {
  /** `null` or blank renders nothing. */
  text: string | null;
  /** Read Markdown. Off: plain text, paragraphs and line breaks kept. */
  markdown?: boolean;
  /** At most `--content-measure` wide; with Markdown only the text blocks — a table may be wider. */
  measure?: boolean;
  refs?: TextRefs;
  /** Plain text only: fold past this many characters, like LongText. */
  max?: number;
  /** The caller's role class (`lw-ui-text`, `v2clc__prose`). */
  className?: string;
}) {
  if (!text || !text.trim()) return null;
  const cls = `v3text${measure ? " v3text--measure" : ""}${className ? ` ${className}` : ""}`;
  if (markdown) return <Markdown text={text} className={cls} {...(refs ? { refs } : {})} />;
  const body = text.trim();
  return (
    <div className={`${cls} v3text--plain`}>
      {max ? (
        <LongText max={max} {...(refs ? { refs } : {})}>
          {body}
        </LongText>
      ) : (
        linkRefs(body, refs)
      )}
    </div>
  );
}
