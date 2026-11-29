import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { controlGroup } from "./control-group.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "orientation",
  "ref",
  "class",
  "children"
]);
var root = $.from_html(`<div><!></div>`);
function ControlGroup($$anchor, $$props) {
  $.push($$props, true);
  let orientation = $.prop($$props, "orientation", 3, "horizontal"), ref = $.prop($$props, "ref", 15), rest = $.rest_props($$props, rest_excludes);
  var div = root();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      role: "group",
      "aria-label": $$props.label,
      "data-orientation": orientation(),
      class: $0
    }),
    [
      () => controlGroup({ orientation: orientation(), class: $$props.class })
    ]
  );
  var node = $.child(div);
  $.snippet(node, () => $$props.children ?? $.noop);
  $.reset(div);
  $.bind_this(div, ($$value) => ref($$value), () => ref());
  $.append($$anchor, div);
  $.pop();
}
export {
  ControlGroup as default
};
