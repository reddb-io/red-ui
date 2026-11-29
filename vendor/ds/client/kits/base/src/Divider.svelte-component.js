import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { divider } from "./divider.variants.js";
var rest_excludes = /* @__PURE__ */ new Set(["$$slots", "$$events", "$$legacy", "orientation", "class"]);
var root = $.from_html(`<div></div>`);
function Divider($$anchor, $$props) {
  $.push($$props, true);
  const orientation = $.prop($$props, "orientation", 3, "horizontal"), rest = $.rest_props($$props, rest_excludes);
  var div = root();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-divider": true,
      role: "separator",
      "aria-orientation": orientation(),
      class: $0
    }),
    [
      () => divider({ orientation: orientation(), class: $$props.class })
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  Divider as default
};
