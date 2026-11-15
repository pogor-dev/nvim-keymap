import { For } from "solid-js";
import { tokenId, tokenLabel } from "~/lib/keys";
import type { KeyToken } from "~/lib/types";
import { Kbd } from "./ui/Kbd";

/** A key sequence as keycaps; the leader is shown as "Leader". */
export function KeyChips(props: { keys: KeyToken[]; leader?: KeyToken[] }) {
  const lid = () => (props.leader?.length === 1 ? tokenId(props.leader[0]!) : undefined);
  return (
    <span class="inline-flex flex-wrap items-center gap-0.5">
      <For each={props.keys}>
        {(t) => (
          <Kbd class={tokenId(t) === lid() ? "bg-group/20 text-group" : undefined}>
            {tokenId(t) === lid() ? "Leader" : tokenLabel(t)}
          </Kbd>
        )}
      </For>
    </span>
  );
}
