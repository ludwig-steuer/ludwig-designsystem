import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { TextBody } from "./TextBody";
import { STORY_REFS as REFS } from "./text-refs-fixtures";

const meta: Meta<typeof TextBody> = { title: "v3/Primitives/Fläche/TextBody", component: TextBody };
export default meta;
type Story = StoryObj<typeof TextBody>;

const PLAIN =
  "Buchung zweimal beanstandet: SV-2026-0686/E3 bucht die Miete auf 4210, Satz SV-2026-0686/E1 auf 4220.\n" +
  "Beleg D-48213 nennt **Lager**, nicht Büro, siehe [Vertrag](https://example.com) und | Spalte |.\n\n" +
  "Die Zahlung T-90417 vom 03.11.2026 passt zu beiden Sätzen. Bitte klären, welcher bleibt.";

const MARKDOWN = [
  "Zwei Sätze buchen **dieselbe Rechnung D-48213**:",
  "",
  // `:---:` reads as left — nothing is centred; `---:` sets the amount right.
  "| Satz | Konto | Beanstandet | Betrag |",
  "|---|---|:---:|---:|",
  "| SV-2026-0686/E1 | 4220 Miete Büro | nein | 1.240,00 € |",
  "| SV-2026-0686/E3 | 4210 Miete Lager | zweimal | 1.240,00 € |",
  "",
  "- Zahlung T-90417 deckt nur einen davon.",
  "- Im Code steht `SV-2026-0686/E3` als Wert, nicht als Verweis.",
  "- Ein fertiger Link bleibt, wie er ist: [Vertrag SV-2026-0001](https://example.com/vertrag).",
  "",
  "```",
  "match SV-2026-0686/E1 -> 4220",
  "```",
].join("\n");

/** Plain text (the default): paragraphs and the line break stay; `**`, `[x](y)` and `| a |` are read as characters, not as marks. */
export const Plain: Story = { args: { text: PLAIN } };

/** The same switch, `markdown`: the table is a table, the list a list, code is code. */
export const WithMarkdown: Story = { args: { text: MARKDOWN, markdown: true } };

/** `refs` in plain text: every key a link in the same tab — the app catches it and opens its drawer. */
export const Refs: Story = { args: { text: PLAIN, refs: REFS } };

/**
 * `refs` with Markdown: keys in a paragraph, in bold and in a table cell are
 * links; in a code span, a code block and an existing link they are not.
 */
export const RefsInMarkdown: Story = { args: { text: MARKDOWN, markdown: true, refs: REFS } };

/**
 * `measure` at 1280: running text breaks at the reading measure, the table
 * keeps the width it needs. Above without, below with.
 */
export const Measure: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-6)" }}>
      <TextBody text={`${PLAIN} ${PLAIN}`} refs={REFS} />
      <TextBody text={`${PLAIN} ${PLAIN}`} refs={REFS} measure />
      <TextBody text={`${MARKDOWN}\n\n${PLAIN.replace(/\n/g, " ")} ${PLAIN.replace(/\n/g, " ")}`} markdown refs={REFS} measure />
    </div>
  ),
};

/** `max`: past the cut the teaser stands without links — a link in `<summary>` would fold with the same click; open, the keys are links. */
export const Folded: Story = { args: { text: `${PLAIN} ${PLAIN} ${PLAIN}`, refs: REFS, max: 180 } };

/** A target that is not a relative or web address stays text: `javascript:` from `refs.href` and from a Markdown link. */
export const UnsafeHref: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <TextBody text="Satz SV-2026-0686/E1 prüfen." refs={{ pattern: REFS.pattern, href: () => "javascript:alert(1)" }} />
      <TextBody text="Ein [Link](javascript:alert) und ein [Verweis](?ref=D-48213)." markdown />
    </div>
  ),
};

/** `null`, empty or blank: nothing — no box, no dash. */
export const Empty: Story = {
  render: () => (
    <div>
      <TextBody text={null} />
      <TextBody text="" />
      <TextBody text="   " markdown />
      <p className="lw-ui-hint">Über dieser Zeile steht nichts.</p>
    </div>
  ),
};
