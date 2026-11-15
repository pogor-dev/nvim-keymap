import { describe, expect, it } from "vitest";
import html from "../../index.html?raw";

const sha256 = async (s: string) =>
  btoa(
    String.fromCharCode(
      ...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))),
    ),
  );

describe("index.html Content-Security-Policy", () => {
  it("allows every inline script by its exact hash (edit the script → update the hash)", async () => {
    const csp = /http-equiv="Content-Security-Policy"\s+content="([^"]+)"/.exec(html)![1]!;
    const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]!);
    expect(inline.length).toBeGreaterThan(0);
    for (const js of inline) {
      const hash = await sha256(js);
      expect(csp, `missing 'sha256-${hash}'`).toContain(`'sha256-${hash}'`);
    }
  });

  it("still blocks every other host", () => {
    expect(html).toMatch(/default-src 'self'/);
    expect(html).toMatch(/connect-src 'self'/);
  });
});
