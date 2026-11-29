import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { scrollArea } from "./scroll-area.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "orientation",
  "variant",
  "class",
  "children"
]);
var root = $.from_html(`<div><!></div>`);
function ScrollArea($$anchor, $$props) {
  $.push($$props, true);
  const orientation = $.prop($$props, "orientation", 3, "vertical"), variant = $.prop($$props, "variant", 3, "outline"), rest = $.rest_props($$props, rest_excludes);
  var div = root();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-scroll-area": true,
      role: "region",
      "aria-label": $$props.label,
      tabindex: "0",
      class: $0
    }),
    [
      () => scrollArea({
        orientation: orientation(),
        variant: variant(),
        class: $$props.class
      })
    ]
  );
  var node = $.child(div);
  $.snippet(node, () => $$props.children ?? $.noop);
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  ScrollArea as default
};
