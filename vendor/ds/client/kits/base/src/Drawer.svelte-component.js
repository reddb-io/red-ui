import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Dialog from "./Dialog.svelte-component.js";
import { drawer } from "./drawer.variants.js";
var rest_excludes = /* @__PURE__ */ new Set(["$$slots", "$$events", "$$legacy", "side", "open", "class"]);
function Drawer($$anchor, $$props) {
  $.push($$props, true);
  let side = $.prop($$props, "side", 3, "right"), open = $.prop($$props, "open", 15, false), dialogProps = $.rest_props($$props, rest_excludes);
  {
    let $0 = $.derived(() => drawer({ side: side(), class: $$props.class }));
    Dialog($$anchor, $.spread_props(() => dialogProps, {
      "data-drawer": "",
      get class() {
        return $.get($0);
      },
      get open() {
        return open();
      },
      set open($$value) {
        open($$value);
      }
    }));
  }
  $.pop();
}
export {
  Drawer as default
};
