import { describe, expect, it } from "vitest";
import { generateInputSchema } from "./validation";

describe("generation input", () => {
  it("rejects empty notes", () => {
    expect(() => generateInputSchema.parse({ notes: "   ", action: "summary" })).toThrow();
  });

  it("rejects notes over the server limit", () => {
    expect(() => generateInputSchema.parse({ notes: "x".repeat(20001), action: "quiz" })).toThrow();
  });

  it("accepts the two supported actions", () => {
    expect(generateInputSchema.parse({ notes: "Cell division", action: "quiz" }).action).toBe("quiz");
  });
});
