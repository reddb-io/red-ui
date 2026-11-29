import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { label } from "./label.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "ref",
  "class",
  "children"
]);
var root = $.from_html(`<label><!></label>`);
function Label($$anchor, $$props) {
  $.push($$props, true);
  let ref = $.prop($$props, "ref", 15), rest = $.rest_props($$props, rest_excludes);
  var label_1 = root();
  $.attribute_effect(label_1, ($0) => ({ ...rest, class: $0 }), [() => label({ class: $$props.class })]);
  var node = $.child(label_1);
  $.snippet(node, () => $$props.children ?? $.noop);
  $.reset(label_1);
  $.bind_this(label_1, ($$value) => ref($$value), () => ref());
  $.append($$anchor, label_1);
  $.pop();
}
export {
  Label as default
};
