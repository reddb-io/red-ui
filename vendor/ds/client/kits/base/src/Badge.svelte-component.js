import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { badge } from "./badge.variants.js";
import { warnDeprecated } from "./deprecation.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "tone",
  "variant",
  "class",
  "children"
]);
var root = $.from_html(`<span><!></span>`);
function Badge($$anchor, $$props) {
  $.push($$props, true);
  const tone = $.prop($$props, "tone", 3, "neutral"), variant = $.prop($$props, "variant", 3, "tinted"), rest = $.rest_props($$props, rest_excludes);
  $.user_effect(() => {
    if (variant() === "neutral") warnDeprecated("Badge", 'variant="neutral"', 'variant="tinted" (the default)');
    if (variant() === "primary") {
      warnDeprecated("Badge", 'variant="primary"', 'a tone with variant="filled" (tone="danger" for an error); the accent fill is not a status');
    }
  });
  var span = root();
  $.attribute_effect(
    span,
    ($0) => ({
      ...rest,
      class: $0,
      "data-badge": true,
      "data-tone": tone(),
      "data-variant": variant()
    }),
    [
      () => badge({ tone: tone(), variant: variant(), class: $$props.class })
    ]
  );
  var node = $.child(span);
  $.snippet(node, () => $$props.children);
  $.reset(span);
  $.append($$anchor, span);
  $.pop();
}
export {
  Badge as default
};
