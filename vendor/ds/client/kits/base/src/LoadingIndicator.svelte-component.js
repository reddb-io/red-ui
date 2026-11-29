import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { loadingIndicator } from "./loading-indicator.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "size",
  "labelHidden",
  "class"
]);
var root = $.from_html(`<div><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke-width="3"></circle><path d="M21 12a9 9 0 0 0-9-9" stroke-width="3" stroke-linecap="round"></path></svg> <span> </span></div>`);
function LoadingIndicator($$anchor, $$props) {
  $.push($$props, true);
  const label = $.prop($$props, "label", 3, "Loading\u2026"), size = $.prop($$props, "size", 3, "md"), labelHidden = $.prop($$props, "labelHidden", 3, false), rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(() => loadingIndicator({ size: size(), labelHidden: labelHidden() }));
  var div = root();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-loading-indicator": true,
      class: $0,
      role: "status",
      "aria-live": "polite",
      "aria-busy": "true"
    }),
    [() => $.get(slots).root({ class: $$props.class })]
  );
  var svg = $.child(div);
  var circle = $.child(svg);
  var path = $.sibling(circle);
  $.reset(svg);
  var span = $.sibling(svg, 2);
  var text = $.only_child(span, true);
  $.reset(div);
  $.template_effect(
    ($0, $1, $2, $3) => {
      $.set_class(svg, 0, $0);
      $.set_class(circle, 0, $1);
      $.set_class(path, 0, $2);
      $.set_class(span, 1, $3);
      $.set_text(text, label());
    },
    [
      () => $.clsx($.get(slots).spinner()),
      () => $.clsx($.get(slots).track()),
      () => $.clsx($.get(slots).head()),
      () => $.clsx($.get(slots).label())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  LoadingIndicator as default
};
