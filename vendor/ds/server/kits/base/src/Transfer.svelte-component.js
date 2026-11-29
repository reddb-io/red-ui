import * as $ from "svelte/internal/server";
import { transfer } from "./transfer.variants.js";
function Transfer($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { fromId, toId, trigger, duration = 400, paused = false } = $$props;
    let host;
    let initial = true;
    let previous;
    $$renderer2.push(`<span data-transfer="" aria-hidden="true"${$.attr_class($.clsx(transfer()))}></span>`);
  });
}
export {
  Transfer as default
};
