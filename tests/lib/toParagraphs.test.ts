import { describe, expect, it } from "vitest";
import { toParagraphs } from "@/lib/toParagraphs";

describe("toParagraphs", () => {
  it("splits Gemini's text on blank lines and trims each paragraph", () => {
    expect(
      toParagraphs(
        "The covered market of Funchal.\n\n  Fruit stalls fill the ground floor. \n\nGo before 10 am.",
      ),
    ).toEqual([
      "The covered market of Funchal.",
      "Fruit stalls fill the ground floor.",
      "Go before 10 am.",
    ]);
  });

  it("keeps an older one-line description as one paragraph", () => {
    expect(toParagraphs("A historic castle overlooking the city.")).toEqual([
      "A historic castle overlooking the city.",
    ]);
  });

  it("ignores single line breaks and empty text", () => {
    expect(toParagraphs("First.\nSecond.")).toEqual(["First.", "Second."]);
    expect(toParagraphs("\n\n")).toEqual([]);
  });
});
