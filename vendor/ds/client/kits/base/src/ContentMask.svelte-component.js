import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { CONTENT_MASK_CLIP_PATHS, contentMask } from "./content-mask.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "shape",
  "children",
  "class",
  "style"
]);
var root = $.from_html(`<div><!></div>`);
function ContentMask($$anchor, $$props) {
  $.push($$props, true);
  const rest = $.rest_props($$props, rest_excludes);
  var div = root();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-content-mask": true,
      "data-shape": $$props.shape,
      style: `${$$props.style ?? ""}; clip-path: ${CONTENT_MASK_CLIP_PATHS[$$props.shape]}`,
      class: $0
    }),
    [() => contentMask({ class: $$props.class })]
  );
  var node = $.child(div);
  $.snippet(node, () => $$props.children);
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  ContentMask as default
};
