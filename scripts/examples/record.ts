// Runs example specs in a clean, embedded Neovim and records the buffer, cursor, mode and
// visual selection before and after the keys. Talks to Neovim only through its RPC API.
import { spawn } from "node:child_process";
import { attach } from "neovim";
import type { Spec } from "./spec.ts";

type Pos = [line: number, col: number];

export interface Snapshot {
  lines: string[];
  cursor: Pos;
  mode: string;
  visual?: { kind: string; from: Pos };
  reg?: string;
}

export interface Range {
  kind: "v" | "V" | "b";
  from: Pos;
  to: Pos;
}

export type Result = { before: Snapshot; after: Snapshot; range?: Range } | { error: string };

/** @param nvimCmd e.g. "nvim" or "flatpak run --command=nvim io.neovim.nvim" */
export async function record(
  specs: Spec[],
  nvimCmd = "nvim",
): Promise<{ results: Result[]; version: string }> {
  const [cmd = "nvim", ...args] = nvimCmd.split(/\s+/);
  const proc = spawn(cmd, [...args, "--embed", "--headless", "--clean"], {
    stdio: ["pipe", "pipe", "ignore"],
  });
  const nvim = attach({ proc });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- RPC results are untyped
  const api = (name: string, ...a: unknown[]): Promise<any> => nvim.request(name, a);
  const fn = (name: string, ...a: unknown[]) => api("nvim_call_function", name, a);

  for (const [opt, value] of [
    ["shiftwidth", 2],
    ["expandtab", true],
    ["wrapscan", true],
    ["shortmess", "filnxtToOFsS"],
  ] as [string, unknown][])
    await api("nvim_set_option_value", opt, value, {});

  /** Type keys (Vim notation) and wait until Neovim has processed them. */
  // nvim_input takes Vim notation as typed keys. A "<" that doesn't start a key name (`<<`, `<w`)
  // is a literal less-than, which nvim_input wants written as <lt>.
  const feed = async (keys?: string) => {
    if (!keys) return;
    await api("nvim_input", keys.replace(/<(?![A-Za-z0-9-]+>)/g, "<lt>"));
    await api("nvim_eval", "1"); // answered only once the typed keys are processed
  };

  const snapshot = async (): Promise<Snapshot> => {
    const { mode } = await api("nvim_get_mode");
    const s: Snapshot = {
      lines: await api("nvim_buf_get_lines", 0, 0, -1, false),
      cursor: await api("nvim_win_get_cursor", 0),
      mode,
    };
    if (mode === "v" || mode === "V" || mode === "\x16") {
      const v = await fn("getpos", "v");
      s.visual = { kind: mode === "\x16" ? "b" : mode, from: [v[1], v[2] - 1] };
    }
    return s;
  };

  const load = async (spec: Spec) => {
    await feed("<Esc><Esc>");
    await api("nvim_command", "enew!");
    for (const [opt, value] of [
      ["bufhidden", "wipe"],
      ["commentstring", "// %s"],
      ["cindent", true],
    ] as [string, unknown][])
      await api("nvim_set_option_value", opt, value, { buf: 0 });
    if (spec.ft) await api("nvim_set_option_value", "filetype", spec.ft, { buf: 0 });
    await fn("setreg", '"', spec.reg ?? "");
    await fn("setreg", "/", "");
    let cursor: Pos = [1, 0];
    const lines = (spec.text ?? []).map((l, r) => {
      const c = l.indexOf("|");
      if (c < 0) return l;
      cursor = [r + 1, c];
      return l.slice(0, c) + l.slice(c + 1);
    });
    await api("nvim_buf_set_lines", 0, 0, -1, false, lines);
    await api("nvim_win_set_cursor", 0, cursor);
  };

  // The text an operator would act on with this motion: yank it into a scratch register and read
  // the `[ and `] marks plus the register type (charwise, linewise or blockwise).
  const operatedRange = async (spec: Spec): Promise<Range> => {
    await load(spec);
    await feed(`${spec.setup ?? ""}"zy${spec.range}`);
    const [s, e, type] = [
      await fn("getpos", "'["),
      await fn("getpos", "']"),
      await fn("getregtype", "z"),
    ];
    return {
      kind: type === "V" ? "V" : type.startsWith("\x16") ? "b" : "v",
      from: [s[1], s[2] - 1],
      to: [e[1], e[2] - 1],
    };
  };

  const out: Result[] = [];
  for (const spec of specs) {
    try {
      await load(spec);
      await feed(spec.setup);
      const before = await snapshot();
      const regBefore = await fn("getreg", '"');
      await feed(spec.keys);
      const after = await snapshot();
      // Report the unnamed register only when these keys changed it.
      const reg = await fn("getreg", '"');
      if (reg !== regBefore) after.reg = reg;
      const result: Exclude<Result, { error: string }> = { before, after };
      if (spec.range) result.range = await operatedRange(spec);
      out.push(result);
    } catch (e: unknown) {
      out.push({ error: e instanceof Error ? e.message : String(e) });
    }
  }

  const version = (await api("nvim_exec2", "version", { output: true })).output
    .trim()
    .split("\n")[0];
  nvim.quit();
  proc.kill();
  return { results: out, version };
}
