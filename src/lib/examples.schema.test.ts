import { Ajv2020 } from "ajv/dist/2020.js";
import { describe, expect, it } from "vitest";
import data from "./examples.json";
import schema from "./examples.schema.json";

describe("examples.json", () => {
  it("matches examples.schema.json", () => {
    const validate = new Ajv2020({ allErrors: true }).compile(schema);
    const ok = validate(data);
    expect(validate.errors?.slice(0, 5) ?? [], "first schema errors").toEqual([]);
    expect(ok).toBe(true);
  });

  it("rejects an example with a typo'd field or a bad cursor", () => {
    const validate = new Ajv2020().compile(schema);
    const bad = (example: object) =>
      validate({ generatedWith: "NVIM v0.12.6", examples: { "n x": example } });
    expect(bad({ explain: "ok" })).toBe(true);
    expect(bad({ explain: "ok", explian: "typo" })).toBe(false);
    expect(bad({ explain: "ok", before: { lines: [], cursor: [0, 0], mode: "n" } })).toBe(false);
    expect(bad({ explain: "ok", after: { lines: [], cursor: [1, 0], mode: "n" } })).toBe(false);
  });
});
