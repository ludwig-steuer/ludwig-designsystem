import type { TextRefs } from "./Markdown";

/**
 * The app's keys as the app hands them over (0281): documents `D-…`,
 * transactions `T-…`, cases `SV-…` and their entries `SV-…/E<n>`. The set
 * knows none of them — stories play the app with this one pattern.
 */
export const STORY_REFS: TextRefs = {
  pattern: /\b(?:SV-\d{4}-\d{4}(?:\/E\d+)?|D-\d{4,}|T-\d{4,})\b/,
  href: (key) => `?tab=needs_review&ref=${encodeURIComponent(key)}`,
};
