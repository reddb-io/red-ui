import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { deck } from "./deck.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "class",
  "children"
]);
var root = $.from_html(`<section><!></section>`);
function Deck($$anchor, $$props) {
  $.push($$props, true);
  const rest = $.rest_props($$props, rest_excludes);
  var section = root();
  $.attribute_effect(
    section,
    ($0) => ({
      ...rest,
      "aria-label": $$props.label,
      "data-deck": true,
      class: $0
    }),
    [() => deck({ class: $$props.class })]
  );
  var node = $.child(section);
  $.snippet(node, () => $$props.children ?? $.noop);
  $.reset(section);
  $.append($$anchor, section);
  $.pop();
}
export {
  Deck as default
};
