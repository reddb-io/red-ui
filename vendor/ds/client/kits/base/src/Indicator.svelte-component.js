import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { indicator } from "./indicator.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "marker",
  "children",
  "position",
  "class"
]);
var root = $.from_html(`<span><span data-indicator-marker=""><!></span> <!></span>`);
function Indicator($$anchor, $$props) {
  $.push($$props, true);
  const position = $.prop($$props, "position", 3, "top-end"), rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(() => indicator({ position: position() }));
  var span = root();
  $.attribute_effect(span, ($0) => ({ ...rest, class: $0, "data-indicator": true }), [() => $.get(slots).root({ class: $$props.class })]);
  var span_1 = $.child(span);
  var node = $.child(span_1);
  $.snippet(node, () => $$props.marker);
  $.reset(span_1);
  var node_1 = $.sibling(span_1, 2);
  $.snippet(node_1, () => $$props.children);
  $.reset(span);
  $.template_effect(($0) => $.set_class(span_1, 1, $0), [() => $.clsx($.get(slots).marker())]);
  $.append($$anchor, span);
  $.pop();
}
export {
  Indicator as default
};
