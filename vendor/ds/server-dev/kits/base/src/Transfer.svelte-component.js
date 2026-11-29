Transfer[$.FILENAME] = "kits/base/src/Transfer.svelte";
import * as $ from "svelte/internal/server";
import { transfer } from "./transfer.variants.js";
function Transfer($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { fromId, toId, trigger, duration = 400, paused = false } = $$props;
      let host;
      let initial = true;
      let previous;
      $$renderer2.push(`<span data-transfer="" aria-hidden="true"${$.attr_class($.clsx(transfer()))}>`);
      $.push_element($$renderer2, "span", 30, 0);
      $$renderer2.push(`</span>`);
      $.pop_element();
    },
    Transfer
  );
}
Transfer.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Transfer_default = Transfer;
export {
  Transfer_default as default
};
