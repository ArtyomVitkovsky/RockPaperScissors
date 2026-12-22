import { describe, expect, it } from "vitest";
import { emojiForName } from "./emoji";

describe("emojiForName", () => {
  it("finds icons for default moves regardless of case and spaces", () => {
    expect(emojiForName("rock", "?")).toBe("🪨");
    expect(emojiForName("  PAPER ", "?")).toBe("📄");
    expect(emojiForName("Scissors", "?")).toBe("✂️");
  });

  it("finds the noun icon inside a generated title", () => {
    expect(emojiForName("Crimson Falcon", "?")).toBe("🦅");
    expect(emojiForName("Silent Wizard", "?")).toBe("🧙");
    expect(emojiForName("Frozen Crown", "?")).toBe("👑");
    expect(emojiForName("fire", "?")).toBe("🔥");
  });

  it("returns the fallback for unknown or empty titles", () => {
    expect(emojiForName("My Custom Move", "✨")).toBe("✨");
    expect(emojiForName("", "✨")).toBe("✨");
    expect(emojiForName("   ", "✨")).toBe("✨");
  });

  it("is not fooled by Object.prototype keys", () => {
    expect(emojiForName("constructor", "✨")).toBe("✨");
    expect(emojiForName("toString", "✨")).toBe("✨");
    expect(emojiForName("__proto__", "✨")).toBe("✨");
  });
});
