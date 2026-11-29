import * as $ from "svelte/internal/server";
import Dialog from "./Dialog.svelte-component.js";
import { drawer } from "./drawer.variants.js";
function Drawer($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      side = "right",
      open = false,
      class: className,
      $$slots,
      $$events,
      ...dialogProps
    } = $$props;
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      Dialog($$renderer3, $.spread_props([
        dialogProps,
        {
          "data-drawer": "",
          class: drawer({ side, class: className }),
          get open() {
            return open;
          },
          set open($$value) {
            open = $$value;
            $$settled = false;
          }
        }
      ]));
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
    $.bind_props($$props, { open });
  });
}
export {
  Drawer as default
};
