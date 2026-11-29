import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { aspectRatio, DEFAULT_ASPECT_RATIO } from "./aspect-ratio.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "ratio",
  "class",
  "style",
  "children"
]);
var root = $.from_html(`<div><!></div>`);
function AspectRatio($$anchor, $$props) {
  $.push($$props, true);
  const ratio = $.prop($$props, "ratio", 3, DEFAULT_ASPECT_RATIO), rest = $.rest_props($$props, rest_excludes);
  var div = root();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-aspect-ratio": true,
      style: `${$$props.style ?? ""}; aspect-ratio: ${ratio()}`,
      class: $0
    }),
    [() => aspectRatio({ class: $$props.class })]
  );
  var node = $.child(div);
  $.snippet(node, () => $$props.children ?? $.noop);
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  AspectRatio as default
};
