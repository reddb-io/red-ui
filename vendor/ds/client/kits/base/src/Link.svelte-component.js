import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { link } from "./link.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "href",
  "class",
  "children"
]);
var root = $.from_html(`<a><!></a>`);
function Link($$anchor, $$props) {
  $.push($$props, true);
  const rest = $.rest_props($$props, rest_excludes);
  var a = root();
  $.attribute_effect(a, ($0) => ({ ...rest, href: $$props.href, "data-link": true, class: $0 }), [() => link({ class: $$props.class })]);
  var node = $.child(a);
  $.snippet(node, () => $$props.children ?? $.noop);
  $.reset(a);
  $.append($$anchor, a);
  $.pop();
}
export {
  Link as default
};
