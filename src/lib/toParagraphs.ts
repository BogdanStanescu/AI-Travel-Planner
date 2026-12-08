// Gemini separates paragraphs with blank lines; older trips have a single line.
export const toParagraphs = (text: string) =>
  text
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

