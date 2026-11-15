import { describe, expect, it } from "vitest";
import { codeToKey, isModifierCode, isSuperCode } from "./keycodes";

describe("keycodes", () => {
  it("maps physical key codes to key ids", () => {
    expect(codeToKey("KeyQ")).toBe("q");
    expect(codeToKey("Digit7")).toBe("7");
    expect(codeToKey("F12")).toBe("F12");
    expect(codeToKey("BracketLeft")).toBe("[");
    expect(codeToKey("NumpadEnter")).toBe("CR");
    expect(codeToKey("MediaPlayPause")).toBeUndefined();
  });

  it("tells modifiers apart from Super", () => {
    expect(isModifierCode("ShiftLeft")).toBe(true);
    expect(isModifierCode("MetaLeft")).toBe(false);
    expect(isSuperCode("MetaRight")).toBe(true);
  });
});
