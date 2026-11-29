import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { form } from "./form.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "ref",
  "class",
  "children"
]);
var root = $.from_html(`<form><!></form>`);
function Form($$anchor, $$props) {
  $.push($$props, true);
  let ref = $.prop($$props, "ref", 15), rest = $.rest_props($$props, rest_excludes);
  var form_1 = root();
  $.attribute_effect(form_1, ($0) => ({ ...rest, class: $0 }), [() => form({ class: $$props.class })]);
  var node = $.child(form_1);
  $.snippet(node, () => $$props.children ?? $.noop);
  $.reset(form_1);
  $.bind_this(form_1, ($$value) => ref($$value), () => ref());
  $.append($$anchor, form_1);
  $.pop();
}
export {
  Form as default
};
